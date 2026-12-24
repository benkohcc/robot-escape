/**
 * Proves that every secret coin can be won with the starting robot, with all loose objects tumbling:
 * reach the box, break it, catch the coin, and get back on the way to the exit.
 * Follows the recorded solution until just before the box, then plans the detour.
 * Also saves the detour's inputs, which the tests replay.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { World } from '../src/sim/world.ts';
import { BASE_LOADOUT, type SimState } from '../src/sim/types.ts';
import { advance, readLevel, search } from './solve.ts';

const id = process.argv[2] ?? '1-1', level = readLevel(id), run = JSON.parse(readFileSync(new URL(`../tests/runs/${id}.json`, import.meta.url), 'utf8')) as { chunk: number; inputs: number[] };
const quiet = () => new World(level, { ...BASE_LOADOUT }, [], false, true), detours: { from: number; inputs: number[] }[] = [];
let bad = 0;
level.secrets.forEach((box, i) => {
  const g = quiet(), leads = [170, 110, 240, 320, 60]; const at: { k: number; s: SimState; step: number }[] = [];
  // In a tower, count back from the moment the route comes closest to the box
  let close = 0, best = 1e9; if (level.climb) { g.restore(quiet().s); run.inputs.forEach((a, k) => { const q = Math.hypot(g.s.p.x - box.x, g.s.p.y - box.y); if (q < best) { best = q; close = k; } for (let j = 0; j < run.chunk; j++) g.step(a); }); }
  for (const lead of leads) { g.restore(quiet().s); let step = 0; for (let k = 0; k < run.inputs.length; k++) { if ((level.climb ? k >= close - lead / 14 : g.s.p.x > box.x - lead) && g.s.p.ground) { at.push({ k, s: g.snapshot(), step }); break; } for (let j = 0; j < run.chunk; j++) g.step(run.inputs[k]); step = advance(level, step, g.s); } }
  let ok = false, why = '';
  for (const { k, s, step: s0 } of at) {
    const plan = search(level, s, { width: 150, horizon: 160, goal: { x: box.x, y: box.y, near: 22 } }); if (!plan?.won) { why = 'cannot reach the box'; continue; }
    // Now for real, with physics
    const w = new World(level, { ...BASE_LOADOUT }, [], true); w.restore(s); w.props!.list.forEach(() => {});
    let back = false, t = 0, step = s0; const home = { x: box.x + 200, y: box.y };
    while (w.s.status === 'play' && t < 60 && !back) {
      const o = w.props!.list.find(q => q.tag === i), got = w.s.secrets[i];
      if (got) { back = level.climb ? w.s.p.y < box.y - 90 || Math.hypot(level.exit.x - w.s.p.x, level.exit.y - w.s.p.y) < 90 : w.s.p.x > home.x || w.s.p.x / 16 > level.w - 30; if (back) break; }
      const from = w.snapshot(), p = o?.body.position ?? box;
      const next = got ? search(level, from, { width: 70, horizon: 30, step }) : search(level, from, { width: 90, horizon: 60, goal: { x: p.x + (o?.kind === 'secret' ? -26 * Math.sign(p.x - w.s.p.x || 1) : 0), y: p.y, near: o?.kind === 'secret' ? 12 : 8 } });
      const face = !got && o?.kind === 'secret' && Math.abs(p.y - w.s.p.y - 10) < 12 && w.s.p.ground ? (p.x > w.s.p.x + 6 ? 2 : 1) : 0;
      const acts = face && Math.abs(p.x - w.s.p.x - 6) < 120 ? [face | 8, 8, 8, 8] : next?.inputs.slice(0, 8) ?? [8];
      for (const a of acts.length ? acts : [8]) { for (let j = 0; j < 12 && w.s.status === 'play'; j++) w.step(a); t += 0.1; step = advance(level, step, w.s); }
    }
    if (w.s.secrets[i] && back) { ok = true; detours[i] = { from: k, inputs: plan.inputs }; console.log(id, `box ${i + 1} at tile ${Math.floor(box.x / 16)}: coin won, back on the way after ${t.toFixed(1)}s, health ${w.s.p.hp}`); break; }
    why = `${w.s.status}, coin ${w.s.secrets[i] ? 'won' : 'not won'}, tile ${Math.round(w.s.p.x / 16)},${Math.round(w.s.p.y / 16)}`;
  }
  if (!ok) { bad++; console.log(id, `box ${i + 1} at tile ${Math.floor(box.x / 16)}: FAILED (${why})`); }
});
if (!bad) writeFileSync(new URL(`../tests/runs/${id}.secrets.json`, import.meta.url), JSON.stringify(detours));
process.exit(bad ? 1 : 0);
