import test from 'node:test';
import assert from 'node:assert/strict';
import { ARMOR, IN, PANEL, PLAYER, WALL_HP } from '../src/sim/constants.ts';
import { BASE_LOADOUT, type EnemyKind, type LevelData, type Loadout } from '../src/sim/types.ts';
import { pendAt, thawAt, World } from '../src/sim/world.ts';
import { load, room, run, types } from './helpers.ts';
const foe = (kind: EnemyKind, x: number, y: number, dir: 1 | -1 = -1) => ({ enemies: [{ kind, x, y, dir }] });
const lay = (x0: number, x1: number, c: string, y1 = 11) => (g: string[][]) => { for (let y = 10; y < y1; y++) for (let x = x0; x < x1; x++) g[y][x] = c; };
const until = (w: World, ok: () => boolean, secs = 6, input = 0) => { for (let i = 0; i < secs * 120; i++) { if (ok()) return true; w.step(input); } return ok(); };
const ice = lay(0, 60, 'I');

// Ground
test('ice is slow to start on and much slower to stop on than snow', () => {
  const slide = (edit?: (g: string[][]) => void, lo: Partial<Loadout> = {}) => { const w = room({}, lo, false, edit); run(w, 1, IN.RIGHT); const x = w.s.p.x; run(w, 2); return [x, w.s.p.x - x]; };
  const snow = slide(), slick = slide(ice), warm = slide(ice, { power: 'thermal' }); assert.ok(slick[0] < snow[0] - 10); assert.ok(slick[1] > snow[1] * 5, `${slick} ${snow}`); assert.deepEqual(warm, snow);
});
test('a jump off ice goes as far as one off snow once at full speed', () => { const go = (e?: (g: string[][]) => void) => { const w = room({}, {}, false, e); run(w, 1.5, IN.RIGHT); const x = w.s.p.x; w.step(IN.RIGHT | IN.JUMP); until(w, () => w.s.p.ground, 2, IN.RIGHT | IN.JUMP); return w.s.p.x - x; }; assert.ok(Math.abs(go() - go(ice)) < 3); });
test('freezing water hurts for 1, throws the robot up and slows it down', () => { const w = room({}, {}, false, lay(4, 12, 'w')); assert.ok(until(w, () => w.s.p.hp < 5, 2)); assert.equal(w.s.p.hp, 4); assert.ok(w.s.p.vy < 0); assert.ok(w.s.p.chill > 1); assert.ok(types(w).includes('splash')); });
test('the cold caps running speed, then wears off', () => { const w = room({ spawn: { x: 40, y: 160 } }); w.s.p.chill = PLAYER.chillTime; run(w, 1, IN.RIGHT); assert.ok(Math.abs(w.s.p.vx - PLAYER.chilled) < 1); run(w, 1.5, IN.RIGHT); assert.ok(w.s.p.vx > 130); });
test('thin ice cracks under the robot faster than rock, and drops it', () => { const at = { crumbles: [{ x: 64, y: 160, w: 48, ice: true }] }, w = room(at, {}, false, lay(4, 8, '.', 14)); run(w, 0.3); assert.ok(types(w).includes('iceCrack')); assert.ok(w.s.p.ground); run(w, 0.5); assert.ok(types(w).includes('iceFall')); assert.ok(w.s.p.y > 150); });
const bridge = { thaws: [{ x: 64, y: 160, w: 64, period: 4, on: 2.4, phase: 0 }] };
test('a melting bridge drips first, drops the robot, and freezes over again', () => {
  const w = room({ ...bridge }, {}, false, lay(4, 8, '.', 14)); run(w, 1.5); assert.ok(w.s.p.ground); assert.ok(w.s.p.slick); run(w, 0.5); assert.ok(types(w).includes('iceDrip')); assert.ok(w.s.p.ground); run(w, 0.7); assert.ok(!w.s.p.ground); assert.ok(types(w).includes('iceGone'));
  assert.deepEqual([0, 1.6, 1.8, 2.5, 4.1].map(t => thawAt(bridge.thaws[0], t)), [2, 2, 1, 0, 2]);
});
test('an ice wall blocks the way and enemy shots until three shots break it', () => {
  const l = { walls: [{ x: 160, y: 16, w: 16, h: 144 }], ...foe('turret', 260, 150) }, w = room(l); w.s.enemies[0].cd = 99; run(w, 2, IN.RIGHT); assert.ok(w.s.p.x < 160); assert.equal(w.s.walls[0], WALL_HP); until(w, () => w.s.walls[0] <= 0, 3, IN.FIRE); assert.equal(types(w).filter(t => t === 'wallHit').length, 2); assert.equal(types(w).filter(t => t === 'wallBreak').length, 1); run(w, 0.6, IN.RIGHT); assert.ok(w.s.p.x > 170);
});
test('boxes rest against an ice wall and move on once it is gone', () => { const w = room({ walls: [{ x: 160, y: 16, w: 16, h: 144 }], props: [{ kind: 'crate', x: 150, y: 152 }] }, {}, true); run(w, 1, IN.RIGHT); const c = w.props!.list[0].body; assert.ok(c.position.x < 160); w.s.walls[0] = 0; w.props!.setIce(w.s.walls, []); w.s.p.x = 110; run(w, 1, IN.RIGHT); assert.ok(c.position.x > 180, `${c.position.x}`); });
test('a secret box that slides into freezing water comes back', () => { const w = room({ secrets: [{ x: 300, y: 152 }], props: [{ kind: 'crate', x: 330, y: 100 }] }, {}, true, lay(17, 24, 'w', 12)); run(w, 4); assert.ok(types(w).includes('secretBack')); assert.ok(types(w).includes('plop')); assert.equal(w.props!.list.filter(p => p.kind === 'crate').length, 0); });

