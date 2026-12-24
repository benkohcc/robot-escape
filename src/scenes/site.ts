import Phaser from 'phaser';
import { BOSSES, CARGO, ENEMY, PANEL, STRIKE, TILE } from '../sim/constants.ts';
import type { Bullet, EnemyState, LevelData, SimState } from '../sim/types.ts';
import { beamAt, beamOff, blastAt, cargoAt, gridAt, zapAt } from '../sim/world.ts';
import type { Stage } from './desert.ts';

type Img = Phaser.GameObjects.Image;
export const SITE_ORIGIN = { elite: [0.47, 0.95], launcher: [0.48, 0.96], medic: [0.5, 0.86], jetter: [0.44, 0.88], stalker: [0.46, 0.93] } as const;
/** The frame an enemy from Stage 4 shows now, or an empty string for the others. */
export function siteFrame(e: EnemyState, t: number, blink: boolean): string {
  const step = (n: number, m = 2) => Math.floor(t * n + e.id) % m;
  switch (e.kind) {
    case 'elite': return !e.ground ? 'eliteAir' : blink || e.st === 'charge' ? 'eliteAim' : 'elite' + (Math.abs(e.vx) > 5 ? step(8, 3) : 1);
    case 'launcher': return blink ? 'launcherAim' : 'launcher0';
    case 'medic': return (e.st === 'charge' ? 'medicMend' : 'medic') + step(20);
    case 'jetter': return (blink ? 'jetterAim' : 'jetter') + step(18);
    case 'stalker': return e.st === 'aim' ? 'stalkerAim' : e.st === 'charge' ? 'stalkerGo' + step(12) : e.st === 'stun' ? 'stalkerStun' : 'stalker0';
    default: return '';
  }
}
/** How solid a stalker looks: only a shimmer until it strikes. */
export const ghost = (e: EnemyState, t: number) => e.kind !== 'stalker' || e.st !== 'wait' || e.flash > 0 ? 1 : 0.13 + Math.max(0, Math.sin(t * 1.7 + e.id * 2)) ** 8 * 0.22;

