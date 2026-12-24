import Phaser from 'phaser';
import type { Px } from '../art/px.ts';
export const H = 270;
export type Txt = Phaser.GameObjects.BitmapText;
export const INK = { white: 0xffffff, dim: 0x9fb4d8, gold: 0xffd046, cyan: 0x7af7ff, green: 0x6ff2a0, red: 0xff7a6a, dark: 0x5a6a90, secret: 0xd9a0ff };

/** Pixel lettering. Lines are cut at spaces to fit `wrap` characters. */
export function text(s: Phaser.Scene, x: number, y: number, str: string, tint = INK.white, o: { k?: number; ox?: number; oy?: number; wrap?: number } = {}): Txt {
  const t = s.add.bitmapText(x, y, 'font', o.wrap ? wrap(str, o.wrap) : str, 7 * (o.k ?? 1)).setLetterSpacing(-1).setOrigin(o.ox ?? 0, o.oy ?? 0).setTint(tint);
  return t;
}
export function wrap(str: string, n: number) { const out: string[] = []; let l = ''; for (const w of str.split(' ')) { if (l && l.length + 1 + w.length > n) { out.push(l); l = w; } else l = l ? l + ' ' + w : w; } if (l) out.push(l); return out.join('\n'); }
export const clock = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}.${Math.floor(t * 10 % 10)}`;

export function addTexture(s: Phaser.Scene, key: string, p: Px) {
  if (s.textures.exists(key)) s.textures.remove(key);
  const t = s.textures.createCanvas(key, p.w, p.h)!; t.context.putImageData(new ImageData(p.d as Uint8ClampedArray<ArrayBuffer>, p.w, p.h), 0, 0); t.refresh(); return t;
}
/** A framed panel in the game's menu style. */
export function panel(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, edge = 0x46608c, fill = 0x141b34) {
  g.fillStyle(0x0a0c16).fillRect(x, y, w, h).fillStyle(edge).fillRect(x + 1, y + 1, w - 2, h - 2).fillStyle(fill).fillRect(x + 2, y + 2, w - 4, h - 4);
}
export class Button {
  zone: Phaser.GameObjects.Zone; label: Txt; g: Phaser.GameObjects.Graphics; on = false;
  constructor(s: Phaser.Scene, public x: number, public y: number, public w: number, public h: number, str: string, public act: () => void, hover?: () => void) {
    this.g = s.add.graphics(); this.label = text(s, x + w / 2, y + h / 2 + 1, str, INK.white, { ox: 0.5, oy: 0.5 });
    this.zone = s.add.zone(x + w / 2, y + h / 2, w, Math.max(h, 30)).setInteractive({ useHandCursor: true }); this.zone.on('pointerup', () => this.act()); if (hover) this.zone.on('pointerover', hover); this.draw(false);
  }
  draw(on: boolean) { this.on = on; this.g.clear(); panel(this.g, this.x, this.y, this.w, this.h, on ? 0x7af7ff : 0x46608c, on ? 0x2b4a78 : 0x1c2646); this.label.setTint(on ? INK.white : INK.dim); }
}
