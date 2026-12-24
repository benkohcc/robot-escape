import { SFX_NAMES } from '../src/audio/sfx.ts';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { IN } from '../src/sim/constants.ts';
import type { EnemyKind, LevelData } from '../src/sim/types.ts';
import { IDS, load, room, run, types } from './helpers.ts';
const foe = (kind: EnemyKind, x: number, y: number, dir: 1 | -1 = -1) => ({ enemies: [{ kind, x, y, dir }] });

test('a bat swoops at the robot and hurts it', () => { const w = room(foe('bat', 130, 80)); run(w, 4); assert.ok(types(w).includes('swoop')); assert.ok(w.s.hits > 0); });
test('a spider drops when the robot is underneath, then climbs back', () => { const w = room(foe('spider', 100, 16)); run(w, 1.6); assert.ok(types(w).includes('swoop')); const low = w.s.enemies[0].y; run(w, 2.4); assert.ok(low > 60); assert.ok(w.s.enemies[0].y < low); });
test('a mortar lobs a shell over a wall', () => { const w = room(foe('mortar', 260, 160), {}, false, g => { g[9][11] = g[8][11] = '#'; }); run(w, 3); assert.ok(types(w).includes('lob')); assert.ok(w.s.hits > 0); });
test('a guard takes two hits and fires twice', () => {
  const w = room(foe('guard', 240, 160)); run(w, 2.2); assert.equal(types(w).filter(t => t === 'enemyShot').length, 2);
  const v = room(foe('guard', 160, 160)); v.step(IN.FIRE); run(v, 0.4); assert.equal(v.s.enemies[0].hp, 5);
});
test("a rammer's plough turns shots away until it crashes", () => {
  const w = room(foe('rammer', 200, 160)); w.step(IN.FIRE); run(w, 0.5); assert.ok(types(w).includes('tink')); assert.equal(w.s.enemies[0].hp, 15);
  w.s.p.y = -200; w.s.enemies[0].st = 'charge'; w.s.enemies[0].tm = 3; w.s.enemies[0].dir = -1; w.s.p.inv = 9; for (let i = 0; i < 360 && (w.s.enemies[0].st as string) !== 'stun'; i++) { w.s.p.y = 60; w.s.p.vy = 0; w.step(0); }
  assert.equal(w.s.enemies[0].st as string, 'stun');
});
test('a mole is safe from shots underground, and can be hit once it surfaces', () => {
  const w = room(foe('mole', 170, 160)); w.step(IN.FIRE); run(w, 0.4); assert.equal(w.s.enemies.length, 1); assert.ok(w.s.enemies[0].hp === 5);
  for (let i = 0; i < 480 && w.s.enemies.length; i++) { w.s.p.dir = w.s.enemies[0].x > w.s.p.x ? 1 : -1; w.step(IN.FIRE); } assert.ok(types(w).includes('pop')); assert.equal(w.s.enemies.length, 0);
});
test('a splitter breaks into two bits', () => { const w = room(foe('splitter', 170, 160)); for (let i = 0; i < 300 && !types(w).includes('killEnemy'); i++) w.step(IN.FIRE); assert.equal(w.s.enemies.filter(e => e.kind === 'bit').length, 2); });

