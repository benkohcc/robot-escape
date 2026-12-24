import type { EnemyKind, LevelData } from '../src/sim/types.ts';
import { LevelKit } from './level-kit.ts';
const L = 4, SPAN = 36, RISE = 8;

/**
 * Lays out a level that climbs a tower. The way runs along one deck, up at its far end, and back along the next.
 * Columns on a deck count from 0 where the robot arrives to 35 at the far side, whichever way the deck runs.
 */
export class Tower extends LevelKit {
  dir: 1 | -1 = 1; y: number;
  /** The way through, for the automated player: [coins held, column, row]. */
  route: [number, number, number][] = [];
  constructor(meta: Pick<LevelData, 'id' | 'stage' | 'level' | 'name' | 'theme' | 'tension' | 'par'>, readonly decks: number) {
    super(44, decks * RISE + 17, meta); this.y = this.h - 6; this.d.climb = true;
    this.fill(2, 0, 3, this.h - 1, 'M').fill(40, 0, 41, this.h - 1, 'M').fill(0, this.y, 43, this.h - 1);
    // The start is a small shelter
    this.fill(4, this.y - 7, 14, this.y - 7, 'M').spawn(7, this.y).deco('pod', 5, this.y).deco('light', 9, this.y - 6);
  }
  at(u: number) { return this.dir > 0 ? L + u : L + SPAN - 1 - u; }
  private both(u0: number, u1: number): [number, number] { const a = this.at(u0), b = this.at(u1); return a < b ? [a, b] : [b, a]; }
  via(u: number, y = this.y) { this.route.push([this.d.coins.length, this.at(u), y - 1]); return this; }
  /** The way up to the next deck. */
  up(how: 'steps' | 'lift' | 'spring' | 'slabs', period = 4.4, phase = 0) {
    const y = this.y, top = y - RISE; this.via(29); this.fill(L, top, L + SPAN - 1, top, 'M'); const [a, b] = this.both(32, 35); this.plank(a, b, top);
    const [c, d] = this.both(30, 32), [e, f] = this.both(33, 35);
    if (how === 'steps') this.plank(c, d, y - 3).plank(e, f, y - 6);
    else if (how === 'slabs') this.crumble(c, y - 3).crumble(e, y - 6);
    else if (how === 'lift') this.plat(e, y - 1, 3, 0, 1 - RISE, period, phase); else { this.spring(this.at(33), y); this.d.springs.at(-1)!.v = 560; }
    this.y = top; this.dir = -this.dir as 1 | -1; this.via(5); this.deco('light', this.at(12), y - RISE + 1 + RISE * 0).deco('light', this.at(24), top + 1); return this;
  }
  enemy(kind: EnemyKind, u: number, up = 0) { return this.foe(kind, this.at(u), this.y - up, -this.dir as 1 | -1); }
  gold(u: number, up = 3) { return this.coin(this.at(u), this.y - up); }
  /** An opening in the deck. Falling through it costs the way back up. */
  hole(u0: number, u1: number) { const [a, b] = this.both(u0, u1); return this.fill(a, this.y, b, this.y, '.'); }
  bar(u: number, period = 2.8, phase = 0, on = 1.2) { return this.beamV(this.at(u), this.y - RISE + 1, this.y, period, phase, on); }
  live(u0: number, u1: number, period = 3, phase = 0, on = 1.1) { const [a, b] = this.both(u0, u1); return this.zap(a, b, this.y, period, phase, on); }
  shut(u: number, su: number, up: number, hold = 3) { return this.steel(this.at(u), this.y - RISE + 1, this.y - 1, this.at(su), this.y - up, hold); }
  box(u: number, up = 0) { return up ? this.ledge(this.at(u), this.y - up) : this.secret(this.at(u), this.y); }
  drop(u: number, period = 3.4, phase = 0) { return this.cargo(this.at(u), this.y - RISE + 1, this.y, period, phase); }
  beacon(u = 8) { return this.check(this.at(u), this.y); }
  tip(id: string, u: number) { return this.hint(id, this.at(u), this.y); }
  thing(kind: string, u: number, up = 0) { return this.deco(kind, this.at(u), this.y - up); }
  /** The fire starts below the current deck when the robot reaches it, and dies down n decks higher. */
  fire(n: number, speed: number) { const y = this.y * 16; this.d.surges.push({ trigger: y, y0: y + 10 * 16, y1: y - (n * RISE - 2) * 16, speed }); return this; }
  finish(u = 26) { this.exit(this.at(u), this.y); return this; }
}
