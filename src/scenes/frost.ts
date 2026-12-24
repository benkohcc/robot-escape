import Phaser from 'phaser';
import { BOB, BOSSES, BREATH, DT, ENEMY, PANEL, PLAYER, TILE } from '../sim/constants.ts';
import type { EnemyState, LevelData, SimState } from '../sim/types.ts';
import { pendAt, thawAt } from '../sim/world.ts';
import { THEMES } from '../art/world-art.ts';
import type { Stage } from './desert.ts';

type Img = Phaser.GameObjects.Image;
export const FROST_ORIGIN = { skater: [0.47, 0.93], sniper: [0.34, 0.93], sleeper: [0.5, 0.96], pitcher: [0.47, 0.93], cryo: [0.47, 0.95], prism: [0.5, 0.82] } as const;
/** The frame an enemy from Stage 3 shows now, or an empty string for the others. */
export function frostFrame(e: EnemyState, t: number, blink: boolean): string {
  const step = (n: number) => Math.floor(t * n + e.id) % 2;
  switch (e.kind) {
    case 'skater': return e.st === 'charge' ? 'skaterGo' + step(9) : e.st === 'aim' ? 'skaterAim' : 'skater' + step(4);
    case 'sniper': return blink ? 'sniperAim' : 'sniper0';
    case 'sleeper': return e.st === 'wait' ? 'sleeper0' : e.st === 'aim' ? 'sleeperWake' : 'sleeperGo' + step(10);
    case 'pitcher': return e.st === 'aim' ? 'pitcherAim' : e.st === 'move' && e.cd > 1.2 ? 'pitcherThrow' : 'pitcher' + step(5);
    case 'cryo': return e.st === 'aim' ? 'cryoAim' : 'cryo' + step(6);
    case 'prism': return e.st === 'charge' || (e.st === 'aim' && blink) ? 'prismOpen' : 'prism' + Math.floor(t * 5 + e.id) % 3;
    default: return '';
  }
}