const hurts = (name: string, extra: Partial<LevelData>, secs = 4) => test(`${name} hurts for 1`, () => { const w = room(extra); let hp = 5; for (let i = 0; i < secs * 120 && hp === 5; i++) { w.step(0); hp = w.s.p.hp; } assert.equal(hp, 4); });
hurts('steam', { vents: [{ x: 80, y: 160, len: 64, dir: -1, period: 2.6, on: 1.1, phase: 0.5 }] });
hurts('a chain', { chains: [{ x: 80, y: 110, r: 48, period: 3, phase: 0, arms: 1 }] });
hurts('a crusher', { stamps: [{ x: 64, y: 16, w: 32, len: 144, period: 3, phase: 0 }] });
hurts('a falling stalactite', { teeth: [{ x: 80, y: 16 }] });
test('steam gives a warning and leaves a gap', () => { const w = room({ vents: [{ x: 200, y: 160, len: 64, dir: -1, period: 2.6, on: 1.1, phase: 0 }] }); run(w, 5.5); assert.ok(types(w).filter(t => t === 'vent').length >= 2); assert.equal(w.s.p.hp, 5); });
test('a stalactite can be shot down', () => { const w = room({ teeth: [{ x: 110, y: 100 }] }); let broke = false; for (let i = 0; i < 200 && !broke; i++) { w.step(IN.FIRE); broke = types(w).includes('rockBreak'); } assert.ok(broke); assert.equal(w.s.p.hp, 5); });
test('a moving floor carries the robot', () => { const w = room({ belts: [{ x: 32, y: 160, w: 400, v: 60 }] }); run(w, 2); assert.ok(w.s.p.x > 175, `x ${w.s.p.x}`); });
test('a spring throws the robot about twice as high as a jump', () => { const w = room({ springs: [{ x: 80, y: 160 }], spawn: { x: 80, y: 130 } }, {}, false, g => { g.forEach((r, y) => { if (y < 10 && y) r.fill('.'); }); }); let top = 999; for (let i = 0; i < 200; i++) { w.step(0); if (types(w).includes('spring')) top = Math.min(top, w.s.p.y); } assert.ok(140 - top > 110, `rose ${140 - top}`); });
test('the cave-in crushes a robot that stands still, but not one that runs', () => {
  const c = { cavein: { trigger: 60, x0: 0, x1: 700, speed: 98 } };
  const w = room(c); run(w, 3); assert.equal(w.s.status, 'dead'); assert.ok(w.events.some(e => e.type === 'die' && e.kind === 'crush'));
  const v = room(c); run(v, 6, IN.RIGHT); assert.notEqual(v.s.status, 'dead');
});
test('every level brings something new, and the stages use every enemy', () => {
  const seen = new Set<string>();
  for (const id of IDS) {
    const l = load(id), now = new Set<string>(l.enemies.map(e => e.kind)); for (const k of ['vents', 'chains', 'teeth', 'stamps', 'belts', 'springs', 'crumbles', 'plats', 'sands', 'winds', 'magnets', 'rolls', 'walls', 'pends', 'thaws', 'beams', 'doors', 'zaps', 'blasts', 'falls', 'surges'] as const) if (l[k].length) now.add(k); if (l.cavein) now.add('cavein'); if (l.boss) now.add(l.boss.kind); if (l.plats.some(p => p.kind === 'swing')) now.add('swing'); if (l.winds.some(d => d.storm)) now.add('storm'); if (l.rows.some(r => r.includes('~'))) now.add('waste'); if (l.rows.some(r => r.includes('^'))) now.add('spikes');
    if (l.rows.some(r => r.includes('I'))) now.add('ice'); if (l.rows.some(r => r.includes('w'))) now.add('water'); if (l.vents.some(v => v.cold)) now.add('frost jet'); if (l.crumbles.some(c => c.ice)) now.add('thin ice'); if (l.cavein?.snow) now.add('avalanche'); if (l.stage === 3 && l.winds.some(d => d.storm)) now.add('blizzard');
    if (l.climb) now.add('climb'); if (l.beams.some(b => b.slide)) now.add('sweep');
    const fresh = [...now].filter(k => !seen.has(k)); assert.ok(fresh.length, `${id} adds nothing`); fresh.forEach(k => seen.add(k));
  }
  for (const k of ['patroller', 'hopper', 'turret', 'bat', 'mortar', 'guard', 'rammer', 'spider', 'mole', 'splitter', 'drone', 'carrier', 'leaper', 'tick', 'shield', 'torcher', 'skater', 'sniper', 'sleeper', 'pitcher', 'cryo', 'prism', 'elite', 'launcher', 'medic', 'jetter', 'stalker']) assert.ok(seen.has(k), k);
});

test('everything that happens in the game has a sound', () => {
  const names = new Set<string>(); for (const f of ['world', 'props']) { const s = readFileSync(new URL(`../src/sim/${f}.ts`, import.meta.url), 'utf8'); for (const m of s.matchAll(/emit\(([^)]*)/g)) for (const q of m[1].split(',')[0].matchAll(/'(\w+)'/g)) names.add(q[1]); for (const m of s.matchAll(/type: '(\w+)'/g)) names.add(m[1]); }
  // These are kinds of enemy, named in a condition. A pebble that crumbles on a wall is meant to be silent.
  for (const n of ['shield', 'pitcher', 'elite', 'launcher', 'stalker', 'medic', 'jetter', 'puff']) names.delete(n);
  assert.ok(names.size > 80); assert.deepEqual([...names].filter(n => !SFX_NAMES.includes(n)), []);
});
