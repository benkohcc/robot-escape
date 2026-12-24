/**
 * Plays a level with every crate, barrel and piece of debris active, replanning whenever they change the course of events.
 * Finishing shows that loose objects never block the way.
 * Long levels can be split: playthrough.ts <id> <from second> <to tile>, starting from the recorded solution.
 */
import { readFileSync } from 'node:fs';
import { World } from '../src/sim/world.ts';
import { BASE_LOADOUT } from '../src/sim/types.ts';
import { advance, readLevel, search, VIA } from './solve.ts';
const id = process.argv[2] ?? '1-1', level = readLevel(id), w = new World(level, { ...BASE_LOADOUT }, [], true), start = Date.now();
const skip = Number(process.argv[3] ?? 0), until = Number(process.argv[4] ?? 1e9);
if (skip) { const r = JSON.parse(readFileSync(new URL(`../tests/runs/${id}.json`, import.meta.url), 'utf8')), g = new World(level, { ...BASE_LOADOUT }, [], false, true); for (const a of r.inputs.slice(0, skip * 10)) for (let i = 0; i < r.chunk; i++) g.step(a); w.restore(g.s); }
const via = VIA[id] ?? [];
let step = skip ? via.length : 0, plans = 0, still = 0, worst = 0, ms = 0;
while (w.s.status === 'play' && w.s.p.x / 16 < until && w.time < 240 && Date.now() - start < 100000) {
  const from = w.snapshot(), plan = search(level, from, { width: Number(process.env.WIDTH ?? 45), horizon: 40, step }); plans++;
  if (!plan) { w.step(8); if (++still > 400) break; continue; }
  // The plan's own prediction, to notice when a loose object changes something
  const ghost = new World(level, { ...BASE_LOADOUT }, [], false, true); ghost.restore(from);
  for (const a of plan.inputs.slice(0, plan.won ? undefined : 12)) {
    for (let i = 0; i < 12 && w.s.status === 'play'; i++) { const t0 = performance.now(); w.step(a); const d = performance.now() - t0; ms += d; worst = Math.max(worst, d); ghost.step(a); }
    step = advance(level, step, w.s);
    if (w.s.status !== 'play' || Math.abs(w.s.p.x - ghost.s.p.x) > 3 || Math.abs(w.s.p.y - ghost.s.p.y) > 3 || w.s.p.hp !== ghost.s.p.hp || w.s.enemies.length !== ghost.s.enemies.length) break;
  }
}
console.log(id, w.s.status.toUpperCase(), `at ${w.time.toFixed(1)}s, tile ${Math.round(w.s.p.x / 16)},${Math.round(w.s.p.y / 16)}, health ${w.s.p.hp}, coins ${w.s.coins.filter(Boolean).length}/5, ${plans} plans, avg step ${(ms / w.s.n * 1000).toFixed(0)}us, worst ${worst.toFixed(1)}ms, took ${((Date.now() - start) / 1000).toFixed(0)}s`);
process.exit(w.s.status === 'won' || (w.s.status === 'play' && w.s.p.x / 16 >= until) ? 0 : 1);
