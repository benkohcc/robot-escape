import Phaser from 'phaser';
import { mix } from '../art/px.ts';
import { backdrop, parallax, THEMES } from '../art/world-art.ts';
import { addTexture, H } from './kit.ts';
/** The scrolling background, shared by the title and the levels. */
export class Scenery {
  private far: Phaser.GameObjects.Image; private layers: Phaser.GameObjects.TileSprite[]; private foot: Phaser.GameObjects.Rectangle | null = null;
  /** Themes on screen now. Others are freed, because phones close pages that hold too many pictures. */
  private static used: Record<string, number> = {};
  constructor(private s: Phaser.Scene, theme: string, count = 3) {
    const U = Scenery.used; U[theme] = (U[theme] ?? 0) + 1; s.events.once('shutdown', () => { U[theme]--; });
    for (const k in U) if (!U[k]) { delete U[k]; for (const t of ['back_' + k, ...[0, 1, 2].map(i => `para_${k}_${i}`)]) if (s.textures.exists(t)) s.textures.remove(t); }
    if (!s.textures.exists('back_' + theme)) { addTexture(s, 'back_' + theme, backdrop(theme)); for (const i of [0, 1, 2] as const) addTexture(s, `para_${theme}_${i}`, parallax(theme, i)); }
    this.far = s.add.image(0, 0, 'back_' + theme).setOrigin(0.5, 0).setScrollFactor(0).setDepth(-10);
    this.layers = Array.from({ length: count }, (_, i) => s.add.tileSprite(0, 0, 640, H, `para_${theme}_${i}`).setOrigin(0).setScrollFactor(0).setDepth(-9 + i));
    // Under an open sky, the ground has to carry on below the layers when they shift up
    if (THEMES[theme].open) this.foot = s.add.rectangle(0, H, 640, 60, mix(THEMES[theme].near, THEMES[theme].deep, 0.45)).setOrigin(0).setScrollFactor(0).setDepth(-6.5); this.scroll(0, 0);
  }
  show(on: boolean) { for (const o of [this.far, ...this.layers, this.foot]) o?.setVisible(on); }
  scroll(x: number, y: number) { const w = this.s.scale.width; this.far.x = w / 2; this.layers.forEach((l, i) => { if (l.width !== w) l.setSize(w, H); l.tilePositionX = Math.round(x * [0.12, 0.3, 0.55][i]); l.y = Math.round(-y * [0.02, 0.05, 0.1][i]); }); const l = this.layers[this.layers.length - 1]; if (this.foot) this.foot.setSize(w, 60).setY(H + l.y); }
}
