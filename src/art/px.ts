/** A tiny pixel canvas. Works in the browser and in Node, so art can be previewed as PNG files. */
export type C = number; // 0xRRGGBB
export type Pal = Record<string, C>;
export class Px {
  d: Uint8ClampedArray;
  constructor(readonly w: number, readonly h: number) { this.d = new Uint8ClampedArray(w * h * 4); }
  set(x: number, y: number, c: C, a = 255) {
    x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return this;
    const i = (y * this.w + x) * 4; this.d[i] = c >> 16; this.d[i + 1] = c >> 8 & 255; this.d[i + 2] = c & 255; this.d[i + 3] = a; return this;
  }
  a(x: number, y: number) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : this.d[(y * this.w + x) * 4 + 3]; }
  c(x: number, y: number): C { const i = (y * this.w + x) * 4; return this.d[i] << 16 | this.d[i + 1] << 8 | this.d[i + 2]; }
  clr(x: number, y: number) { if (this.a(x, y)) this.d[(y * this.w + x) * 4 + 3] = 0; return this; }
  rect(x: number, y: number, w: number, h: number, c: C, a = 255) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c, a); return this; }
  /** Filled ellipse, with optional light from the upper left. */
  oval(cx: number, cy: number, rx: number, ry: number, c: C, hi?: C, lo?: C) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry; if (u * u + v * v > 1) continue;
      const l = -u * 0.6 - v * 0.8; this.set(x, y, hi !== undefined && l > 0.45 ? hi : lo !== undefined && l < -0.4 ? lo : c);
    }
    return this;
  }
  line(x0: number, y0: number, x1: number, y1: number, c: C, t = 1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) this.rect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), t, t, c); return this;
  }
  map(x: number, y: number, rows: string[], pal: Pal, flip = false) {
    rows.forEach((r, j) => [...r].forEach((k, i) => { if (pal[k] !== undefined) this.set(x + (flip ? r.length - 1 - i : i), y + j, pal[k]); })); return this;
  }
  blit(s: Px, x: number, y: number, sx = 0, sy = 0, w = s.w, h = s.h, flip = false) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = sx + (flip ? w - 1 - i : i), a = s.a(u, sy + j); if (a) this.set(x + i, y + j, s.c(u, sy + j), a); } return this;
  }
  outline(c: C) {
    const pts: number[] = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!this.a(x, y) && (this.a(x - 1, y) || this.a(x + 1, y) || this.a(x, y - 1) || this.a(x, y + 1))) pts.push(x, y);
    for (let i = 0; i < pts.length; i += 2) this.set(pts[i], pts[i + 1], c); return this;
  }
  scale(k: number) { const o = new Px(this.w * k, this.h * k); for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) { const u = x / k | 0, v = y / k | 0, a = this.a(u, v); if (a) o.set(x, y, this.c(u, v), a); } return o; }
}
export const mix = (a: C, b: C, t: number): C => {
  const f = (s: number) => Math.round((a >> s & 255) + ((b >> s & 255) - (a >> s & 255)) * t); return f(16) << 16 | f(8) << 8 | f(0);
};
export const rng = (s: number) => () => { s |= 0; s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const dither = (x: number, y: number) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
