import { ARMOR, BOB, BOSSES, BREATH, CARGO, DT, ENEMY, FLAME, FLOATS, IN, MEND, PANEL, PLAYER as P, SALVAGE, SHELTER, STRIKE, TICK_BLAST, TILE, WALL_HP } from './constants.ts';
import { PropSim } from './props.ts';
import type { BeamDef, BlastDef, BossState, Bullet, EnemyState, FallDef, LevelData, Loadout, MagnetDef, PendDef, PlatDef, PlayerState, Resume, Rock, RollDef, SimEvent, SimState, StampDef, ThawDef, VentDef, WindDef, ZapDef } from './types.ts';

const approach = (v: number, to: number, by: number) => (v < to ? Math.min(to, v + by) : Math.max(to, v - by));
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
interface Box { x: number; y: number; w: number; h: number }
const hit = (a: Box, b: Box) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

export function platAt(d: PlatDef, t: number) {
  const a = Math.PI * 2 * (t / d.period + d.phase);
  if (d.kind === 'circle') return { x: d.x + Math.sin(a) * d.dx, y: d.y - Math.cos(a) * d.dy };
  if (d.kind === 'swing') { const q = Math.asin(d.dx / d.dy) * Math.sin(a); return { x: d.x + Math.sin(q) * d.dy, y: d.y - d.dy + Math.cos(q) * d.dy }; }
  const k = 0.5 - 0.5 * Math.cos(a);
  return { x: d.x + d.dx * k, y: d.y + d.dy * k };
}

/** 0 off, 1 about to blow, 2 blowing. */
export function ventAt(d: VentDef, t: number): 0 | 1 | 2 {
  const c = (((t / d.period + d.phase) % 1) + 1) % 1 * d.period;
  return c < d.on ? 2 : c > d.period - 0.5 ? 1 : 0;
}

/** How far a crusher is out, 0 to 1. It waits, slams, rests and climbs back. */
export function stampAt(d: StampDef, t: number): number {
  const c = (((t / d.period + d.phase) % 1) + 1) % 1 * d.period, up = d.period - 1.45;
  return c < up ? 0 : c < up + 0.15 ? (c - up) / 0.15 : c < up + 0.65 ? 1 : 1 - (c - up - 0.65) / 0.8;
}

const cycle = (d: { period: number; phase: number }, t: number) => (((t / d.period + d.phase) % 1) + 1) % 1 * d.period;
/** How hard the wind blows, 0 to 1. Gusts build up and die down over a third of a second. */
export function windAt(d: WindDef, t: number): number {
  if (!d.period) return 1;
  const c = cycle(d, t); return c < d.on ? Math.min(1, c / 0.35, (d.on - c) / 0.35) : 0;
}
/** 0 off, 1 humming, 2 pulling. */
export function magnetAt(d: MagnetDef, t: number): 0 | 1 | 2 { const c = cycle(d, t); return c < d.on ? 2 : c > d.period - 0.6 ? 1 : 0; }
/** Every tire now on its way, by its middle, with the distance it has rolled. */
export function rollAt(d: RollDef, t: number): { x: number; y: number; far: number }[] {
  const out = [], v = Math.abs(d.v), trip = (d.x1 - d.x0) / v;
  for (let age = cycle(d, t); age < trip; age += d.period) { const far = age * v; out.push({ x: d.v < 0 ? d.x1 - far : d.x0 + far, y: d.y - 9 - d.hop * Math.abs(Math.sin(Math.PI * far / 92)), far }); }
  return out;
}

/** Where a pendulum's bob is. */
export function pendAt(d: PendDef, t: number) { const q = Math.asin(d.wide / d.len) * Math.sin(Math.PI * 2 * (t / d.period + d.phase)); return { x: d.x + Math.sin(q) * d.len, y: d.y + Math.cos(q) * d.len }; }
/** 0 melted, 1 about to melt, 2 solid. */
export function thawAt(d: ThawDef, t: number): 0 | 1 | 2 { const c = cycle(d, t); return c < d.on - 0.7 ? 2 : c < d.on ? 1 : 0; }

/** 0 off, 1 about to come on, 2 on. */
export function beamAt(d: BeamDef, t: number): 0 | 1 | 2 { if (!d.period) return 2; const c = cycle(d, t); return c < d.on ? 2 : c > d.period - 0.5 ? 1 : 0; }
/** How far a sliding laser has moved. */
export const beamOff = (d: BeamDef, t: number) => d.slide ? d.slide * (0.5 - 0.5 * Math.cos(Math.PI * 2 * t / d.trip)) : 0;
export function zapAt(d: ZapDef, t: number): 0 | 1 | 2 { const c = cycle(d, t); return c < d.on ? 2 : c > d.period - 0.7 ? 1 : 0; }
/** Engine fire: 0 off, 1 rumbling, 2 burning, and how far it reaches from the nozzle. */
export function blastAt(d: BlastDef, t: number): { st: 0 | 1 | 2; far: number } { const c = cycle(d, t); return c < d.on ? { st: 2, far: Math.min(d.w, c * 620) } : { st: c > d.period - 1.2 ? 1 : 0, far: 0 }; }
/** Cargo: 0 nothing, 1 the warning light, 2 falling. y is its middle. */
export function cargoAt(d: FallDef, t: number): { st: 0 | 1 | 2; y: number } { const c = cycle(d, t), h = d.y1 - d.y0 - CARGO, y = Math.min(330 * c, 450 * c * c); return y < h ? { st: 2, y: d.y0 + CARGO / 2 + y } : { st: c > d.period - 0.8 ? 1 : 0, y: d.y1 - CARGO / 2 }; }
/** The Gatekeeper's floor: which panels (even or odd) are due, and whether they are safe, warning or live. */
export function gridAt(sec: number): { odd: number; st: 0 | 1 | 2 } { const c = sec % 3.8; return { odd: Math.floor(sec / 3.8) % 2, st: c < 1.7 ? 0 : c < 2.8 ? 1 : 2 }; }

function clone<T>(o: T): T {
  if (Array.isArray(o)) return o.map(clone) as T;
  if (o && typeof o === 'object') { const r: any = {}; for (const k in o) r[k] = clone((o as any)[k]); return r; }
  return o;
}

const mxNear = (d: { x: number; w: number }, x: number, by = 40) => x > d.x - by && x < d.x + d.w + by;

/** All the rules of the game. No graphics or sound: those read the state and the events. */
export class World {
  s: SimState;
  events: SimEvent[] = [];
  props: PropSim | null;
  private tiles: Uint8Array; private icy: Uint8Array;
  /** Which ice wall fills a tile, counting from 1. */
  private wallAt: Uint8Array | null = null; private doorAt: Uint8Array | null = null;
  private gl = -1; private gr = -1; private gf = 0;
  private ceilY = 0;
  /** 0 in a stage's first level, 1 in its last: enemies react faster as it rises. */
  private heat: number;
  private t0: number;
  /** Size and strength of this level's boss. */
  private B: { w: number; h: number; hp: number };

  constructor(readonly level: LevelData, public loadout: Loadout, taken: boolean[] = [], withProps = true, private quiet = false, from: Resume | null = null, secretsTaken: boolean[] = []) {
    this.heat = level.stage < 2 ? clamp((level.level - 1) / 9, 0, 1) : [0.4, 0.6, 0.75][level.stage - 2] + (level.level - 1) / 9 * [0.65, 0.5, 0.4][level.stage - 2]; this.B = BOSSES[level.boss?.kind ?? 'digger']; this.t0 = from?.time ?? 0;
    const at = from ? level.checks[from.check] : level.spawn;
    const { w, h, rows } = level;
    this.tiles = new Uint8Array(w * h);
    this.icy = new Uint8Array(w * h);
    const code: Record<string, number> = { '#': 1, M: 1, I: 1, '-': 2, '^': 3, v: 4, '~': 5, w: 6, P: 8 };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { this.tiles[y * w + x] = code[rows[y][x]] ?? 0; if (rows[y][x] === 'I') this.icy[y * w + x] = 1; }
    if (level.walls.length) { const at = this.wallAt = new Uint8Array(w * h); level.walls.forEach((d, i) => { for (let y = d.y / TILE; y < (d.y + d.h) / TILE; y++) for (let x = d.x / TILE; x < (d.x + d.w) / TILE; x++) at[y * w + x] = i + 1; }); }
    if (level.doors.length) { const at = this.doorAt = new Uint8Array(w * h); level.doors.forEach((d, i) => { for (let y = d.y / TILE; y < (d.y + d.h) / TILE; y++) at[y * w + d.x / TILE] = i + 1; }); }
    if (level.boss) {
      const b = level.boss;
      this.gl = b.x0 / TILE - 1; this.gr = b.x1 / TILE; this.gf = b.floor / TILE;
      let ty = this.gf - 1; const mid = Math.floor((b.x0 + b.x1) / 2 / TILE);
      while (ty > 0 && !this.tiles[ty * w + mid]) ty--;
      this.ceilY = (ty + 1) * TILE;
    }
    this.props = withProps ? new PropSim(level, secretsTaken) : null;
    this.s = {
      n: 0, seed: 7, status: 'play', ids: 1, hits: from?.hits ?? 0, check: from?.check ?? -1,
      p: {
        x: at.x - P.w / 2, y: at.y - P.h, vx: 0, vy: 0, dir: 1, hp: this.maxHp, ground: false, coyote: 0, buffer: 0, jumping: false,
        ride: 0, rideProp: 0, inv: 0, stun: 0, fire: 0, shootPose: 0, dash: 0, dashCd: 0, dashAir: true, hover: P.hoverTime, hovering: false, prevIn: 0, step: 0, pushing: false, sprung: false,
        spare: true, guard: 0, sunk: 0, cling: false, safeX: at.x - P.w / 2, safeY: at.y - P.h, chill: 0, slick: false, rest: 0, wall: 0, strike: 0,
      },
      // Robots behind the beacon stay gone, so nothing sneaks up on a retry
      enemies: level.enemies.filter(e => !from || (level.climb ? e.y < at.y + 8 : e.x > at.x)).map((e, i) => {
        const d = ENEMY[e.kind];
        return { id: i, kind: e.kind, x: e.x - d.w / 2, y: FLOATS.includes(e.kind) ? e.y - d.h / 2 : e.kind === 'spider' ? e.y : e.kind === 'leaper' ? e.y + 3 : e.y - d.h, hx: e.x - d.w / 2, hy: e.kind === 'spider' ? e.y + 1 : e.kind === 'leaper' ? e.y + 3 : e.y - d.h / 2, vx: 0, vy: 0, dir: e.dir, hp: d.hp, st: e.kind === 'sleeper' || e.kind === 'stalker' ? 'wait' : 'move', tm: 0.4 + (i % 4) * 0.2, cd: 0.7, n: 0, flash: 0, ground: false, cold: 0 };
      }),
      bullets: [], plats: level.plats.map(d => ({ ...platAt(d, 0), dx: 0, dy: 0 })),
      crumbles: level.crumbles.map(c => ({ st: 0, tm: 0, y: c.y, vy: 0 })),
      coins: level.coins.map((_, i) => !!taken[i]), secrets: level.secrets.map((_, i) => !!secretsTaken[i]), risen: false, scrap: 0, rescued: from?.rescued ?? false, cells: level.cells.map(() => false), rocks: [],
      boss: level.boss ? { x: level.boss.x1 - this.B.w - 40, y: -80, vx: 0, vy: 0, dir: -1, hp: this.B.hp, max: this.B.hp, st: 'sleep', tm: 0, n: 0, flash: 0, chain: 0, phase: 1, armor: ARMOR[0], turn: 0, tx: 0, grid: 0 } : null,
      gate: false, teeth: level.teeth.map(d => ({ st: 0, tm: 0, y: d.y, vy: 0 })),
      cave: level.cavein && at.x > level.cavein.x1 ? { st: 2, x: level.cavein.x1 } : { st: 0, x: 0 },
      walls: level.walls.map(() => WALL_HP), doors: level.doors.map(() => 0), surges: level.surges.map(d => from && at.y < d.y1 ? { st: 2 as const, y: d.y1 } : { st: 0 as const, y: d.y0 }), strike: null, holes: Array(level.boss?.kind === 'warden' ? 8 : 0).fill(false), rime: Array(level.boss?.kind === 'warden' ? 32 : 0).fill(false),
    };
    this.syncGate(); this.props?.setIce(this.s.walls, this.s.holes, this.s.doors);
  }

  get maxHp() { return P.health + this.loadout.health; }
  get time() { return this.t0 + this.s.n * DT; }
  snapshot(): SimState { return clone(this.s); }
  restore(s: SimState) { this.s = clone(s); this.props?.setIce(this.s.walls, this.s.holes, this.s.doors); }

  setLoadout(l: Loadout) {
    const gain = l.health - this.loadout.health;
    this.loadout = l;
    if (gain > 0 && this.s.status === 'play') this.s.p.hp = Math.min(this.maxHp, this.s.p.hp + gain);
  }

  private emit(type: string, x: number, y: number, more: Partial<SimEvent> = {}) { if (!this.quiet) this.events.push({ type, x, y, ...more }); }
  private rnd() { const s = this.s; s.seed = (s.seed * 1664525 + 1013904223) >>> 0; return s.seed / 4294967296; }

  tile(tx: number, ty: number): number {
    const { w, h } = this.level;
    if (tx < 0 || tx >= w) return 1;
    if (ty < 0) return 1;
    if (ty >= h) return 0;
    if (this.level.boss && ty < this.gf) {
      if (tx === this.gl && this.s.gate) return 1;
      if (tx === this.gr && this.s.boss!.st !== 'dead') return 1;
    }
    const i = ty * w + tx, c = this.tiles[i];
    if (c === 8) return this.s.holes[Math.floor((tx * TILE - this.level.boss!.x0) / PANEL)] ? 6 : 1;
    if (this.wallAt && this.wallAt[i] && this.s.walls[this.wallAt[i] - 1] > 0) return 1;
    if (this.doorAt && this.doorAt[i] && this.s.doors[this.doorAt[i] - 1] <= 0) return 1;
    return c;
  }
  /** True if the ground at this tile is slippery. */
  private slippery(tx: number, ty: number) {
    if (tx < 0 || ty < 0 || tx >= this.level.w || ty >= this.level.h) return false;
    const i = ty * this.level.w + tx; return this.tiles[i] === 8 ? this.s.rime[tx - this.level.boss!.x0 / TILE] : this.icy[i] === 1;
  }
  private solidBox(x: number, y: number, w: number, h: number) {
    const x1 = Math.floor((x + w - 0.001) / TILE), y1 = Math.floor((y + h - 0.001) / TILE);
    for (let ty = Math.floor(y / TILE); ty <= y1; ty++) for (let tx = Math.floor(x / TILE); tx <= x1; tx++) if (this.tile(tx, ty) === 1) return true;
    return false;
  }
  private plankUnder(x: number, w: number, prevB: number, b: number) {
    const ty = Math.floor((b - 0.001) / TILE);
    if (prevB > ty * TILE + 0.01) return false;
    for (let tx = Math.floor(x / TILE); tx <= Math.floor((x + w - 0.001) / TILE); tx++) if (this.tile(tx, ty) === 2) return true;
    return false;
  }
  private moveX(o: Box, dx: number): boolean {
    if (!dx) return false;
    o.x += dx;
    if (!this.solidBox(o.x, o.y, o.w, o.h)) return false;
    o.x = dx > 0 ? Math.floor((o.x + o.w - 0.001) / TILE) * TILE - o.w : (Math.floor(o.x / TILE) + 1) * TILE;
    return true;
  }

