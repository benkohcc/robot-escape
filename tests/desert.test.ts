import test from 'node:test';
import assert from 'node:assert/strict';
import { IN } from '../src/sim/constants.ts';
import { BASE_LOADOUT, type EnemyKind, type LevelData, type Loadout } from '../src/sim/types.ts';
import { World } from '../src/sim/world.ts';
import { load, room, run, types } from './helpers.ts';
const foe = (kind: EnemyKind, x: number, y: number, dir: 1 | -1 = -1) => ({ enemies: [{ kind, x, y, dir }] });
const hole = (x0: number, x1: number, c = '.', y1 = 14) => (g: string[][]) => { for (let y = 10; y < y1; y++) for (let x = x0; x < x1; x++) g[y][x] = c; };
const until = (w: World, ok: () => boolean, secs = 6, input = 0) => { for (let i = 0; i < secs * 120; i++) { if (ok()) return true; w.step(input); } return ok(); };

// Enemies
test('a drone follows the robot and drops a bomb that hurts for 1', () => { const w = room(foe('drone', 130, 80)); assert.ok(until(w, () => w.s.p.hp < 5)); assert.equal(w.s.p.hp, 4); assert.ok(types(w).includes('alert')); assert.ok(types(w).includes('bomb')); });
test('a carrier sets down walking bombs, but never more than two at once', () => { const w = room(foe('carrier', 180, 70)); let most = 0; for (let i = 0; i < 1800; i++) { w.s.p.hp = 5; w.step(0); most = Math.max(most, w.s.enemies.filter(e => e.kind === 'tick').length); } assert.ok(types(w).includes('hatch')); assert.ok(most >= 1 && most <= 2, `${most}`); });
test('a walking bomb lights its fuse, blows up for 1, and does nothing if shot first', () => {
  const w = room(foe('tick', 200, 160)); assert.ok(until(w, () => types(w).includes('tickBoom'))); assert.ok(types(w).includes('fuse')); assert.equal(w.s.p.hp, 4); assert.equal(w.s.enemies.length, 0);
  const v = room(foe('tick', 200, 160)); until(v, () => !v.s.enemies.length, 3, IN.FIRE); assert.ok(types(v).includes('killEnemy')); assert.equal(v.s.p.hp, 5);
});
test('a leaper bubbles before it leaps, and only then can be shot', () => {
  const w = room(foe('leaper', 150, 160)); w.step(IN.FIRE); run(w, 0.3); assert.equal(w.s.enemies[0].hp, 5); assert.ok(until(w, () => types(w).includes('leap'))); assert.ok(types(w).indexOf('bubble') < types(w).indexOf('leap'));
  const v = room(foe('leaper', 130, 160)); until(v, () => !v.s.enemies.length, 6, IN.FIRE); assert.ok(types(v).includes('killEnemy'));
});
test('a shield-bot blocks shots from the front and can be hit from behind', () => {
  const w = room(foe('shield', 160, 160, -1)); w.step(IN.FIRE); run(w, 0.4); assert.ok(types(w).includes('tink')); assert.equal(w.s.enemies[0].hp, 15);
  const v = room(foe('shield', 160, 160, 1)); v.s.enemies[0].cd = 9; v.step(IN.FIRE); run(v, 0.3); assert.equal(v.s.enemies[0].hp, 10);
});
test('a torcher shows a pilot light, then its flame reaches further than its body', () => { const w = room(foe('torcher', 140, 160)); w.s.enemies[0].cd = 0; assert.ok(until(w, () => w.s.p.hp < 5)); assert.ok(types(w).indexOf('pilot') < types(w).indexOf('flame')); assert.equal(w.s.p.hp, 4); assert.ok(w.s.enemies[0].x - w.s.p.x > 16); });

