import type { EnemyKind, LevelData, PropKind } from '../src/sim/types.ts';
import { FLOATS } from '../src/sim/constants.ts';
const T = 16;

/** Small drawing kit for laying out levels in tile coordinates. The result is saved as plain JSON. */
export class LevelKit {
  g: string[][];
  d: LevelData;
  constructor(readonly w: number, readonly h: number, meta: Pick<LevelData, 'id' | 'stage' | 'level' | 'name' | 'theme' | 'tension' | 'par'>) {
    this.g = Array.from({ length: h }, () => Array(w).fill('.'));
    this.d = { ...meta, w, h, rows: [], spawn: { x: 0, y: 0 }, exit: { x: 0, y: 0 }, coins: [], cells: [], secrets: [], enemies: [], plats: [], crumbles: [], props: [], deco: [], hints: [], checks: [], vents: [], chains: [], teeth: [], stamps: [], belts: [], springs: [], sands: [], winds: [], magnets: [], rolls: [], walls: [], pends: [], thaws: [], beams: [], doors: [], zaps: [], blasts: [], falls: [], surges: [] };
  }
  /** Inclusive tile rectangle. */
  fill(x0: number, y0: number, x1: number, y1: number, c = '#') {
    for (let y = Math.max(0, y0); y <= Math.min(this.h - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(this.w - 1, x1); x++) this.g[y][x] = c;
    return this;
  }
  ground(x0: number, x1: number, top: number, c = '#') { return this.fill(x0, top, x1, this.h - 1, c); }
  /** Uneven cave roof whose lowest row is about `row`. */
  roof(x0: number, x1: number, row: number, amp = 2, c = '#') {
    for (let x = x0; x <= x1; x++) {
      const n = Math.sin(x * 0.37 + this.d.level) * 0.5 + Math.sin(x * 0.13 + 2) * 0.5;
      this.fill(x, 0, x, Math.max(0, Math.round(row - amp + n * amp)), c);
    }
    return this;
  }
  plank(x0: number, x1: number, y: number) { return this.fill(x0, y, x1, y, '-'); }
  spikes(x0: number, x1: number, y: number) { return this.fill(x0, y, x1, y, '^'); }
  fangs(x0: number, x1: number, y: number) { return this.fill(x0, y, x1, y, 'v'); }
  spawn(x: number, ground: number) { this.d.spawn = { x: x * T + 8, y: ground * T }; return this; }
  exit(x: number, ground: number) { this.d.exit = { x: x * T + 8, y: ground * T }; return this; }
  coin(x: number, y: number) { this.d.coins.push({ x: x * T + 8, y: y * T + 8 }); return this; }
  /** A box with a secret coin, standing on the floor or ledge at row `ground`. */
  secret(x: number, ground: number) { this.d.secrets.push({ x: x * T + 8, y: ground * T - 8 }); return this; }
  /** A ledge of three planks with a secret box in the middle. */
  ledge(x: number, y: number) { return this.plank(x - 1, x + 1, y).secret(x, y); }
  cell(x: number, y: number) { this.d.cells.push({ x: x * T + 8, y: y * T + 8 }); return this; }
  foe(kind: EnemyKind, x: number, ground: number, dir: 1 | -1 = -1) {
    this.d.enemies.push({ kind, x: x * T + 8, y: FLOATS.includes(kind) ? ground * T + 8 : ground * T, dir }); return this;
  }
  /** Moving platform. x, y, w, dx, dy are in tiles. */
  plat(x: number, y: number, w: number, dx: number, dy: number, period: number, phase = 0, kind: 'line' | 'circle' = 'line') {
    this.d.plats.push({ x: x * T, y: y * T, w: w * T, dx: dx * T, dy: dy * T, period, phase, kind }); return this;
  }
  crumble(x: number, y: number, w = 3, ice = false) { this.d.crumbles.push({ x: x * T, y: y * T, w: w * T, ...(ice ? { ice } : {}) }); return this; }
  /** Freezing water in the floor, `depth` rows deep from row `y`. */
  cold(x0: number, x1: number, y: number, depth = 1) { return this.fill(x0, y, x1, y + depth - 1, 'w'); }
  /** A block of ice that shots break, from row y0 down to row y1. */
  iceWall(x: number, y0: number, y1: number, w = 1) { this.d.walls.push({ x: x * T, y: y0 * T, w: w * T, h: (y1 - y0 + 1) * T }); return this; }
  /** A pendulum hanging from row `y` whose bob just clears the floor at row `ground`, swinging `wide` tiles each way. */
  pend(x: number, y: number, ground: number, wide: number, period: number, phase = 0) { this.d.pends.push({ x: x * T + 8, y: y * T, len: (ground - y) * T - 15, wide: wide * T, period, phase }); return this; }
  /** A bridge of ice that melts and freezes over again. */
  thaw(x: number, y: number, w: number, period = 4, on = 2.4, phase = 0) { this.d.thaws.push({ x: x * T, y: y * T, w: w * T, period, on, phase }); return this; }
  /** Like a steam vent, but it blows frost, which also slows the robot. */
  jet(x: number, y: number, len: number, period = 2.6, phase = 0, on = 1.1, dir: 1 | -1 = -1) { this.vent(x, y, len, period, phase, on, dir); this.d.vents.at(-1)!.cold = true; return this; }
  prop(kind: PropKind, x: number, ground: number, up = 0) { this.d.props.push({ kind, x: x * T + 8, y: ground * T - 8 - up * T }); return this; }
  deco(kind: string, x: number, y: number, v = 0) { this.d.deco.push({ kind, x: x * T + 8, y: y * T, v }); return this; }
  hint(id: string, x: number, ground: number) { this.d.hints.push({ id, x: x * T + 8, y: ground * T }); return this; }
  check(x: number, ground: number) { this.d.checks.push({ x: x * T + 8, y: ground * T }); return this; }
  /** Steam from the floor at row `y`, or from a ceiling whose lowest rock row is y - 1 when dir is 1. */
  vent(x: number, y: number, len: number, period = 2.6, phase = 0, on = 1.1, dir: 1 | -1 = -1) { this.d.vents.push({ x: x * T + 8, y: y * T, len: len * T, dir, period, on, phase }); return this; }
  chain(x: number, y: number, links: number, period = 3.2, phase = 0, arms = 1) { this.d.chains.push({ x: x * T + 8, y: y * T + 8, r: links * 12, period, phase, arms }); return this; }
  tooth(x: number, y: number) { this.d.teeth.push({ x: x * T + 8, y: y * T }); return this; }
  /** Crusher `w` tiles wide that reaches from row `y` down to the floor at row `ground`. */
  stamp(x: number, y: number, ground: number, w = 2, period = 3, phase = 0) { this.d.stamps.push({ x: x * T, y: y * T, w: w * T, len: (ground - y) * T, period, phase }); return this; }
  belt(x0: number, x1: number, ground: number, v: number) { this.d.belts.push({ x: x0 * T, y: ground * T, w: (x1 - x0 + 1) * T, v }); return this; }
  /** Toxic waste in the floor, `depth` rows deep from row `y`. */
  acid(x0: number, x1: number, y: number, depth = 1) { return this.fill(x0, y, x1, y + depth - 1, '~'); }
  quicksand(x0: number, x1: number, y: number) { this.fill(x0, y, x1, this.h - 1, '.'); this.d.sands.push({ x: x0 * T, y: y * T, w: (x1 - x0 + 1) * T }); return this; }
  /** Wind between columns x0 and x1, from row y0 to y1. A period of 0 never stops. */
  wind(x0: number, x1: number, y0: number, y1: number, v: number, period = 0, on = 0, phase = 0, storm = false) { this.d.winds.push({ x: x0 * T, y: y0 * T, w: (x1 - x0 + 1) * T, h: (y1 - y0 + 1) * T, v, period, on, phase, storm }); return this; }
  /** A magnet block w tiles wide in row `y`, pulling from up to `len` rows below it. */
  magnet(x: number, y: number, w: number, len: number, period = 3.6, on = 1.8, phase = 0) { this.fill(x, y, x + w - 1, y, 'M'); this.d.magnets.push({ x: x * T, y: (y + 1) * T, w: w * T, len: len * T, period, on, phase }); return this; }
  /** Tires rolling over the floor at row `ground`. A negative speed rolls to the left. */
  tires(x0: number, x1: number, ground: number, v: number, period = 3, phase = 0, hop = 0) { this.d.rolls.push({ x0: x0 * T, x1: x1 * T, y: ground * T, v, period, phase, hop: hop * T }); return this; }
  /** A hook on a cable. x, y is where the platform hangs at rest, `wide` how far it swings each way and `cable` its length. */
  swing(x: number, y: number, w: number, wide: number, cable: number, period: number, phase = 0) { this.d.plats.push({ x: x * T, y: y * T, w: w * T, dx: wide * T, dy: cable * T, period, phase, kind: 'swing' }); return this; }
  /** A laser from a floor or roof emitter. It stands upright in column x from row y0 down to y1. */
  beamV(x: number, y0: number, y1: number, period = 2.8, phase = 0, on = 1.2, slide = 0, trip = 4) { this.d.beams.push({ x: x * T + 8, y: y0 * T, len: (y1 - y0) * T, vert: true, period, on, phase, slide: slide * T, trip }); return this; }
  /** A laser that lies flat between columns x0 and x1, `up` pixels above row y. It can sweep up by `slide` rows and back. */
  beamH(x0: number, x1: number, y: number, up: number, period = 0, phase = 0, on = 1.2, slide = 0, trip = 4) { this.d.beams.push({ x: x0 * T, y: y * T - up, len: (x1 - x0 + 1) * T, vert: false, period, on, phase, slide: -slide * T, trip }); return this; }
  /** A steel door from row y0 down to y1, and the switch that opens it. */
  steel(x: number, y0: number, y1: number, sx: number, sy: number, hold = 3) { this.d.doors.push({ x: x * T, y: y0 * T, h: (y1 - y0 + 1) * T, sx: sx * T + 8, sy: sy * T + 6, hold }); return this; }
  /** Floor from x0 to x1 that carries current now and then. */
  zap(x0: number, x1: number, ground: number, period = 3, phase = 0, on = 1.1) { this.d.zaps.push({ x: x0 * T, y: ground * T, w: (x1 - x0 + 1) * T, period, on, phase }); return this; }
  /** Engine fire `rows` high above the floor at row `ground`. dir 1 blows to the right. */
  engine(x0: number, x1: number, ground: number, rows: number, dir: 1 | -1, period = 5.2, phase = 0, on = 1.4) { this.d.blasts.push({ x: x0 * T, y: (ground - rows) * T, w: (x1 - x0 + 1) * T, h: rows * T, dir, period, on, phase }); return this; }
  cargo(x: number, y0: number, y1: number, period = 3.4, phase = 0) { this.d.falls.push({ x: x * T + 8, y0: y0 * T, y1: y1 * T, period, phase }); return this; }
  spring(x: number, ground: number) { this.d.springs.push({ x: x * T + 8, y: ground * T }); return this; }
  cavein(trigger: number, x0: number, x1: number, speed: number, snow = false) { this.d.cavein = { trigger: trigger * T, x0: x0 * T, x1: x1 * T, speed, ...(snow ? { snow } : {}) }; return this; }
  done(): LevelData { this.d.rows = this.g.map(r => r.join('')); return this.d; }
}