  step(input: number) {
    const s = this.s;
    s.n++;
    const t = s.n * DT;
    for (let i = 0; i < s.plats.length; i++) {
      const q = s.plats[i], a = platAt(this.level.plats[i], t);
      q.dx = a.x - q.x; q.dy = a.y - q.y; q.x = a.x; q.y = a.y;
    }
    this.stepCrumbles();
    if (s.status === 'play') this.stepPlayer(input);
    this.stepEnemies();
    if (s.boss) this.stepBoss(s.boss);
    this.stepRocks();
    this.stepHazards(t); this.stepSite(t);
    this.stepBullets();
    if (s.strike) this.stepStrike(s.strike);
    if (s.status === 'play') this.pickups();
    if (this.props && s.n % 2 === 0) {
      const p = s.p;
      this.props.pull = this.loadout.power === 'magnet' ? 130 : 58;
      this.props.lifts = this.level.magnets.filter(d => magnetAt(d, t) === 2);
      this.props.gusts = this.level.winds.map(d => ({ x: d.x, y: d.y, w: d.w, h: d.h, v: d.v * windAt(d, t) })).filter(d => d.v);
      const push = this.props.step(s.plats, { x: p.x, y: p.y, w: P.w, h: P.h, vx: p.dash > 0 ? p.vx * 0.7 : p.vx }, p.x);
      p.pushing = push && p.ground;
      for (const e of this.props.events.splice(0)) {
        this.events.push(e);
        if (e.type === 'fuelBoom') this.explode(e.x, e.y);
      }
    }
  }

  private explode(x: number, y: number) {
    const R = 46, box = { x: x - R, y: y - R, w: R * 2, h: R * 2 }, p = this.s.p;
    this.props?.blast(x, y, 74, 9, 5);
    for (const e of [...this.s.enemies]) if (hit(box, { x: e.x, y: e.y, ...ENEMY[e.kind] })) this.hurtEnemy(e, 10, Math.sign(e.x - x) || 1);
    if (Math.hypot(p.x + P.w / 2 - x, p.y + P.h / 2 - y) < R * 0.8) this.hurt(1, Math.sign(p.x - x) || 1);
  }

  private stepCrumbles() {
    this.s.crumbles.forEach((c, i) => {
      const d = this.level.crumbles[i];
      if (c.st === 1 && (c.tm -= DT) <= 0) { c.st = 2; c.vy = 0; c.tm = 0.8; this.emit(d.ice ? 'iceFall' : 'crumbleFall', d.x + d.w / 2, c.y); }
      else if (c.st === 2) { c.vy += 700 * DT; c.y += c.vy * DT; if ((c.tm -= DT) <= 0) { c.st = 3; c.tm = 1.8; } }
      else if (c.st === 3 && (c.tm -= DT) <= 0) { c.st = 0; c.y = d.y; }
    });
  }

  private stepPlayer(input: number) {
    const s = this.s, p = s.p, lv = this.level;
    const down = (b: number) => (input & b) !== 0, pressed = (b: number) => down(b) && !(p.prevIn & b);
    p.inv = Math.max(0, p.inv - DT); p.stun = Math.max(0, p.stun - DT); p.fire = Math.max(0, p.fire - DT);
    p.shootPose = Math.max(0, p.shootPose - DT); p.dashCd = Math.max(0, p.dashCd - DT);
    if (p.guard > 0 && (p.guard -= DT) <= 0) { p.guard = 0; if (this.loadout.shield) this.emit('shieldUp', p.x + P.w / 2, p.y + P.h / 2); }
    p.buffer = pressed(IN.JUMP) ? P.buffer : Math.max(0, p.buffer - DT);
    p.coyote = p.ground ? P.coyote : Math.max(0, p.coyote - DT);
    if (p.strike > 0 && (p.strike -= DT) <= 0) { p.strike = 0; if (this.loadout.strike) this.emit('strikeReady', p.x + P.w / 2, p.y); }
    const cold = p.chill > 0, top = cold ? P.chilled : P.run; p.chill = Math.max(0, p.chill - DT);
    if (this.loadout.charge && p.rest < P.chargeTime && (p.rest += DT) >= P.chargeTime) this.emit('charged', p.x + P.w / 2, p.y + 11);
    const move = p.stun > 0 ? 0 : (down(IN.RIGHT) ? 1 : 0) - (down(IN.LEFT) ? 1 : 0);
    if (move && p.dash <= 0) p.dir = move as 1 | -1;

    // Being carried
    const box = { x: p.x, y: p.y, w: P.w, h: P.h };
    let rideVx = 0, rideVy = 0;
    if (p.ride > 0) { const q = s.plats[p.ride - 1]; this.moveX(box, q.dx); box.y = q.y - P.h; rideVx = q.dx / DT; rideVy = q.dy / DT; }
    const grip = this.loadout.power === 'grip', t = s.n * DT, mx = p.x + P.w / 2;
    if (p.ground && !p.ride && !grip) for (const b of lv.belts) if (Math.abs(p.y + P.h - b.y) < 1 && p.x + P.w > b.x && p.x < b.x + b.w) { this.moveX(box, b.v * DT); rideVx = b.v; }
    if (p.rideProp && this.props) { const o = this.props.list.find(o => o.id === p.rideProp); if (o) { rideVx = o.body.velocity.x * 60; this.moveX(box, rideVx * DT); } }

    if (!grip) for (const d of lv.winds) if (mx > d.x && mx < d.x + d.w && p.y + P.h > d.y && p.y < d.y + d.h) this.moveX(box, d.v * windAt(d, t) * (p.ground ? (p.slick ? 0.75 : 0.3) : 1) * DT);
    const lift = lv.magnets.find(d => mx > d.x && mx < d.x + d.w && p.y > d.y - 2 && p.y < d.y + d.len && magnetAt(d, t) === 2);

    if (pressed(IN.DASH) && this.loadout.dash && p.dashCd <= 0 && p.stun <= 0 && (p.ground || p.dashAir)) {
      p.dash = P.dashTime; p.dashCd = P.dashCooldown; if (!p.ground) p.dashAir = false;
      p.vx = p.dir * P.dashSpeed; p.vy = 0; this.emit('dash', p.x + P.w / 2, p.y + P.h / 2, { dir: p.dir });
    }

    if (p.dash > 0) {
      p.dash -= DT; p.vx = p.dir * P.dashSpeed; p.vy = 0;
      if (p.dash <= 0) p.vx = p.dir * P.run;
    } else {
      const g = p.ground, ice = g && p.slick;
      if (move) {
        if (Math.abs(p.vx) > top && Math.sign(p.vx) === move) p.vx = approach(p.vx, move * top, (g ? (ice ? P.iceFriction : P.overspeedGround) : P.overspeedAir) * DT);
        else p.vx = approach(p.vx, move * top, (g ? (ice ? P.iceAccel : P.accel) : P.airAccel) * (Math.sign(p.vx) === -move ? 1.6 : 1) * DT);
      } else if (p.stun <= 0) p.vx = approach(p.vx, 0, (g ? (ice ? P.iceFriction : P.friction) : P.airFriction) * DT);
      const held = down(IN.JUMP), light = this.loadout.power === 'moon' ? 0.72 : 1;
      p.hovering = false;
      if (lift) { p.vy = approach(p.vy, -165, 1900 * DT); p.spare = true; }
      else if (p.vy < 0 && !(held && p.jumping) && !p.sprung && p.stun <= 0) p.vy += P.gravCut * light * DT;
      else if (p.vy < 0) p.vy += P.gravUp * light * DT;
      else {
        p.vy += P.gravDown * light * DT;
        if (this.loadout.hover && held && !p.ground && p.hover > 0 && p.vy > P.hoverFall) { p.vy = P.hoverFall; p.hover -= DT; p.hovering = true; }
      }
      p.vy = Math.min(p.vy, P.maxFall * (light < 1 ? 0.8 : 1));
      // Wall jump: pushing against a wall slows the fall, and a jump kicks off it
      p.wall = 0;
      if (this.loadout.wall && !g && move && this.solidBox(box.x + move * 2, box.y + 2, P.w, P.h - 4)) { p.wall = move as 1 | -1; if (p.vy > P.wallSlide) p.vy = P.wallSlide; }
    }

    if (p.buffer > 0 && (p.ground || p.coyote > 0) && p.stun <= 0) {
      p.vy = -P.jump + Math.min(0, rideVy) * 0.6; p.vx += rideVx; p.dash = 0;
      p.buffer = 0; p.coyote = 0; p.ground = false; p.jumping = true; p.ride = 0; p.rideProp = 0;
      this.emit('jump', box.x + P.w / 2, box.y + P.h);
    } else if (p.wall && pressed(IN.JUMP) && p.stun <= 0) {
      p.vy = -P.jump * 0.96; p.vx = -p.wall * P.wallKick; p.dir = -p.wall as 1 | -1; p.buffer = 0; p.jumping = true; p.sprung = false; p.dashAir = true;
      this.emit('wallJump', box.x + P.w / 2 + p.wall * 6, box.y + P.h / 2, { dir: -p.wall }); p.wall = 0;
    } else if (this.loadout.double && pressed(IN.JUMP) && p.spare && !p.ground && !lift && p.stun <= 0) {
      p.vy = -P.jump * 0.88; p.dash = 0; p.buffer = 0; p.spare = false; p.jumping = true; p.sprung = false;
      this.emit('jump2', box.x + P.w / 2, box.y + P.h);
    }

    if (this.moveX(box, p.vx * DT)) { p.vx = 0; p.dash = 0; }
    const prevB = box.y + P.h, fallV = p.vy;
    box.y += p.vy * DT;
    const was = p.ground;
    p.ground = false;
    let held = false;
    const oldRide = p.ride; p.ride = 0; p.rideProp = 0;
    if (p.vy < 0 && this.solidBox(box.x, box.y, P.w, P.h)) {
      // Clipping a corner by a few pixels slides around it instead of stopping the jump.
      let slid = false;
      for (let k = 1; k <= 5 && !slid; k++) for (const d of [k, -k]) if (!this.solidBox(box.x + d, box.y, P.w, P.h)) { box.x += d; slid = true; break; }
      if (!slid) { box.y = (Math.floor(box.y / TILE) + 1) * TILE; p.vy = 0; if (lift && !p.cling) this.emit('cling', box.x + P.w / 2, box.y); if (lift) held = true; }
    } else if (p.vy >= 0) {
      let b = box.y + P.h, land = Infinity, slick = false;
      if (this.solidBox(box.x, box.y, P.w, P.h) || this.plankUnder(box.x, P.w, prevB, b)) { land = Math.floor((b - 0.001) / TILE) * TILE; slick = this.slippery(Math.floor((box.x + P.w / 2) / TILE), land / TILE); }
      s.plats.forEach((q, i) => {
        const d = lv.plats[i], slack = oldRide === i + 1 ? 6 : 1.5;
        if (box.x + P.w > q.x + 1 && box.x < q.x + d.w - 1 && prevB <= q.y - Math.min(0, q.dy) + slack && b >= q.y - (oldRide === i + 1 ? 2 : 0) && q.y < land) { land = q.y; p.ride = i + 1; slick = false; }
      });
      s.crumbles.forEach((c, i) => {
        const d = lv.crumbles[i];
        if (c.st < 2 && box.x + P.w > d.x + 1 && box.x < d.x + d.w - 1 && prevB <= c.y + 0.5 && b >= c.y && c.y < land) {
          land = c.y; p.ride = 0; slick = !!d.ice;
          if (c.st === 0) { c.st = 1; c.tm = d.ice ? 0.45 : 0.6; this.emit(d.ice ? 'iceCrack' : 'crumble', d.x + d.w / 2, c.y); }
        }
      });
      for (const d of lv.thaws) if (box.x + P.w > d.x + 1 && box.x < d.x + d.w - 1 && prevB <= d.y + 0.5 && b >= d.y && d.y < land && thawAt(d, t)) { land = d.y; p.ride = 0; slick = true; }
      const sup = this.props?.support(box.x, P.w, prevB, b);
      if (sup && sup.top < land) { land = sup.top; p.ride = 0; p.rideProp = sup.id; slick = false; }
      if (land < Infinity) {
        p.slick = slick && this.loadout.power !== 'thermal';
        box.y = land - P.h; p.ground = true; p.vy = 0; p.jumping = false; p.dashAir = true; p.spare = true; p.hover = P.hoverTime;
        if (!was && fallV > 60) this.emit('land', box.x + P.w / 2, land, { n: fallV });
        p.sprung = false;
        const i = lv.springs.findIndex(q => q.y === land && Math.abs(q.x - box.x - P.w / 2) < 13);
        if (i >= 0) { p.vy = -(lv.springs[i].v ?? P.spring); p.ground = false; p.sprung = true; p.buffer = 0; p.coyote = 0; this.emit('spring', lv.springs[i].x, land, { n: i }); }
      }
    }
    p.cling = held;
    // Quicksand swallows slowly, but every jump starts from the top again
    p.sunk = 0;
    const sand = lv.sands.find(d => box.x + P.w / 2 > d.x && box.x + P.w / 2 < d.x + d.w && box.y + P.h > d.y && prevB < d.y + 40);
    if (sand && p.vy >= 0) {
      if (grip) { box.y = sand.y - P.h; p.vy = 0; } else { p.sunk = box.y + P.h - sand.y; p.vy = Math.min(p.vy, P.sink); p.vx = clamp(p.vx, -P.wade, P.wade); }
      if (!was) this.emit('sand', box.x + P.w / 2, sand.y, { n: fallV });
      p.ground = true; p.jumping = false; p.sprung = false; p.dashAir = true; p.spare = true; p.hover = P.hoverTime;
    }
    p.x = box.x; p.y = box.y;
    if (p.ground && !p.ride && !p.rideProp && !sand) {
      const ty = Math.floor((p.y + P.h + 2) / TILE); if (this.tile(Math.floor((p.x - 6) / TILE), ty) === 1 && this.tile(Math.floor((p.x + P.w + 6) / TILE), ty) === 1) { p.safeX = p.x; p.safeY = p.y; }
    }
    if (p.sunk > P.sinkMax) this.fall('sand');
    if (p.ground && Math.abs(p.vx) > 30) { p.step += Math.abs(p.vx) * DT; if (p.step > 26) { p.step = 0; this.emit('step', p.x + P.w / 2, p.y + P.h); } } else if (!p.ground) p.step = 18;

    if (down(IN.FIRE) && p.fire <= 0 && p.stun <= 0) {
      p.fire = P.fireGaps[this.loadout.rapid]; p.shootPose = 0.35;
      const x = p.x + P.w / 2 + p.dir * 12, y = p.y + 11;
      const big = this.loadout.charge && p.rest >= P.chargeTime, dmg = P.damages[this.loadout.damage] * (big ? P.chargeTimes : 1); p.rest = 0;
      for (const a of this.loadout.spread ? [0, -0.2, 0.2] : [0]) s.bullets.push({ id: s.ids++, x, y, vx: p.dir * P.shotSpeed * Math.cos(a), vy: P.shotSpeed * Math.sin(a), own: true, dmg, life: P.shotLife, grav: false, ...(big ? { big } : {}) });
      this.emit(big ? 'heavy' : 'shot', x, y, { dir: p.dir });
    }
    if (pressed(IN.STRIKE) && this.loadout.strike && p.strike <= 0 && p.stun <= 0) this.callStrike();
    p.prevIn = input;

    // Spikes hurt only near their points, so brushing past them is safe.
    for (let ty = Math.floor(p.y / TILE); ty <= Math.floor((p.y + P.h - 0.01) / TILE); ty++) for (let tx = Math.floor((p.x + 2) / TILE); tx <= Math.floor((p.x + P.w - 2) / TILE); tx++) {
      const k = this.tile(tx, ty);
      if ((k === 3 && p.y + P.h > ty * TILE + 7) || (k === 4 && p.y < ty * TILE + 9)) this.hurt(1, -p.dir, true);
      else if (k === 5 && p.y + P.h > ty * TILE + 5 && this.loadout.power !== 'hazmat') { if (p.inv <= 0) this.emit('sizzle', p.x + P.w / 2, ty * TILE); this.hurt(1, -p.dir, true); }
      else if (k === 6 && p.y + P.h > ty * TILE + 5 && this.loadout.power !== 'thermal') { if (p.inv <= 0) this.emit('splash', p.x + P.w / 2, ty * TILE); this.hurt(1, -p.dir, true, true); }
    }
    if (p.y > lv.h * TILE + 20) this.fall('pit');
  }
  /** A pit or quicksand ends the try, unless a pit rescue is left. */
  private fall(kind: 'pit' | 'sand') {
    const s = this.s, p = s.p; s.hits++;
    if (!this.loadout.rescue || s.rescued) return this.die(kind);
    s.rescued = true; p.x = p.safeX; p.y = p.safeY; p.vx = p.vy = 0; p.sunk = 0; p.inv = 1.8; p.dash = 0; p.jumping = false; p.ride = p.rideProp = 0; this.emit('rescue', p.x + P.w / 2, p.y + P.h / 2);
  }

