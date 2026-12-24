import test from 'node:test';
import assert from 'node:assert/strict';
import { IN, spareHealth } from '../src/sim/constants.ts';
import { World } from '../src/sim/world.ts';
import { BASE_LOADOUT } from '../src/sim/types.ts';
import { IDS, load, room, run, types } from './helpers.ts';

test('the robot starts with 5 health and extra health adds 1, even mid-level', () => {
  const w = room(); assert.equal(w.s.p.hp, 5);
  w.setLoadout({ ...BASE_LOADOUT, health: 1 }); assert.equal(w.s.p.hp, 6);
});
test('one basic shot does 5 damage', () => {
  const w = room({ enemies: [{ kind: 'turret', x: 300, y: 145, dir: 1 }] });
  w.step(IN.FIRE); run(w, 1); assert.equal(w.s.enemies[0].hp, 5);
  w.step(IN.FIRE); run(w, 1); assert.equal(w.s.enemies.length, 0);
});
test('an enemy shot does 1 damage, and protection follows a hit', () => {
  const w = room({ enemies: [{ kind: 'turret', x: 240, y: 145, dir: -1 }] });
  run(w, 2.6); assert.equal(w.s.p.hp, 4);
});
test('falling in a pit ends the attempt', () => {
  const w = room({}, {}, false, g => { for (let y = 10; y < 14; y++) for (let x = 7; x < 20; x++) g[y][x] = '.'; });
  run(w, 3, IN.RIGHT); assert.equal(w.s.status, 'dead'); assert.ok(types(w).includes('die'));
});
test('holding jump goes higher than tapping it', () => {
  const peak = (hold: number) => { const w = room(); run(w, 0.1); let top = 999; for (let i = 0; i < 120; i++) { w.step(i < hold ? IN.JUMP : 0); top = Math.min(top, w.s.p.y); } return 140 - top; };
  const hi = peak(100), lo = peak(6);
  assert.ok(hi > 60 && hi < 72, `full jump ${hi}`); assert.ok(lo < hi * 0.55, `tap ${lo}`);
});
test('a moving platform carries the robot', () => {
  const w = room({ plats: [{ x: 60, y: 158, w: 64, dx: 200, dy: 0, period: 4, phase: 0, kind: 'line' }], spawn: { x: 90, y: 157 } });
  run(w, 2); assert.ok(w.s.p.x > 270, `x ${w.s.p.x}`);
});
test('coins already collected stay collected', () => {
  const l = { ...room().level, coins: [{ x: 120, y: 150 }] };
  const w = new World(l, BASE_LOADOUT, [true], false);
  run(w, 1, IN.RIGHT); assert.ok(!types(w).includes('coin'));
  const v = new World(l, BASE_LOADOUT, [], false);
  run(v, 1, IN.RIGHT); assert.equal(types(v).filter(t => t === 'coin').length, 1);
});
test('dash and hover work only once bought', () => {
  const a = room(), b = room({}, { dash: true });
  a.step(IN.DASH); b.step(IN.DASH); assert.equal(a.s.p.dash, 0); assert.ok(b.s.p.dash > 0);
  const fall = (hover: boolean) => { const w = room({ spawn: { x: 80, y: 60 } }, { hover }); let n = 0; while (!w.s.p.ground && n < 600) { w.step(IN.JUMP); n++; } return n; };
  assert.ok(fall(true) > fall(false) * 1.5);
});
test('crates never trap the robot, even stacked against a wall', () => {
  const props = [0, 1, 2].flatMap(up => [0, 1].map(i => ({ kind: 'crate' as const, x: 200 + i * 16, y: 152 - up * 16 })));
  const w = room({ props }, {}, true, g => { for (let y = 5; y < 10; y++) g[y][14] = g[y][20] = '#'; g[5][14] = g[6][14] = g[7][14] = g[8][14] = g[9][14] = '.'; g[8][20] = g[7][20] = g[6][20] = g[5][20] = '.'; });
  let jumpy = 0; for (let i = 0; i < 1200; i++) w.step(IN.RIGHT | ((jumpy++ % 90) < 40 ? IN.JUMP : 0));
  assert.ok(w.s.p.x > 400, `x ${w.s.p.x}`);
});
test('shots break crates and set off fuel barrels', () => {
  const w = room({ props: [{ kind: 'crate', x: 160, y: 152 }, { kind: 'fuel', x: 400, y: 152 }] }, {}, true);
  run(w, 3, IN.FIRE); assert.ok(types(w).includes('crateBreak'));
  w.s.p.x = 260; run(w, 3, IN.FIRE); assert.ok(types(w).includes('fuelBoom'));
});
test('the boss is armored until it hits a wall, and its charge does 2 damage', () => {
  const w = new World(load('1-10'), BASE_LOADOUT, [], false), b = w.s.boss!;
  w.s.p.x = w.level.boss!.trigger + 20; w.s.p.y = 18 * 16 - 20;
  run(w, 2.2); w.s.p.x = b.x - 120; w.s.p.dir = 1; const hp = b.hp;
  run(w, 0.8, IN.FIRE); assert.ok(types(w).includes('tink')); assert.equal(b.hp, hp);
  const before = w.s.p.hp; let took = 0; for (let i = 0; i < 1200 && !took; i++) { w.step(0); if (w.s.p.hp < before) took = before - w.s.p.hp; }
  assert.equal(took, 2);
});
test('every level has 5 coins, a floor under the start and exit, and no route on props', () => {
  for (const id of IDS) {
    const l = load(id); assert.equal(l.coins.length, 5, id); assert.equal(l.rows.length, l.h); assert.ok(l.rows.every(r => r.length === l.w));
    for (const p of [l.spawn, l.exit]) assert.ok('#M'.includes(l.rows[p.y / 16][Math.floor(p.x / 16)]), id);
    for (const c of l.coins) assert.equal(l.rows[Math.floor(c.y / 16)][Math.floor(c.x / 16)], '.', `${id} coin in rock`);
    for (const e of l.enemies) assert.ok(!'#M'.includes(l.rows[Math.floor((e.y + (e.kind === 'spider' ? 2 : -2)) / 16)][Math.floor(e.x / 16)]), `${id} ${e.kind} in rock at ${Math.floor(e.x / 16)}`);
    for (const p of l.props) assert.equal(l.rows[Math.floor(p.y / 16)][Math.floor(p.x / 16)], '.', `${id} ${p.kind} in rock at ${Math.floor(p.x / 16)}`);
  }
});
test('failing often at one beacon earns one and then two extra health, never more', () => {
  assert.deepEqual([0, 3, 4, 7, 8, 50].map(spareHealth), [0, 0, 1, 1, 2, 2]);
});
