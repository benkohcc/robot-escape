import { Px, dither, mix, rng } from './px.ts';
/** Pictures that only the ending uses. */
const noise = (seed: number) => { const r = rng(seed), k = Array.from({ length: 7 }, () => [r() * 2 - 1, r() * 2 - 1, r() * 2 - 1, r() * 6.3, 1.4 + r() * 5]); return (x: number, y: number, z: number) => k.reduce((s, [a, b, c, o, f], i) => s + Math.sin((a * x + b * y + c * z) * f * 1.7 + o) / (1 + i * 0.35), 0) / 3.2; };
/** A shaded globe. `col` picks the surface colour from a point on the sphere. */
function globe(r: number, air: number, col: (x: number, y: number, z: number, n: number) => number): Px {
  const p = new Px(r * 2 + 16, r * 2 + 16), m = r + 8;
  for (let y = -r - 7; y <= r + 7; y++) for (let x = -r - 7; x <= r + 7; x++) {
    const d = Math.hypot(x, y); if (d > r) { const u = 1 - (d - r) / 7; if (u > 0 && u * 0.8 > dither(x + m, y + m)) p.set(m + x, m + y, air, 170); continue; }
    const X = x / r, Y = y / r, Z = Math.sqrt(Math.max(0, 1 - X * X - Y * Y)), l = -X * 0.55 - Y * 0.5 + Z * 0.67, c = col(X, Y, Z, dither(x + m, y + m));
    const q = Math.floor((l + 0.15) * 4 + dither(x + m, y + m)) / 4, lit = Math.max(0.08, Math.min(1, q)); let o = mix(0x080a18, c, 0.18 + lit * 0.82); if (d > r - Math.max(2, r * 0.05)) o = mix(o, air, 0.45 * Math.max(0.2, l)); p.set(m + x, m + y, o);
  }
  return p;
}
/** Earth, as it was left: dry seas, brown land, brown cloud and fires on the dark side. */
export function ruinedEarth(r = 118) {
  const land = noise(5), cloud = noise(17), fire = noise(29);
  return globe(r, 0xc88a5c, (x, y, z, d) => { const n = land(x, y, z), k = cloud(x * 1.6, y * 3.4, z * 1.6); let c = n > 0.12 ? (n > 0.42 ? 0x8c6248 : 0x6f4a3c) : n > -0.05 ? 0x54404a : n > -0.4 ? 0x3a3a54 : 0x2c2e48; if (k > 0.22 && k - 0.12 > d * 0.4) c = mix(c, 0xb09080, 0.65); if (n > 0.1 && fire(x * 3, y * 3, z * 3) > 0.52 && d < 0.35) c = 0xff7a2c; return c; });
}
/** The new planet: blue seas, green land and white cloud. */
export function greenPlanet(r = 118) {
  const land = noise(8), cloud = noise(41);
  return globe(r, 0x9ff6e0, (x, y, z, d) => { const n = land(x, y, z), k = cloud(x * 1.8, y * 3.6, z * 1.8); let c = Math.abs(y) - n * 0.12 > 0.86 ? 0xf4fcff : n > 0.36 ? 0x8fd860 : n > 0.02 ? 0x46b45c : n > -0.06 ? 0xf0e0a0 : n > -0.35 ? 0x38a4d8 : 0x2478c0; if (k > 0.24 && k - 0.16 > d * 0.35) c = mix(c, 0xffffff, 0.85); return c; });
}
export function stars(w: number, h: number, n: number, seed: number) { const p = new Px(w, h), r = rng(seed); for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, k = r(), c = [0xffffff, 0xbfd8ff, 0xffe8c0, 0x9fb4d8][Math.floor(r() * 4)]; p.set(x, y, c, 110 + k * 145); if (k > 0.93) p.set(x + 1, y, c).set(x - 1, y, c, 140).set(x, y + 1, c, 140).set(x, y - 1, c, 140); } return p; }
/** A faint band of dust between the stars. */
export function nebula(w: number, h: number) { const p = new Px(w, h), n = noise(3); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = x / w * Math.PI * 2, v = n(Math.cos(a) * 1.2, y / h * 2.6 - 1.3, Math.sin(a) * 1.2) + 0.5 - Math.abs(y / h - 0.5) * 2.2; if (v > 0.15 && (v - 0.15) * 1.1 > dither(x, y)) p.set(x, y, v > 0.6 ? 0x5a4a9c : v > 0.35 ? 0x3a3274 : 0x241f54, 150); } return p; }
export function cloud(seed: number, c: number, hi: number) { const p = new Px(120, 40), r = rng(seed); for (let i = 0; i < 12; i++) { const x = 16 + r() * 88, k = 1 - Math.abs(x - 60) / 60; p.oval(x, 28 - k * 10 * r(), 9 + k * 10, 6 + k * 8, c, hi); } p.rect(0, 34, 120, 6, 0); for (let y = 33; y < 40; y++) for (let x = 0; x < 120; x++) p.clr(x, y); return p; }
/** Sky and hills of the new world. layer 0 sky, 1 far hills, 2 near hills, 3 the meadow. */
export function newWorld(layer: 0 | 1 | 2 | 3, w = 640, h = 270): Px {
  const p = new Px(w, h), r = rng(layer + 60), W = (x: number, o: number[], s: number) => o.reduce((n, k, i) => n + Math.sin(x / w * Math.PI * 2 * k + s * (i + 1)) / (i + 1), 0);
  if (layer === 0) { const S = [0x3f9ae0, 0x62b6ec, 0x8fd2f2, 0xbce8f2, 0xe8f8e4, 0xfff4cc]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = Math.min(0.999, y / (h * 0.78)); let c = S[Math.min(5, Math.floor(u * 5 + dither(x, y) * 0.95))]; const q = Math.hypot(x - w * 0.24, y - 76); if (q < 20) c = 0xfffbe4; else if (q < 62 && (62 - q) / 42 * 0.7 > dither(x, y)) c = mix(c, 0xfffbe4, 0.4); p.set(x, y, c); }
    // Two moons
    for (const [cx, cy, a] of [[w * 0.72, 48, 17], [w * 0.8, 84, 7]]) for (let y = -a; y <= a; y++) for (let x = -a; x <= a; x++) if (x * x + y * y <= a * a) p.set(cx + x, cy + y, mix(p.c(cx + x | 0, cy + y | 0), 0xffffff, x + y < a * 0.3 ? 0.5 : 0.24)); return p; }
  const [base, hi, lo] = ([[0, 0, 0], [0x6cc0a8, 0xa8e4c0, 0x4aa098], [0x4aac64, 0x9ae078, 0x2f8858], [0x3c9c48, 0xb8f068, 0x22683c]] as const)[layer], top = (x: number) => h - [0, 108, 74, 46][layer] - W(x, [[1], [2, 5, 9], [1, 3, 8], [1, 2, 7]][layer], layer * 1.3) * [0, 22, 12, 1.2][layer];
  if (layer === 2) for (let i = 0; i < 20; i++) { const x = r() * w, y = top(x), k = 7 + r() * 8; p.rect(x - 1, y - k, 3, k + 4, 0x7a5a48); p.oval(x, y - k - 6, k * 0.75, k * 0.85, 0x3c9858, 0xa8e878, 0x227050); }
  for (let x = 0; x < w; x++) { const y0 = Math.floor(top(x)); for (let y = y0; y < h; y++) p.set(x, y, y < y0 + (layer === 3 ? 4 : 2) ? hi : y > y0 + 16 && dither(x, y) < (y - y0 - 16) / 60 ? lo : base); if (layer === 3) { const k = r(); if (k < 0.34) p.rect(x, y0 - 2 - k * 8, 1, 4 + k * 8, k < 0.12 ? 0xd8ff90 : 0x7cd858); } }
  if (layer === 3) for (let i = 0; i < 46; i++) { const x = r() * w, y = top(x) + 4 + r() * 34, c = [0xffffff, 0xffd046, 0xff8ab8, 0xc8a0ff][i % 4]; p.rect(x, y, 1, 4, 0x22683c); p.set(x - 1, y - 1, c).set(x + 1, y - 1, c).set(x, y - 2, c).set(x, y, c).set(x, y - 1, 0xfff3b0); } return p;
}
export function spaceSprites(o: Record<string, Px>) {
  for (const f of [0, 1, 2]) { const p = new Px(40, 90), r = rng(f + 2), L = 70 + f * 8; for (let y = 0; y < L; y++) { const w = (y < 14 ? 9 + y * 0.35 : 14 * (1 - (y - 14) / (L - 12))) + Math.sin(y * 0.4 + f * 2) * 1.4; for (let x = -w; x < w; x++) { const q = Math.abs(x) / w + y / L * 0.6 + (r() - 0.5) * 0.15; p.set(20 + x, y, q < 0.45 ? 0xffffff : q < 0.75 ? 0xfff0a0 : q < 1.05 ? 0xffb43c : 0xff6a2c, 240); } } o['plume' + f] = p; }
  for (const f of [0, 1]) { const p = new Px(12, 9); f ? p.line(1, 2, 5, 5, 0x30506a).line(6, 5, 10, 2, 0x30506a) : p.line(1, 6, 5, 4, 0x30506a).line(6, 4, 10, 6, 0x30506a); o['bird' + f] = p; }
  { const p = new Px(20, 32); p.rect(0, 0, 20, 32, 0x4c5276); p.rect(2, 2, 16, 30, 0xffe9a0); p.rect(2, 2, 16, 3, 0xffffff); o.hatchway = p.outline(0x14121f); }
}
