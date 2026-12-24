import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { IN } from '../src/sim/constants.ts';
import { World } from '../src/sim/world.ts';
import { BASE_LOADOUT } from '../src/sim/types.ts';
import { IDS, load, room, run, types } from './helpers.ts';

test('a beacon saves the place, restores health, and a retry starts there with the clock running', () => {
  const l = { ...room().level, checks: [{ x: 300, y: 160 }] }, w = new World(l, BASE_LOADOUT, [], false);
  w.s.p.hp = 2; run(w, 2, IN.RIGHT); assert.equal(w.s.check, 0); assert.equal(w.s.p.hp, 5); assert.equal(types(w).filter(t => t === 'check').length, 1);
  const r = new World(l, BASE_LOADOUT, [], false, true, { check: 0, time: 42, hits: 3 });
  assert.ok(Math.abs(r.s.p.x + 6 - 300) < 1); assert.equal(r.s.p.hp, 5); assert.equal(r.s.hits, 3); assert.equal(r.s.check, 0); assert.ok(r.time >= 42);
});
test('a lit beacon stops enemy shots, and one that is not lit does not', () => {
  for (const check of [0, -1]) { const w = new World({ ...room().level, checks: [{ x: 300, y: 160 }], enemies: [{ kind: 'guard', x: 420, y: 160, dir: -1 }] }, BASE_LOADOUT, [], false, true, check < 0 ? null : { check, time: 0, hits: 0 }); w.s.p.x = 294; w.s.p.y = 139; if (check < 0) w.level.checks.length = 0; run(w, 3); assert.equal(w.s.p.hp < 5, check < 0); }
});
for (const id of IDS) {
  const l = load(id);
  test(`${id} has spaced-out checkpoints on solid, safe ground`, () => {
    assert.ok(l.checks.length >= (l.boss ? 1 : 2));
    l.checks.forEach((c, i) => { assert.equal(l.rows[c.y / 16][Math.floor(c.x / 16)].replace('M', '#'), '#'); if (i) assert.ok(l.climb ? c.y < l.checks[i - 1].y - 20 * 16 : c.x > l.checks[i - 1].x + 60 * 16); });
    // Standing still there for a while never hurts
    l.checks.forEach((_, i) => { const w = new World(l, BASE_LOADOUT, [], false, true, { check: i, time: 0, hits: 0 }); run(w, 4); assert.equal(w.s.p.hp, 5, `checkpoint ${i + 1}`); });
  });
  l.checks.forEach((c, i) => test(`${id} can be finished from checkpoint ${i + 1} with nothing bought`, () => {
    const f = new URL(`./runs/${id}.from${i}.json`, import.meta.url); assert.ok(existsSync(f), `Run: npm run solve ${id} ${i}`);
    const { chunk, inputs } = JSON.parse(readFileSync(f, 'utf8')), w = new World(l, { ...BASE_LOADOUT }, l.coins.map(k => l.climb ? k.y > c.y : k.x < c.x), false, true, { check: i, time: 0, hits: 0 });
    for (const a of inputs) for (let k = 0; k < chunk && w.s.status === 'play'; k++) w.step(a); assert.equal(w.s.status, 'won');
  }));
}
