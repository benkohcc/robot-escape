import test from 'node:test';
import assert from 'node:assert/strict';
import { DT, IN, PANEL, STRIKE } from '../src/sim/constants.ts';
import { BASE_LOADOUT, type EnemyKind, type LevelData, type Loadout } from '../src/sim/types.ts';
import { gridAt, World } from '../src/sim/world.ts';
import { load, room, run, types } from './helpers.ts';
const foe = (kind: EnemyKind, x: number, y: number, dir: 1 | -1 = -1) => ({ enemies: [{ kind, x, y, dir }] });
const until = (w: World, ok: () => boolean, secs = 6, input = 0) => { for (let i = 0; i < secs * 120; i++) { if (ok()) return true; w.step(input); } return ok(); };
const beam = { x: 80, y: 16, len: 144, vert: true, period: 3, on: 1, phase: 0.3, slide: 0, trip: 4 };
/** Seconds between the first of one event and the first of another. */
const wait = (w: World, a: string, b: string, secs = 8) => { until(w, () => types(w).includes(a), secs); const n = w.s.n; assert.ok(types(w).includes(a), a); until(w, () => types(w).includes(b), secs); assert.ok(types(w).includes(b), b); return (w.s.n - n) * DT; };

// Obstacles: each hurts for 1 and warns first
test('a laser hurts for 1, and blinks for half a second first', () => { const w = room({ beams: [beam] }); assert.ok(wait(w, 'beamWarn', 'beamOn') > 0.45); w.step(0); assert.equal(w.s.p.hp, 4); });
test('a sweeping laser can be jumped when low and walked under when high', () => {
  const b = [{ x: 0, y: 154, len: 900, vert: false, period: 0, on: 1, phase: 0, slide: -64, trip: 4 }]; const w = room({ beams: b }); w.step(0); assert.equal(w.s.p.hp, 4);
  const v = room({ beams: b }); v.s.p.inv = 1.2; run(v, 1.3); run(v, 1.2); assert.equal(v.s.p.hp, 5); run(v, 1); assert.equal(v.s.p.hp, 4);
});
const gate = [{ x: 240, y: 16, h: 144, sx: 180, sy: 151, hold: 2 }];
test('a door blocks the way until its switch is shot, then shuts again', () => {
  const w = room({ doors: gate }); run(w, 2, IN.RIGHT); assert.equal(Math.round(w.s.p.x + 12), 240);
  const v = room({ doors: gate }); v.step(IN.FIRE); run(v, 0.5); assert.ok(types(v).includes('doorOpen')); run(v, 1.7, IN.RIGHT); assert.ok(v.s.p.x > 256); run(v, 1.5); assert.ok(types(v).includes('doorShut')); assert.ok(types(v).includes('doorTick'));
});
test('a door never closes on the robot, and stops loose crates while shut', () => {
  const w = room({ doors: gate }); w.s.doors[0] = 0.4; w.s.p.x = 242; run(w, 2); assert.ok(w.s.doors[0] > 0); assert.equal(w.s.p.hp, 5); assert.equal(w.s.status, 'play'); run(w, 1, IN.RIGHT); assert.equal(w.s.doors[0], 0);
  const v = room({ doors: gate, props: [{ kind: 'crate', x: 200, y: 152 }] }, {}, true); run(v, 2, IN.RIGHT); assert.ok(v.props!.list[0].body.position.x < 240);
});
test('a live floor hurts only while it is on and only on the ground', () => { const z = [{ x: 32, y: 160, w: 300, period: 3, on: 1, phase: 0.4 }], w = room({ zaps: z }); assert.ok(wait(w, 'zapWarn', 'zapOn') > 0.65); w.step(0); assert.equal(w.s.p.hp, 4); const v = room({ zaps: z }); until(v, () => types(v).includes('zapWarn')); run(v, 0.6); run(v, 0.5, IN.JUMP); assert.equal(v.s.p.hp, 5); });
const pit = (g: string[][]) => { for (let y = 10; y < 12; y++) for (let x = 3; x < 8; x++) g[y][x] = '.'; }, engine = { x: 32, y: 80, w: 600, h: 80, dir: 1 as const, period: 5, on: 1.4, phase: 0.6 };
test('engine fire warns for more than a second, and a dip in the floor is safe', () => { const w = room({ blasts: [engine] }); assert.ok(wait(w, 'engineWarn', 'engineOn') > 1.1); run(w, 0.4); assert.equal(w.s.p.hp, 4); const v = room({ blasts: [engine] }, {}, false, pit); run(v, 9); assert.equal(v.s.p.hp, 5); assert.ok(types(v).includes('engineOff')); });
test('falling cargo hurts for 1 after a warning light', () => { const w = room({ falls: [{ x: 80, y0: 16, y1: 160, period: 3, phase: 0.3 }] }); assert.ok(wait(w, 'cargoWarn', 'cargoDrop') > 0.7); assert.ok(until(w, () => w.s.p.hp < 5, 2)); assert.equal(w.s.p.hp, 4); assert.ok(until(w, () => types(w).includes('cargoCrash'), 2)); });
test('the fire in the tower catches a robot that stands still, and starts again after a retry', () => {
  const l: Partial<LevelData> = { climb: true, surges: [{ trigger: 170, y0: 220, y1: 30, speed: 30 }], checks: [{ x: 80, y: 160 }] }, w = room(l); run(w, 3); assert.equal(w.s.status, 'dead'); assert.ok(w.events.some(e => e.type === 'die' && e.kind === 'burn'));
  const r = new World(w.level, BASE_LOADOUT, [], false, true, { check: 0, time: 5, hits: 1 }); assert.deepEqual(r.s.surges, [{ st: 0, y: 220 }]);
});