// Obstacles
test('toxic waste hurts for 1 and throws the robot up', () => { const w = room({}, {}, false, hole(4, 12, '~', 11)); assert.ok(until(w, () => w.s.p.hp < 5, 2)); assert.equal(w.s.p.hp, 4); assert.ok(w.s.p.vy < 0); assert.ok(types(w).includes('sizzle')); });
const sand = { sands: [{ x: 64, y: 160, w: 160 }] };
test('quicksand swallows a robot that waits, but not one that keeps jumping', () => {
  const w = room(sand, {}, false, hole(4, 14)); run(w, 1.3); assert.equal(w.s.status, 'play'); assert.ok(until(w, () => w.s.status === 'dead', 3)); assert.ok(w.events.some(e => e.type === 'die' && e.kind === 'sand'));
  const v = room(sand, {}, false, hole(4, 14)); for (let i = 0; i < 960; i++) v.step(i % 100 < 40 ? IN.JUMP : 0); assert.equal(v.s.status, 'play');
});
const far = (l: Partial<LevelData>, lo: Partial<Loadout> = {}) => { const w = room({ spawn: { x: 300, y: 160 }, ...l }, lo); run(w, 0.2); const x = w.s.p.x; w.step(IN.JUMP); until(w, () => w.s.p.ground, 2, IN.JUMP); return w.s.p.x - x; };
const wind = (v: number, period = 0, on = 0) => ({ winds: [{ x: 0, y: 0, w: 960, h: 224, v, period, on, phase: 0, storm: false }] });
test('wind carries a jump, either way, and gusts come and go', () => { assert.ok(Math.abs(far({})) < 1); assert.ok(far(wind(70)) > 35); assert.ok(far(wind(-70)) < -35); const w = room(wind(70, 3, 1)); run(w, 6.5); assert.ok(types(w).filter(t => t === 'gust').length >= 2); });
const mag = { magnets: [{ x: 64, y: 32, w: 48, len: 128, period: 4, on: 2, phase: 0 }] };
test('a magnet warns, lifts the robot, holds it, and lets it drop', () => { const w = room(mag); run(w, 1.7); assert.ok(w.s.p.y < 60, `y ${w.s.p.y}`); run(w, 1); assert.ok(w.s.p.y > 130); run(w, 1.2); assert.ok(types(w).includes('magWarn')); });
test('a tire hurts for 1 and shots bounce off it', () => { const l = { rolls: [{ x0: 20, x1: 400, y: 160, v: -90, period: 3, phase: 0, hop: 0 }] }, w = room(l); assert.ok(until(w, () => w.s.p.hp < 5)); assert.equal(w.s.p.hp, 4); const v = room(l); run(v, 3, IN.FIRE); assert.ok(types(v).includes('tink')); });
test('a swinging hook carries the robot', () => { const w = room({ plats: [{ x: 60, y: 150, w: 48, dx: 60, dy: 120, period: 4, phase: 0, kind: 'swing' }], spawn: { x: 84, y: 150 } }); run(w, 0.9); assert.ok(w.s.p.x > 115, `x ${w.s.p.x}`); assert.ok(w.s.p.ground); });
test('toxic waste eats crates, but a secret box comes back', () => {
  const w = room({ props: [{ kind: 'crate', x: 300, y: 100 }], secrets: [{ x: 360, y: 140 }] }, {}, true, hole(16, 26, '~', 12)); run(w, 4); assert.ok(types(w).includes('dissolve')); assert.ok(types(w).includes('secretBack')); assert.equal(w.props!.list.filter(p => p.tag === 0).length, 1); assert.equal(w.props!.list.filter(p => p.kind === 'crate').length, 0);
});