// Obstacles
test('a frost jet hurts for 1 and chills; Thermal shrugs both off', () => { const l = { vents: [{ x: 80, y: 160, len: 64, dir: -1 as const, period: 2.6, on: 1.1, phase: 0.5, cold: true }] }, w = room(l); assert.ok(until(w, () => w.s.p.hp < 5, 3)); assert.ok(w.s.p.chill > 1); assert.ok(types(w).includes('chill')); const v = room(l, { power: 'thermal' }); run(v, 4); assert.equal(v.s.p.hp, 5); });
test('a pendulum hurts for 1, turns shots away, and whooshes', () => { const d = { x: 80, y: 16, len: 129, wide: 44, period: 3, phase: 0.25 }, w = room({ pends: [d] }); assert.ok(until(w, () => w.s.p.hp < 5, 3)); assert.equal(w.s.p.hp, 4); run(w, 1.5, IN.FIRE); assert.ok(types(w).includes('swish')); const v = room({ pends: [{ ...d, x: 160, wide: 1 }] }); run(v, 1, IN.FIRE); assert.ok(types(v).includes('tink')); assert.ok(Math.abs(pendAt(d, 0).x - 124) < 0.1); });
test('the blizzard pushes a robot that stands on ice much more than one on snow', () => { const l = { winds: [{ x: 0, y: 0, w: 960, h: 224, v: 60, period: 0, on: 0, phase: 0, storm: true }] }, go = (e?: (g: string[][]) => void) => { const w = room(l, {}, false, e); run(w, 1.5); return w.s.p.x; }; assert.ok(go(ice) - go() > 35, `${go(ice)} ${go()}`); });