// Robots
test('an elite guard takes four hits and mixes shots from the ground with shots from the air', () => {
  const w = room(foe('elite', 240, 160)); w.s.p.inv = 99; run(w, 9); const y = new Set(w.events.filter(e => e.type === 'enemyShot').map(e => Math.round(e.y / 12))); assert.ok(y.size > 1, [...y].join()); assert.ok(types(w).includes('hop'));
  const v = room(foe('elite', 150, 160)); v.s.p.inv = 99; for (let i = 0; i < 3; i++) { v.s.bullets.push({ id: 900 + i, x: v.s.enemies[0].x - 6, y: v.s.enemies[0].y + 10, vx: 330, vy: 0, own: true, dmg: 5, life: 1, grav: false }); run(v, 0.1); } assert.equal(v.s.enemies[0].hp, 5);
});
test('a missile follows the robot, and one shot destroys it', () => {
  const w = room(foe('launcher', 260, 160)); assert.ok(until(w, () => w.s.bullets.some(b => b.art === 'missile'), 4)); assert.ok(until(w, () => w.s.p.hp < 5, 5)); assert.equal(w.s.p.hp, 4); assert.ok(types(w).indexOf('lockOn') < types(w).indexOf('missile'));
  const v = room(); v.s.bullets.push({ id: 5, x: 200, y: 151, vx: -100, vy: 0, own: false, dmg: 1, life: 3, grav: false, art: 'missile' }); v.step(IN.FIRE); run(v, 0.6); assert.ok(types(v).includes('missileBoom')); assert.equal(v.s.p.hp, 5);
});
test('a repair-bot mends damaged robots nearby', () => { const w = room({ enemies: [{ kind: 'launcher', x: 500, y: 160, dir: -1 }, { kind: 'medic', x: 540, y: 110, dir: -1 }] }); w.s.p.x = 200; w.s.enemies[0].hp = 5; run(w, 2); assert.ok(types(w).includes('mend')); assert.equal(w.s.enemies[0].hp, 15); });
test('a jet trooper keeps its distance and fires', () => { const w = room(foe('jetter', 260, 110)); w.s.p.inv = 99; let near = 999; for (let i = 0; i < 960; i++) { w.step(0); near = Math.min(near, Math.abs(w.s.enemies[0].x - w.s.p.x)); } assert.ok(types(w).includes('enemyShot')); assert.ok(near > 50, `${near}`); });
test('a stalker shows itself before it lunges, and a shot reveals it', () => { const w = room(foe('stalker', 160, 160)); assert.ok(wait(w, 'uncloak', 'lunge') > 0.45); assert.ok(until(w, () => w.s.p.hp < 5, 2)); const v = room(foe('stalker', 300, 160)); v.s.p.inv = 9; v.step(IN.FIRE); run(v, 0.8); assert.ok(types(v).includes('hitEnemy')); assert.equal(v.s.enemies[0].hp, 10); assert.notEqual(v.s.enemies[0].st, 'wait'); });

