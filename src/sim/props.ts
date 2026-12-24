import Matter from 'matter-js';
import { PANEL, TILE } from './constants.ts';
import type { LevelData, PropKind, SimEvent } from './types.ts';

const { Engine, Bodies, Body, Composite, Sleeping, Vertices } = Matter;

export interface Prop {
  id: number; kind: PropKind | 'gib'; body: Matter.Body; size: number; hp: number; sprite: string;
  /** Seconds left, for debris that fades away. */
  life: number; dead: boolean;
  /** Which of the level's secrets this box or coin is. */
  tag: number;
  /** Seconds a secret coin has been out of its box, and whether it is flying to the robot. */
  age: number; caught: boolean;
}
const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
interface Box { x: number; y: number; w: number; h: number }

/**
 * Loose objects, simulated by matter-js. They react to the robot, its shots and moving platforms,
 * but never block the way: the robot can push through anything and break crates.
 */
export class PropSim {
  engine = Engine.create({ enableSleeping: true, gravity: { x: 0, y: 1, scale: 0.001 } });
  list: Prop[] = [];
  events: SimEvent[] = [];
  /** How close the robot must be before a secret coin flies to it. */
  pull = 58;
  /** Magnets that are pulling now, and wind that is blowing now. */
  lifts: { x: number; y: number; w: number; len: number }[] = []; gusts: { x: number; y: number; w: number; h: number; v: number }[] = [];
  private ids = 1;
  private platBodies: Matter.Body[] = [];
  private gates: Matter.Body[] = [];
  private ice: Matter.Body[] = [];

  constructor(private level: LevelData, secretsTaken: boolean[] = []) {
    const statics = mergeTiles(level).map(r => Bodies.rectangle(r.x + r.w / 2, r.y + r.h / 2, r.w, r.h, { isStatic: true, friction: 0.7 }));
    for (const p of level.plats) {
      const b = Bodies.rectangle(p.x + p.w / 2, p.y + 5, p.w, 10, { isStatic: true, friction: 1 });
      this.platBodies.push(b); statics.push(b);
    }
    Composite.add(this.engine.world, statics);
    for (const p of level.props) this.spawn(p.kind, p.x, p.y);
    level.secrets.forEach((p, i) => { if (!secretsTaken[i]) this.spawn('secret', p.x, p.y, i); });
  }

  spawn(kind: PropKind, x: number, y: number, tag = -1): Prop {
    const id = this.ids++;
    let body: Matter.Body, size = 16, hp = 10, sprite: string = kind;
    if (kind === 'crate' || kind === 'secret') body = Bodies.rectangle(x, y, 16, 16, { density: 0.0012, friction: 0.6, restitution: kind === 'secret' ? 0.2 : 0.05 });
    else if (kind === 'token') { size = 14; hp = 999; body = Bodies.circle(x, y, 6, { density: 0.001, friction: 0.6, frictionAir: 0.015, restitution: 0.45 }); }
    else if (kind === 'scrap') {
      const v = id % 3; size = 10; hp = 999; sprite = 'scrap' + v;
      body = v === 0 ? Bodies.circle(x, y, 5, { density: 0.001, friction: 0.5, restitution: 0.3 })
        : Bodies.rectangle(x, y, v === 1 ? 12 : 8, v === 1 ? 6 : 8, { density: 0.001, friction: 0.5, restitution: 0.25 });
    } else {
      size = 14; hp = kind === 'fuel' ? 5 : 15;
      body = Bodies.circle(x, y, 7, { density: 0.0013, friction: 0.5, frictionAir: 0.012, restitution: 0.15 });
    }
    Composite.add(this.engine.world, body);
    const prop: Prop = { id, kind, body, size, hp, sprite, life: Infinity, dead: false, tag, age: 0, caught: false };
    this.list.push(prop);
    return prop;
  }

