import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { IN } from '../src/sim/constants.ts';
import { World } from '../src/sim/world.ts';
import { BASE_LOADOUT, type Power } from '../src/sim/types.ts';
import { clean, ITEMS, PLAYABLE, Save } from '../src/save.ts';
import { IDS, load, room, run, types } from './helpers.ts';

const box = [{ x: 200, y: 152 }], wear = (power: Power) => ({ power });
const secret = (w: World) => w.props!.list.find(p => p.tag === 0)!;
test('two shots break a secret box, its coin drops out, and catching it counts once', () => {
  const w = room({ secrets: box }, {}, true); w.step(IN.FIRE); run(w, 0.5); assert.equal(secret(w).kind, 'secret'); run(w, 0.8, IN.FIRE); assert.ok(types(w).includes('secretBreak')); assert.equal(secret(w).kind, 'token');
  run(w, 2, IN.RIGHT); assert.deepEqual(w.s.secrets, [true]); assert.equal(types(w).filter(t => t === 'secret').length, 1); assert.equal(secret(w), undefined);
});
test('a secret box is a real object: it falls, can be pushed and can be stood on', () => {
  const w = room({ secrets: [{ x: 130, y: 100 }] }, {}, true); run(w, 1.5); assert.ok(Math.abs(secret(w).body.position.y - 152) < 2); const x = secret(w).body.position.x; run(w, 1, IN.RIGHT); assert.ok(secret(w).body.position.x > x + 30);
  run(w, 1.5); // let it come to rest
  const o = secret(w).body.bounds; w.s.p.x = (o.min.x + o.max.x) / 2 - 6; w.s.p.y = o.min.y - 40; w.s.p.vx = 0; run(w, 1); assert.ok(w.s.p.ground); assert.ok(w.s.p.y + 20 < 150);
});
test('a box that drops from a high ledge smashes open', () => { const w = room({ secrets: [{ x: 300, y: 30 }] }, {}, true); run(w, 1.5); assert.ok(types(w).includes('secretBreak')); });
test('a box or coin lost in a pit comes back in its box', () => {
  const pit = (g: string[][]) => { for (let y = 10; y < 14; y++) for (let x = 14; x < 20; x++) g[y][x] = '.'; };
  const w = room({ secrets: [{ x: 270, y: 152 }] }, {}, true, pit); run(w, 2.5); assert.ok(types(w).includes('secretBack')); assert.equal(w.props!.list.filter(p => p.tag === 0).length, 1); assert.deepEqual(w.s.secrets, [false]);
});
test('secret coins already found do not come back', () => { const l = { ...room().level, secrets: box }, w = new World(l, BASE_LOADOUT, [], true, false, null, [true]); assert.deepEqual(w.s.secrets, [true]); assert.equal(secret(w), undefined); });

test('Lodestone pulls coins in from further away', () => { for (const p of ['', 'magnet'] as Power[]) { const w = room({ coins: [{ x: 130, y: 150 }] }, wear(p)); run(w, 0.2); assert.equal(w.s.coins[0], p === 'magnet'); } });
test('Moonwalker jumps higher and falls slower', () => { const top = (p: Power) => { const w = room({}, wear(p)); run(w, 0.2); let y = 999, n = 0; for (let i = 0; i < 240; i++) { w.step(IN.JUMP); y = Math.min(y, w.s.p.y); if (!w.s.p.ground) n++; } return [140 - y, n]; }; const a = top(''), b = top('moon'); assert.ok(b[0] > a[0] * 1.25, `${a} ${b}`); assert.ok(b[1] > a[1] * 1.2); });
test('Hunter shots curve up to a target a straight shot misses', () => { for (const p of ['', 'homing'] as Power[]) { const w = room({ enemies: [{ kind: 'turret', x: 200, y: 100, dir: -1 }] }, wear(p)); run(w, 0.8, IN.FIRE); assert.equal(types(w).includes('hitEnemy'), p === 'homing'); } });
test('Salvager gains one health for every four robots', () => {
  const w = room({ enemies: [140, 160, 180, 200].map(x => ({ kind: 'mortar' as const, x, y: 160, dir: 1 as const })) }, { power: 'salvage', damage: 1, rapid: 2 }); w.s.p.hp = 2; w.s.p.inv = 99; run(w, 4, IN.FIRE); assert.equal(w.s.enemies.length, 0); assert.equal(w.s.p.hp, 3);
});
test('Phoenix rises once per try, and pits still count', () => {
  const w = room({}, wear('phoenix')); w.hurt(9, 1); assert.equal(w.s.status, 'play'); assert.equal(w.s.p.hp, 3); w.s.p.inv = 0; w.hurt(9, 1); assert.equal(w.s.status, 'dead');
  const v = room({}, wear('phoenix')); v.s.p.y = 14 * 16 + 40; v.step(0); assert.equal(v.s.status, 'dead');
});

test('secret coins and normal coins are separate purses', () => {
  const s = new Save(); s.d.coins = { '1-1': [true, true, true, true, true] }; assert.equal(s.buy('lode'), false); s.d.secrets = { '1-1': [true, true, true], '1-2': [true, false, false] };
  assert.ok(s.buy('lode')); assert.equal(s.balance, 5); assert.equal(s.secretBalance, 1); assert.equal(s.loadout().power, 'magnet'); assert.ok(s.buy('rapid1')); assert.equal(s.secretBalance, 1); s.d.skin = 'scrap'; assert.equal(s.loadout().power, '');
  assert.deepEqual(clean(JSON.parse(JSON.stringify(s.d))), s.d);
});
test('older saves gain an empty secret purse, and unaffordable secret skins are refused', () => { const d = clean({ v: 2, coins: { '1-1': [true, true, true, true, true] }, owned: ['rapid1', 'phoenix'], skin: 'phoenix', best: {}, open: 1 })!; assert.deepEqual(d.secrets, {}); assert.deepEqual(d.owned, ['rapid1']); assert.equal(d.skin, 'scrap'); });
test('the levels hold exactly enough secret coins for every secret skin', () => assert.equal(ITEMS.filter(i => i.group === 'SECRET').reduce((n, i) => n + i.price, 0), PLAYABLE.length * 3));

for (const id of IDS) test(`${id} has three secret boxes that rest on solid ground and can be reached with nothing bought`, () => {
  const l = load(id), read = (f: string) => JSON.parse(readFileSync(new URL(`./runs/${f}.json`, import.meta.url), 'utf8')), r = read(id), detours = read(`${id}.secrets`) as { from: number; inputs: number[] }[];
  assert.equal(l.secrets.length, 3);
  const still = new World(l, BASE_LOADOUT, [], true); l.secrets.forEach((b, i) => { assert.ok('#MI-'.includes(l.rows[(b.y + 8) / 16][Math.floor(b.x / 16)])); const p = still.props!.list.find(q => q.tag === i)!; assert.equal(p.kind, 'secret'); });
  detours.forEach((d, i) => {
    const w = new World(l, { ...BASE_LOADOUT }, [], false, true), b = l.secrets[i]; let near = 999;
    for (const a of [...r.inputs.slice(0, d.from), ...d.inputs]) for (let k = 0; k < r.chunk && w.s.status === 'play'; k++) { w.step(a); near = Math.min(near, Math.hypot(w.s.p.x + 6 - b.x, w.s.p.y + 10 - b.y)); }
    assert.ok(near < 24, `box ${i + 1}: ${near}. Rerun: npm run secrets ${id}`);
  });
});