/** Draws everything that belongs to the ice: water, ice walls, melting bridges, pendulums, lasers, snow and the Frost Warden. */
export class Frost {
  private water: { i: Img; deep: boolean; x: number; hole: number }[] = []; private slabs: { i: Img; x: number; hole: number }[] = []; private walls: Img[][] = []; private thaws: Img[][] = []; private bobs: Img[] = []; private boss_: Img | null = null; private glow!: Img; private snow = false;
  constructor(private g: Stage, private l: LevelData) {
    this.snow = THEMES[l.theme].cold === 'day' || THEMES[l.theme].cold === 'night';
    l.rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) {
      const c = r[x]; if (c !== 'w' && c !== 'P') continue; const up = l.rows[y - 1]?.[x], deep = up === 'w' || up === 'P', hole = c === 'P' && l.boss?.kind === 'warden' && x * TILE >= l.boss.x0 && x * TILE < l.boss.x1 ? Math.floor((x * TILE - l.boss.x0) / PANEL) : -1;
      this.water.push({ i: g.put(x * TILE, y * TILE - (deep ? 0 : 1), deep ? 'waterDeep0' : 'water0', c === 'P' ? 11 : 21).setOrigin(0), deep, x, hole });
      if (c === 'P') this.slabs.push({ i: g.put(x * TILE, y * TILE, 'slab0', 12).setOrigin(0), x: x - l.boss!.x0 / TILE, hole });
    } });
    this.walls = l.walls.map(d => { const o: Img[] = []; for (let y = 0; y < d.h; y += 16) for (let x = 0; x < d.w; x += 16) o.push(g.put(d.x + x, d.y + y, 'iceWall0', 13).setOrigin(0)); return o; });
    this.thaws = l.thaws.map(d => Array.from({ length: d.w / 16 }, (_, k) => g.put(d.x + k * 16, d.y, 'bridge0', 13).setOrigin(0)));
    this.bobs = l.pends.map(() => g.put(0, 0, 'bob', 18));
    if (l.boss?.kind === 'warden') { this.boss_ = g.put(0, -200, 'warden_stand0_01', 17).setVisible(false); this.glow = g.put(0, 0, 'glow', 18).setBlendMode('ADD').setTint(0x7af7ff).setVisible(false); }
  }
  /** t runs with the level and stops with it. */
  draw(s: SimState, t: number, cx: number, cy: number, dt: number, frozen: boolean, charge: boolean) {
    const g = this.g, l = this.l, W = g.scale.width, p = s.p, on = (x: number, by = 80) => x > cx - by && x < cx + W + by, flow = Math.floor(t * 4);
    for (const a of this.water) if (on(a.x * 16)) { const show = a.hole < 0 || !!s.holes[a.hole]; a.i.setVisible(show); if (show) a.i.setFrame((a.deep ? 'waterDeep' : 'water') + (flow + (a.deep ? a.x * 3 : 0)) % 4); }
    // The panel it is about to land on glows
    const b = s.boss, aim = b && (b.st === 'crouch' || (b.st === 'leap' && b.vy !== 0)) ? Math.floor((b.tx - l.boss!.x0) / PANEL) : -1;
    for (const q of this.slabs) { q.i.setVisible(!s.holes[q.hole]).setFrame(s.rime[q.x] ? 'slab1' : 'slab0'); if (q.hole === aim && Math.floor(t * 12) % 2) q.i.setTint(0xff8a6a); else q.i.clearTint(); }
    l.walls.forEach((d, i) => { if (on(d.x)) { const hp = s.walls[i]; for (const m of this.walls[i]) m.setVisible(hp > 0).setFrame('iceWall' + (hp > 10 ? 0 : hp > 5 ? 1 : 2)); } });
    l.thaws.forEach((d, i) => {
      if (!on(d.x + d.w / 2, 80 + d.w)) return; const st = thawAt(d, t), soon = !st && thawAt(d, t + 0.6) === 2;
      // A faint outline stays, so you can see where the bridge will come back
      this.thaws[i].forEach((m, k) => m.setFrame(st === 2 ? 'bridge0' : 'bridge1').setAlpha(st ? 1 : soon ? 0.35 + (Math.floor(t * 16) % 2) * 0.3 : 0.2).setY(d.y + (st === 1 ? Math.round(Math.sin(t * 60 + k)) : 0)));
      if (st === 1 && !frozen && Math.random() < dt * d.w / 2) g.bit(d.x + Math.random() * d.w, d.y + 9, 0, 30, 0xa8e8ff, 0.5, 1, 320);
      if (soon && !frozen && Math.random() < dt * d.w) g.bit(d.x + Math.random() * d.w, d.y + (Math.random() - 0.5) * 24, 0, 0, 0xffffff, 0.35, 1);
    });
    l.pends.forEach((d, i) => { const q = pendAt(d, t); this.bobs[i].setPosition(Math.round(q.x), Math.round(q.y)).setRotation((d.x - q.x) / d.len); if (!on(d.x, 200)) return; for (let n = 1, m = Math.floor((d.len - BOB) / 7); n <= m; n++) { const u = n * 7 / d.len; g.show(`h${i}_${n}`, 'px', d.x + (q.x - d.x) * u, d.y + (q.y - d.y) * u, 8).setScale(n % 2 ? 1 : 2, 3.5).setTint(n % 2 ? 0x565a78 : 0xb4bcd4).setRotation(Math.atan2(d.x - q.x, q.y - d.y)); } });
    for (const e of s.enemies) {
      if (!on(e.x, 320)) continue; const d = ENEMY[e.kind], x = e.x + d.w / 2;
      if (e.kind === 'sniper' && e.st === 'aim') {
        // The line follows you, then holds still just before the shot
        const x0 = e.x + 8 + e.dir * 16, y0 = e.y + 5, n = Math.hypot(e.hx - x0, e.hy - y0), lock = e.n === 1; if (n > 6) g.show('z' + e.id, 'px', (x0 + e.hx) / 2, (y0 + e.hy) / 2, 21).setScale(n / 2, lock ? 1 : 0.5).setRotation(Math.atan2(e.hy - y0, e.hx - x0)).setTint(lock ? (Math.floor(t * 30) % 2 ? 0xffffff : 0xff5040) : 0xff3b30).setAlpha(lock ? 0.95 : 0.55);
        g.show('y' + e.id, 'glow', e.hx, e.hy, 22).setBlendMode('ADD').setTint(0xff3b30).setScale(lock ? 0.4 : 0.22).setAlpha(0.9);
      }
      if (frozen) continue;
      if (e.kind === 'cryo' && e.st === 'aim' && Math.random() < dt * 50) { const a = Math.random() * 1.8 - 0.9, r = 16 + Math.random() * 8; g.bit(x + e.dir * (8 + Math.cos(a) * r), e.y + 9 + Math.sin(a) * r, -e.dir * Math.cos(a) * r * 4, -Math.sin(a) * r * 4, 0xc8f4ff, 0.24, 1); }
      if (e.kind === 'sleeper' && e.st === 'wait' && Math.random() < dt * 1.5) g.bit(x + (Math.random() - 0.5) * 22, e.y + Math.random() * 18, 0, -4, 0xffffff, 0.4, 1);
      if (e.kind === 'prism' && Math.random() < dt * 5) g.bit(x + (Math.random() - 0.5) * 22, e.y + 10 + (Math.random() - 0.5) * 24, 0, 8, [0xff8ab0, 0xffe08a, 0x9ff6ff, 0xc8a0ff][Math.floor(Math.random() * 4)], 0.5, 1);
      if (e.cold > 0 && Math.random() < dt * 14) g.bit(x + (Math.random() - 0.5) * d.w, e.y + Math.random() * d.h, 0, 14, 0xd8f8ff, 0.4, 1);
    }
    if (p.hp > 0 && charge && p.rest >= PLAYER.chargeTime) g.show('ready', 'glow', p.x + PLAYER.w / 2 + p.dir * 8, p.y + 11, 22).setBlendMode('ADD').setTint(0x7af7ff).setScale(0.32 + Math.sin(t * 18) * 0.05).setAlpha(0.9);
    if (frozen) return;
    if (p.chill > 0 && Math.random() < dt * 22) g.bit(p.x + Math.random() * PLAYER.w, p.y + Math.random() * PLAYER.h, 0, 16, 0xd8f8ff, 0.45, 1);
    if (p.wall && p.vy > 20 && Math.random() < dt * 30) g.bit(p.x + (p.wall > 0 ? PLAYER.w : 0), p.y + PLAYER.h - 4, -p.wall * 14, -20, 0xe8f0ff, 0.3, 1.2, 60, 'puff');
    if (this.snow) for (let n = dt * W / 26; n > Math.random(); n--) g.bit(cx + Math.random() * (W + 60), cy - 4 + Math.random() * 150, -10 - Math.random() * 14, 26 + Math.random() * 26, 0xffffff, 2.6, Math.random() < 0.25 ? 1.4 : 0.8);
  }
  /** Returns true if this level's boss is the Frost Warden. */
  boss(s: SimState, t: number, frozen: boolean, white: (i: Img, on: boolean) => void): boolean {
    const b = s.boss, i = this.boss_; if (!i || !b) return false; const g = this.g, B = BOSSES.warden, a = this.l.boss!, x = b.x + B.w / 2, left = b.dir < 0, open = b.st === 'stun' || b.st === 'dying', mad = b.phase === 2 || b.st === 'roar' ? 1 : 0;
    const ice = b.armor > 0 || (b.st === 'freeze' && Math.floor(t * 14) % 2 === 0) ? 1 : 0, pose = b.st === 'windup' ? 'inhale' : b.st === 'breath' ? 'breath' : b.st === 'crouch' ? 'crouch' : b.st === 'leap' || b.st === 'drop' || b.st === 'rain' ? 'leap' : 'stand' + Math.floor(t * 2.4) % 2;
    const jig = b.st === 'dying' || b.st === 'roar' || b.st === 'rain' || b.st === 'crouch' || b.st === 'windup' ? Math.sin(t * 80) * 1.4 : 0;
    i.setVisible(b.st !== 'sleep' && b.st !== 'dead').setFrame(open ? 'warden_open' : `warden_${pose}_${mad}${ice}`).setFlipX(left).setOrigin(left ? 54 / 104 : 50 / 104, 90 / 92).setPosition(Math.round(x + jig), Math.round(b.y + B.h + 1)); white(i, b.flash > 0.04 || (b.st === 'dying' && Math.floor(t * 9) % 3 === 0));
    this.glow.setVisible(open).setPosition(x, b.y + 26).setAlpha(0.6 + Math.sin(t * 14) * 0.3).setScale(0.75); if (!i.visible) return true;
    if (b.st === 'crouch' || (b.st === 'leap' && b.y < a.floor - B.h - 2)) { const hot = b.st === 'leap', k = Math.floor(t * (hot ? 24 : 10)) % 2; for (const q of [-1, 0, 1]) g.show('wt' + q, 'glow', b.tx + q * 18, a.floor, 21).setBlendMode('ADD').setTint(hot ? 0xff3b30 : 0xffb52e).setScale(0.75, 0.24).setAlpha(k ? 0.95 : 0.5); }
    const mx = x + b.dir * 26, my = b.y + 16;
    if (b.st === 'windup' && !frozen) for (let n = 0; n < 2; n++) { const q = 40 + Math.random() * 60, w = (Math.random() - 0.5) * 60; g.bit(mx + b.dir * q, my + w, -b.dir * q * 3, -w * 3, 0xe0faff, 0.32, 1.2); }
    if (b.st === 'breath') { const len = Math.min(BREATH, (1.3 - b.tm) * 420), e = b.dir > 0 ? b.x + B.w : b.x; g.show('wb', 'breath' + Math.floor(t * 18) % 3, e - b.dir * 6, a.floor - 14, 22, left).setOrigin(left ? 1 : 0, 0.5).setScale(Math.max(0.05, (len + 6) / 150), 1).setAlpha(Math.min(1, b.tm * 6)); if (!frozen) for (let n = 0; n < 2; n++) g.bit(e + b.dir * Math.random() * len, a.floor - Math.random() * 26, b.dir * (60 + Math.random() * 90), -20, 0xffffff, 0.35, 1.3); }
    if (b.st === 'rain' && !frozen) g.bit(a.x0 + Math.random() * (a.x1 - a.x0), b.y - 60 + Math.random() * 40, 0, 40, 0xd8f8ff, 0.6, 1);
    if (b.st === 'freeze' && !frozen) for (let n = 0; n < 2; n++) { const u = Math.random() * 6.3, r = 60; g.bit(x + Math.cos(u) * r, b.y + 28 + Math.sin(u) * r, -Math.cos(u) * r * 3, -Math.sin(u) * r * 3, 0xc8f4ff, 0.32, 1.3); }
    if (!frozen && b.phase === 2 && Math.random() < 0.25) g.bit(x + (Math.random() - 0.5) * 44, b.y, (Math.random() - 0.5) * 20, -40, 0xe8f8ff, 0.6, 1.4, -20, 'puff');
    return true;
  }
}