  gib(x: number, y: number, sprite: string, vx: number, vy: number, w = 7, h = 6) {
    const gibs = this.list.filter(p => p.kind === 'gib');
    if (gibs.length > 44) gibs[0].life = 0;
    const body = Bodies.rectangle(x, y, w, h, { density: 0.0008, friction: 0.5, restitution: 0.35 });
    Body.setVelocity(body, { x: vx / 60, y: vy / 60 });
    Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.6);
    Composite.add(this.engine.world, body);
    this.list.push({ id: this.ids++, kind: 'gib', body, size: w, hp: 999, sprite, life: 5 + Math.random() * 2, dead: false, tag: -1, age: 0, caught: false });
  }

  setGate(boxes: Box[] | null) {
    for (const g of this.gates) Composite.remove(this.engine.world, g);
    this.gates = (boxes ?? []).map(b => Bodies.rectangle(b.x + b.w / 2, b.y + b.h / 2, b.w, b.h, { isStatic: true }));
    Composite.add(this.engine.world, this.gates);
  }

  /** Ice walls that still stand, and the whole panels of the Frost Warden's floor. */
  setIce(walls: number[], holes: boolean[], doors: number[] = []) {
    if (!walls.length && !holes.length && !doors.length) return;
    for (const g of this.ice) Composite.remove(this.engine.world, g);
    const box = (x: number, y: number, w: number, h: number) => Bodies.rectangle(x + w / 2, y + h / 2, w, h, { isStatic: true, friction: 0.3 }), b = this.level.boss;
    this.ice = [...this.level.walls.filter((_, i) => walls[i] > 0).map(d => box(d.x, d.y, d.w, d.h)), ...holes.flatMap((h, i) => h ? [] : [box(b!.x0 + i * PANEL, b!.floor, PANEL, TILE)]), ...this.level.doors.filter((_, i) => doors[i] <= 0).map(d => box(d.x, d.y, TILE, d.h))];
    Composite.add(this.engine.world, this.ice); for (const p of this.list) Sleeping.set(p.body, false);
  }

  /** Runs at 60 steps a second. */
  step(plats: { x: number; y: number }[], player: Box & { vx: number }, focusX: number): boolean {
    this.platBodies.forEach((b, i) => {
      const def = this.level.plats[i], p = plats[i];
      // matter-js 0.20: the third argument keeps a velocity, so props ride along. Its types lag behind.
      (Body.setPosition as (b: Matter.Body, p: Matter.Vector, v?: boolean) => void)(b, { x: p.x + def.w / 2, y: p.y + 5 }, true);
    });
    let pushing = false;
    for (const p of [...this.list]) {
      const b = p.body, far = Math.abs(b.position.x - focusX) > 520;
      if (far && !p.caught) { if (!b.isSleeping) Sleeping.set(b, true); continue; }
      if (b.isSleeping && this.platBodies.some(q => b.bounds.max.x > q.bounds.min.x && b.bounds.min.x < q.bounds.max.x && Math.abs(b.bounds.max.y - q.bounds.min.y) < 6)) Sleeping.set(b, false);
      if (p.kind === 'token') {
        const dx = player.x + player.w / 2 - b.position.x, dy = player.y + player.h / 2 - b.position.y, d = Math.hypot(dx, dy) || 1;
        p.age += 1 / 60;
        if (p.age > 0.45 && d < this.pull && !p.caught) { p.caught = true; b.collisionFilter.mask = 0; }
        if (p.caught) { Sleeping.set(b, false); const v = Math.min(11, 3 + (p.age += 1 / 30) * 2 + d / 30); Body.setVelocity(b, { x: dx / d * v, y: dy / d * v }); continue; }
      }
      const at = b.position;
      if (this.lifts.length) for (const d of this.lifts) if (at.x > d.x && at.x < d.x + d.w && at.y > d.y && at.y < d.y + d.len) { Sleeping.set(b, false); Body.setVelocity(b, { x: b.velocity.x * 0.96, y: Math.max(-3.4, b.velocity.y - 0.42) }); }
      if (this.gusts.length && (p.kind === 'gib' || p.kind === 'scrap')) for (const d of this.gusts) if (at.x > d.x && at.x < d.x + d.w && at.y > d.y && at.y < d.y + d.h) { Sleeping.set(b, false); Body.setVelocity(b, { x: b.velocity.x + (d.v / 60 - b.velocity.x) * 0.05, y: b.velocity.y }); }
      // Toxic waste eats whatever lands in it
      if (!p.dead && this.level.rows[Math.floor(at.y / TILE)]?.[Math.floor(at.x / TILE)] === '~') { if (p.tag >= 0) this.lose(p); else if (p.life > 1.2) { p.life = 1.2; this.events.push({ type: 'dissolve', x: at.x, y: at.y }); } }
      // Freezing water takes boxes back to their ledge, and the rest sinks
      if (!p.dead && this.level.rows[Math.floor(at.y / TILE)]?.[Math.floor(at.x / TILE)] === 'w') { if (p.tag >= 0) this.lose(p); else if (p.life > 1.2) { p.life = 1.2; this.events.push({ type: 'plop', x: at.x, y: at.y }); } }
      // The robot shoves props aside at its own pace.
      const o = b.bounds;
      if (player.x < o.max.x && player.x + player.w > o.min.x && player.y + 3 < o.max.y && player.y + player.h - 3 > o.min.y) {
        const heavy = p.kind !== 'gib' && p.kind !== 'scrap' && p.kind !== 'token';
        const side = Math.sign(b.position.x - (player.x + player.w / 2)) || 1;
        if (Math.abs(player.vx) > 12 && Math.sign(player.vx) === side) {
          Sleeping.set(b, false);
          const v = Math.abs(player.vx) / 60 * (heavy ? 1 : 1.25) * side;
          if (Math.abs(b.velocity.x) < Math.abs(v) || Math.sign(b.velocity.x) !== side) Body.setVelocity(b, { x: v, y: b.velocity.y - (heavy ? 0 : 0.5) });
          if (heavy) pushing = true;
        }
      }
      if (p.life !== Infinity) p.life -= 1 / 60;
      if (b.position.y > this.level.h * TILE + 60 && !p.dead) {
        if (p.tag >= 0) this.lose(p); else p.dead = true;
      }
      if (p.life <= 0) p.dead = true;
      const sp = Math.abs(b.velocity.y);
      const last = (b.plugin.lastVy as number) ?? 0;
      if (last > 3.2 && sp < last * 0.5 && p.kind !== 'gib') this.events.push({ type: 'thud', x: b.position.x, y: b.position.y, n: last, kind: p.kind });
      // Pushed off a high ledge, a secret box smashes open by itself
      if (p.kind === 'secret' && last > 5.6 && sp < last * 0.5) this.damage(p, 99);
      b.plugin.lastVy = b.velocity.y;
    }
    Engine.update(this.engine, 1000 / 60);
    this.sweep();
    return pushing;
  }

  /** A secret that falls into a pit is never lost: its box returns to where it started. */
  private lose(p: Prop) { p.dead = true; const o = this.level.secrets[p.tag]; this.spawn('secret', o.x, o.y, p.tag); this.events.push({ type: 'secretBack', x: o.x, y: o.y }); }
  /** The Magnet King's pull on everything loose nearby. */
  attract(x: number, y: number, r: number) {
    for (const p of this.list) {
      const b = p.body, dx = x - b.position.x, dy = y - b.position.y, d = Math.hypot(dx, dy) || 1; if (d > r || p.dead || p.kind === 'secret' || p.kind === 'token') continue;
      Sleeping.set(b, false); const k = d < 26 ? 0.1 : 0.62; Body.setVelocity(b, { x: clamp((b.velocity.x + dx / d * k) * 0.97, 5), y: clamp((b.velocity.y + dy / d * k - 0.28) * 0.97, 5) }); Body.setAngularVelocity(b, b.angularVelocity * 0.98 + 0.004);
    }
  }

  private sweep() {
    for (let i = this.list.length - 1; i >= 0; i--) if (this.list[i].dead) {
      Composite.remove(this.engine.world, this.list[i].body);
      this.list.splice(i, 1);
    }
  }

  /** A flat enough crate top the robot can stand on. */
  support(x: number, w: number, prevBottom: number, bottom: number): { id: number; top: number; vx: number } | null {
    for (const p of this.list) {
      if (p.kind !== 'crate' && p.kind !== 'secret') continue;
      const b = p.body.bounds, a = ((p.body.angle % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2);
      if (Math.min(a, Math.PI / 2 - a) > 0.2) continue;
      if (x + w > b.min.x + 1 && x < b.max.x - 1 && prevBottom <= b.min.y + 3 && bottom >= b.min.y) return { id: p.id, top: b.min.y, vx: p.body.velocity.x * 60 };
    }
    return null;
  }

  /** A shot at a point. Returns true if it hit something. */
  shoot(x: number, y: number, dir: number, dmg: number): boolean {
    for (const p of this.list) {
      if (p.kind === 'gib' || p.kind === 'token' || p.dead) continue;
      const b = p.body.bounds;
      if (x < b.min.x - 3 || x > b.max.x + 3 || y < b.min.y - 2 || y > b.max.y + 2) continue;
      if (p.kind === 'scrap' && !Vertices.contains(p.body.vertices, { x, y })) continue;
      Sleeping.set(p.body, false);
      Body.setVelocity(p.body, { x: p.body.velocity.x + dir * 2.4, y: p.body.velocity.y - 1.4 });
      Body.setAngularVelocity(p.body, p.body.angularVelocity + dir * 0.09);
      this.damage(p, dmg);
      return true;
    }
    return false;
  }

  private damage(p: Prop, dmg: number) {
    p.hp -= dmg;
    if (p.hp > 0 || p.dead) return;
    p.dead = true;
    const { x, y } = p.body.position;
    if (p.kind === 'crate') {
      for (let i = 0; i < 5; i++) this.gib(x + (i - 2) * 3, y - 2, 'splinter' + (i % 2), (i - 2) * 55 + Math.random() * 30, -120 - Math.random() * 90, 9, 4);
      this.events.push({ type: 'crateBreak', x, y });
    } else if (p.kind === 'barrel') {
      for (let i = 0; i < 4; i++) this.gib(x, y, 'scrap' + (i % 3), (i - 1.5) * 80, -130 - Math.random() * 60);
      this.events.push({ type: 'barrelBreak', x, y });
    } else if (p.kind === 'secret') {
      for (let i = 0; i < 5; i++) this.gib(x + (i - 2) * 3, y - 2, 'shard' + (i % 2), (i - 2) * 60 + Math.random() * 30, -130 - Math.random() * 90, 8, 5);
      Body.setVelocity(this.spawn('token', x, y - 2, p.tag).body, { x: (Math.random() - 0.5) * 1.2, y: -4.2 });
      this.events.push({ type: 'secretBreak', x, y });
    } else if (p.kind === 'fuel') this.events.push({ type: 'fuelBoom', x, y });
  }

  /** Pushes everything outward, and damages what is close. */
  blast(x: number, y: number, r: number, force: number, dmg = 0) {
    for (const p of [...this.list]) {
      if (p.dead) continue;
      const dx = p.body.position.x - x, dy = p.body.position.y - y, d = Math.hypot(dx, dy) || 1;
      if (d > r) continue;
      const f = force * (1 - d / r) + force * 0.25;
      Sleeping.set(p.body, false);
      Body.setVelocity(p.body, { x: p.body.velocity.x + dx / d * f, y: p.body.velocity.y + dy / d * f - f * 0.6 });
      Body.setAngularVelocity(p.body, p.body.angularVelocity + Math.sign(dx) * f * 0.05);
      if (dmg && p.kind !== 'gib') this.damage(p, dmg);
    }
  }

  /** The boss ploughs through whatever is in front of it. */
  plough(box: Box, vx: number) {
    for (const p of [...this.list]) {
      const b = p.body.bounds;
      if (box.x < b.max.x && box.x + box.w > b.min.x && box.y < b.max.y && box.y + box.h > b.min.y) {
        Sleeping.set(p.body, false);
        Body.setVelocity(p.body, { x: vx / 60 * 1.5, y: -3 - Math.random() * 2.5 });
        Body.setAngularVelocity(p.body, Math.sign(vx) * 0.25);
        if (p.kind !== 'gib') this.damage(p, 5);
      }
    }
  }
}

/** Joins solid tiles into large rectangles, so props slide smoothly over them. */
export function mergeTiles(level: LevelData): Box[] {
  const { w, h, rows } = level, used = new Uint8Array(w * h), out: Box[] = [];
  const solid = (x: number, y: number) => '#MI'.includes(rows[y][x]) && !used[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (rows[y][x] === '-') { let e = x; while (e + 1 < w && rows[y][e + 1] === '-') e++; out.push({ x: x * TILE, y: y * TILE, w: (e - x + 1) * TILE, h: 5 }); x = e; continue; }
    if (!solid(x, y)) continue;
    let e = x; while (e + 1 < w && solid(e + 1, y)) e++;
    let b = y;
    grow: while (b + 1 < h) { for (let i = x; i <= e; i++) if (!solid(i, b + 1)) break grow; b++; }
    for (let yy = y; yy <= b; yy++) for (let i = x; i <= e; i++) used[yy * w + i] = 1;
    out.push({ x: x * TILE, y: y * TILE, w: (e - x + 1) * TILE, h: (b - y + 1) * TILE });
  }
  return out;
}
