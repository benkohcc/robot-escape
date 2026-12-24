import { readFileSync } from 'node:fs';
import { World } from '../src/sim/world.ts';
import { BASE_LOADOUT, type LevelData, type Loadout } from '../src/sim/types.ts';
export const load = (id: string): LevelData => JSON.parse(readFileSync(new URL(`../src/levels/${id}.json`, import.meta.url), 'utf8'));
/** Every level that is played. 4-10 is the ending. */
export const IDS = [1, 2, 3, 4].flatMap(s => Array.from({ length: s === 4 ? 9 : 10 }, (_, i) => `${s}-${i + 1}`));
/** A flat test room, 60 tiles wide with the floor at row 10. */
export function room(extra: Partial<LevelData> = {}, load: Partial<Loadout> = {}, props = false, edit?: (g: string[][]) => void) {
  const g = Array.from({ length: 14 }, (_, y) => Array(60).fill(y >= 10 || y === 0 ? '#' : '.')) as string[][];
  edit?.(g);
  const l: LevelData = { id: 't', stage: 1, level: 1, name: '', theme: 'moss', tension: 0, par: 1, w: 60, h: 14, rows: g.map(r => r.join('')), spawn: { x: 80, y: 160 }, exit: { x: 940, y: 160 }, coins: [], secrets: [], cells: [], enemies: [], plats: [], crumbles: [], props: [], deco: [], hints: [], checks: [], vents: [], chains: [], teeth: [], stamps: [], belts: [], springs: [], sands: [], winds: [], magnets: [], rolls: [], walls: [], pends: [], thaws: [], beams: [], doors: [], zaps: [], blasts: [], falls: [], surges: [], ...extra };
  return new World(l, { ...BASE_LOADOUT, ...load }, [], props);
}
export const run = (w: World, secs: number, input = 0) => { for (let i = 0; i < secs * 120; i++) w.step(input); };
export const types = (w: World) => w.events.map(e => e.type);