/** Draws everything that belongs to the launch site: lasers, doors, live floors, engines, cargo, the tower fire, the orbital beam and the Gatekeeper. */
export class Site {
  private ends: [Img, Img][] = []; private doors: Img[][] = []; private up: number[] = []; private sw: Img[] = []; private zaps: Img[][] = []; private lamps: Img[] = []; private grid: Img[] = []; private boss_: Img | null = null; private glow!: Img;
  constructor(private g: Stage, private l: LevelData) {
    const solid = (x: number, y: number) => { const c = l.rows[Math.floor(y / TILE)]?.[Math.floor(x / TILE)]; return c === '#' || c === 'M'; };
    this.ends = l.beams.map(d => {
      if (!d.vert) return [g.put(d.x, d.y, 'emit0', 12).setOrigin(0.5, 0).setRotation(-Math.PI / 2), g.put(d.x + d.len, d.y, 'emit0', 12).setOrigin(0.5, 0).setRotation(Math.PI / 2)];
      // Out in the open, a mast holds the upper half
      if (!d.slide && !solid(d.x, d.y - 4)) { g.add.rectangle(d.x - 12, d.y + 2, 3, d.len - 2, 0x2c2a48).setOrigin(0).setDepth(6); g.add.rectangle(d.x - 12, d.y + 2, 1, d.len - 2, 0x7a78a0).setOrigin(0).setDepth(6); g.add.rectangle(d.x - 12, d.y + 2, 10, 3, 0x4b4f6b).setOrigin(0).setDepth(6); }
      return [g.put(d.x, d.y, 'emit0', 12).setOrigin(0.5, 0), g.put(d.x, d.y + d.len, 'emit0', 12).setOrigin(0.5, 1).setFlipY(true)];
    });
    this.doors = l.doors.map(d => Array.from({ length: d.h / 16 }, (_, k) => g.put(d.x, d.y + k * 16, k === d.h / 16 - 1 ? 'doorEnd' : 'door', 9).setOrigin(0))); this.up = l.doors.map(() => 0); this.sw = l.doors.map(d => g.put(d.sx, d.sy, 'switch0', 13));
    this.zaps = l.zaps.map(d => Array.from({ length: d.w / 16 }, (_, k) => g.put(d.x + k * 16, d.y, 'live0', 12).setOrigin(0)));
    for (const d of l.blasts) { const right = d.dir > 0; g.put(right ? d.x + 4 : d.x + d.w - 4, d.y + d.h / 2, 'nozzle', 8).setOrigin(right ? 1 : 0, 0.5).setFlipX(!right).setScale(1, Math.max(0.5, d.h / 88)); }
    this.lamps = l.falls.map(d => g.put(d.x, d.y0, 'chuteLamp0', 12).setOrigin(0.5, 0));
    if (l.boss?.kind === 'gate') { this.boss_ = g.put(0, -200, 'gate_stand0_1', 17).setOrigin(0.5, 94 / 96).setVisible(false); this.glow = g.put(0, 0, 'glow', 18).setBlendMode('ADD').setTint(0x7af7ff).setVisible(false); for (let x = l.boss.x0; x < l.boss.x1; x += 16) this.grid.push(g.put(x, l.boss.floor, 'live0', 12).setOrigin(0).setVisible(false)); }
  }
  /** t runs with the level and stops with it. */
  draw(s: SimState, t: number, cx: number, cy: number, dt: number, frozen: boolean) {
    const g = this.g, l = this.l, W = g.scale.width, on = (x: number, by = 80) => x > cx - by && x < cx + W + by, tall = (y0: number, y1: number) => y1 > cy - 60 && y0 < cy + 330, quick = Math.floor(t * 24), spark = (x: number, y: number, c: number) => g.bit(x, y, (Math.random() - 0.5) * 90, -Math.random() * 70, c, 0.25, 1, 260);
    l.beams.forEach((d, i) => {
      const o = beamOff(d, t), x = d.vert ? d.x + o : d.x, y = d.vert ? d.y : d.y + o; if (d.vert ? !on(x) || !tall(d.y, d.y + d.len) : !on(d.x + d.len / 2, 60 + d.len / 2)) return; const st = beamAt(d, t), [a, b] = this.ends[i], lit = st === 2 || (st === 1 && Math.floor(t * 16) % 2 === 0) ? 'emit1' : 'emit0';
      a.setPosition(Math.round(x), Math.round(y)).setFrame(lit); b.setPosition(Math.round(d.vert ? x : x + d.len), Math.round(d.vert ? y + d.len : y)).setFrame(lit); if (!st) return;
      const mx = d.vert ? x : x + d.len / 2, my = d.vert ? y + d.len / 2 : y, line = (k: string, thick: number, c: number, al: number, z: number) => g.show(k + i, 'px', mx, my, z).setScale(d.vert ? thick / 2 : d.len / 2 - 5, d.vert ? d.len / 2 - 5 : thick / 2).setTint(c).setAlpha(al);
      if (st === 1) { if (Math.floor(t * 16) % 2) line('lw', 1, 0xff4a3c, 0.55, 20); return; }
      line('lg', 8, 0xff3b30, 0.22 + (quick % 2) * 0.08, 19).setBlendMode('ADD'); line('lr', 4, 0xff4a3c, 1, 20); line('lc', 2, quick % 3 ? 0xffffff : 0xffc0b0, 1, 21); if (!frozen && Math.random() < dt * 14) spark(d.vert ? x : x + d.len - 8, d.vert ? y + d.len - 8 : y, 0xffb0a0);
    });
    l.doors.forEach((d, i) => {
      const open = s.doors[i] > 0; if (!frozen) this.up[i] += ((open ? 1 : 0) - this.up[i]) * Math.min(1, dt * (open ? 14 : 26)); this.sw[i].setFrame(open ? 'switch1' : 'switch0'); if (!on(d.x) && !on(d.sx)) return;
      const last = open && s.doors[i] < 1.5 && Math.floor(s.doors[i] / 0.15) % 2 === 0, y = d.y - this.up[i] * (d.h - 6) + (last && !frozen ? 1 : 0); this.doors[i].forEach((m, k) => { m.setY(Math.round(y + k * 16)); if (last) m.setTint(0xff9a8a); else m.clearTint(); });
      g.show('sg' + i, 'glow', d.sx, d.sy, 12).setBlendMode('ADD').setTint(open ? 0x6ff2a0 : 0xff4a3c).setScale(open ? 0.45 : 0.4 + Math.sin(t * 5) * 0.05).setAlpha(last ? 0.9 : 0.55);
    });
    l.zaps.forEach((d, i) => {
      if (!on(d.x + d.w / 2, 60 + d.w) || !tall(d.y - 20, d.y + 20)) return; const st = zapAt(d, t); this.zaps[i].forEach((m, k) => m.setFrame(st === 2 ? 'live' + (2 + (quick + k) % 2) : st === 1 && Math.floor(t * 12) % 2 ? 'live1' : 'live0'));
      if (st === 2) for (let k = 0; k < d.w / 16; k++) if ((quick + k * 3) % 4 < 3) g.show(`z${i}_${k}`, 'spark' + (quick + k) % 3, d.x + k * 16 + 8, d.y - 5, 21).setFlipX((quick >> 2) % 2 > 0); if (st === 1 && !frozen && Math.random() < dt * 20) spark(d.x + Math.random() * d.w, d.y - 1, 0xffe08a);
    });
    l.blasts.forEach((d, i) => {
      if (d.x > cx + W + 60 || d.x + d.w < cx - 60) return; const q = blastAt(d, t), right = d.dir > 0, x0 = right ? d.x : d.x + d.w, y = d.y + d.h / 2, k = d.h / 80;
      if (q.st === 1) { g.show('ng' + i, 'glow', x0 + d.dir * 4, y, 21).setBlendMode('ADD').setTint(0xffa03c).setScale(0.5 + (quick % 3) * 0.08, k * 0.9).setAlpha(0.7); if (!frozen && Math.random() < dt * 60) g.bit(x0 + d.dir * 8, y + (Math.random() - 0.5) * d.h * 0.7, d.dir * (60 + Math.random() * 120), (Math.random() - 0.5) * 20, Math.random() < 0.5 ? 0xffd23e : 0x8a8098, 0.6, 1.6, -10, 'puff'); }
      if (q.st === 2) { const f = Math.floor(t * 18) % 3; for (let u = 0; u < q.far - 30; u += 32) if (on(x0 + d.dir * (u + 16), 30)) g.show(`e${i}_${u}`, 'blast' + (f + u / 32) % 3, x0 + d.dir * (u + 16), y, 22, !right).setScale(1, k); const end = Math.max(8, q.far - 32); g.show('ee' + i, 'blastEnd' + f, x0 + d.dir * end, y, 22, !right).setOrigin(right ? 0 : 1, 0.5).setScale(1, k); }
    });
    l.falls.forEach((d, i) => {
      if (!on(d.x) || !tall(d.y0, d.y1)) return; const q = cargoAt(d, t); this.lamps[i].setFrame(q.st === 1 && Math.floor(t * 14) % 2 ? 'chuteLamp1' : 'chuteLamp0');
      if (q.st) g.show('fs' + i, 'glow', d.x, d.y1 - 1, 11).setBlendMode('ADD').setTint(0xff4a3c).setScale(0.38, 0.12).setAlpha(q.st === 2 ? 0.9 : 0.35 + (Math.floor(t * 14) % 2) * 0.4);
      if (q.st === 2) g.show('fc' + i, 'cargo', d.x, q.y, 18, false, Math.sin(q.y * 0.03 + i) * 0.05); else if (q.st === 1) g.show('fc' + i, 'cargo', d.x + Math.sin(t * 70), d.y0 - CARGO / 2 + 8, 9);
    });
    s.surges.forEach((v, i) => {
      if (v.st !== 1 || v.y > cy + 330) return; const x0 = 4 * TILE, x1 = (l.w - 4) * TILE, f = Math.floor(t * 10); for (let k = 0, x = x0; x < x1; x += 32, k++) if (on(x, 40)) g.show(`t${i}_${k}`, 'tfire' + (f + k * 3) % 4, x, v.y - 14, 23).setOrigin(0);
      const h = Math.max(0, cy + 280 - v.y - 24); if (h > 0) { g.show('tb' + i, 'px', (x0 + x1) / 2, v.y + 25 + h / 2, 23).setScale((x1 - x0) / 2, h / 2).setTint(0xfff0a0); g.show('tc' + i, 'px', (x0 + x1) / 2, v.y + 60 + h / 2, 23.1).setScale((x1 - x0) / 2, h / 2).setTint(0xffc04c); }
      for (let k = 0; k < 4; k++) g.show(`tg${i}_${k}`, 'glow', x0 + (k + 0.5) * (x1 - x0) / 4, v.y - 6, 22).setBlendMode('ADD').setTint(0xff8a3c).setScale(2, 1.1).setAlpha(0.4 + Math.sin(t * 9 + k) * 0.08); if (!frozen) for (let k = 0; k < 2; k++) g.bit(cx + Math.random() * W, v.y - 6, (Math.random() - 0.5) * 30, -70 - Math.random() * 90, Math.random() < 0.5 ? 0xffd23e : 0xff7a2c, 0.9, 1.2, -20);
    });
    if (!frozen) {
      for (const b of s.bullets) if (b.art === 'missile' && Math.random() < dt * 55) g.bit(b.x - Math.sign(b.vx) * 7, b.y, -b.vx * 0.15, -b.vy * 0.15, Math.random() < 0.4 ? 0xffb43c : 0xa8a4b8, 0.45, 1, -8, 'puff');
      for (const e of s.enemies) { if (!on(e.x)) continue; const d = ENEMY[e.kind]; if (e.kind === 'stalker' && e.st === 'wait' && Math.random() < dt * 5) g.bit(e.x + Math.random() * d.w, e.y + Math.random() * d.h, 0, -8, 0xa8f0e8, 0.35, 0.8); if (e.kind === 'jetter' && Math.random() < dt * 24) g.bit(e.x + 4 - e.dir * 4, e.y + d.h + 4, -e.dir * 10, 50, 0xffb43c, 0.25, 1); }
    }
    // The orbital strike: a thin line finds the mark, then the sky answers
    const k = s.strike; if (k) {
      const top = cy - 20, foot = k.y + 12, mid = (top + foot) / 2, h = (foot - top) / 2, u = k.tm - STRIKE.warn;
      if (u < 0) { g.show('ks', 'px', k.x, mid, 21).setScale(Math.floor(t * 20) % 2 ? 0.5 : 1, h).setTint(0x7af7ff).setAlpha(0.8); g.show('kg', 'glow', k.x, foot, 21).setBlendMode('ADD').setTint(0x7af7ff).setScale(1.1 + u * 1.6, 0.25).setAlpha(0.9); }
      else { const a = 1 - u / STRIKE.time, w = STRIKE.half * (0.55 + a * 0.5); for (const [n, m, c, al, z] of [['ka', 1.35, 0x2a8fd0, 0.35, 21], ['kb', 1, 0x4fd6ff, 0.75, 22], ['kc', 0.62, 0xbdf8ff, 0.95, 23], ['kd', 0.3, 0xffffff, 1, 24]] as const) g.show(n, 'px', k.x, mid, z).setScale(w * m * (quick % 2 ? 1 : 0.92), h).setTint(c).setAlpha(al * Math.min(1, a * 2.2)); g.show('kg', 'glow', k.x, foot, 24).setBlendMode('ADD').setTint(0x9ff6ff).setScale(2.4 * a + 0.4, 0.8 * a + 0.2).setAlpha(0.95); if (!frozen) for (let n = 0; n < 2; n++) g.bit(k.x + (Math.random() - 0.5) * 30, foot, (Math.random() - 0.5) * 200, -80 - Math.random() * 120, n ? 0xffffff : 0x7af7ff, 0.4, 1.4, 300); }
    }
  }
  /** Bullets that first appear here. Returns false for the others. */
  bullet(b: Bullet, t: number): boolean {
    if (b.art === 'missile') this.g.show('b' + b.id, 'missile', b.x, b.y, 22, false, Math.atan2(b.vy, b.vx)); else if (b.art === 'bolt') this.g.show('b' + b.id, 'bolt' + Math.floor(t * 16) % 2, b.x, b.y, 22, b.vx < 0); else return false; return true;
  }
  /** Returns true if this level's boss is the Gatekeeper. */
  boss(s: SimState, t: number, frozen: boolean, white: (i: Img, on: boolean) => void): boolean {
    const b = s.boss, i = this.boss_; if (!i || !b) return false; const g = this.g, B = BOSSES.gate, a = this.l.boss!, x = b.x + B.w / 2, open = b.st === 'stun' || b.st === 'dying', air = b.y < a.floor - B.h - 3;
    const pose = open ? 'open' : b.st === 'volley' ? 'arm' : b.st === 'rev' || b.st === 'charge' ? 'rev' : b.st === 'slam' || b.st === 'drop' || (b.st === 'roar' && air) ? 'slam' : b.st === 'rise' || b.st === 'hover' || b.st === 'aim' ? 'hover' : 'stand', fast = b.st === 'charge' || b.st === 'rev' || air ? 18 : 5;
    const jig = b.st === 'dying' || b.st === 'roar' || b.st === 'rev' || (b.st === 'aim' && b.tm < 0.36) ? Math.sin(t * 80) * 1.6 : 0;
    i.setVisible(b.st !== 'sleep' && b.st !== 'dead').setFrame(`gate_${pose}${Math.floor(t * fast) % 2}_${b.phase}`).setFlipX(b.dir < 0).setPosition(Math.round(x + jig), Math.round(b.y + B.h + 1)); white(i, b.flash > 0.04 || (b.st === 'dying' && Math.floor(t * 9) % 3 === 0));
    this.glow.setVisible(open).setPosition(x, b.y + 13).setAlpha(0.6 + Math.sin(t * 14) * 0.3).setScale(0.8);
    // The floor of the last phase
    const q = gridAt(b.grid), live = b.phase === 3 && !['roar', 'dying', 'dead'].includes(b.st); this.grid.forEach((m, k) => { const due = live && Math.floor(k * 16 / PANEL) % 2 === q.odd; m.setVisible(live).setFrame(due && q.st === 2 ? 'live' + (2 + (Math.floor(t * 24) + k) % 2) : due && q.st === 1 && Math.floor(t * 9) % 2 ? 'live1' : 'live0'); if (due && q.st === 2) g.show('gz' + k, 'spark' + (Math.floor(t * 24) + k) % 3, a.x0 + k * 16 + 8, a.floor - 5, 21); });
    if (!i.visible) return true;
    if (b.st === 'aim' || b.st === 'slam') { const hot = b.st === 'slam' || b.tm < 0.36, k = Math.floor(t * (hot ? 24 : 10)) % 2; for (const n of [-1, 0, 1]) g.show('gt' + n, 'glow', x + n * 18, a.floor, 21).setBlendMode('ADD').setTint(hot ? 0xff3b30 : 0xffb52e).setScale(0.75, 0.24).setAlpha(k ? 0.95 : 0.5); }
    if (frozen) return true;
    if (b.st === 'charge') g.bit(x - b.dir * 26, a.floor - 3, -b.dir * (30 + Math.random() * 50), -30 - Math.random() * 40, 0xb8b0c8, 0.45, 1.6, 60, 'puff'); if (air && pose === 'hover' && Math.random() < 0.6) g.bit(x + (Math.random() < 0.5 ? -17 : 17), b.y + B.h + 4, (Math.random() - 0.5) * 20, 80, 0xffb43c, 0.3, 1.2);
    if (b.phase > 1 && Math.random() < 0.06 * b.phase) g.bit(x + (Math.random() - 0.5) * 50, b.y - 6, (Math.random() - 0.5) * 20, -45, b.phase > 2 && Math.random() < 0.4 ? 0xff7a2c : 0x5a5468, 0.7, 1.4, -20, 'puff'); if (b.phase > 2 && Math.random() < 0.08) g.bit(x + (Math.random() - 0.5) * 50, b.y + Math.random() * 30, (Math.random() - 0.5) * 140, -60, 0xfff27a, 0.3, 1, 300);
    return true;
  }
}
/** A label for the countdown over the last fight. It follows the Gatekeeper's health, so it can never run out. */
export const tMinus = (hp: number, max: number) => String(Math.ceil(hp / max * 50) + 9).padStart(2, '0');
