/**
 * Proves a level can be finished with the starting robot and nothing bought, collecting every coin.
 * A beam search plays the real game rules (without loose props, which no route may depend on)
 * and saves the winning inputs, which the tests replay.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { BOSSES } from '../src/sim/constants.ts';
import { World } from '../src/sim/world.ts';
import { ROUTES } from './stage4.ts';
import { BASE_LOADOUT, type LevelData, type SimState } from '../src/sim/types.ts';

const CHUNK = 12;
const ACT = [2, 6, 0, 4, 1, 5]; // right, right+jump, wait, jump, left, left+jump
/** Tiles to pass on the way to a coin, where the route first leads away from it: [coins held, x, y]. */
export const VIA: Record<string, [number, number, number][]> = { '1-7': [[1, 115, 20], [1, 121, 17], [1, 125, 15], [1, 122, 12], [2, 116, 9], [2, 122, 8], [2, 125, 8], [2, 128, 8], [2, 130, 8], [2, 135, 8]], ...ROUTES };
/** How many of the route's points lie behind a checkpoint. */
export const passed = (level: LevelData, at: number) => (VIA[level.id] ?? []).filter(v => level.climb ? v[2] * 16 + 16 > level.checks[at].y || v[2] * 16 + 16 === level.checks[at].y && Math.abs(v[1] * 16 - level.checks[at].x) > 27 * 16 : v[1] * 16 < level.checks[at].x).length;
/** Moves on to the next point of the route once the robot stands on this one. */
export const advance = (level: LevelData, step: number, s: SimState) => { const v = VIA[level.id]?.[step]; return v && s.p.ground && Math.abs(v[1] * 16 + 2 - s.p.x) < 26 && Math.abs(v[2] * 16 - 4 - s.p.y) < 14 ? step + 1 : step; };
/** Coins that lie behind a checkpoint. */
export const behind = (level: LevelData, at: number) => level.coins.map(c => level.climb ? c.y > level.checks[at].y : c.x < level.checks[at].x);
interface Node { s: SimState; score: number; prev: Node | null; a: number; step: number }
export interface Plan { inputs: number[]; won: boolean; step: number; last: SimState }