  /** Cold slows the robot for a moment. */
  private freeze() { const p = this.s.p; if (this.loadout.power === 'thermal') return; if (p.chill <= 0) this.emit('chill', p.x + P.w / 2, p.y + P.h / 2); p.chill = P.chillTime; }
  hurt(n: number, dir: number, up = false, cold = false) {
    const p = this.s.p;
    if (p.inv > 0 || this.s.status !== 'play') return;
    if (this.loadout.shield && p.guard <= 0) { p.guard = P.shieldTime; p.inv = 0.8; this.emit('shieldHit', p.x + P.w / 2, p.y + P.h / 2); return; }
    p.hp -= n; this.s.hits++; if (cold) this.freeze();
    p.inv = P.invuln; p.stun = P.stun; p.dash = 0; p.jumping = false;
    p.vx = dir * (up ? 60 : 120); p.vy = up ? -230 : -150; p.ground = false; p.ride = 0;
    this.emit('hurt', p.x + P.w / 2, p.y + P.h / 2, { n });
    if (this.loadout.power === 'nova') {
      const x = p.x + P.w / 2, y = p.y + P.h / 2; this.emit('nova', x, y); this.props?.blast(x, y, 90, 7, 5);
      for (const e of [...this.s.enemies]) if (!this.hidden(e) && Math.hypot(e.x + ENEMY[e.kind].w / 2 - x, e.y + ENEMY[e.kind].h / 2 - y) < 90) this.hurtEnemy(e, 15, Math.sign(e.x - p.x) || 1);
    }
    if (p.hp <= 0 && this.loadout.power === 'phoenix' && !this.s.risen) {
      this.s.risen = true; p.hp = 3; p.inv = 2.2; p.stun = 0; p.vy = -260;
      this.emit('rise', p.x + P.w / 2, p.y + P.h / 2);
    }
    if (p.hp <= 0) this.die('hurt');
  }
  private die(kind: string) {
    const p = this.s.p;
    p.hp = 0; this.s.status = 'dead';
    this.emit('die', p.x + P.w / 2, p.y + P.h / 2, { kind });
  }

  /** Hidden enemies can't touch the robot and can't be shot. */
  private hidden(e: EnemyState) { return e.kind === 'sleeper' && e.st === 'wait' || (e.kind === 'mole' || e.kind === 'leaper') && e.st !== 'air'; }
  private hurtEnemy(e: EnemyState, dmg: number, dir: number, arc = this.loadout.power === 'volt') {
    if (arc) {
      // A spark jumps to the nearest other robot
      let best = 92, to: EnemyState | null = null; for (const o of this.s.enemies) { const q = Math.hypot(o.x - e.x, o.y - e.y); if (o !== e && !this.hidden(o) && q < best) { best = q; to = o; } }
      if (to) { this.emit('zap', e.x + ENEMY[e.kind].w / 2, e.y + ENEMY[e.kind].h / 2, { tx: to.x + ENEMY[to.kind].w / 2, ty: to.y + ENEMY[to.kind].h / 2 }); this.hurtEnemy(to, 5, dir, false); }
    }
    e.hp -= dmg; e.flash = 0.12;
    const d = ENEMY[e.kind], x = e.x + d.w / 2, y = e.y + d.h / 2;
    if (e.hp > 0) { this.emit('hitEnemy', x, y, { dir }); if (['patroller', 'hopper', 'guard', 'splitter', 'bit', 'tick', 'torcher', 'sleeper', 'pitcher', 'cryo', 'elite'].includes(e.kind)) e.vx = dir * 60; if (e.kind === 'stalker' && e.st === 'wait') { e.st = 'aim'; e.tm = 0.45; this.emit('uncloak', x, y); } if (this.loadout.power === 'freeze') { if (e.cold <= 0) this.emit('iced', x, y); e.cold = 1.6; } return; }
    this.s.enemies = this.s.enemies.filter(o => o !== e);
    this.emit('killEnemy', x, y, { kind: e.kind, dir });
    if (this.loadout.power === 'salvage' && this.s.status === 'play' && ++this.s.scrap >= SALVAGE) {
      this.s.scrap = 0; const p = this.s.p;
      if (p.hp < this.maxHp) { p.hp++; this.emit('repair', p.x + P.w / 2, p.y + P.h / 2); }
    }
    if (e.kind === 'splitter') for (const q of [-1, 1] as const) this.s.enemies.push({ ...e, id: 1000 + this.s.ids++, kind: 'bit', x: x - 5 + q * 4, y: y - 5, vx: q * 90, vy: -190, dir: q, hp: ENEMY.bit.hp, st: 'air', tm: 0.6, n: 1, flash: 0, ground: false });
    if (this.props) {
      this.props.blast(x, y, 40, 4);
      for (let i = 0; i < 4; i++) this.props.gib(x, y, `${e.kind}_g${i % 2}`, dir * 60 + (this.rnd() - 0.5) * 190, -140 - this.rnd() * 110);
      this.props.gib(x, y, 'scrap0', dir * 40, -170);
    }
  }

  /** Phantom: robots notice it only at half the distance. */
  private get hush() { return this.loadout.power === 'stealth' ? 2 : 1; }
  private see(e: EnemyState, range: number, tall: number) {
    const p = this.s.p, d = ENEMY[e.kind], dx = p.x + P.w / 2 - (e.x + d.w / 2), dy = p.y + P.h / 2 - (e.y + d.h / 2);
    if (Math.abs(dx) * this.hush > range || Math.abs(dy) > tall || this.s.status !== 'play') return 0;
    const ty = Math.floor((e.y + 7) / TILE), a = Math.floor((e.x + d.w / 2) / TILE), b = Math.floor((p.x + P.w / 2) / TILE);
    for (let tx = Math.min(a, b); tx <= Math.max(a, b); tx++) if (e.kind !== 'turret' || tx !== a) if (this.tile(tx, ty) === 1) return 0;
    return Math.sign(dx) || 1;
  }
  private enemyShot(e: EnemyState, y: number) {
    const d = ENEMY[e.kind], x = e.x + d.w / 2 + e.dir * (d.w / 2 + 3);
    this.s.bullets.push({ id: this.s.ids++, x, y, vx: e.dir * (112 + this.heat * 30), vy: 0, own: false, dmg: 1, life: 2.4, grav: false });
    this.emit('enemyShot', x, y, { dir: e.dir });
  }

  /** Drifts near its perch, then swoops through the place where the robot was and climbs back. */
  private stepBat(e: EnemyState) {
    const p = this.s.p, d = ENEMY.bat, t = this.s.n * DT, dx = p.x + P.w / 2 - (e.x + d.w / 2), dy = p.y + P.h / 2 - (e.y + d.h / 2);
    if (e.st === 'aim') {
      e.vx = approach(e.vx, 0, 500 * DT); e.vy = approach(e.vy, 0, 500 * DT); e.dir = dx < 0 ? -1 : 1;
      if (e.tm <= 0) { const T = 0.62, drop = clamp(dy, 16, 130); e.st = 'air'; e.tm = T * 2; e.vx = clamp(dx / T, -150, 150); e.vy = 2 * drop / T; e.n = -2 * drop / (T * T); this.emit('swoop', e.x + 7, e.y); }
    } else if (e.st === 'air') {
      e.vy += e.n * DT;
      if (e.tm <= 0) { e.st = 'move'; e.cd = 1.8 - this.heat * 0.6; }
    } else {
      const hx = e.hx + Math.sin(t * 1.1 + e.id) * 18 - e.x, hy = e.hy + Math.sin(t * 2.3 + e.id * 2) * 5 - e.y;
      e.vx = approach(e.vx, clamp(hx * 2.5, -70, 70), 260 * DT); e.vy = approach(e.vy, clamp(hy * 2.5, -70, 70), 260 * DT);
      if (Math.abs(e.vx) > 8) e.dir = e.vx < 0 ? -1 : 1;
      if (e.cd <= 0 && this.s.status === 'play' && Math.abs(hy) < 16 && Math.abs(dx) * this.hush < 115 && dy > -8 && dy < 140) { e.st = 'aim'; e.tm = 0.52 - this.heat * 0.14; this.emit('alert', e.x + 7, e.y); }
    }
    const x = e.x + e.vx * DT, y = e.y + e.vy * DT;
    if (!this.solidBox(x, y, d.w, d.h)) { e.x = x; e.y = y; }
    else { e.vx *= -0.4; e.vy = -Math.abs(e.vy) * 0.4; if (e.st === 'air') { e.st = 'move'; e.cd = 1.6; } if (!this.solidBox(e.x, e.y - 1, d.w, d.h)) e.y -= 0.5; }
  }
  /** Hangs from the roof on a wire and drops when the robot walks under it. */
  private stepSpider(e: EnemyState) {
    const p = this.s.p, d = ENEMY.spider, dx = p.x + P.w / 2 - (e.x + d.w / 2), top = e.hy - 1;
    if (e.st === 'move') { if (e.cd <= 0 && Math.abs(dx) < 46 && p.y > e.y && p.y - e.y < 200 && this.s.status === 'play') { e.st = 'aim'; e.tm = 0.4 - this.heat * 0.1; this.emit('alert', e.x + 7, e.y); } }
    else if (e.st === 'aim') { if (e.tm <= 0) { e.st = 'air'; e.vy = 60; this.emit('swoop', e.x + 7, e.y); } }
    else if (e.st === 'air') {
      e.vy = Math.min(250, e.vy + 700 * DT); const y = e.y + e.vy * DT;
      if (this.solidBox(e.x, y + 4, d.w, d.h) || y - top > 190) { e.st = 'wait'; e.tm = 0.7; } else e.y = y;
    } else if (e.tm <= 0) { e.y -= 62 * DT; if (e.y <= top) { e.y = top; e.st = 'move'; e.cd = 0.9 - this.heat * 0.3; } }
  }
  /** Hides underground, then pops up near the robot, fires once and dives again. */
  private stepMole(e: EnemyState) {
    const p = this.s.p, d = ENEMY.mole, dx = p.x + P.w / 2 - (e.x + d.w / 2);
    if (e.st === 'move') {
      if (e.cd <= 0 && Math.abs(p.x - e.hx) < 125 && Math.abs(p.y + P.h - e.y - d.h) < 70 && this.s.status === 'play') {
        // It surfaces ahead of the robot rather than right under it
        const x = clamp(p.x + p.dir * 44, e.hx - 56, e.hx + 56), f = Math.floor((e.y + d.h + 2) / TILE);
        if (!this.solidBox(x, e.y, d.w, d.h) && this.tile(Math.floor(x / TILE), f) === 1 && this.tile(Math.floor((x + d.w) / TILE), f) === 1) e.x = x;
        e.st = 'aim'; e.tm = 0.6 - this.heat * 0.15; this.emit('dig', e.x + 8, e.y + d.h);
      }
    } else if (e.st === 'aim') { if (e.tm <= 0) { e.st = 'air'; e.tm = 1.6; e.n = 1; e.dir = dx < 0 ? -1 : 1; this.emit('pop', e.x + 8, e.y + d.h); } }
    else {
      e.dir = dx < 0 ? -1 : 1;
      if (e.n > 0 && e.tm < 1.05) { e.n = 0; this.enemyShot(e, e.y + 6); }
      if (e.tm <= 0) { e.st = 'move'; e.cd = 1.3 - this.heat * 0.4; this.emit('dig', e.x + 8, e.y + d.h); }
    }
  }
  /** Lobs shells over cover, so standing still behind a wall isn't safe. */
  private stepMortar(e: EnemyState) {
    const p = this.s.p, x = e.x + 8, y = e.y - 2, dx = p.x + P.w / 2 - x, dy = p.y + P.h - e.y;
    if (e.st !== 'aim') {
      if (Math.abs(dx) < 215) e.dir = dx < 0 ? -1 : 1;
      if (e.cd <= 0 && this.s.status === 'play' && Math.abs(dx) * this.hush < 215 && Math.abs(dx) > 30 && Math.abs(dy) < 110) { e.st = 'aim'; e.tm = 0.6 - this.heat * 0.15; this.emit('alert', x, y); }
    } else if (e.tm <= 0) {
      const T = 1.1; this.s.bullets.push({ id: this.s.ids++, x, y, vx: dx / T, vy: dy / T - 420 * T / 2, own: false, dmg: 1, life: 3, grav: true });
      this.emit('lob', x, y, { dir: e.dir }); e.st = 'move'; e.cd = 2.4 - this.heat * 0.8;
    }
  }