// Enemies
test('a skater warns, races at the robot and slides past it', () => { const w = room(foe('skater', 220, 160), {}, false, ice); w.s.p.inv = 99; assert.ok(until(w, () => w.s.enemies[0].x < w.s.p.x - 12, 5)); assert.ok(types(w).includes('alert')); const e = w.s.enemies[0]; assert.ok(e.vx < -30); });
test('a frozen robot is harmless until something wakes it, and only then can be hurt', () => {
  const w = room(foe('sleeper', 260, 160)); run(w, 3); assert.equal(w.s.enemies[0].st, 'wait'); w.step(IN.FIRE); run(w, 0.5); assert.ok(types(w).includes('wake')); assert.equal(w.s.enemies[0].hp, 10); assert.ok(until(w, () => w.s.p.hp < 5, 6)); assert.ok(types(w).includes('thawOut'));
  const v = room(foe('sleeper', 130, 160)); until(v, () => !v.s.enemies.length, 6, IN.FIRE); assert.ok(types(v).includes('killEnemy'));
});
test('a sniper shows its line for most of a second, locks, then hits a robot that stays put', () => {
  const w = room(foe('sniper', 300, 160)); assert.ok(until(w, () => types(w).includes('laser'), 3)); const n = w.s.n; assert.ok(until(w, () => types(w).includes('snipe'), 3)); assert.ok(w.s.n - n > 110); assert.ok(types(w).includes('lock')); run(w, 0.8); assert.equal(w.s.p.hp, 4);
  const v = room({ ...foe('sniper', 300, 160), walls: [{ x: 160, y: 16, w: 16, h: 144 }] }); run(v, 4); assert.ok(!types(v).includes('laser'));
});
test('a sniper misses a robot that jumps after the line locks', () => { const w = room(foe('sniper', 300, 160)); until(w, () => types(w).includes('lock'), 4); run(w, 0.25); run(w, 0.8, IN.JUMP); assert.equal(w.s.p.hp, 5); });
test('a pitcher bowls a snowball that rolls along the ground and can be shot', () => { const l = foe('pitcher', 250, 160), w = room(l); assert.ok(until(w, () => w.s.bullets.some(b => b.art === 'snow' && b.y === 153), 4)); assert.ok(until(w, () => w.s.p.hp < 5, 4)); const v = room(l); v.s.enemies[0].hp = 99; until(v, () => types(v).includes('snowBreak'), 5, IN.FIRE); assert.ok(types(v).includes('snowBreak')); });
test("a cryo-bot's breath hurts for 1 and slows the robot", () => { const w = room(foe('cryo', 180, 160)); assert.ok(until(w, () => w.s.p.hp < 5, 5)); assert.equal(w.s.p.hp, 4); assert.ok(w.s.p.chill > 1); assert.ok(types(w).indexOf('inhale') < types(w).indexOf('frostShot')); });
test('a prism throws shots back while closed, and is hurt while open', () => {
  const w = room(foe('prism', 170, 148)); w.s.enemies[0].cd = 9; w.step(IN.FIRE); assert.ok(until(w, () => w.s.p.hp < 5, 3)); assert.ok(types(w).includes('reflect')); assert.equal(w.s.enemies[0].hp, 10);
  const v = room(foe('prism', 170, 148)); v.s.p.inv = 99; until(v, () => types(v).includes('prismShot'), 4); v.step(IN.FIRE); run(v, 0.3); assert.equal(v.s.enemies[0].hp, 5);
});

// Things to buy
test('the charged shot hits three times as hard after a pause, once', () => { const w = room(foe('mortar', 170, 160), { charge: true }); w.s.enemies[0].hp = 60; w.s.p.inv = 99; run(w, 1.3); assert.ok(types(w).includes('charged')); w.step(IN.FIRE); run(w, 0.3); assert.equal(w.s.enemies[0].hp, 45); w.step(IN.FIRE); run(w, 0.3); assert.equal(w.s.enemies[0].hp, 40); assert.equal(types(w).filter(t => t === 'heavy').length, 1); });
test('the spread shot fires three, and hits targets above and below', () => { for (const spread of [false, true]) { const w = room({ enemies: [{ kind: 'turret', x: 220, y: 118, dir: -1 }] }, { spread }); w.step(IN.FIRE); assert.equal(w.s.bullets.length, spread ? 3 : 1); run(w, 0.6); assert.equal(types(w).includes('hitEnemy'), spread); } });
test('wall jump climbs a shaft that is too high without it', () => {
  for (const wall of [false, true]) { const w = room({}, { wall }, false, g => { for (let y = 1; y < 10; y++) { g[y][3] = '#'; g[y][8] = '#'; } }); let top = 999; for (let i = 0; i < 480; i++) { w.step(IN.RIGHT | (i % 20 < 10 ? IN.JUMP : 0)); top = Math.min(top, w.s.p.y); } assert.equal(top < 60, wall, `${wall} ${top}`); }
});
test('Stomper bounces off robots and hurts them, instead of being hurt', () => { const w = room({ ...foe('guard', 80, 160), spawn: { x: 80, y: 90 } }, { power: 'stomp' }); assert.ok(until(w, () => types(w).includes('stomp'), 2)); assert.equal(w.s.p.hp, 5); assert.ok(w.s.p.vy < 0); assert.equal(w.s.enemies.length, 0); });
test('Glacier freezes a robot it hits, which then stands still', () => { const w = room(foe('guard', 190, 160), { power: 'freeze' }); w.step(IN.FIRE); until(w, () => types(w).includes('iced'), 1); const x = w.s.enemies[0].x; run(w, 1); assert.equal(w.s.enemies[0].x, x); assert.ok(!types(w).includes('enemyShot')); });