// Things to buy
test('damage II deals 12', () => { const w = room(foe('shield', 160, 160, 1), { damage: 2 }); w.s.enemies[0].cd = 9; w.step(IN.FIRE); run(w, 0.3); assert.equal(w.s.enemies[0].hp, 3); });
test('a piercing shot hits two robots in a row', () => { const two = { enemies: [170, 215].map(x => ({ kind: 'mortar' as const, x, y: 160, dir: -1 as const })) }; for (const pierce of [false, true]) { const w = room(two, { pierce }); const h = w.s.enemies[1].hp; w.step(IN.FIRE); run(w, 0.6); assert.equal(w.s.enemies[1].hp < h, pierce); assert.equal(types(w).filter(t => t === 'hitEnemy').length, pierce ? 2 : 1); } });
test('double jump works once in the air, and not without buying it', () => { for (const double of [false, true]) { const w = room({}, { double }); run(w, 0.2); w.step(IN.JUMP); run(w, 0.3, IN.JUMP); run(w, 0.05); for (let k = 0; k < 2; k++) { w.step(IN.JUMP); run(w, 0.05); } assert.equal(types(w).filter(t => t === 'jump2').length, double ? 1 : 0); } });
test('the shield blocks one hit, keeps the no-damage medal, and recharges', () => { const w = room({}, { shield: true }); w.hurt(1, 1); assert.equal(w.s.p.hp, 5); assert.equal(w.s.hits, 0); run(w, 1); w.hurt(1, 1); assert.equal(w.s.p.hp, 4); run(w, 9); assert.ok(types(w).includes('shieldUp')); w.hurt(1, 1); assert.equal(w.s.p.hp, 4); });
test('pit rescue saves the robot once per try, on the ground it last stood on', () => {
  const w = room({}, { rescue: true }, false, hole(12, 20)); until(w, () => types(w).includes('rescue'), 6, IN.RIGHT); assert.equal(w.s.status, 'play'); assert.ok(w.s.p.x < 192); run(w, 1); assert.ok(w.s.p.ground); assert.ok(until(w, () => w.s.status === 'dead', 6, IN.RIGHT));
});
test('Nomad stands firm in wind, on moving floors and on quicksand', () => { assert.ok(Math.abs(far(wind(70), { power: 'grip' })) < 1); const b = room({ belts: [{ x: 32, y: 160, w: 400, v: 60 }] }, { power: 'grip' }); run(b, 2); assert.ok(Math.abs(b.s.p.x - 74) < 2); const s = room(sand, { power: 'grip' }, false, hole(4, 14)); run(s, 5); assert.equal(s.s.status, 'play'); assert.ok(s.s.p.ground); });
test('Hazmat ignores toxic waste and steam', () => { const w = room({ vents: [{ x: 80, y: 160, len: 64, dir: -1, period: 2.6, on: 1.1, phase: 0.5 }] }, { power: 'hazmat' }, false, hole(4, 12, '~', 11)); run(w, 5); assert.equal(w.s.p.hp, 5); });
test('Volt sparks over to the nearest robot', () => { const w = room({ enemies: [160, 210].map(x => ({ kind: 'mortar' as const, x, y: 160, dir: -1 as const })) }, { power: 'volt' }); const h = w.s.enemies[1].hp; w.step(IN.FIRE); run(w, 0.4); assert.ok(types(w).includes('zap')); assert.equal(w.s.enemies[1].hp, h - 5); });

// The Magnet King
const arena = (lo: Partial<Loadout> = {}, props = false) => { const l = load('2-10'), w = new World(l, { ...BASE_LOADOUT, ...lo }, [], props, false, { check: 0, time: 0, hits: 0 }); w.s.p.x = l.boss!.trigger + 30; until(w, () => w.s.boss!.st !== 'sleep', 3); w.events.length = 0; return w; };
test('the Magnet King pulls, throws, warns, slams and gets stuck, in that order', () => {
  const w = arena({}, true), order: string[] = []; for (let i = 0; i < 1500 && order.at(-1) !== 'rise'; i++) { w.s.p.inv = 9; w.step(0); if (w.s.boss!.st !== order.at(-1)) order.push(w.s.boss!.st); } assert.deepEqual(order.slice(-6), ['pull', 'throw', 'aim', 'slam', 'stun', 'rise']); assert.equal(types(w).filter(t => t === 'kingThrow').length, 4);
});
test('its slam hurts for 2 and gives at least a second of warning', () => { const w = arena(); assert.ok(until(w, () => w.s.boss!.st === 'aim', 9)); w.s.p.hp = 5; w.s.p.inv = 1.1; w.s.p.x = w.s.boss!.x + 24; const from = w.s.n; assert.ok(until(w, () => w.s.p.hp < 5, 4)); assert.equal(w.s.p.hp, 3); assert.ok(w.s.n - from > 120); });
test('its pull drags crates across the arena, and in the second half the robot too', () => {
  const w = arena({}, true), x = () => w.props!.list.filter(p => p.kind === 'crate').map(p => p.body.position.x), a = x(); assert.ok(until(w, () => w.s.boss!.st === 'throw', 9)); assert.ok(x().some((v, i) => Math.abs(v - a[i]) > 24));
  const v = arena(); until(v, () => v.s.boss!.st === 'roar', 9); v.s.boss!.phase = 2; until(v, () => v.s.boss!.st === 'pull', 4); v.s.p.inv = 9; const at = v.s.p.x; run(v, 1); assert.ok(Math.abs(v.s.p.x - at) > 20, `${v.s.p.x - at}`);
});