  /** Hovers over the robot and drops a bomb. A carrier sets down walking bombs instead. */
  private stepDrone(e: EnemyState) {
    const p = this.s.p, d = ENEMY[e.kind], t = this.s.n * DT, big = e.kind === 'carrier', px = p.x + P.w / 2, home = e.hx + d.w / 2, cx = e.x + d.w / 2, awake = this.s.status === 'play' && Math.abs(px - home) * this.hush < 200;
    if (e.st === 'aim') {
      e.vx = approach(e.vx, 0, 400 * DT);
      if (e.tm <= 0) {
        e.st = 'move'; const y = e.y + d.h + 5;
        if (big) { this.s.enemies.push({ ...e, id: 1000 + this.s.ids++, kind: 'tick', x: cx - 6, y, vx: 0, vy: 0, hp: ENEMY.tick.hp, st: 'move', tm: 0, cd: 0, n: e.id, flash: 0, ground: false }); e.cd = 3.4 - this.heat * 0.6; this.emit('hatch', cx, y); }
        else { this.s.bullets.push({ id: this.s.ids++, x: cx, y, vx: e.vx * 0.3, vy: 20, own: false, dmg: 1, life: 3, grav: true, art: 'bomb' }); e.cd = 1.9 - this.heat * 0.5; this.emit('bomb', cx, y); }
      }
    } else {
      const to = awake ? clamp(px, home - 112, home + 112) : home + Math.sin(t * 0.9 + e.id) * 26, sp = big ? 42 : 66 + this.heat * 22;
      e.vx = approach(e.vx, clamp((to - cx) * 3, -sp, sp), 260 * DT); if (Math.abs(px - cx) > 6) e.dir = px < cx ? -1 : 1;
      if (awake && e.cd <= 0 && p.y > e.y + 12 && p.y - e.y < 190 && Math.abs(px - cx) < (big ? 110 : 15) && (!big || this.s.enemies.filter(o => o.kind === 'tick' && o.n === e.id).length < 2)) { e.st = 'aim'; e.tm = big ? 0.7 : 0.42 - this.heat * 0.08; this.emit('alert', cx, e.y); }
    }
    e.vy = approach(e.vy, clamp((e.hy - d.h / 2 + Math.sin(t * 1.7 + e.id * 2) * 9 - e.y) * 3, -60, 60), 260 * DT);
    const x = e.x + e.vx * DT, y = e.y + e.vy * DT;
    if (!this.solidBox(x, e.y, d.w, d.h)) e.x = x; else e.vx = 0; if (!this.solidBox(e.x, y, d.w, d.h)) e.y = y;
  }
  /** Hides in waste or sand and leaps straight up when the robot is near. */
  private stepLeaper(e: EnemyState) {
    const p = this.s.p, dx = p.x - e.x;
    if (e.st === 'move') { if (e.cd <= 0 && Math.abs(dx) < 118 && this.s.status === 'play') { e.st = 'aim'; e.tm = 0.55 - this.heat * 0.12; e.dir = dx < 0 ? -1 : 1; this.emit('bubble', e.x + 6, e.hy - 3); } }
    else if (e.st === 'aim') { if (e.tm <= 0) { e.st = 'air'; e.vy = -325; this.emit('leap', e.x + 6, e.hy - 3); } }
    else { e.vy += 620 * DT; e.y += e.vy * DT; if (e.vy > 0 && e.y >= e.hy) { e.y = e.hy; e.vy = 0; e.st = 'move'; e.cd = 1.2 - this.heat * 0.4; this.emit('leap', e.x + 6, e.hy - 3); } }
  }
  /** Walking bomb, shield-bot and torcher: they walk the floor, and share gravity with the rest. */
  private stepWalker(e: EnemyState) {
    const s = this.s, p = s.p, k = this.heat, d = ENEMY[e.kind], cx = e.x + d.w / 2, dx = p.x + P.w / 2 - cx, foot = Math.floor((e.y + d.h + 2) / TILE);
    const at = this.tile(Math.floor((e.dir > 0 ? e.x + d.w + 1 : e.x - 1) / TILE), foot), edge = e.ground && at !== 1 && at !== 2;
    if (e.kind === 'tick') {
      if (e.st === 'aim') {
        e.vx = approach(e.vx, 0, 600 * DT);
        if (e.tm <= 0) {
          e.hp = 0; s.enemies = s.enemies.filter(o => o !== e); this.emit('tickBoom', cx, e.y + 5); this.props?.blast(cx, e.y + 5, 50, 6, 5);
          if (Math.hypot(dx, p.y + P.h / 2 - e.y - 5) < TICK_BLAST) this.hurt(1, Math.sign(dx) || 1);
          for (const o of [...s.enemies]) if (o.kind !== 'tick' && Math.hypot(o.x + ENEMY[o.kind].w / 2 - cx, o.y + ENEMY[o.kind].h / 2 - e.y) < TICK_BLAST) this.hurtEnemy(o, 5, Math.sign(o.x - e.x) || 1, false);
        }
        return;
      }
      const look = this.see(e, 165, 44); if (look) e.dir = look as 1 | -1;
      e.vx = approach(e.vx, edge ? 0 : e.dir * (look ? 70 + k * 24 : 16), 420 * DT); if (edge && !look) e.dir = -e.dir as 1 | -1;
      if (look && Math.abs(dx) < 21 && Math.abs(p.y - e.y) < 34 && e.ground) { e.st = 'aim'; e.tm = 0.6 - k * 0.12; this.emit('fuse', cx, e.y); }
      return;
    }
    const look = this.see(e, 165, 30);
    if (e.st === 'aim') {
      e.vx = approach(e.vx, 0, 400 * DT);
      if (e.tm <= 0) { if (e.kind === 'shield') { this.enemyShot(e, e.y + 8); e.st = 'move'; e.cd = 2.1 - k * 0.6; } else { e.st = 'charge'; e.tm = 0.85; this.emit('flame', cx + e.dir * 20, e.y + 8, { dir: e.dir }); } }
    } else if (e.st === 'charge') {
      e.vx = 0; if (hit({ x: e.dir > 0 ? e.x + d.w : e.x - FLAME, y: e.y + 2, w: FLAME, h: 13 }, { x: p.x, y: p.y, w: P.w, h: P.h })) this.hurt(1, e.dir);
      if (e.tm <= 0) { e.st = 'wait'; e.tm = 0.7; e.cd = 1.5 - k * 0.5; }
    } else if (e.st === 'wait') {
      e.vx = approach(e.vx, 0, 400 * DT); if (e.tm <= 0) { e.st = 'move'; if (look) e.dir = look as 1 | -1; }
    } else {
      e.vx = approach(e.vx, e.dir * (e.kind === 'shield' ? 22 : 30 + k * 10), 300 * DT);
      // Turning round takes a moment, which is the time to shoot it in the back
      if (look && look !== e.dir) { e.st = 'wait'; e.tm = e.kind === 'shield' ? 1.05 - k * 0.2 : 0.5; }
      else if (look && e.cd <= 0 && e.ground && (e.kind === 'shield' || Math.abs(dx) < FLAME + 14)) { e.st = 'aim'; e.tm = 0.6 - k * 0.12; this.emit(e.kind === 'shield' ? 'alert' : 'pilot', cx, e.y); }
      else if (edge) { e.dir = -e.dir as 1 | -1; e.vx = 0; }
    }
  }