/** Searches ahead from a state. With `horizon`, returns the best plan for that many chunks. */
export function search(level: LevelData, from: SimState, o: { width?: number; horizon?: number; step?: number; log?: boolean; goal?: { x: number; y: number; near: number } } = {}): Plan | null {
  const width = o.width ?? 110, w = new World(level, { ...BASE_LOADOUT }, [], false, true);
  const via = (VIA[level.id] ?? []).map(([got, x, y]) => ({ got, x: x * 16 + 8, y: y * 16 + 6 })), order = level.coins.map((c, i) => ({ ...c, i })).sort((a, b) => level.climb ? a.i - b.i : a.x - b.x);
  const held = (s: SimState) => s.coins.filter(Boolean).length;
  const cold = level.stage === 3, wide = level.boss ? BOSSES[level.boss.kind].w / 2 : 0;
  const score = (s: SimState, step: number): number => {
    if (o.goal) return s.p.hp * 12 - Math.abs(o.goal.x - s.p.x - 6) - Math.abs(o.goal.y - s.p.y - 10) * 1.6;
    const p = s.p, cx = p.x + 6, cy = p.y + 10, got = held(s), boss = s.boss && s.boss.st !== 'dead' ? s.boss : null, v0 = via[step];
    let v = got * 4000 + p.hp * 70 + step * 1500 + s.doors.reduce((n, d) => n + (d > 0 ? 60 : 0), 0), goal: { x: number; y: number } = order.find(c => !s.coins[c.i]) ?? { x: level.exit.x, y: level.exit.y - 10 };
    if (v0 && v0.got === got) goal = v0;
    if (boss && boss.st !== 'sleep' && order.every(c => s.coins[c.i] || c.x > level.boss!.x1)) {
      v += (boss.max - boss.hp) * 30 + (boss.st === 'dying' ? 3000 : 0) + (level.boss!.kind === 'warden' ? (40 - boss.armor) * 20 : 0);
      if (boss.st === 'stun') { const d = boss.x + wide - cx; return v - Math.abs(Math.abs(d) - 70) * 0.3 - (Math.sign(d) === p.dir ? 0 : 20); }
      return v - Math.abs(cx - (level.boss!.x0 + level.boss!.x1) / 2) * 0.1;
    }
    return v + (boss ? 0 : 5000) - Math.abs(goal.x - cx) - Math.abs(goal.y - cy) * 0.6;
  };
  let beam: Node[] = [{ s: from, score: -1e9, prev: null, a: 0, step: o.step ?? 0 }], best = beam[0], bestAt = 0, seen = -1;
  const path = (n: Node, won: boolean): Plan => { const inputs: number[] = []; for (let q: Node | null = n; q?.prev; q = q.prev) inputs.unshift(q.a); return { inputs, won, step: n.step, last: n.s }; };
  for (let depth = 0; depth < (o.horizon ?? 2600); depth++) {
    const cells = new Map<string, Node>();
    for (const node of beam) for (const a of ACT) {
      w.restore(node.s); for (let i = 0; i < CHUNK && w.s.status === 'play'; i++) w.step(a | 8);
      const s = w.s; if (s.status === 'dead') continue;
      const step = advance(level, node.step, s);
      const n: Node = { s, score: score(s, step), prev: node, a: a | 8, step }; if (o.goal ? s.p.ground && Math.hypot(o.goal.x - s.p.x - 6, o.goal.y - s.p.y - 10) < o.goal.near : s.status === 'won') return path(n, true);
      const key = `${Math.round(s.p.x / 10)},${Math.round(s.p.y / 14)},${Math.sign(Math.round(s.p.vy / 120))},${s.p.hp},${s.boss ? s.boss.hp - s.boss.armor / 100 : 0},${step}${s.doors.length ? ',' + s.doors.map(d => Math.ceil(d)).join('') : ''}${cold && s.p.slick ? ',' + Math.round(s.p.vx / 90) : ''}`, old = cells.get(key);
      if (!old || old.score < n.score) { n.s = w.snapshot(); cells.set(key, n); }
    }
    // Part of the beam stays with runs that hold fewer coins, so a greedy grab can't starve the safe routes.
    const all = [...cells.values()].sort((a, b) => b.score - a.score); if (!all.length) return null;
    // Another part stays with runs that have firm footing, so leaps that look close but end in a pit can't crowd them out.
    const top = held(all[0].s); beam = [...new Set([...all.filter(n => held(n.s) === top).slice(0, width), ...all.filter(n => held(n.s) !== top).slice(0, width / 2), ...all.filter(n => n.s.p.ground).slice(0, width / 2)])];
    if (beam[0].score > best.score) { best = beam[0]; bestAt = depth; }
    if (o.log && held(best.s) !== seen) { seen = held(best.s); console.log(level.id, `t=${(depth / 10).toFixed(1)}s tile ${Math.round(best.s.p.x / 16)},${Math.round(best.s.p.y / 16)} hp ${best.s.p.hp} coins ${seen}`); }
    if (!o.horizon && depth - bestAt > 250) { console.log(level.id, 'stuck near tile', Math.round(best.s.p.x / 16), Math.round(best.s.p.y / 16)); return null; }
  }
  return path(beam.find(n => n.s.p.ground) ?? beam[0], false); // a plan that ends on its feet is safer than one in mid-air
}
export const readLevel = (id: string): LevelData => JSON.parse(readFileSync(new URL(`../src/levels/${id}.json`, import.meta.url), 'utf8'));

if (process.argv[1]?.endsWith('solve.ts')) {
  // With a checkpoint number, proves that the rest of the level can be finished from there
  const id = process.argv[2] ?? '1-1', level = readLevel(id), start = Date.now(), at = process.argv[3] === undefined ? null : Number(process.argv[3]);
  const from = at === null ? null : { check: at, time: 0, hits: 0 }, taken = at === null ? [] : behind(level, at);
  const r = search(level, new World(level, { ...BASE_LOADOUT }, taken, false, true, from).s, { width: id === '1-9' ? 200 : 110, log: at === null, step: at === null ? 0 : passed(level, at) });
  if (!r?.won) { console.log(id, at === null ? '' : `from checkpoint ${at + 1}`, 'NOT SOLVED'); process.exit(1); }
  mkdirSync(new URL('../tests/runs/', import.meta.url), { recursive: true }); writeFileSync(new URL(`../tests/runs/${id}${at === null ? '' : `.from${at}`}.json`, import.meta.url), JSON.stringify({ chunk: CHUNK, inputs: r.inputs }));
  console.log(id, at === null ? '' : `from checkpoint ${at + 1}`, `SOLVED in ${(r.inputs.length / 10).toFixed(1)}s of play, health left ${r.last.p.hp}, coins ${r.last.coins.filter(Boolean).length}/5 (searched ${((Date.now() - start) / 1000).toFixed(0)}s)`);
}
