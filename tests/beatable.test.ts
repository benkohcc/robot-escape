import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { World } from '../src/sim/world.ts';
import { BASE_LOADOUT } from '../src/sim/types.ts';
import { IDS, load } from './helpers.ts';

for (const id of IDS) test(`${id} can be finished with nothing bought and all 5 coins`, () => {
  const { chunk, inputs } = JSON.parse(readFileSync(new URL(`./runs/${id}.json`, import.meta.url), 'utf8'));
  const w = new World(load(id), { ...BASE_LOADOUT }, [], false, true);
  for (const i of inputs) for (let k = 0; k < chunk && w.s.status === 'play'; k++) w.step(i);
  assert.equal(w.s.status, 'won', `ended at tile ${Math.round(w.s.p.x / 16)}. Rerun: npm run solve ${id}`);
  assert.ok(w.s.coins.every(Boolean));
});
