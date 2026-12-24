import Phaser from 'phaser';
import { BOSSES, DT, ENEMY, FLAME, TILE } from '../sim/constants.ts';
import type { EnemyState, LevelData, SimState } from '../sim/types.ts';
import { magnetAt, rollAt, windAt } from '../sim/world.ts';
import { THEMES } from '../art/world-art.ts';

type Img = Phaser.GameObjects.Image;
/** What the painter needs from the game scene. */
export interface Stage {
  put(x: number, y: number, frame: string, depth: number): Img;
  show(key: string, frame: string, x: number, y: number, depth: number, flip?: boolean, rot?: number): Img;
  bit(x: number, y: number, vx: number, vy: number, c: number, t: number, k: number, g?: number, f?: string, fade?: boolean): void;
  add: Phaser.GameObjects.GameObjectFactory; scale: Phaser.Scale.ScaleManager;
}
export const DESERT_ORIGIN = { drone: [0.5, 0.88], carrier: [0.5, 0.86], leaper: [0.5, 0.9], tick: [0.5, 0.93], shield: [0.44, 0.96], torcher: [0.46, 0.95] } as const;
/** The frame an enemy from Stage 2 shows now, or an empty string for the ones from Stage 1. */
export function desertFrame(e: EnemyState, t: number, blink: boolean): string {
  switch (e.kind) {
    case 'drone': case 'carrier': return e.kind + (blink ? 'Aim' : '') + Math.floor(t * 22 + e.id) % 3;
    case 'leaper': return e.vy > 40 ? 'leaperDown' : 'leaper0';
    case 'tick': return (blink ? 'tickLit' : 'tick') + Math.floor(t * 12 + e.id) % 2;
    case 'shield': return e.st === 'wait' ? 'shieldTurn' : blink ? 'shieldAim' : 'shield' + (Math.abs(e.vx) > 4 ? Math.floor(t * 7 + e.id) % 2 : 0);
    case 'torcher': return e.st === 'charge' ? 'torcherBurn' : e.st === 'aim' ? 'torcherAim' : 'torcher' + (Math.abs(e.vx) > 4 ? Math.floor(t * 7 + e.id) % 2 : 0);
    default: return '';
  }
}