// Things to buy
test('the orbital strike beats the nearest robot ahead, then needs 12 seconds', () => {
  const w = room({ enemies: [{ kind: 'elite', x: 200, y: 160, dir: 1 }, { kind: 'elite', x: 420, y: 160, dir: 1 }] }, { strike: true }); w.s.p.inv = 99; w.step(IN.STRIKE); assert.equal(w.s.p.strike, STRIKE.wait); run(w, 0.6); assert.equal(w.s.enemies.length, 1); assert.ok(w.s.enemies[0].x > 300);
  w.step(IN.STRIKE); run(w, 0.6); assert.equal(types(w).filter(t => t === 'strikeHit').length, 1); assert.ok(until(w, () => types(w).includes('strikeReady'), 13));
  const v = room({}, {}); v.step(IN.STRIKE); run(v, 1); assert.ok(!types(v).includes('strikeCall'));
});
test('Rebound shots turn back at a wall and can hit from behind', () => { for (const power of ['', 'bounce'] as const) { const w = room({ walls: [], enemies: [{ kind: 'shield', x: 130, y: 160, dir: 1 }] }, { power }, false, g => { for (let y = 5; y < 10; y++) g[y][14] = '#'; }); w.s.p.x = 160; w.s.p.inv = 9; w.s.enemies[0].tm = 9; w.s.enemies[0].st = 'wait'; w.step(IN.FIRE); run(w, 0.7); assert.equal(types(w).includes('rebound'), power === 'bounce'); assert.equal(types(w).includes('tink'), power === 'bounce'); } });
test('Phantom is noticed only at half the distance', () => { for (const power of ['', 'stealth'] as const) { const w = room(foe('guard', 220, 160), { power }); run(w, 0.75); assert.equal(types(w).includes('alert'), power === ''); } });
test('Nova answers a hit with a blast that hurts robots nearby', () => { const w = room(foe('mortar', 110, 160), { power: 'nova' }); w.hurt(1, -1); assert.ok(types(w).includes('nova')); assert.equal(w.s.enemies.length, 0); assert.equal(w.s.p.hp, 4); });

