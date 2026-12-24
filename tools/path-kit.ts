import type { EnemyKind, LevelData } from '../src/sim/types.ts';
import { LevelKit } from './level-kit.ts';
import { rng } from '../src/art/px.ts';

/**
 * Lays a level out from left to right. `x` is the next free column and `y` the row of the floor's surface.
 * The roof follows the floor, and lamps and plants are added at the end.
 */
export class Path extends LevelKit {
  x = 0;
  /** Open rows between floor and roof. */
  clear = 11;
  mat = '#';
  private open = false; private skies: boolean[] = [];
  private air: number[] = []; private skin: string[] = []; private hung: [string, ...number[]][] = [];
  constructor(meta: Pick<LevelData, 'id' | 'stage' | 'level' | 'name' | 'theme' | 'tension' | 'par'>, public y = 20, private plants: string[] = ['fern', 'shroom']) { super(640, 32, meta); }
  private span(n: number) { const s = this.x; for (let i = 0; i < n; i++) { this.air.push(this.y - this.clear); this.skin.push(this.mat); this.skies.push(this.open); } this.x += n; return s; }
  /** Adds n columns of floor and returns the first. */
  floor(n: number) { const s = this.span(n); this.ground(s, s + n - 1, this.y, this.mat); return s; }
  gap(n: number) { return this.span(n); }
  up(n: number) { this.y -= n; return this; }
  down(n: number) { this.y += n; return this; }
  cave() { this.mat = '#'; return this; }
  hall() { this.mat = 'M'; return this; }
  /** From here on the path is out in the open, or under a roof again. */
  sky() { this.open = true; this.mat = '#'; return this; }
  roofed(clear = this.clear) { this.open = false; this.clear = clear; return this; }
  start() {
    const c = this.clear; this.clear = 7; this.span(4); this.fill(0, 0, 3, 31); const s = this.floor(13); this.clear = c;
    this.spawn(s + 4, this.y).deco('pod', s + 2, this.y); return s;
  }
  finish() {
    const c = this.clear; this.clear = 7; this.open = false; this.cave(); const s = this.floor(22); this.clear = c; this.exit(s + 12, this.y); this.span(6); this.fill(s + 18, 0, s + 27, 31); return s;
  }
  /** A safe stretch with a checkpoint in the middle. */
  rest() { const s = this.floor(9); this.check(s + 4, this.y); return s; }
  /** A platform that crosses a pit of w tiles. */
  ride(w: number, period = 5.5, pw = 4, phase = 0) { const s = this.gap(w); this.plat(s, this.y, pw, w - pw - 2, 0, period, phase); return s; }
  /** A platform that climbs to a ledge n tiles higher. */
  lift(n: number, period = 4.6, phase = 0) { const s = this.gap(5); this.air.fill(this.y - n - this.clear, s, s + 5); this.plat(s + 1, this.y, 3, 0, -n, period, phase); this.up(n); return s; }
  /** Toxic waste n tiles wide, level with the floor. */
  pool(n: number, depth = 1) { const s = this.floor(n); this.acid(s, s + n - 1, this.y, depth); return s; }
  /** Slippery ice, n tiles wide. */
  ice(n: number) { const s = this.floor(n); this.fill(s, this.y, s + n - 1, this.y, 'I'); return s; }
  /** Freezing water, level with the floor. */
  water(n: number, depth = 1) { const s = this.floor(n); this.cold(s, s + n - 1, this.y, depth); return s; }
  /** n slabs of thin ice over water, each `rise` rows higher than the last. */
  thin(n: number, rise = 0) { const s = this.x, y = this.y; for (let i = 0; i < n; i++) { this.water(i ? 5 : 6, 2); this.crumble(s + 1 + i * 5, y - i * rise, 3, true); } this.up((n - 1) * rise); return s; }
  /** n bridges of ice over a pit. Each is there while the next one forms. */
  bridges(n: number, period = 4, on = 2.5, step = 0.75) { const s = this.gap(n * 5 + 1); for (let i = 0; i < n; i++) this.thaw(s + 1 + i * 5, this.y, 4, period, on, ((n - i) * step / period) % 1); return s; }
  sinkhole(n: number) { const s = this.gap(n); this.quicksand(s, s + n - 1, this.y); return s; }
  /** A magnet that lifts the robot up a wall n tiles high. */
  hoist(n: number, period = 3.6, phase = 0) { const s = this.floor(7); this.magnet(s + 2, this.y - n - 4, 5, n + 3, period, 1.7, phase); this.up(n); return s; }
  /** n crumbling slabs, each `rise` rows higher than the last. */
  slabs(n: number, rise = 0) { const s = this.x; for (let i = 0; i < n; i++) { if (i) this.up(rise); this.gap(i ? 5 : 6); this.crumble(s + 1 + i * 5, this.y); } return s; }
  /** A secret box on a ledge above the floor. Two steps up needs a jump from a lower ledge on its left. */
  nook(x: number, steps: 1 | 2 = 1) { if (steps === 2) this.plank(x - 5, x - 3, this.y - 3); this.ledge(x, this.y - 3 * steps); return this; }
  wheel(period = 5, phase = 0) { const s = this.gap(12); this.plat(s + 4.5, this.y - 1, 3, 3, 3, period, phase, 'circle'); return s; }
  // These hang from the roof, whose exact height is only known at the end
  drop(x: number) { this.hung.push(['tooth', x, 0, 0, 0]); return this; }
  spider(x: number) { this.hung.push(['spider', x, 0, 0, 0]); return this; }
  crush(x: number, w = 2, period = 3, phase = 0) { this.hung.push(['stamp', x, w, period, phase]); return this; }
  /** Steam that fills the whole passage from above. */
  shower(x: number, period = 2.8, phase = 0, on = 1.2) { this.hung.push(['steam', x, period, phase, on]); return this; }
  /** A wall of ice across the way: up to the roof, or `h` rows high under open sky. */
  wall(x: number, h = 6) { this.hung.push(['wall', x, h, 0, 0]); return this; }
  /** An upright laser across the whole passage. */
  laser(x: number, period = 2.8, phase = 0, on = 1.2) { this.hung.push(['beam', x, period, phase, on]); return this; }
  /** A steel door across the way, and its switch at sx, sy. */
  door(x: number, sx: number, sy: number, hold = 3, h = 7) { this.hung.push(['door', x, h, sx, sy, hold]); return this; }
  load(x: number, period = 3.4, phase = 0) { this.hung.push(['cargo', x, period, phase, 0]); return this; }
  /** A trench under a rocket engine, n tiles long, with dips in the floor to shelter in. */
  trench(n: number, dir: 1 | -1, period = 5.2, phase = 0, every = 12) { const s = this.floor(n); for (let x = s + 5; x < s + n - 5; x += every) this.fill(x, this.y, x + 3, this.y + 1, '.'); this.engine(s + 1, s + n - 2, this.y, 5, dir, period, phase); return s; }
  bob(x: number, wide = 3, period = 3, phase = 0) { this.hung.push(['pend', x, wide, period, phase]); return this; }
  /** Frost that fills the whole passage from above. */
  frost(x: number, period = 2.8, phase = 0, on = 1.2) { this.hung.push(['frost', x, period, phase, on]); return this; }
  override done(): LevelData {
    // Out in the open, a roof is a slab rather than solid rock up to the sky
    const w = this.x, roof: number[] = [], outside = this.skies.some(Boolean);
    for (let x = 0; x < w; x++) {
      let m = 99; for (let i = -4; i <= 4; i++) if (!this.skies[x + i]) m = Math.min(m, this.air[x + i] ?? 99);
      const flat = this.skin[x] === 'M' || this.hung.some(h => h[0] !== 'tooth' && h[0] !== 'spider' && x >= h[1] - 1 && x <= h[1] + 2);
      if (this.skies[x]) { roof.push(0); continue; }
      roof.push(Math.max(1, m - (flat ? 0 : Math.round(1 + Math.sin(x * 0.37 + this.d.level) * 0.6 + Math.sin(x * 0.13 + 2) * 0.6))));
    }
    for (let x = 0; x < w; x++) for (let y = outside && x > 3 && x < w - 10 ? Math.max(0, roof[x] - 5) : 0; y < roof[x]; y++) if (this.g[y][x] === '.') this.g[y][x] = this.skin[x];
    const land = (x: number, from: number) => { let y = from; while (y < this.h - 1 && !'#MI'.includes(this.g[y][x])) y++; return y; };
    for (const [k, x, a, b, c, e] of this.hung) {
      if (k === 'tooth') this.tooth(x, roof[x]); else if (k === 'spider') this.foe('spider', x, roof[x]);
      else if (k === 'stamp') this.stamp(x, roof[x], land(x, roof[x]), a, b, c); else if (k === 'wall') { const g = land(x, roof[x]); this.iceWall(x, roof[x] || g - a, g - 1); }
      else if (k === 'pend') { const g = land(x, roof[x]); this.pend(x, roof[x] || g - 9, g, a, b, c); if (!roof[x]) this.deco('gantry', x, g - 9); }
      else if (k === 'beam') { const g = land(x, roof[x]); this.beamV(x, roof[x] || g - 7, g, a, b, c); } else if (k === 'cargo') { const g = land(x, roof[x]); this.cargo(x, roof[x] || g - 13, g, a, b); }
      else if (k === 'door') { const g = land(x, roof[x]); this.steel(x, roof[x] || g - a, g - 1, b, c, e); }
      else if (k === 'frost') this.jet(x, roof[x], land(x, roof[x]) - roof[x], a, b, c, 1); else this.vent(x, roof[x], land(x, roof[x]) - roof[x], a, b, c, 1);
    }
    // Lamps and plants
    const r = rng(this.d.level * 31), d = this.d, busy = (x: number, n: number) => [...d.vents, ...d.springs, ...d.secrets, ...d.checks, ...d.teeth, d.exit, d.spawn, ...d.props, ...d.chains, ...d.beams, ...d.falls, ...d.doors, ...d.doors.map(q => ({ x: q.sx })), ...d.sands.flatMap(q => Array.from({ length: q.w / 16 }, (_, i) => ({ x: q.x + i * 16 }))), ...d.enemies.filter(e => e.kind === 'leaper'), ...d.deco.filter(q => q.y > 0)].some(q => Math.abs(q.x / 16 - x) < n) || d.stamps.some(q => x * 16 > q.x - 32 && x * 16 < q.x + q.w + 32) || d.zaps.some(q => x * 16 > q.x - 16 && x * 16 < q.x + q.w + 16) || d.blasts.some(q => x * 16 > q.x && x * 16 < q.x + q.w) || d.belts.some(q => x * 16 > q.x - 16 && x * 16 < q.x + q.w + 16);
    const hangs = this.hung.map(h => h[1]); let last = -9;
    for (let x = 5; x < w - 8; x++) if (roof[x] && x - last >= 13 && !hangs.some(h => Math.abs(h - x) < 3) && !(this.g[roof[x] + 1][x] !== '.')) { this.deco(this.skin[x] === 'M' ? 'light' : 'lamp', x, roof[x]); last = x; }
    for (let x = 6; x < w - 8; x++) { const y = land(x, roof[x]); if (y < this.h - 1 && this.g[y][x] === '#' && this.g[y - 1][x] === '.' && this.g[y][x - 1] === '#' && this.g[y][x + 1] === '#' && this.g[y - 1][x + 1] === '.' && this.g[y - 1][x - 1] === '.' && r() < 0.14 && !busy(x, 2.5)) this.deco(this.plants[Math.floor(r() * this.plants.length)], x, y); }
    // From Stage 2 on, a repair cell on clear ground in the middle of the longest stretch without a beacon
    if (d.stage > 1 && !d.cells.length) {
      const stops = [d.spawn.x, ...d.checks.map(c => c.x), d.exit.x].map(q => q / 16), legs = stops.slice(1).map((q, i) => ({ mid: Math.round((q + stops[i]) / 2), len: q - stops[i] })).sort((a, b) => b.len - a.len), fits = (x: number) => { const y = land(x, roof[x]); return y < this.h - 1 && [-1, 0, 1].every(k => land(x + k, roof[x + k]) === y && this.g[y - 1][x + k] === '.' && this.g[y][x + k] !== 'I') && !busy(x, 3) && !d.enemies.some(e => Math.abs(e.x / 16 - x) < 4) && !d.coins.some(e => Math.abs(e.x / 16 - x) < 2); };
      find: for (const g of legs) for (let k = 0; k < g.len / 2 - 8; k++) { const x = [g.mid + k, g.mid - k].find(fits); if (x) { this.cell(x, land(x, roof[x]) - 1); break find; } }
    }
    this.g = this.g.map(q => q.slice(0, w)); d.w = w; (this as { w: number }).w = w;
    return super.done();
  }
}
export type { EnemyKind };