// The Frost Warden
const arena = (lo: Partial<Loadout> = {}, props = false) => { const l = load('3-10'), w = new World(l, { ...BASE_LOADOUT, ...lo }, [], props, false, { check: 0, time: 0, hits: 0 }); w.s.p.x = l.boss!.trigger + 30; until(w, () => w.s.boss!.st !== 'sleep' && w.s.boss!.st !== 'drop', 5); w.events.length = 0; return w; };
test('the Frost Warden breathes, leaps, calls down ice, and every leap costs a piece of floor', () => {
  const w = arena(), order: string[] = []; for (let i = 0; i < 3600; i++) { w.s.p.hp = 5; w.step(0); if (w.s.boss!.st !== order.at(-1)) order.push(w.s.boss!.st); } for (const st of ['windup', 'breath', 'crouch', 'leap', 'rain']) assert.ok(order.includes(st), st);
  assert.ok(order.indexOf('windup') < order.indexOf('breath') && order.indexOf('crouch') < order.indexOf('leap')); assert.equal(types(w).filter(t => t === 'panelBreak').length, types(w).filter(t => t === 'wardenCrouch').length); assert.ok(types(w).includes('floorFreeze'));
});
test('there are always at least four whole panels to stand on', () => { const w = arena(); let low = 8; for (let i = 0; i < 120 * 45; i++) { w.s.p.hp = 5; w.step(i % 300 < 150 ? IN.RIGHT : IN.LEFT); low = Math.min(low, w.s.holes.filter(h => !h).length); } assert.ok(low >= 4 && low < 8, `${low}`); });
test('shots only chip its armour; once that breaks, its core takes damage', () => {
  const w = arena(), b = w.s.boss!; b.st = 'idle'; b.tm = 9; w.s.bullets.push({ id: 9999, x: b.x - 20, y: b.y + 30, vx: 400, vy: 0, own: true, dmg: 5, life: 1, grav: false }); run(w, 0.2); assert.equal(w.s.boss!.hp, 350); assert.equal(w.s.boss!.armor, ARMOR[0] - 5); w.s.boss!.armor = 0; run(w, 0.05); assert.equal(w.s.boss!.st, 'stun'); assert.ok(types(w).includes('armorBreak'));
  w.s.bullets.push({ id: 9998, x: w.s.boss!.x - 20, y: w.s.boss!.y + 30, vx: 400, vy: 0, own: true, dmg: 5, life: 1, grav: false }); run(w, 0.2); assert.equal(w.s.boss!.hp, 345); until(w, () => w.s.boss!.st === 'idle', 8); assert.equal(w.s.boss!.armor, ARMOR[0]);
});
test('a landing hurts for 2, and shows where it will land at least 1.3 seconds before', () => { const w = arena(); w.s.p.inv = 99; assert.ok(until(w, () => w.s.boss!.st === 'crouch', 12)); const n = w.s.n, x = w.s.boss!.tx; w.s.p.x = x - 6; w.s.p.vx = 0; w.s.p.hp = 5; w.s.p.inv = 1.2; assert.ok(until(w, () => w.s.p.hp < 5, 4)); assert.equal(w.s.p.hp, 3); assert.ok(w.s.n - n > 1.3 * 120, `${(w.s.n - n) / 120}`); });
test('a crate on a panel falls into the water when the panel breaks', () => { const w = arena({}, true), c = w.props!.list.find(p => p.kind === 'crate' && p.body.position.x > w.level.boss!.x0)!, i = Math.floor((c.body.position.x - w.level.boss!.x0) / PANEL); w.s.holes[i] = true; w.props!.setIce(w.s.walls, w.s.holes); run(w, 0.6); assert.ok(types(w).includes('plop')); });
test('the avalanche buries a robot that stands still, and Stage 3 levels stay clear of it at the beacons', () => { const l: Partial<LevelData> = { cavein: { trigger: 60, x0: 0, x1: 700, speed: 90, snow: true } }, w = room(l); run(w, 3); assert.equal(w.s.status, 'dead'); const d = load('3-8'); assert.ok(d.checks.every(c => c.x < d.cavein!.x0 + 90 || c.x > d.cavein!.x1)); });