// The Gatekeeper
const arena = (lo: Partial<Loadout> = {}, props = false) => { const l = load('4-9'), w = new World(l, { ...BASE_LOADOUT, ...lo }, [], props, false, { check: 0, time: 0, hits: 0 }); w.s.p.x = l.boss!.trigger + 60; until(w, () => !['sleep', 'drop'].includes(w.s.boss!.st), 6); w.events.length = 0; return w; };
const watch = (w: World, secs: number) => { const seen: string[] = []; for (let i = 0; i < secs * 120; i++) { w.s.p.hp = 5; w.step(0); if (w.s.boss!.st !== seen.at(-1)) seen.push(w.s.boss!.st); } return seen; };
const shoot = (w: World, dmg: number) => { const b = w.s.boss!; w.s.bullets.push({ id: 5000 + w.s.n, x: b.x + 6, y: b.y + 24, vx: 330, vy: 0, own: true, dmg, life: 1, grav: false }); run(w, 0.1); };
test('each third of the Gatekeeper fight has its own attacks', () => {
  const w = arena(), one = watch(w, 14); for (const st of ['volley', 'rev', 'charge', 'stun']) assert.ok(one.includes(st), st); assert.ok(!one.includes('hover')); assert.ok(!types(w).includes('gridOn'));
  until(w, () => w.s.boss!.st === 'stun', 12); shoot(w, 170); assert.equal(w.s.boss!.phase, 2); assert.equal(w.s.boss!.st, 'roar'); const two = watch(w, 14); for (const st of ['rise', 'hover', 'aim', 'slam', 'stun']) assert.ok(two.includes(st), st); assert.ok(types(w).includes('missile')); assert.ok(!two.includes('charge'));
  until(w, () => w.s.boss!.st === 'stun', 12); shoot(w, 170); assert.equal(w.s.boss!.phase, 3); const three = watch(w, 24); for (const st of ['slam', 'charge', 'volley']) assert.ok(three.includes(st), st); assert.ok(types(w).includes('gridOn'));
  until(w, () => w.s.boss!.st === 'stun', 12); shoot(w, 200); assert.equal(w.s.boss!.st, 'dying'); run(w, 3); assert.equal(w.s.boss!.st, 'dead'); assert.equal(w.s.gate, false);
});
test('the Gatekeeper can be hurt only while its core is open, or by the orbital strike', () => { const w = arena({ strike: true }); until(w, () => w.s.boss!.st === 'volley', 5); shoot(w, 5); assert.equal(w.s.boss!.hp, 500); assert.ok(types(w).includes('tink')); w.s.p.inv = 99; w.step(IN.STRIKE); run(w, 0.5); assert.equal(w.s.boss!.hp, 500 - STRIKE.boss); });
test('the big attacks hurt for 2 and are announced', () => {
  const w = arena(); w.s.boss!.phase = 2; w.s.p.inv = 99; assert.ok(until(w, () => w.s.boss!.st === 'aim', 14)); const n = w.s.n; w.s.bullets = []; w.s.p.inv = 0; w.s.p.hp = 5; until(w, () => w.s.p.hp < 5, 3); assert.equal(w.s.p.hp, 3); assert.ok((w.s.n - n) * DT > 0.95);
  const v = arena(); v.s.p.inv = 99; assert.ok(until(v, () => v.s.boss!.st === 'rev', 14)); const m = v.s.n; v.s.bullets = []; v.s.p.inv = 0; v.s.p.hp = 5; v.s.p.x = v.level.boss!.x0 + 200; until(v, () => v.s.p.hp < 5, 5); assert.equal(v.s.p.hp, 3); assert.ok((v.s.n - m) * DT > 0.85);
});
test('half of the live panels are always safe, and they warn for a second', () => { let warn = 0; for (let t = 0; t < 3.8; t += DT) if (gridAt(t).st === 1) warn += DT; assert.ok(warn > 1); assert.notEqual(gridAt(3).odd, gridAt(3 + 3.8).odd); assert.equal(load('4-9').boss!.x1 - load('4-9').boss!.x0, PANEL * 8); });
test('robots, lasers and fire leave every beacon alone', () => { for (let i = 1; i <= 9; i++) { const l = load(`4-${i}`); for (const c of l.checks) { for (const d of l.beams) assert.ok(d.vert ? Math.abs(d.x - c.x) > 24 || d.y > c.y || d.y + d.len < c.y - 24 : true, l.id); for (const d of l.blasts) assert.ok(c.x < d.x || c.x > d.x + d.w, l.id); } } });
test('a tower spring clears the next deck with room to spare', () => {
  for (const id of ['4-6', '4-7', '4-8']) { const l = load(id); assert.ok(l.springs.length); for (const q of l.springs) { const w = new World({ ...l, enemies: [], falls: [], surges: [] }, { ...BASE_LOADOUT }, [], false); w.s.p.x = q.x - 6; w.s.p.y = q.y - 40; let top = 1e9; for (let i = 0; i < 200; i++) { w.step(0); if (types(w).includes('spring')) top = Math.min(top, w.s.p.y + 20); } assert.ok(q.y - 128 - top > 30, `${id}: ${q.y - 128 - top}`); assert.ok(w.s.p.y + 20 <= q.y - 127, 'lands on the deck above'); } }
});