/** Draws everything that belongs to the desert: waste, quicksand, wind, magnets, tires, hooks and the Magnet King. */
export class Desert {
  private acid: { i: Img; deep: boolean; x: number }[] = []; private sand: Img[] = []; private mags: Img[][] = []; private socks: { i: Img; v: number; x: number; y: number }[] = [];
  private roof = 0; private haze: Phaser.GameObjects.Rectangle | null = null; private king: Img | null = null; private glow!: Img;
  constructor(private g: Stage, private l: LevelData) {
    l.rows.forEach((r, y) => { for (let x = r.indexOf('~'); x >= 0; x = r.indexOf('~', x + 1)) { const deep = l.rows[y - 1]?.[x] === '~'; this.acid.push({ i: g.put(x * TILE, y * TILE - (deep ? 0 : 1), deep ? 'acidDeep0' : 'acid0', 21).setOrigin(0), deep, x }); } });
    for (const d of l.sands) for (let x = 0; x < d.w; x += 16) { this.sand.push(g.put(d.x + x, d.y - 2, 'sand0', 21).setOrigin(0)); for (let y = d.y + 14; y < l.h * TILE; y += 16) g.put(d.x + x, y, 'sandDeep', 21).setOrigin(0); }
    this.mags = l.magnets.map(d => Array.from({ length: d.w / 16 }, (_, k) => g.put(d.x + k * 16, d.y - 16, 'magnet0', 12).setOrigin(0)));
    // Two cables hold up each magnet that isn't part of a roof
    for (const d of l.magnets) if (l.rows[d.y / 16 - 2]?.[d.x / 16] !== '#') for (const x of [d.x + 6, d.x + d.w - 8]) g.add.rectangle(x, d.y - 16 - 170, 2, 170, 0x2c2f48).setOrigin(0).setDepth(4);
    for (const d of l.rolls) { const right = d.v > 0; g.put(right ? d.x0 - 4 : d.x1 + 4, d.y + 1, 'chute', 6).setOrigin(0.5, 1).setFlipX(!right); g.put(right ? d.x1 + 4 : d.x0 - 4, d.y + 1, 'chute', 6).setOrigin(0.5, 1).setFlipX(right); }
    this.socks = l.deco.filter(d => d.kind === 'sock').map(d => ({ i: g.put(d.x, d.y + 1, 'sock0', 6).setOrigin(0.25, 1), v: d.v ?? 1, x: d.x, y: d.y }));
    if (l.winds.some(d => d.storm)) this.haze = g.add.rectangle(0, 0, 10, 10, THEMES[l.theme].cold ? 0xc4dcf8 : 0xc98a4c, 0.16).setOrigin(0).setScrollFactor(0).setDepth(26);
    if (l.boss?.kind === 'king') { let r = 0; const c = l.boss.x0 / TILE + 4; while (l.rows[r][c] !== '.') r++; this.roof = r * TILE; this.king = g.put(0, -200, 'kingIdle0', 17).setOrigin(0.5, 1).setVisible(false); this.glow = g.put(0, 0, 'glow', 18).setBlendMode('ADD').setTint(0x7af7ff).setVisible(false); for (let x = l.boss.x0; x < l.boss.x1; x += 16) g.put(x, this.roof, 'rail', 11).setOrigin(0); }
  }
  /** t runs with the level and stops with it. */
  draw(s: SimState, t: number, cx: number, cy: number, dt: number, frozen: boolean) {
    const g = this.g, l = this.l, W = g.scale.width, on = (x: number, by = 80) => x > cx - by && x < cx + W + by, flow = Math.floor(t * 5);
    for (const a of this.acid) if (on(a.x * 16)) a.i.setFrame((a.deep ? 'acidDeep' : 'acid') + (flow + (a.deep ? a.x * 3 : 0)) % 4);
    if (!frozen && this.acid.length && Math.random() < dt * 9) { const a = this.acid[Math.floor(Math.random() * this.acid.length)]; if (!a.deep && on(a.x * 16)) g.bit(a.x * 16 + Math.random() * 16, a.i.y + 2, 0, -22, 0xc8ff5a, 0.7, 1, -10); }
    for (const i of this.sand) if (on(i.x)) i.setFrame('sand' + Math.floor(t * 4) % 4);
    l.magnets.forEach((d, i) => {
      if (!on(d.x + d.w / 2, 80 + d.w)) return; const st = magnetAt(d, t), lit = st === 2 || (st === 1 && Math.floor(t * 14) % 2 === 0); this.mags[i].forEach(m => m.setFrame(lit ? 'magnet1' : 'magnet0'));
      if (st === 2) for (let k = 0; k < d.w / 16; k++) for (let y = 0; y < 4; y++) { const u = ((y / 4 - t * 0.9) % 1 + 1) % 1; g.show(`m${i}_${k}_${y}`, 'field' + Math.floor(t * 12 + y) % 3, d.x + k * 16 + 8, d.y + 6 + u * (d.len - 8), 14).setAlpha(0.75 * (1 - u) + 0.1); }
      if (st === 2 && !frozen && Math.random() < dt * d.w / 6) g.bit(d.x + Math.random() * d.w, d.y + d.len - 6, 0, -150, 0x9ff6ff, d.len / 170, 1);
    });
    l.rolls.forEach((d, i) => { if (d.x1 > cx - 80 && d.x0 < cx + W + 80) rollAt(d, t).forEach(q => { if (!on(q.x)) return; const a = q.far / 9 * Math.sign(d.v); g.show(`o${i}_${Math.round((t - q.far / Math.abs(d.v)) * 4)}`, 'tire0', q.x, q.y, 17, false, a); if (!frozen && d.hop < 1 && Math.random() < dt * 9) g.bit(q.x - Math.sign(d.v) * 6, d.y - 2, -Math.sign(d.v) * 25, -20, 0xd8b088, 0.35, 1.2, 40, 'puff'); }); });
    l.plats.forEach((d, i) => { if (d.kind !== 'swing' || !on(d.x, 200)) return; const q = s.plats[i], x0 = d.x + d.w / 2, y0 = d.y - d.dy, x1 = q.x + d.w / 2, y1 = q.y; g.show(`k${i}`, 'pulley', x0, y0, 9); for (let n = 1, m = Math.floor(d.dy / 8); n < m; n++) g.show(`k${i}_${n}`, 'px', x0 + (x1 - x0) * n / m, y0 + (y1 - y0) * n / m, 8).setScale(1.5, 4).setTint(n % 2 ? 0x9aa3c0 : 0x4b4f6b).setRotation(Math.atan2(x0 - x1, y1 - y0)); });
    // Wind shows in the socks, and as streaks of sand
    let storm = 0;
    for (const d of l.winds) {
      const k = windAt(d, t); if (d.x > cx + W || d.x + d.w < cx) continue; if (d.storm) storm = Math.max(storm, k);
      if (!frozen && k > 0.1) for (let n = Math.random() * dt * W / (d.storm ? 5 : 11) * k; n > Math.random(); n--) { const x = cx + Math.random() * W; if (x > d.x && x < d.x + d.w) g.bit(x, cy + Math.random() * 262, d.v * (4 + Math.random() * 3), 6, THEMES[l.theme].cold ? 0xffffff : d.storm ? 0xf4cf94 : 0xfff0cc, 0.55, 1, 0, 'streak'); }
    }
    for (const q of this.socks) { const d = l.winds.find(o => q.x >= o.x - 24 && q.x <= o.x + o.w), k = d ? windAt(d, t) : 0; q.i.setFrame(k > 0.8 ? 'sock' + (2 + Math.floor(t * 9) % 2) : k > 0.1 ? 'sock1' : 'sock0').setFlipX(q.v < 0).setOrigin(q.v < 0 ? 0.75 : 0.25, 1); }
    if (this.haze) this.haze.setSize(W, 270).setAlpha(0.1 + storm * 0.2);
    // Hidden leapers give themselves away, and flames reach out from torchers
    for (const e of s.enemies) {
      if (!on(e.x)) continue; const x = e.x + ENEMY[e.kind].w / 2;
      if (e.kind === 'leaper' && e.st !== 'air' && !frozen && Math.random() < dt * (e.st === 'aim' ? 60 : 3)) g.bit(x + (Math.random() - 0.5) * 12, e.hy - 3, (Math.random() - 0.5) * 20, e.st === 'aim' ? -55 : -14, 0xeaffc0, 0.4, 1.4, 120);
      if (e.kind === 'torcher' && e.st === 'charge') { const u = 0.9 + Math.sin(t * 40) * 0.08; g.show('f' + e.id, 'flame' + Math.floor(t * 18) % 3, x + e.dir * (ENEMY.torcher.w / 2 + 1), e.y + 8, 21, e.dir < 0).setOrigin(e.dir < 0 ? 1 : 0, 0.5).setScale((FLAME + 4) / 56 * u, 1); }
    }
  }
  /** Returns true if this level's boss is the Magnet King. */
  boss(s: SimState, t: number, frozen: boolean, white: (i: Img, on: boolean) => void): boolean {
    const b = s.boss, i = this.king; if (!i || !b) return false; const g = this.g, B = BOSSES.king, a = this.l.boss!, x = b.x + B.w / 2, open = b.st === 'stun' || b.st === 'dying', pull = b.st === 'pull', aim = b.st === 'aim';
    const jig = b.st === 'dying' || b.st === 'roar' || (aim && b.tm < 0.36) ? Math.sin(t * 80) * 1.5 : 0;
    i.setVisible(b.st !== 'sleep' && b.st !== 'dead').setFrame(open ? 'kingOpen' : (pull ? 'kingPull' : b.phase === 2 || b.st === 'roar' || aim ? 'kingMad' : 'kingIdle') + Math.floor(t * 10) % 2).setPosition(Math.round(x + jig), Math.round(b.y + B.h + 2)); white(i, b.flash > 0.04 || (b.st === 'dying' && Math.floor(t * 9) % 3 === 0));
    this.glow.setVisible(open).setPosition(x, b.y - 14).setAlpha(0.6 + Math.sin(t * 14) * 0.3).setScale(0.7);
    if (!i.visible) return true;
    // It hangs from the rail on a chain, except while it lies on the floor
    if (b.st !== 'dying') for (let y = this.roof + 12, n = 0; y < b.y - 20; y += 6, n++) g.show('kc' + n, 'px', x, y + 3, 8).setScale(n % 2 ? 2 : 3.5, 3).setTint(n % 2 ? 0x565a78 : 0xa3a9bf);
    if (aim || b.st === 'slam') { const hot = b.st === 'slam' || b.tm < 0.36, k = Math.floor(t * (hot ? 24 : 9)) % 2; for (const q of [-1, 1]) g.show('kt' + q, 'glow', x + q * 16, a.floor - 1, 21).setBlendMode('ADD').setTint(hot ? 0xff3b30 : 0xffb52e).setScale(0.75, 0.22).setAlpha(k ? 0.95 : 0.5); }
    if (pull) { for (let n = 0; n < 5; n++) { const u = ((n / 5 - t * 1.3) % 1 + 1) % 1; for (const q of [-1, 0, 1]) g.show(`kf${n}_${q}`, 'field' + n % 3, x + q * 16 * (1 + u), b.y + B.h + 6 + u * (a.floor - b.y - B.h - 14), 14).setAlpha(0.8 * (1 - u) + 0.1); } if (!frozen) { const r = (Math.random() - 0.5) * 300; g.bit(x + r, a.floor - 4 - Math.random() * 30, -r * 1.6, -120, 0x9ff6ff, 0.45, 1.3); } }
    if (!frozen && b.phase === 2 && Math.random() < 0.3) g.bit(x + (Math.random() - 0.5) * 40, b.y - 4, (Math.random() - 0.5) * 20, -45, 0x5a4a58, 0.6, 1.4, -20, 'puff');
    return true;
  }
}