  /** A straight line between two points that no rock interrupts. */
  private clear(x0: number, y0: number, x1: number, y1: number) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 7); for (let i = 1; i < n; i++) if (this.tile(Math.floor((x0 + (x1 - x0) * i / n) / TILE), Math.floor((y0 + (y1 - y0) * i / n) / TILE)) === 1) return false; return true; }
  /** Follows the robot with a laser line, holds still for a moment, then fires along it. hx, hy is where the line points. */
  private stepSniper(e: EnemyState) {
    const p = this.s.p, x = e.x + 8, y = e.y + 7, px = p.x + P.w / 2, py = p.y + P.h / 2, far = Math.hypot(px - x, py - y), sees = this.s.status === 'play' && far * this.hush < 290 && far > 20 && Math.abs(py - y) < 130 && this.clear(x, y, px, py);
    if (e.st === 'move') { if (Math.abs(px - x) < 290) e.dir = px < x ? -1 : 1; if (sees && e.cd <= 0) { e.st = 'aim'; e.tm = 1.25 - this.heat * 0.2; e.n = 0; e.hx = px; e.hy = py; this.emit('laser', x, y); } }
    else if (e.st === 'aim') {
      if (e.tm > 0.4) { if (!sees) { e.st = 'move'; e.cd = 0.4; return; } e.hx = px; e.hy = py; e.dir = px < x ? -1 : 1; }
      else if (!e.n) { e.n = 1; this.emit('lock', x, y); }
      if (e.tm <= 0) { const q = Math.hypot(e.hx - x, e.hy - y) || 1, vx = (e.hx - x) / q * 430, vy = (e.hy - y) / q * 430; this.s.bullets.push({ id: this.s.ids++, x: x + vx * 0.03, y: y + vy * 0.03, vx, vy, own: false, dmg: 1, life: 1.2, grav: false, art: 'dart' }); this.emit('snipe', x, y, { dir: e.dir }); e.st = 'move'; e.cd = 1.7 - this.heat * 0.4; }
    }
  }
  /** Floats, closed most of the time. It opens to fire, which is when it can be hurt. */
  private stepPrism(e: EnemyState) {
    const p = this.s.p, d = ENEMY.prism, t = this.s.n * DT, x = e.x + d.w / 2, y = e.y + d.h / 2, px = p.x + P.w / 2, py = p.y + P.h / 2;
    e.x = e.hx + Math.sin(t * 0.8 + e.id) * 14; e.y = e.hy - d.h / 2 + Math.sin(t * 1.9 + e.id * 2) * 7; e.dir = px < x ? -1 : 1;
    if (e.st === 'move') { if (e.cd <= 0 && this.s.status === 'play' && Math.hypot(px - x, py - y) * this.hush < 230) { e.st = 'aim'; e.tm = 0.5; this.emit('prismOpen', x, y); } }
    else if (e.st === 'aim') { if (e.tm <= 0) { e.st = 'charge'; e.tm = 1.35 - this.heat * 0.2; const q = Math.hypot(px - x, py - y) || 1, v = 120 + this.heat * 25; if (this.s.status === 'play' && this.clear(x, y, px, py)) { this.s.bullets.push({ id: this.s.ids++, x, y, vx: (px - x) / q * v, vy: (py - y) / q * v, own: false, dmg: 1, life: 2, grav: false, art: 'ray' }); this.emit('prismShot', x, y); } } }
    else if (e.tm <= 0) { e.st = 'move'; e.cd = 1.5 - this.heat * 0.3; this.emit('prismShut', x, y); }
  }
  private wake(e: EnemyState) { e.st = 'aim'; e.tm = 0.65 - this.heat * 0.12; this.emit('wake', e.x + 7, e.y + 10); }
  /** Skater, frozen sleeper, snowball pitcher and cryo-bot. They walk the floor, and share gravity with the rest. */
  private stepFrosty(e: EnemyState) {
    const s = this.s, p = s.p, k = this.heat, d = ENEMY[e.kind], cx = e.x + d.w / 2, dx = p.x + P.w / 2 - cx, side = (dx < 0 ? -1 : 1) as 1 | -1, foot = Math.floor((e.y + d.h + 2) / TILE);
    const ledge = (dir: number) => { const q = this.tile(Math.floor((dir > 0 ? e.x + d.w + 2 : e.x - 2) / TILE), foot); return e.ground && q !== 1 && q !== 2; };
    if (e.kind === 'skater') {
      // It builds up speed towards the robot and slides past before it can turn
      if (e.st === 'aim') { e.vx = approach(e.vx, 0, 300 * DT); if (e.tm <= 0) { e.st = 'charge'; e.tm = 2.6; e.dir = side; } }
      else if (e.st === 'charge') { e.dir = side; e.vx = approach(e.vx, side * (150 + k * 30), 270 * DT); if (ledge(Math.sign(e.vx))) e.vx = 0; if (s.n % 14 === 0 && Math.abs(e.vx) > 60) this.emit('skate', cx, e.y + d.h, { dir: Math.sign(e.vx) }); if (e.tm <= 0) { e.st = 'wait'; e.tm = 0.9; } }
      else if (e.st === 'wait') { e.vx = approach(e.vx, 0, 170 * DT); if (ledge(Math.sign(e.vx))) e.vx = 0; if (e.tm <= 0) { e.st = 'move'; e.cd = 0.7 - k * 0.2; } }
      else { e.vx = approach(e.vx, e.dir * 48, 200 * DT); if (ledge(e.dir)) { e.dir = -e.dir as 1 | -1; e.vx = 0; } const look = this.see(e, 170, 34); if (look && e.cd <= 0 && e.ground) { e.st = 'aim'; e.tm = 0.55 - k * 0.12; e.dir = side; this.emit('alert', cx, e.y); } }
      return;
    }
    if (e.kind === 'sleeper') {
      if (e.st === 'wait') { e.vx = 0; e.dir = side; if (Math.abs(dx) < 62 && Math.abs(p.y - e.y) < 44 && s.status === 'play') this.wake(e); }
      else if (e.st === 'aim') { if (e.tm <= 0) { e.st = 'charge'; e.dir = side; this.emit('thawOut', cx, e.y + 10); } }
      else { if (Math.abs(dx) > 26 && Math.abs(dx) < 190) e.dir = side; if (ledge(e.dir)) e.vx = 0; else e.vx = approach(e.vx, e.dir * (72 + k * 22), 340 * DT); }
      return;
    }
    const look = this.see(e, e.kind === 'pitcher' ? 220 : 150, 40);
    if (e.st === 'aim') {
      e.vx = approach(e.vx, 0, 400 * DT);
      if (e.tm <= 0) {
        const x = cx + e.dir * 14; e.st = 'wait'; e.tm = 0.45;
        if (e.kind === 'pitcher') { s.bullets.push({ id: s.ids++, x, y: e.y + 6, vx: e.dir * (104 + k * 26), vy: -40, own: false, dmg: 1, life: 3.6, grav: true, art: 'snow' }); e.cd = 2.1 - k * 0.6; this.emit('pitch', x, e.y + 6, { dir: e.dir }); }
        else { s.bullets.push({ id: s.ids++, x, y: e.y + 8, vx: e.dir * (74 + k * 14), vy: 0, own: false, dmg: 1, life: 2.1, grav: false, art: 'frost', chill: true }); e.cd = 1.9 - k * 0.5; this.emit('frostShot', x, e.y + 8, { dir: e.dir }); }
      }
    } else if (e.st === 'wait') { e.vx = approach(e.vx, 0, 300 * DT); if (e.tm <= 0) e.st = 'move'; }
    else {
      e.vx = approach(e.vx, e.dir * (24 + k * 10), 300 * DT);
      if (look && e.cd <= 0 && e.ground) { if (look !== e.dir) { e.dir = look as 1 | -1; e.cd = 0.3; } else { e.st = 'aim'; e.tm = 0.65 - k * 0.14; this.emit(e.kind === 'pitcher' ? 'alert' : 'inhale', cx, e.y); } }
      else if (ledge(e.dir)) { e.dir = -e.dir as 1 | -1; e.vx = 0; }
    }
  }

  /** Elite guard, missile launcher and cloaked stalker. They stand on the floor, and share gravity with the rest. */
  private stepTroop(e: EnemyState) {
    const s = this.s, p = s.p, k = this.heat, d = ENEMY[e.kind], cx = e.x + d.w / 2, dx = p.x + P.w / 2 - cx, side = (dx < 0 ? -1 : 1) as 1 | -1, foot = Math.floor((e.y + d.h + 2) / TILE);
    const ledge = (dir: number) => { const q = this.tile(Math.floor((dir > 0 ? e.x + d.w + 2 : e.x - 2) / TILE), foot); return e.ground && q !== 1 && q !== 2; };
    if (e.kind === 'launcher') {
      e.vx = 0; if (Math.abs(dx) < 240) e.dir = side; const near = Math.abs(dx) * this.hush < 240 && Math.abs(p.y - e.y) < 110 && s.status === 'play' && this.clear(cx, e.y - 8, p.x + P.w / 2, p.y + P.h / 2);
      if (e.st === 'move') { if (near && e.cd <= 0) { e.st = 'aim'; e.tm = 0.7 - k * 0.15; this.emit('lockOn', cx, e.y); } }
      else if (e.tm <= 0) { e.st = 'move'; e.cd = 3.4 - k * 0.8; const x = cx + e.dir * 8, y = e.y - 6; s.bullets.push({ id: s.ids++, x, y, vx: e.dir * 50, vy: -110, own: false, dmg: 1, life: 3.8, grav: false, art: 'missile' }); this.emit('missile', x, y, { dir: e.dir }); }
      return;
    }
    if (e.kind === 'stalker') {
      // Unseen until the robot is close, then it lunges and needs a moment before it can hide again
      if (e.st === 'wait') { e.vx = 0; e.dir = side; if (e.cd <= 0 && Math.abs(dx) * this.hush < 100 && Math.abs(p.y - e.y) < 34 && s.status === 'play') { e.st = 'aim'; e.tm = 0.62 - k * 0.12; this.emit('uncloak', cx, e.y + 10); } }
      else if (e.st === 'aim') { e.vx = approach(e.vx, 0, 400 * DT); if (e.tm <= 0) { e.st = 'charge'; e.tm = 0.55; e.dir = side; this.emit('lunge', cx, e.y + 10, { dir: e.dir }); } }
      else if (e.st === 'charge') { e.vx = ledge(e.dir) ? 0 : e.dir * (215 + k * 20); if (e.tm <= 0) { e.st = 'stun'; e.tm = 1.2; } }
      else { e.vx = approach(e.vx, 0, 700 * DT); if (e.tm <= 0) { e.st = 'wait'; e.cd = 0.7; this.emit('cloak', cx, e.y + 10); } }
      if (e.st === 'stun') { /* open to be touched and shot, as usual */ }
      return;
    }
    const look = this.see(e, 200, 44);
    if (e.st === 'aim') { e.vx = approach(e.vx, 0, 500 * DT); if (e.tm <= 0) { if (e.n % 2) { e.st = 'air'; e.vy = -262; e.vx = -e.dir * 36; e.ground = false; e.tm = 0.26; this.emit('hop', cx, e.y + d.h); } else { e.st = 'charge'; e.tm = 0.46; this.enemyShot(e, e.y + 10); } } }
    // Two shots from the ground, or one from the air: read which one is coming
    else if (e.st === 'charge') { e.vx = approach(e.vx, 0, 500 * DT); if (e.tm <= 0.2 && e.hx !== -1) { e.hx = -1; this.enemyShot(e, e.y + 10); } if (e.tm <= 0) { e.st = 'wait'; e.tm = 0.4; e.hx = 0; e.n++; e.cd = 1.7 - k * 0.5; } }
    else if (e.st === 'air') { if (e.tm <= 0 && e.hx !== -1) { e.hx = -1; this.enemyShot(e, e.y + 10); } if (e.ground && e.tm <= 0) { e.st = 'wait'; e.tm = 0.45; e.hx = 0; e.n++; e.cd = 1.5 - k * 0.5; } }
    else if (e.st === 'wait') { e.vx = approach(e.vx, 0, 400 * DT); if (e.tm <= 0) e.st = 'move'; }
    else {
      e.vx = approach(e.vx, e.dir * (34 + k * 12), 300 * DT);
      if (look && e.cd <= 0 && e.ground) { if (look !== e.dir) { e.dir = look as 1 | -1; e.cd = 0.25; } else { e.st = 'aim'; e.tm = 0.62 - k * 0.16; e.hx = 0; this.emit('alert', cx, e.y); } } else if (ledge(e.dir)) { e.dir = -e.dir as 1 | -1; e.vx = 0; }
    }
  }
  /** Hovers behind the others and repairs whichever is damaged. Harmless on its own. */
  private stepMedic(e: EnemyState) {
    const s = this.s, p = s.p, d = ENEMY.medic, t = s.n * DT, x = e.x + 7, y = e.y + 7; let to: EnemyState | null = null, best = MEND;
    for (const o of s.enemies) { const q = Math.hypot(o.x + ENEMY[o.kind].w / 2 - x, o.y + ENEMY[o.kind].h / 2 - y); if (o !== e && o.hp < ENEMY[o.kind].hp && q < best) { best = q; to = o; } }
    if (to) { e.st = 'charge'; e.dir = to.x < e.x ? -1 : 1; if (e.cd <= 0) { e.cd = 0.62; to.hp = Math.min(ENEMY[to.kind].hp, to.hp + 5); this.emit('mend', x, y, { tx: to.x + ENEMY[to.kind].w / 2, ty: to.y + ENEMY[to.kind].h / 2 }); } } else { e.st = 'move'; e.dir = p.x < e.x ? -1 : 1; }
    // It keeps away from the robot
    const px = p.x + P.w / 2, goal = clamp(Math.abs(px - x) < 95 ? x + (px < x ? 40 : -40) : e.hx + 7, e.hx - 60, e.hx + 74);
    e.vx = approach(e.vx, clamp((goal - x) * 2.5, -58, 58), 220 * DT); e.vy = approach(e.vy, clamp((e.hy - 7 + Math.sin(t * 2.1 + e.id) * 8 - e.y) * 3, -50, 50), 240 * DT);
    const nx = e.x + e.vx * DT, ny = e.y + e.vy * DT; if (!this.solidBox(nx, e.y, d.w, d.h)) e.x = nx; else e.vx = 0; if (!this.solidBox(e.x, ny, d.w, d.h)) e.y = ny;
  }
  /** Flies level with the robot at a distance, fires, and changes its height. */
  private stepJetter(e: EnemyState) {
    const s = this.s, p = s.p, k = this.heat, d = ENEMY.jetter, t = s.n * DT, x = e.x + 7, px = p.x + P.w / 2, home = e.hx + 7, awake = s.status === 'play' && Math.abs(px - home) * this.hush < 230 && Math.abs(p.y + 10 - e.hy) < 110, side = (px < x ? -1 : 1) as 1 | -1;
    let gx = home + Math.sin(t * 0.8 + e.id) * 20, gy = e.hy;
    if (awake) { e.dir = side; gx = clamp(px - side * 105, home - 90, home + 90); gy = clamp(e.n % 2 ? p.y - 34 : p.y + 4, e.hy - 70, e.hy + 70); }
    if (e.st === 'aim') { gx = x; if (e.tm <= 0) { this.enemyShot(e, e.y + 10); e.st = 'move'; e.n++; e.cd = 1.7 - k * 0.45; } }
    else if (awake && e.cd <= 0 && Math.abs(e.y + 10 - (e.n % 2 ? p.y - 24 : p.y + 14)) < 16 && this.clear(x, e.y + 10, px, e.y + 10)) { e.st = 'aim'; e.tm = 0.5 - k * 0.12; this.emit('alert', x, e.y); }
    e.vx = approach(e.vx, clamp((gx - x) * 2.4, -92, 92), 260 * DT); e.vy = approach(e.vy, e.st === 'aim' ? 0 : clamp((gy + Math.sin(t * 3 + e.id) * 4 - 10 - e.y + 10 - d.h / 2) * 3, -85, 85), 320 * DT);
    const nx = e.x + e.vx * DT, ny = e.y + e.vy * DT; if (!this.solidBox(nx, e.y, d.w, d.h)) e.x = nx; else e.vx = 0; if (!this.solidBox(e.x, ny, d.w, d.h)) e.y = ny; else e.vy = 0;
  }

  /** The launch site: lasers, doors, live floors, engine fire, falling cargo and the fire in the tower. */
  private stepSite(t: number) {
    const s = this.s, p = s.p, lv = this.level, me = { x: p.x, y: p.y, w: P.w, h: P.h }, cx = p.x + P.w / 2, cy = p.y + P.h / 2, near = (x: number, y: number, by = 400) => Math.abs(x - cx) < by && Math.abs(y - cy) < by;
    for (const d of lv.beams) {
      const mx = d.vert ? d.x : d.x + d.len / 2, my = d.vert ? d.y + d.len / 2 : d.y; if (!near(mx, my, 320 + d.len / 2)) continue; const st = beamAt(d, t), was = beamAt(d, t - DT), o = beamOff(d, t);
      if (st !== was) this.emit(st === 2 ? 'beamOn' : st === 1 ? 'beamWarn' : 'beamOff', mx, my);
      if (st === 2 && hit(d.vert ? { x: d.x + o - 2, y: d.y, w: 4, h: d.len } : { x: d.x, y: d.y + o - 2, w: d.len, h: 4 }, me)) this.hurt(1, d.vert ? (cx < d.x + o ? -1 : 1) : -p.dir);
    }
    lv.doors.forEach((d, i) => {
      if (s.doors[i] <= 0) return; const was = s.doors[i], left = s.doors[i] = was - DT;
      if (left < 1.5 && left > 0 && Math.floor(left / 0.3) !== Math.floor(was / 0.3)) this.emit('doorTick', d.x + 8, d.y + d.h / 2, { n: i });
      // A door never closes on the robot
      if (left <= 0) { if (hit({ x: d.x - 1, y: d.y, w: TILE + 2, h: d.h }, me)) s.doors[i] = 0.05; else { s.doors[i] = 0; this.emit('doorShut', d.x + 8, d.y + d.h / 2, { n: i }); this.props?.setIce(s.walls, s.holes, s.doors); } }
    });
    for (const d of lv.zaps) {
      if (!near(d.x + d.w / 2, d.y, 320 + d.w / 2)) continue; const st = zapAt(d, t); if (st !== zapAt(d, t - DT)) this.emit(st === 2 ? 'zapOn' : st === 1 ? 'zapWarn' : 'zapOff', d.x + d.w / 2, d.y);
      if (st === 2 && Math.abs(p.y + P.h - d.y) < 3 && p.x + P.w > d.x + 2 && p.x < d.x + d.w - 2) this.hurt(1, -p.dir, true);
    }
    for (const d of lv.blasts) {
      if (!near(d.x + d.w / 2, d.y, 340 + d.w / 2)) continue; const q = blastAt(d, t), was = blastAt(d, t - DT); if (q.st !== was.st) this.emit(q.st === 2 ? 'engineOn' : q.st === 1 ? 'engineWarn' : 'engineOff', d.dir > 0 ? d.x : d.x + d.w, d.y + d.h / 2, { dir: d.dir });
      if (q.st === 2 && hit({ x: d.dir > 0 ? d.x : d.x + d.w - q.far, y: d.y + 3, w: q.far, h: d.h - 6 }, me)) this.hurt(1, d.dir);
    }
    for (const d of lv.falls) {
      if (!near(d.x, cy, 330) || cy < d.y0 - 260 || cy > d.y1 + 260) continue; const q = cargoAt(d, t), was = cargoAt(d, t - DT);
      if (q.st !== was.st) { this.emit(q.st === 1 ? 'cargoWarn' : q.st === 2 ? 'cargoDrop' : 'cargoCrash', d.x, q.st ? d.y0 : d.y1); if (!q.st) { this.props?.blast(d.x, d.y1, 70, 4); for (let i = 0; i < 3; i++) this.props?.gib(d.x, d.y1 - 12, 'scrap' + i, (i - 1) * 90, -150); } }
      if (q.st === 2 && hit({ x: d.x - CARGO / 2 + 2, y: q.y - CARGO / 2, w: CARGO - 4, h: CARGO }, me)) this.hurt(1, cx < d.x ? -1 : 1);
    }
    lv.surges.forEach((d, i) => {
      const v = s.surges[i]; if (v.st === 0 && s.status === 'play' && p.ground && p.y + P.h <= d.trigger && p.y + P.h > d.y1) { v.st = 1; this.emit('surge', cx, d.y0); }
      if (v.st !== 1) return; v.y -= d.speed * DT; if (s.n % 60 === 0) this.emit('roarFire', cx, v.y);
      if (v.y <= d.y1) { v.st = 2; this.emit('surgeEnd', cx, d.y1); }
      if (s.status === 'play' && p.y + P.h - 4 > v.y) { s.hits++; this.die('burn'); }
      if (s.enemies.some(e => e.y > v.y + 6)) s.enemies = s.enemies.filter(e => e.y <= v.y + 6);
    });
  }
  /** Marks the nearest robot in front, or a spot ahead if there is none. */
  private callStrike() {
    const s = this.s, p = s.p, cx = p.x + P.w / 2, cy = p.y + P.h / 2, o = s.boss; let best = 230, x = cx + p.dir * 84;
    for (const e of s.enemies) { const q = (e.x + ENEMY[e.kind].w / 2 - cx) * p.dir; if (q > 0 && q < best && Math.abs(e.y - p.y) < 130 && (!this.hidden(e) || e.kind === 'sleeper')) { best = q; x = e.x + ENEMY[e.kind].w / 2; } }
    if (o && !['sleep', 'dead', 'dying'].includes(o.st)) x = o.x + this.B.w / 2;
    s.strike = { x, y: cy, tm: 0 }; p.strike = STRIKE.wait; p.shootPose = 0.5; this.emit('strikeCall', cx, p.y, { tx: x });
  }
  private stepStrike(q: { x: number; y: number; tm: number }) {
    const s = this.s, was = q.tm; q.tm += DT; if (q.tm >= STRIKE.warn + STRIKE.time) { s.strike = null; return; }
    if (was >= STRIKE.warn || q.tm < STRIKE.warn) return;
    this.emit('strikeHit', q.x, q.y); this.props?.blast(q.x, q.y + 6, 46, 8, 15);
    for (const e of [...s.enemies]) { const d = ENEMY[e.kind]; if (Math.abs(e.x + d.w / 2 - q.x) < STRIKE.half + d.w / 2 && Math.abs(e.y - q.y) < 200) this.hurtEnemy(e, STRIKE.dmg, Math.sign(e.x - q.x) || 1, false); }
    const o = s.boss; if (o && !['sleep', 'drop', 'roar', 'dead', 'dying'].includes(o.st) && Math.abs(o.x + this.B.w / 2 - q.x) < STRIKE.half + this.B.w / 2) this.hurtBoss(o, STRIKE.boss, q.x, o.y + this.B.h / 2, 1);
  }

  /** Steam, chains, stalactites and the cave-in. */
  private stepHazards(t: number) {
    const s = this.s, p = s.p, lv = this.level, me = { x: p.x, y: p.y, w: P.w, h: P.h }, cx = p.x + P.w / 2, cy = p.y + P.h / 2;
    for (const d of lv.vents) {
      if (Math.abs(d.x - cx) > 400 || ventAt(d, t) !== 2) continue;
      if (ventAt(d, t - DT) !== 2) this.emit(d.cold ? 'frostJet' : 'vent', d.x, d.y);
      if (this.loadout.power !== (d.cold ? 'thermal' : 'hazmat') && hit({ x: d.x - 5, y: d.dir < 0 ? d.y - d.len : d.y, w: 10, h: d.len }, me)) this.hurt(1, cx < d.x ? -1 : 1, false, d.cold);
    }
    for (const d of lv.winds) if (d.period && mxNear(d, cx) && windAt(d, t) > 0 && windAt(d, t - DT) === 0) this.emit('gust', cx, cy, { dir: Math.sign(d.v), n: d.storm ? 1 : 0 });
    for (const d of lv.magnets) if (mxNear(d, cx, 260)) { const a = magnetAt(d, t), b = magnetAt(d, t - DT); if (a !== b) this.emit(a === 2 ? 'magOn' : a === 1 ? 'magWarn' : 'magOff', d.x + d.w / 2, d.y); }
    for (const d of lv.rolls) {
      if (cx < d.x0 - 360 || cx > d.x1 + 360) continue;
      if (cycle(d, t) < cycle(d, t - DT)) this.emit('tire', d.v < 0 ? d.x1 : d.x0, d.y - 9);
      for (const q of rollAt(d, t)) {
        if (hit({ x: q.x - 7, y: q.y - 7, w: 14, h: 14 }, me)) this.hurt(1, Math.sign(d.v));
        for (const b of s.bullets) if (b.own && Math.abs(b.x - q.x) < 10 && Math.abs(b.y - q.y) < 10) { b.life = 0; this.emit('tink', b.x, b.y, { dir: Math.sign(b.vx) }); }
      }
    }
    for (const d of lv.chains) {
      if (Math.abs(d.x - cx) > d.r + 20) continue;
      for (let a = 0; a < d.arms; a++) {
        const q = Math.PI * 2 * (t / d.period + d.phase + a / d.arms), ux = Math.cos(q), uy = Math.sin(q);
        for (let r = 12; r <= d.r; r += 12) if (Math.abs(d.x + ux * r - cx) < P.w / 2 + 3 && Math.abs(d.y + uy * r - cy) < P.h / 2 + 3) this.hurt(1, cx < d.x ? -1 : 1);
      }
    }
    for (const d of lv.pends) {
      if (Math.abs(d.x - cx) > 400) continue; const q = pendAt(d, t);
      // It whooshes each time it passes its lowest point
      if (q.x < d.x !== pendAt(d, t - DT).x < d.x) this.emit('swish', q.x, q.y);
      if (Math.hypot(clamp(q.x, p.x, p.x + P.w) - q.x, clamp(q.y, p.y, p.y + P.h) - q.y) < BOB) this.hurt(1, cx < q.x ? -1 : 1);
      for (const b of s.bullets) if (b.own && Math.hypot(b.x - q.x, b.y - q.y) < BOB) { b.life = 0; this.emit('tink', b.x, b.y, { dir: Math.sign(b.vx) }); }
    }
    for (const d of lv.thaws) if (mxNear(d, cx, 260)) { const a = thawAt(d, t), b = thawAt(d, t - DT); if (a !== b) this.emit(a === 2 ? 'iceForm' : a === 1 ? 'iceDrip' : 'iceGone', d.x + d.w / 2, d.y, { n: d.w }); }
    for (const d of lv.stamps) {
      if (Math.abs(d.x - cx) > 400) continue;
      const k = stampAt(d, t);
      if (k === 1 && stampAt(d, t - DT) < 1) this.emit('stamp', d.x + d.w / 2, d.y + d.len);
      if (k > 0.03 && hit({ x: d.x + 2, y: d.y, w: d.w - 4, h: d.len * k }, me)) this.hurt(1, cx < d.x + d.w / 2 ? -1 : 1);
    }
    s.teeth.forEach((q, i) => {
      const d = lv.teeth[i];
      if (q.st === 0) { if (Math.abs(d.x - cx) < 34 && cy > d.y && cy - d.y < 190 && s.status === 'play') { q.st = 1; q.tm = 0.5 - this.heat * 0.12; this.emit('rockWarn', d.x, d.y + 4); } }
      else if (q.st === 1) { if ((q.tm -= DT) <= 0) q.st = 2; }
      else if (q.st === 2) {
        q.vy = Math.min(300, q.vy + 800 * DT); q.y += q.vy * DT;
        const struck = hit({ x: d.x - 5, y: q.y + 4, w: 10, h: 18 }, me);
        if (struck) this.hurt(1, cx < d.x ? -1 : 1);
        if (struck || this.tile(Math.floor(d.x / TILE), Math.floor((q.y + 22) / TILE)) === 1) this.shatter(i);
        else if (q.y > lv.h * TILE + 40) q.st = 3;
      }
    });
    const c = lv.cavein, v = s.cave;
    if (!c) return;
    if (v.st === 0 && s.status === 'play' && p.x > c.trigger && p.x < c.x1) { v.st = 1; v.x = c.x0; this.emit('cavein', c.x0, cy); }
    if (v.st === 1) {
      v.x += c.speed * DT;
      if (s.n % 24 === 0) this.emit('rumble', v.x, cy);
      if (v.x >= c.x1) { v.x = c.x1; v.st = 2; this.emit('caveEnd', v.x, cy); }
      if (s.status === 'play' && cx < v.x) { s.hits++; this.die('crush'); }
      if (s.enemies.some(e => e.x < v.x - 10)) s.enemies = s.enemies.filter(e => e.x >= v.x - 10);
    } else if (v.st === 2 && p.x < v.x) { p.x = v.x; p.vx = Math.max(0, p.vx); }
  }
  private shatter(i: number) {
    const d = this.level.teeth[i], q = this.s.teeth[i]; q.st = 3; this.emit('rockBreak', d.x, q.y + 14);
    for (let k = 0; k < 3; k++) this.props?.gib(d.x, q.y + 12, 'pebble' + (k % 2), (k - 1) * 70, -110, 6, 5);
  }

  private stepEnemies() {
    const p = this.s.p, k0 = this.heat, stomped: EnemyState[] = [];
    for (const e of this.s.enemies) {
      const d = ENEMY[e.kind];
      if (Math.abs(e.x - p.x) > 360 || this.level.climb && Math.abs(e.y - p.y) > 230) continue;
      e.flash = Math.max(0, e.flash - DT); e.cd = Math.max(0, e.cd - DT); e.tm = Math.max(0, e.tm - DT);
      if (e.cold > 0) { e.cold -= DT; continue; }
      const box = { x: e.x, y: e.y, w: d.w, h: d.h };
      if (e.kind === 'sniper') this.stepSniper(e);
      else if (e.kind === 'medic') this.stepMedic(e);
      else if (e.kind === 'jetter') this.stepJetter(e);
      else if (e.kind === 'prism') this.stepPrism(e);
      else if (e.kind === 'bat') this.stepBat(e);
      else if (e.kind === 'mortar') this.stepMortar(e);
      else if (e.kind === 'spider') this.stepSpider(e);
      else if (e.kind === 'mole') this.stepMole(e);
      else if (e.kind === 'drone' || e.kind === 'carrier') this.stepDrone(e);
      else if (e.kind === 'leaper') this.stepLeaper(e);
      else if (e.kind === 'turret') {
        if (e.st === 'move') { if (e.cd <= 0 && this.see(e, 240, 90) === e.dir) { e.st = 'aim'; e.tm = 0.5; e.n = 2; this.emit('alert', e.x + 7, e.y); } }
        else if (e.tm <= 0) { this.enemyShot(e, e.y + 7); if (--e.n > 0) e.tm = 0.28; else { e.st = 'move'; e.cd = 2.2 - k0 * 0.7; } }
      } else {
        const footY = Math.floor((e.y + d.h + 2) / TILE);
        if (e.kind === 'tick' || e.kind === 'shield' || e.kind === 'torcher') { this.stepWalker(e); if (e.hp <= 0) continue; }
        else if (e.kind === 'skater' || e.kind === 'sleeper' || e.kind === 'pitcher' || e.kind === 'cryo') this.stepFrosty(e);
        else if (e.kind === 'elite' || e.kind === 'launcher' || e.kind === 'stalker') this.stepTroop(e);
        else if (e.kind === 'rammer') {
          const ax = Math.floor((e.dir > 0 ? e.x + d.w + 1 : e.x - 1) / TILE), k = this.tile(ax, footY), edge = e.ground && k !== 1 && k !== 2;
          if (e.st === 'aim') { e.vx = approach(e.vx, 0, 500 * DT); if (e.tm <= 0) { e.st = 'charge'; e.tm = 1.5; } }
          else if (e.st === 'charge') {
            e.vx = approach(e.vx, e.dir * (165 + k0 * 30), 480 * DT);
            const wall = this.solidBox(e.x + e.dir * 3, e.y, d.w, d.h);
            if (wall || edge || e.tm <= 0) { e.st = 'stun'; e.tm = wall ? 2 : 1.3; e.vx = edge ? 0 : -e.dir * 40; this.emit(wall ? 'crash' : 'skid', e.x + d.w / 2 + e.dir * 11, e.y + 8, { dir: e.dir }); }
          } else if (e.st === 'stun') { e.vx = approach(e.vx, 0, 300 * DT); if (e.tm <= 0) { e.st = 'move'; e.cd = 0.6; const look = this.see(e, 200, 40); if (look) e.dir = look as 1 | -1; } }
          else {
            e.vx = approach(e.vx, e.dir * 26, 300 * DT);
            const look = this.see(e, 150, 28);
            if (look && e.cd <= 0 && e.ground) { e.dir = look as 1 | -1; e.st = 'aim'; e.tm = 0.65 - k0 * 0.15; this.emit('ram', e.x + d.w / 2, e.y); }
            else if (edge) { e.dir = -e.dir as 1 | -1; e.vx = 0; }
          }
        } else if (e.kind === 'patroller' || e.kind === 'guard') {
          if (e.st === 'aim') {
            e.vx = approach(e.vx, 0, 400 * DT);
            if (e.tm <= 0) { this.enemyShot(e, e.y + 9); if (--e.n > 0) e.tm = 0.24; else { e.st = 'wait'; e.tm = 0.35; e.cd = 1.9 - k0 * 0.6; } }
          } else if (e.st === 'wait') { if (e.tm <= 0) e.st = 'move'; }
          else {
            e.vx = approach(e.vx, e.dir * (28 + k0 * 14), 300 * DT);
            const look = this.see(e, 165, 26);
            if (look && e.cd <= 0 && e.ground) { if (look !== e.dir) { e.dir = look as 1 | -1; e.cd = 0.25; } else { e.st = 'aim'; e.tm = 0.6 - k0 * 0.2; e.n = e.kind === 'guard' ? 2 : 1; this.emit('alert', e.x + 7, e.y); } }
            const ax = Math.floor((e.dir > 0 ? e.x + d.w + 1 : e.x - 1) / TILE), k = this.tile(ax, footY);
            if (e.ground && k !== 1 && k !== 2) { e.dir = -e.dir as 1 | -1; e.vx = 0; }
          }
        } else {
          if (e.ground) {
            e.vx = approach(e.vx, 0, 700 * DT);
            const look = this.see(e, 190, 80);
            if (look) e.dir = look as 1 | -1;
            if (e.tm <= 0) {
              const cx = e.x + d.w / 2 + e.dir * 40; let ok = false;
              for (let k = -2; k <= 1; k++) { const q = this.tile(Math.floor(cx / TILE), footY + k); if (q === 1 || q === 2) ok = true; if (q >= 3) { ok = false; break; } }
              e.vy = e.kind === 'hopper' ? -235 : -200; e.vx = look && ok ? e.dir * (e.kind === 'splitter' ? 56 : e.kind === 'bit' ? 92 : 74) : 0; e.ground = false; e.tm = look ? 0.85 - k0 * 0.2 : 1.4; e.n++; e.st = 'air';
              this.emit('hop', e.x + 7, e.y + d.h);
            }
          } else if (e.st === 'air' && e.vy > -20) {
            e.st = 'move';
            if (e.kind === 'hopper' && e.n % 2 === 0 && this.see(e, 170, 60)) this.enemyShot(e, e.y + 8);
          }
        }
        if (this.moveX(box, e.vx * DT)) { if (['patroller', 'guard', 'rammer', 'shield', 'torcher', 'tick', 'skater', 'pitcher', 'cryo', 'elite', 'stalker'].includes(e.kind) && e.st === 'move' || e.kind === 'sleeper') e.dir = -e.dir as 1 | -1; e.vx = 0; }
        const pb = box.y + d.h;
        e.vy = Math.min(300, e.vy + 900 * DT); box.y += e.vy * DT;
        e.ground = false;
        if (e.vy >= 0 && (this.solidBox(box.x, box.y, d.w, d.h) || this.plankUnder(box.x, d.w, pb, box.y + d.h))) { box.y = Math.floor((box.y + d.h - 0.001) / TILE) * TILE - d.h; e.vy = 0; e.ground = true; }
        else if (e.vy < 0 && this.solidBox(box.x, box.y, d.w, d.h)) { box.y = (Math.floor(box.y / TILE) + 1) * TILE; e.vy = 0; }
        e.x = box.x; e.y = box.y;
      }
      if (e.st !== 'stun' && e.kind !== 'tick' && !this.hidden(e) && hit({ x: e.x + 2, y: e.y + 2, w: d.w - 4, h: d.h - 3 }, { x: p.x, y: p.y, w: P.w, h: P.h })) {
        if (this.loadout.power === 'stomp' && p.vy > 40 && p.y + P.h < e.y + d.h * 0.65) stomped.push(e); else this.hurt(1, Math.sign(p.x - e.x) || 1);
      }
    }
    if (stomped.length) { p.vy = -270; p.sprung = true; p.spare = true; p.dashAir = true; for (const e of stomped) { this.emit('stomp', e.x + ENEMY[e.kind].w / 2, e.y); this.hurtEnemy(e, 10, p.dir); } }
    const fell = this.s.enemies.some(e => e.y > this.level.h * TILE + 30);
    if (fell) this.s.enemies = this.s.enemies.filter(e => e.y <= this.level.h * TILE + 30);
  }

  private dropRocks(n: number) {
    const { x0, x1 } = this.level.boss!, p = this.s.p;
    for (let i = 0; i < n; i++) {
      const x = i === 0 ? p.x + P.w / 2 : x0 + 14 + (x1 - x0 - 28) * ((i - 0.5 + (this.rnd() - 0.5) * 0.7) / (n - 1));
      const r: Rock = { x: clamp(x, x0 + 10, x1 - 10), y: this.ceilY + 6, vy: 0, wait: 0.75 + i * 0.14 };
      this.s.rocks.push(r); this.emit('rockWarn', r.x, r.y);
    }
  }
  private stepRocks() {
    const s = this.s, p = s.p;
    for (const r of s.rocks) {
      if ((r.wait -= DT) > 0) continue;
      r.vy = Math.min(270, r.vy + 720 * DT); r.y += r.vy * DT;
      if (hit({ x: r.x - 6, y: r.y - 6, w: 12, h: 12 }, { x: p.x, y: p.y, w: P.w, h: P.h })) { this.hurt(1, Math.sign(p.x - r.x) || 1); r.wait = -99; }
      if (this.tile(Math.floor(r.x / TILE), Math.floor((r.y + 7) / TILE)) === 1) r.wait = -99;
      if (r.wait <= -90) {
        this.emit('rockBreak', r.x, r.y);
        for (let i = 0; i < 3; i++) this.props?.gib(r.x, r.y - 2, 'pebble' + (i % 2), (i - 1) * 70, -110, 6, 5);
      }
    }
    if (s.rocks.some(r => r.wait <= -90)) s.rocks = s.rocks.filter(r => r.wait > -90);
  }

  private stepBoss(b: BossState) {
    const s = this.s, p = s.p, def = this.level.boss!, floor = def.floor - this.B.h, king = def.kind === 'king', cold = def.kind === 'warden', gate = def.kind === 'gate';
    b.flash = Math.max(0, b.flash - DT);
    const go = (st: BossState['st'], tm: number) => { b.st = st; b.tm = tm; b.n = 0; };
    const cx = b.x + this.B.w / 2, px = p.x + P.w / 2;
    if (b.st === 'dead') return;
    if (b.st === 'sleep') {
      if (p.x > def.trigger && s.status === 'play') { s.gate = true; go('drop', 0.9); this.syncGate(); this.emit('gate', def.x0, def.floor); }
      return;
    }
    b.tm -= DT;
    if (b.st === 'drop' && king) {
      if (b.tm <= 0 && (b.y += 130 * DT) >= this.ceilY + 46) { b.y = this.ceilY + 46; go('roar', 1.2); this.emit('kingIn', cx, b.y + this.B.h); }
      return;
    }
    if (b.st === 'drop') {
      if (b.tm <= 0) { b.vy = Math.min(420, b.vy + 900 * DT); b.y += b.vy * DT; }
      if (b.y >= floor) { b.y = floor; b.vy = 0; go('roar', 1.3); this.emit('bossLand', cx, def.floor); this.props?.blast(cx, def.floor, 160, 5); }
      return;
    }
    if (b.st === 'dying') {
      if (Math.floor(b.tm * 7) !== Math.floor((b.tm + DT) * 7)) this.emit('bossPop', b.x + this.rnd() * this.B.w, b.y + this.rnd() * this.B.h);
      if (b.tm <= 0) {
        b.st = 'dead'; s.gate = false; this.syncGate(); this.emit('bossDead', cx, b.y + 20);
        if (this.props) { this.props.blast(cx, b.y + 20, 150, 7); for (let i = 0; i < 14; i++) this.props.gib(cx + (i - 7) * 4, b.y + 16, i % 3 ? (gate ? 'gate_g' : cold ? 'warden_g' : king ? 'king_g' : 'boss_g') + (i % 2) : 'scrap' + (i % 2), (i - 7) * 40, -200 - this.rnd() * 160, 9, 8); }
      }
      return;
    }
    const p2 = b.phase === 2;
    if (king) return this.stepKing(b, go);
    if (cold) return this.stepWarden(b, go);
    if (gate) return this.stepGate(b, go);
    switch (b.st) {
      case 'roar': case 'recover':
        b.vx = 0;
        if (b.tm <= 0) {
          b.dir = px > cx ? 1 : -1;
          if (b.st === 'recover') { go('lob', 1.15); this.emit('bossLob', cx, b.y); } else { go('rev', 0.9); this.emit('bossRev', cx, b.y); }
        }
        break;
      case 'lob':
        if (b.n < (p2 ? 4 : 3) && b.tm < 0.75 - b.n * 0.2) {
          const T = 1.0, aim = clamp(px + (b.n - 1) * 44, def.x0 + 8, def.x1 - 8);
          s.bullets.push({ id: s.ids++, x: cx, y: b.y + 4, vx: (aim - cx) / T, vy: -(420 * T) / 2 + (def.floor - b.y) / T * 0.9, own: false, dmg: 1, life: 3, grav: true });
          b.n++; this.emit('enemyShot', cx, b.y, { dir: b.dir });
        }
        if (b.tm <= 0) { b.dir = px > cx ? 1 : -1; go('rev', p2 ? 0.65 : 0.85); this.emit('bossRev', cx, b.y); }
        break;
      case 'rev':
        if (b.tm <= 0) go('charge', 9);
        break;
      case 'charge': {
        b.vx = approach(b.vx, b.dir * (p2 ? 250 : 205), 520 * DT);
        b.x += b.vx * DT;
        this.props?.plough({ x: b.x, y: b.y, w: this.B.w, h: this.B.h }, b.vx);
        const wall = b.dir > 0 ? b.x + this.B.w >= def.x1 : b.x <= def.x0;
        if (wall) {
          b.x = b.dir > 0 ? def.x1 - this.B.w : def.x0; b.vx = 0;
          this.emit('bossCrash', b.dir > 0 ? def.x1 : def.x0, b.y + 20, { dir: b.dir });
          this.props?.blast(b.x + this.B.w / 2, def.floor, 220, 3);
          if (p2 && b.chain === 0) { b.chain = 1; go('stun', 0.9); this.dropRocks(3); }
          else { b.chain = 0; go('stun', p2 ? 2.3 : 2.6); this.dropRocks(p2 ? 6 : 4); }
        }
        break;
      }
      case 'stun':
        if (b.tm <= 0) {
          if (b.chain === 1) { b.dir = -b.dir as 1 | -1; go('rev', 0.5); this.emit('bossRev', cx, b.y); }
          else go('recover', 0.5);
        }
        break;
    }
    if (b.st !== 'stun' && hit({ x: b.x + 5, y: b.y + 7, w: this.B.w - 10, h: this.B.h - 7 }, { x: p.x, y: p.y, w: P.w, h: P.h }))
      this.hurt(b.st === 'charge' ? 2 : 1, Math.sign(px - cx) || 1);
  }
  /** The Magnet King rides a rail under the roof. It throws scrap, then drops on the robot and sticks to the metal floor. */
  private stepKing(b: BossState, go: (st: BossState['st'], tm: number) => void) {
    const s = this.s, p = s.p, def = this.level.boss!, B = this.B, floor = def.floor - B.h, hang = this.ceilY + 46, p2 = b.phase === 2, cx = b.x + B.w / 2, px = p.x + P.w / 2;
    const follow = (sp: number) => { b.vx = approach(b.vx, clamp((px - cx) * 5, -sp, sp), 900 * DT); b.x = clamp(b.x + b.vx * DT, def.x0 + 4, def.x1 - B.w - 4); if (Math.abs(px - cx) > 8) b.dir = px < cx ? -1 : 1; };
    switch (b.st) {
      case 'roar': if (b.tm <= 0) { go('pull', 1.5); this.emit('kingPull', cx, b.y + B.h); } break;
      case 'pull':
        follow(p2 ? 70 : 45); if (s.n % 2 === 0) this.props?.attract(cx, b.y + B.h + 14, 330);
        // In the second half it drags the robot along too
        if (p2 && s.status === 'play' && this.loadout.power !== 'grip') { const box = { x: p.x, y: p.y, w: P.w, h: P.h }; this.moveX(box, Math.sign(cx - px) * Math.min(48, Math.abs(cx - px) * 4) * DT); p.x = box.x; }
        if (b.tm <= 0) go('throw', p2 ? 2.1 : 1.8);
        break;
      case 'throw': {
        const all = p2 ? 6 : 4, gap = p2 ? 0.27 : 0.34;
        if (b.n < all && b.tm < (p2 ? 1.95 : 1.65) - b.n * gap) {
          const T = 0.95, y = b.y + B.h + 10, aim = clamp(px + [0, -52, 46, 0, 78, -84][b.n], def.x0 + 8, def.x1 - 8);
          s.bullets.push({ id: s.ids++, x: cx, y, vx: (aim - cx) / T, vy: (def.floor - 8 - y) / T - 420 * T / 2, own: false, dmg: 1, life: 3, grav: true, art: 'junk' }); b.n++; this.emit('kingThrow', cx, y, { dir: b.dir });
        }
        if (b.tm <= 0) { go('aim', 1.15); this.emit('kingAim', cx, b.y + B.h); }
        break;
      }
      case 'aim': if (b.tm > (p2 ? 0.3 : 0.36)) follow(300); else b.vx = 0; if (b.tm <= 0) { b.vy = 60; go('slam', 9); } break;
      case 'slam':
        b.vy = Math.min(640, b.vy + 1900 * DT); b.y += b.vy * DT;
        if (b.y >= floor) {
          b.y = floor; b.vy = 0; this.emit('kingSlam', cx, def.floor); this.props?.blast(cx, def.floor, 210, 6);
          // The landing sends a wave along the floor each way
          if (p2) for (const q of [-1, 1]) s.bullets.push({ id: s.ids++, x: cx + q * 34, y: def.floor - 6, vx: q * 165, vy: 0, own: false, dmg: 1, life: 2.6, grav: false, art: 'wave' });
          if (p2 && b.chain === 0) { b.chain = 1; go('stun', 0.8); } else { b.chain = 0; go('stun', p2 ? 2.7 : 3); }
        }
        break;
      case 'stun': if (b.tm <= 0) { go('rise', 9); this.emit('kingRise', cx, b.y); } break;
      case 'rise': b.y -= 175 * DT; if (b.y <= hang) { b.y = hang; if (b.chain) { go('aim', 0.95); this.emit('kingAim', cx, b.y + B.h); } else { go('pull', 1.4); this.emit('kingPull', cx, b.y + B.h); } } break;
    }
    if (b.st !== 'stun' && s.status === 'play' && hit({ x: b.x + 5, y: b.y + 4, w: B.w - 10, h: B.h - 4 }, { x: p.x, y: p.y, w: P.w, h: P.h })) this.hurt(b.st === 'slam' ? 2 : 1, Math.sign(px - cx) || 1);
  }
  /**
   * The Gatekeeper fights like each boss before it. First it charges until it hits a wall, then it takes off and drops on the robot,
   * and at the end it does both while the floor panels carry current. After every crash its core is open.
   */
  private stepGate(b: BossState, go: (st: BossState['st'], tm: number) => void) {
    const s = this.s, p = s.p, def = this.level.boss!, B = this.B, floor = def.floor - B.h, hang = this.ceilY + 34, ph = b.phase, cx = b.x + B.w / 2, px = p.x + P.w / 2;
    const look = () => { if (Math.abs(px - cx) > 8) b.dir = px < cx ? -1 : 1; };
    const next = () => {
      const what = ph === 1 ? ['volley', 'rev'][b.turn++ % 2] : ph === 2 ? 'rise' : ['rise', 'volley', 'rev'][b.turn++ % 3]; b.chain = 0; look();
      if (what === 'volley') { go('volley', 2.3); this.emit('gateArm', cx, b.y); } else if (what === 'rev') { go('rev', ph === 3 ? 0.75 : 0.9); this.emit('gateRev', cx, b.y); } else { go('rise', 9); this.emit('gateLift', cx, b.y + B.h); }
    };
    if (ph === 3 && b.st !== 'roar') {
      const was = gridAt(b.grid).st; b.grid += DT; const g = gridAt(b.grid);
      if (g.st !== was) this.emit(g.st === 2 ? 'gridOn' : g.st === 1 ? 'gridWarn' : 'gridOff', (def.x0 + def.x1) / 2, def.floor);
      if (g.st === 2 && p.y + P.h > def.floor - 3 && Math.floor((px - def.x0) / PANEL) % 2 === g.odd) this.hurt(1, -p.dir, true);
    }
    switch (b.st) {
      case 'roar': b.vx = 0; if (b.y < floor) { b.vy = Math.min(420, b.vy + 900 * DT); b.y = Math.min(floor, b.y + b.vy * DT); } look(); if (b.tm <= 0) next(); break;
      case 'volley':
        // A low shot to jump over, then a high one to stay under
        if (b.n < 4 && b.tm < 1.75 - b.n * 0.42) { const low = b.n % 2 === 0, x = cx + b.dir * 30, y = def.floor - (low ? 9 : 35); if (b.n === 0) look(); s.bullets.push({ id: s.ids++, x, y, vx: b.dir * (ph === 3 ? 185 : 165), vy: 0, own: false, dmg: 1, life: 3.4, grav: false, art: 'bolt' }); b.n++; this.emit('gateShot', x, y, { dir: b.dir }); }
        if (b.tm <= 0) next();
        break;
      case 'rev': if (b.tm > 0.3) look(); if (b.tm <= 0) go('charge', 9); break;
      case 'charge': {
        b.vx = approach(b.vx, b.dir * (ph === 3 ? 255 : 225), 560 * DT); b.x += b.vx * DT; this.props?.plough({ x: b.x, y: b.y, w: B.w, h: B.h }, b.vx);
        if (b.dir > 0 ? b.x + B.w >= def.x1 : b.x <= def.x0) { b.x = b.dir > 0 ? def.x1 - B.w : def.x0; b.vx = 0; this.emit('bossCrash', b.dir > 0 ? def.x1 : def.x0, b.y + 20, { dir: b.dir }); this.props?.blast(b.x + B.w / 2, def.floor, 220, 3); this.dropRocks(ph === 3 ? 4 : 3); go('stun', ph === 3 ? 2.9 : 3.1); }
        break;
      }
      case 'rise': b.y -= 200 * DT; if (b.y <= hang) { b.y = hang; b.vx = 0; go('hover', ph === 3 ? 1.5 : 1.9); } break;
      case 'hover':
        b.vx = approach(b.vx, clamp((px - cx) * 3, -80, 80), 600 * DT); b.x = clamp(b.x + b.vx * DT, def.x0 + 4, def.x1 - B.w - 4); look();
        if (b.n < 2 && b.tm < 1.4 - b.n * 0.6) { const q = b.n ? 1 : -1; b.n++; s.bullets.push({ id: s.ids++, x: cx + q * 22, y: b.y + B.h - 6, vx: q * 70, vy: 40, own: false, dmg: 1, life: 3.4, grav: false, art: 'missile' }); this.emit('missile', cx + q * 22, b.y + B.h - 6); }
        if (b.tm <= 0) { go('aim', 1); this.emit('gateAim', cx, b.y + B.h); }
        break;
      case 'aim': if (b.tm > 0.36) { b.vx = approach(b.vx, clamp((px - cx) * 5, -290, 290), 900 * DT); b.x = clamp(b.x + b.vx * DT, def.x0 + 4, def.x1 - B.w - 4); } else b.vx = 0; if (b.tm <= 0) { b.vy = 60; go('slam', 9); } break;
      case 'slam':
        b.vy = Math.min(640, b.vy + 1900 * DT); b.y += b.vy * DT;
        if (b.y >= floor) {
          b.y = floor; b.vy = 0; this.emit('gateSlam', cx, def.floor); this.props?.blast(cx, def.floor, 210, 6);
          for (const q of [-1, 1]) s.bullets.push({ id: s.ids++, x: cx + q * 30, y: def.floor - 6, vx: q * 160, vy: 0, own: false, dmg: 1, life: 2.4, grav: false, art: 'wave' });
          go('stun', ph === 3 ? 2.8 : 3);
        }
        break;
      case 'stun': if (b.tm <= 0) next(); break;
    }
    if (b.st !== 'stun' && s.status === 'play' && hit({ x: b.x + 5, y: b.y + 5, w: B.w - 10, h: B.h - 5 }, { x: p.x, y: p.y, w: P.w, h: P.h })) this.hurt(b.st === 'slam' || b.st === 'charge' ? 2 : 1, Math.sign(px - cx) || 1);
  }
  /** Damage to a boss's core, and the change into its next form. */
  private hurtBoss(o: BossState, dmg: number, x: number, y: number, dir: number) {
    const s = this.s, gate = this.level.boss!.kind === 'gate', cx = o.x + this.B.w / 2;
    o.hp = Math.max(0, o.hp - dmg); o.flash = 0.1; this.emit('hitBoss', x, y, { dir });
    if (o.hp <= 0) { o.st = 'dying'; o.tm = 2.4; s.rocks = []; s.bullets.forEach(q => { if (!q.own) q.life = 0; }); this.emit('bossDying', cx, o.y); }
    else if (o.phase < (gate ? 3 : 2) && o.hp <= o.max * (gate ? 1 - o.phase / 3 : 0.5)) { o.phase++; this.emit('bossPhase', cx, o.y); if (gate) { o.st = 'roar'; o.tm = 1.7; o.n = 0; o.turn = 0; o.vx = o.vy = 0; s.rocks = []; s.bullets.forEach(q => { if (!q.own) q.life = 0; }); } }
  }
  private panels() { return this.s.holes.reduce((n, h) => n + (h ? 0 : 1), 0); }
  /**
   * The Frost Warden wears armour of ice. Enough shots shatter it and bare its core for a while.
   * Every leap breaks the floor it leaves behind, so there is less and less to stand on until it freezes over again.
   */
  private stepWarden(b: BossState, go: (st: BossState['st'], tm: number) => void) {
    const s = this.s, p = s.p, def = this.level.boss!, B = this.B, floor = def.floor - B.h, p2 = b.phase === 2, cx = b.x + B.w / 2, px = p.x + P.w / 2, me = { x: p.x, y: p.y, w: P.w, h: P.h };
    const look = () => { if (Math.abs(px - cx) > 8) b.dir = px < cx ? -1 : 1; };
    if (b.armor <= 0 && ['idle', 'windup', 'breath', 'crouch', 'rain'].includes(b.st)) { go('stun', p2 ? 3.6 : 3.4); this.emit('armorBreak', cx, b.y + 24); }
    switch (b.st) {
      case 'roar': look(); if (b.tm <= 0) go('idle', 0.4); break;
      case 'idle':
        look();
        if (b.tm <= 0) {
          const next = (p2 ? ['leap', 'breath', 'leap', 'leap', 'rain'] : ['breath', 'leap', 'rain', 'leap'])[b.turn % (p2 ? 5 : 4)];
          if (next === 'leap' && this.panels() <= 4) { go('freeze', 1.1); this.emit('wardenFreeze', cx, b.y); break; }
          b.turn++;
          if (next === 'breath') { go('windup', p2 ? 0.65 : 0.8); this.emit('wardenInhale', cx, b.y + 16); }
          else if (next === 'rain') { go('rain', p2 ? 1.5 : 1.3); this.dropRocks(p2 ? 6 : 4); this.emit('wardenRain', cx, b.y); }
          else {
            // It lands on the whole panel closest to the robot, but not the one it stands on
            const here = Math.floor((cx - def.x0) / PANEL); let best = 1e9;
            s.holes.forEach((h, i) => { const x = def.x0 + (i + 0.5) * PANEL, q = Math.abs(x - px); if (!h && i !== here && q < best) { best = q; b.tx = x; } });
            go('crouch', p2 ? 0.6 : 0.75); this.emit('wardenCrouch', b.tx, def.floor);
          }
        }
        break;
      case 'windup': if (b.tm <= 0) { go('breath', 1.3); this.emit('wardenBreath', cx, b.y + 20, { dir: b.dir }); } break;
      case 'breath': {
        const len = Math.min(BREATH, (1.3 - b.tm) * 420), x = b.dir > 0 ? b.x + B.w : b.x - len;
        for (let i = 0; i < s.rime.length; i++) { const q = def.x0 + i * TILE + 8; if (q > x && q < x + len) s.rime[i] = true; }
        if (hit({ x, y: def.floor - 25, w: len, h: 25 }, me)) this.hurt(1, b.dir, false, true);
        if (b.tm <= 0) go('idle', p2 ? 0.35 : 0.6);
        break;
      }
      case 'crouch':
        if (b.tm <= 0) { const T = 0.78, i = Math.floor((cx - def.x0) / PANEL); if (i >= 0 && i < 8 && !s.holes[i]) { s.holes[i] = true; this.props?.setIce(s.walls, s.holes, s.doors); this.emit('panelBreak', def.x0 + (i + 0.5) * PANEL, def.floor, { n: i }); } b.vx = (b.tx - cx) / T; b.vy = -1700 * T / 2; go('leap', 9); }
        break;
      case 'leap':
        b.vy += 1700 * DT; b.x += b.vx * DT; b.y += b.vy * DT;
        if (b.vy > 0 && b.y >= floor) {
          b.y = floor; b.vx = b.vy = 0; b.x = b.tx - B.w / 2; this.emit('wardenLand', b.tx, def.floor); this.props?.blast(b.tx, def.floor, 170, 5);
          for (const q of [-1, 1]) s.bullets.push({ id: s.ids++, x: b.tx + q * 26, y: def.floor - 6, vx: q * (p2 ? 170 : 145), vy: 0, own: false, dmg: 1, life: p2 ? 1.6 : 1, grav: false, art: 'wave' });
          go('idle', p2 ? 0.55 : 0.8);
        }
        break;
      case 'rain': look(); if (b.tm <= 0) go('idle', p2 ? 0.4 : 0.6); break;
      case 'stun': if (b.tm <= 0) { go('freeze', 1.1); this.emit('wardenFreeze', cx, b.y); } break;
      // It puts its armour back on, and the holes freeze over
      case 'freeze': if (b.tm <= 0) { if (b.armor <= 0) b.armor = ARMOR[b.phase - 1]; if (this.panels() <= 5) { s.holes.fill(false); s.rime.fill(true); this.props?.setIce(s.walls, s.holes, s.doors); this.emit('floorFreeze', cx, def.floor); } go('idle', 0.5); } break;
    }
    if (b.st !== 'stun' && s.status === 'play' && hit({ x: b.x + 5, y: b.y + 5, w: B.w - 10, h: B.h - 5 }, me)) this.hurt(b.st === 'leap' && b.vy > 0 ? 2 : 1, Math.sign(px - cx) || 1);
  }
  private syncGate() {
    if (!this.props || !this.level.boss) return;
    const b = this.level.boss, col = (x: number) => ({ x: x * TILE, y: 0, w: TILE, h: b.floor });
    const out = [];
    if (this.s.gate) out.push(col(this.gl));
    if (this.s.boss!.st !== 'dead') out.push(col(this.gr));
    this.props.setGate(out);
  }

  /** Bends a shot towards the nearest robot in front of it. */
  private steer(b: Bullet) {
    const dir = Math.sign(b.vx), boss = this.s.boss; let best = 190, vy = 0;
    const look = (x: number, y: number) => { const dx = (x - b.x) * dir, dy = y - b.y; if (dx > 4 && dx < best && Math.abs(dy) < 96) { best = dx; vy = clamp(dy / dx, -1.1, 1.1) * Math.abs(b.vx); } };
    for (const e of this.s.enemies) if (!this.hidden(e)) look(e.x + ENEMY[e.kind].w / 2, e.y + ENEMY[e.kind].h / 2);
    if (boss?.st === 'stun') look(boss.x + this.B.w / 2, boss.y + this.B.h / 2);
    b.vy = approach(b.vy, vy, 2600 * DT);
  }
  private stepBullets() {
    const s = this.s, p = s.p;
    if (!s.bullets.length) return;
    // A lit beacon is a place to rest: enemy shots fizzle out around it
    const lit = this.level.checks[s.check]; if (lit) for (const b of s.bullets) if (!b.own && Math.abs(b.x - lit.x) < SHELTER && b.y > lit.y - 70 && b.y < lit.y + 8) { b.life = 0; this.emit('fizz', b.x, b.y); }
    s.bullets = s.bullets.filter(b => b.life > 0);
    for (const b of s.bullets) {
      if (b.grav) b.vy += 420 * DT;
      if (b.own && this.loadout.power === 'homing') this.steer(b);
      b.x += b.vx * DT; b.y += b.vy * DT; b.life -= DT;
      if (b.life <= 0) continue;
      if (b.art === 'snow' && !this.rollSnow(b)) continue;
      if (b.art === 'missile') this.home(b);
      if (b.own && this.wallAt) {
        const i = this.wallAt[Math.floor(b.y / TILE) * this.level.w + Math.floor(b.x / TILE)] - 1;
        if (i >= 0 && s.walls[i] > 0) { const d = this.level.walls[i]; b.life = 0; s.walls[i] -= b.dmg; this.emit(s.walls[i] > 0 ? 'wallHit' : 'wallBreak', s.walls[i] > 0 ? b.x : d.x + d.w / 2, s.walls[i] > 0 ? b.y : d.y + d.h / 2, { n: i, dir: Math.sign(b.vx) }); if (s.walls[i] <= 0) this.props?.setIce(s.walls, s.holes, s.doors); continue; }
      }
      if (this.tile(Math.floor(b.x / TILE), Math.floor(b.y / TILE)) === 1 && !(b.y < 0)) {
        if (b.own && this.loadout.power === 'bounce' && (b.hops ?? 0) < 2) { this.rebound(b); continue; }
        if (b.art === 'missile') { this.boom(b); continue; }
        b.life = 0; this.emit(b.own ? 'hitWall' : 'puff', b.x, b.y, { dir: Math.sign(b.vx) }); continue; }
      if (b.own) {
        const ball = s.bullets.find(q => q.art === 'snow' && q.life > 0 && Math.hypot(q.x - b.x, q.y - b.y) < 13); if (ball) { ball.life = b.life = 0; this.emit('snowBreak', ball.x, ball.y); continue; }
        const rocket = s.bullets.find(q => q.art === 'missile' && q.life > 0 && Math.hypot(q.x - b.x, q.y - b.y) < 13); if (rocket) { this.boom(rocket); b.life = 0; continue; }
        const sw = this.level.doors.findIndex(d => Math.abs(d.sx - b.x) < 9 && Math.abs(d.sy - b.y) < 9); if (sw >= 0) { b.life = 0; this.open(sw); continue; }
        for (const e of s.enemies) {
          if (this.hidden(e) && e.kind !== 'sleeper' || b.past?.includes(e.id)) continue;
          const d = ENEMY[e.kind];
          if (b.x > e.x - 4 && b.x < e.x + d.w + 4 && b.y > e.y - 3 && b.y < e.y + d.h + 3) {
            // Shots only wake a frozen robot, and a closed prism sends them back
            if (e.kind === 'sleeper' && (e.st === 'wait' || e.st === 'aim')) { b.life = 0; if (e.st === 'wait') this.wake(e); else this.emit('tink', b.x, b.y, { dir: Math.sign(b.vx) }); break; }
            if (e.kind === 'prism' && e.st !== 'charge' && e.cold <= 0) { b.own = false; b.vx *= -0.62; b.vy = 0; b.dmg = 1; b.life = 1.5; b.art = 'ray'; b.big = false; this.emit('reflect', b.x, b.y, { dir: Math.sign(b.vx) }); break; }
            // A rammer's plough turns shots aside until it runs into something, and a shield always does
            const safe = (e.kind === 'rammer' && e.st !== 'stun' || e.kind === 'shield') && Math.sign(b.vx) === -e.dir;
            if (this.loadout.pierce && !safe) (b.past ??= []).push(e.id); else b.life = 0;
            if (safe) this.emit('tink', b.x, b.y, { dir: Math.sign(b.vx) }); else this.hurtEnemy(e, b.dmg, Math.sign(b.vx));
            if (!b.life) break;
          }
        }
        if (b.life > 0) s.teeth.forEach((q, i) => { if (b.life > 0 && (q.st === 1 || q.st === 2) && Math.abs(b.x - this.level.teeth[i].x) < 9 && b.y > q.y && b.y < q.y + 24) { b.life = 0; this.shatter(i); } });
        const o = s.boss;
        if (b.life > 0 && o && o.y > 0 && !['sleep', 'dead', 'dying'].includes(o.st) && b.x > o.x && b.x < o.x + this.B.w && b.y > o.y - 2 && b.y < o.y + this.B.h) {
          b.life = 0;
          if (o.st === 'stun') {
            this.hurtBoss(o, b.dmg, b.x, b.y, Math.sign(b.vx));
          } else if (this.level.boss!.kind === 'warden' && o.armor > 0 && !['drop', 'roar', 'freeze'].includes(o.st)) { o.armor = Math.max(0, o.armor - b.dmg); o.flash = 0.06; this.emit('chip', b.x, b.y, { dir: Math.sign(b.vx) }); }
          else this.emit('tink', b.x, b.y, { dir: Math.sign(b.vx) });
        }
        if (b.life > 0 && b.own && this.props?.shoot(b.x, b.y, Math.sign(b.vx), b.dmg)) { b.life = 0; this.emit('hitWall', b.x, b.y, { dir: Math.sign(b.vx) }); }
      } else if (s.status === 'play' && b.x > p.x - 2 && b.x < p.x + P.w + 2 && b.y > p.y - 1 && b.y < p.y + P.h + 1) {
        if (p.inv <= 0) { b.life = 0; if (b.art === 'missile') this.emit('missileBoom', b.x, b.y); this.hurt(b.dmg, Math.sign(b.vx) || 1, false, b.chill); }
      }
    }
    s.bullets = s.bullets.filter(b => b.life > 0);
  }

  /** Missiles turn towards the robot, but not quickly. */
  private home(b: Bullet) {
    const p = this.s.p, sp = Math.min(168, Math.hypot(b.vx, b.vy) + 120 * DT), to = Math.atan2(p.y + P.h / 2 - b.y, p.x + P.w / 2 - b.x), a = Math.atan2(b.vy, b.vx); let q = to - a; q = Math.atan2(Math.sin(q), Math.cos(q));
    const n = a + (this.s.status === 'play' ? clamp(q, -2.3 * DT, 2.3 * DT) : 0); b.vx = Math.cos(n) * sp; b.vy = Math.sin(n) * sp; if (b.life < 0.02) this.boom(b);
  }
  private boom(b: Bullet) { b.life = 0; this.emit('missileBoom', b.x, b.y); this.props?.blast(b.x, b.y, 44, 5); }
  /** Rebound: the shot turns back at the wall it hit. */
  private rebound(b: Bullet) {
    const ty = Math.floor((b.y - b.vy * DT) / TILE), side = this.tile(Math.floor(b.x / TILE), ty) === 1; b.x -= b.vx * DT; b.y -= b.vy * DT; if (side) b.vx = -b.vx; else b.vy = -b.vy;
    b.hops = (b.hops ?? 0) + 1; b.life = Math.max(b.life, 0.55); b.past = undefined; this.emit('rebound', b.x, b.y, { dir: Math.sign(b.vx) });
  }
  private open(i: number) { const s = this.s, d = this.level.doors[i], shut = s.doors[i] <= 0; s.doors[i] = d.hold; this.emit('switch', d.sx, d.sy, { n: i }); if (shut) { this.emit('doorOpen', d.x + 8, d.y + d.h / 2, { n: i }); this.props?.setIce(s.walls, s.holes, s.doors); } }

  /** Snowballs fall, then roll along the ground until they hit a wall. Returns false once broken. */
  private rollSnow(b: Bullet) {
    const tx = Math.floor(b.x / TILE), k = this.tile(tx, Math.floor((b.y + 7) / TILE));
    if (this.tile(Math.floor((b.x + Math.sign(b.vx) * 7) / TILE), Math.floor((b.y - 2) / TILE)) === 1) { b.life = 0; this.emit('snowBreak', b.x, b.y); return false; }
    if (b.vy >= 0 && (k === 1 || k === 2)) { b.y = Math.floor((b.y + 7) / TILE) * TILE - 7; b.vy = 0; }
    return b.y < this.level.h * TILE;
  }

  private pickups() {
    const s = this.s, p = s.p, lv = this.level, cx = p.x + P.w / 2, cy = p.y + P.h / 2;
    const far = this.loadout.power === 'magnet' ? 62 : 0;
    lv.coins.forEach((c, i) => {
      if (!s.coins[i] && (Math.abs(c.x - cx) < 14 && Math.abs(c.y - cy) < 18 || Math.hypot(c.x - cx, c.y - cy) < far)) { s.coins[i] = true; this.emit('coin', c.x, c.y, { n: i }); }
    });
    if (this.props) for (const o of this.props.list) if (o.kind === 'token' && !o.dead && (o.caught || o.age > 0.3)) {
      const q = o.body.position;
      if (Math.abs(q.x - cx) < 15 && Math.abs(q.y - cy) < 19) { o.dead = true; s.secrets[o.tag] = true; this.emit('secret', q.x, q.y, { n: o.tag }); }
    }
    lv.cells.forEach((c, i) => {
      if (!s.cells[i] && p.hp < this.maxHp && Math.abs(c.x - cx) < 14 && Math.abs(c.y - cy) < 18) { s.cells[i] = true; p.hp++; this.emit('cell', c.x, c.y); }
    });
    lv.checks.forEach((c, i) => { if (i > s.check && Math.abs(c.x - cx) < 16 && Math.abs(c.y - 40 - cy) < 60) { s.check = i; p.hp = this.maxHp; this.emit('check', c.x, c.y); } });
    if (p.ground && Math.abs(lv.exit.x - cx) < 8 && Math.abs(lv.exit.y - (p.y + P.h)) < 6 && (!s.boss || s.boss.st === 'dead')) {
      s.status = 'won'; this.emit('win', lv.exit.x, lv.exit.y);
    }
  }
}
