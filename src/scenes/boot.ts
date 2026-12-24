import Phaser from 'phaser';
import { allSprites } from '../art/sprites.ts';
import { CHARS, fontSheet, logo } from '../art/font.ts';
import { Px } from '../art/px.ts';
import { addTexture } from './kit.ts';

/** Paints every sprite once, packs them into one texture and moves on to the title. */
export class Boot extends Phaser.Scene {
  constructor() { super('Boot'); }
  create() {
    const s = allSprites(); s.logo1 = logo('ROBOT', 7, [0xeaffff, 0x9ff6ff, 0x4fd6ff, 0x2a8fd0, 0x1b4f8f], 0x0a0c16); s.logo2 = logo('ESCAPE', 7, [0xfff3b0, 0xffd046, 0xf2ac32, 0xe0703a, 0x8c2f4a], 0x0a0c16);
    const names = Object.keys(s).sort((a, b) => s[b].h - s[a].h), W = 1024, at: Record<string, [number, number]> = {}; let x = 1, y = 1, row = 0;
    for (const n of names) { const p = s[n]; if (x + p.w + 1 > W) { x = 1; y += row + 2; row = 0; } at[n] = [x, y]; x += p.w + 2; row = Math.max(row, p.h); }
    const sheet = new Px(W, y + row + 1); for (const n of names) sheet.blit(s[n], at[n][0], at[n][1]);
    const t = addTexture(this, 'art', sheet); for (const n of names) t.add(n, 0, at[n][0], at[n][1], s[n].w, s[n].h);
    const f = fontSheet(); addTexture(this, 'fontimg', f);
    this.cache.bitmapFont.add('font', Phaser.GameObjects.RetroFont.Parse(this, { image: 'fontimg', width: 7, height: 9, chars: CHARS, charsPerRow: 16, 'spacing.x': 0, 'spacing.y': 0, 'offset.x': 0, 'offset.y': 0, lineSpacing: 0 } as any));
    document.getElementById('load')?.remove(); this.scene.start('Title');
  }
}
