import { Px, dither, mix, rng, type C } from './px.ts';
import type { LevelData } from '../sim/types.ts';
import { aurora, frostLand } from './frost.ts';
import { siteLand } from './site.ts';

export interface Theme {
  rock: [C, C, C, C, C]; deep: C; cap: [C, C, C]; metal: [C, C, C, C];
  sky: C[]; far: C; mid: C; near: C; lamp: C; shaft: C; mote: C;
  /** Out in the open: a wide sky and a sun instead of a cave. */
  open?: { sun: C; sunX: number; sunY: number; r: number };
  /** What the ground is made of, if not rounded stones. */
  tex?: 'strata' | 'junk' | 'block';
  /** Snowy, with a frozen city on the horizon. */
  cold?: 'day' | 'night' | 'under';
  /** Part of the launch site. */
  site?: 'pad' | 'apron' | 'bunker' | 'tower';
}
export const THEMES: Record<string, Theme> = {
  moss: { rock: [0x2b2c44, 0x4a4a63, 0x6d6a80, 0x938a96, 0xbfb3ae], deep: 0x1b1c30, cap: [0xb8ec6c, 0x5fbb52, 0x2f7a50], metal: [0x2f3752, 0x4f5a7c, 0x7683a6, 0xb4c0dc], sky: [0x8fd8cf, 0x5fb4bb, 0x3e8ba3, 0x2f6a8c, 0x284f74], far: 0x3d86a0, mid: 0x2b6382, near: 0x1e4664, lamp: 0xffd98a, shaft: 0xd8fff0, mote: 0xd6ffd0 },
  fungus: { rock: [0x1f2a42, 0x36465f, 0x55688a, 0x7f97a8, 0xb4d0d4], deep: 0x131c30, cap: [0xffb4e0, 0xc868b4, 0x6e3c86], metal: [0x263550, 0x44587a, 0x6d86a4, 0xb0cce0], sky: [0x8fc8d8, 0x5c92b8, 0x466c9c, 0x384f80, 0x2c3a64], far: 0x4a6ca0, mid: 0x38507f, near: 0x273a60, lamp: 0xffc8ec, shaft: 0xd8f4ff, mote: 0xffc0ec },
  crystal: { rock: [0x2a2348, 0x453a6e, 0x685a95, 0x8f80b8, 0xc4b2dc], deep: 0x191533, cap: [0x9ff6ff, 0x4fb8e8, 0x3a68b8], metal: [0x2c2f52, 0x4a5080, 0x7680b0, 0xb8c4ec], sky: [0xb79be8, 0x8a74cf, 0x6457b0, 0x484590, 0x343672], far: 0x5f56ab, mid: 0x453f88, near: 0x302c66, lamp: 0xbdf4ff, shaft: 0xe8dcff, mote: 0xc8f4ff },
  ember: { rock: [0x35222f, 0x5b3a42, 0x84565090 >> 8 & 0xffffff, 0xab7a66, 0xdcb08c], deep: 0x21141f, cap: [0xffd08a, 0xe8904a, 0xa4523c], metal: [0x35304a, 0x5a5272, 0x857d9e, 0xc6bfd8], sky: [0xffc98a, 0xf09a6a, 0xc96a5c, 0x964a58, 0x6a3850], far: 0xb05c58, mid: 0x7e4152, near: 0x552c42, lamp: 0xffc070, shaft: 0xffe8c0, mote: 0xffd090 },
  // Stage 2
  dune: { rock: [0x5c3424, 0x8e5432, 0xb87542, 0xd89a5a, 0xf2c888], deep: 0x3c2220, cap: [0xffeeb4, 0xf6c566, 0xcf8e42], metal: [0x3c3444, 0x65596a, 0x94858c, 0xd8c8bc], sky: [0xf08a4a, 0xf6a458, 0xfbbf6e, 0xffd890, 0xffecb8], far: 0xe59a5c, mid: 0xc4703f, near: 0x8c4a34, lamp: 0xffd98a, shaft: 0xfff0c8, mote: 0xffe0a0, open: { sun: 0xfff6d8, sunX: 0.68, sunY: 92, r: 34 }, tex: 'strata' },
  toxic: { rock: [0x3a3420, 0x635a30, 0x8a7e42, 0xb2a65c, 0xdcd68e], deep: 0x26241c, cap: [0xf0f6a0, 0xc2c65a, 0x858c3a], metal: [0x2f3a3c, 0x4f6060, 0x7c8f88, 0xc4d4c0], sky: [0x8f9c46, 0xb0b454, 0xcfca6c, 0xe6de90, 0xf6f2bc], far: 0xaeb060, mid: 0x7f8746, near: 0x525c36, lamp: 0xe8ff9a, shaft: 0xf4ffd0, mote: 0xd8f07a, open: { sun: 0xf8ffd8, sunX: 0.3, sunY: 78, r: 26 }, tex: 'strata' },
  scrap: { rock: [0x2e2330, 0x5a3a36, 0x8a5440, 0xb57a54, 0xe0b080], deep: 0x201822, cap: [0xf2b27a, 0xc4713e, 0x7f4230], metal: [0x33303f, 0x5a5668, 0x888496, 0xccc8d2], sky: [0xa8483c, 0xcc6444, 0xe68850, 0xf6ae6a, 0xffd69a], far: 0xc06c4c, mid: 0x8c4840, near: 0x552e38, lamp: 0xffc070, shaft: 0xffe0b0, mote: 0xffc080, open: { sun: 0xffe8b0, sunX: 0.5, sunY: 120, r: 42 }, tex: 'junk' },
  storm: { rock: [0x33242a, 0x5a3f38, 0x7f5c48, 0xa67e5c, 0xd2ac80], deep: 0x231a20, cap: [0xeccb92, 0xb98a54, 0x7a5640], metal: [0x302e3e, 0x545064, 0x807a8c, 0xc4bcc4], sky: [0x6c4338, 0x8c5a42, 0xab7650, 0xc79664, 0xddb684], far: 0x9c6c4c, mid: 0x704a3e, near: 0x4a3032, lamp: 0xffc890, shaft: 0xffe4b8, mote: 0xecc890, open: { sun: 0xf6dcae, sunX: 0.62, sunY: 70, r: 22 }, tex: 'strata' },
  // Stage 3
  frost: { rock: [0x2c3a5c, 0x4a5d86, 0x6b80a8, 0x90a5c6, 0xc2d4e8], deep: 0x1c2744, cap: [0xffffff, 0xe2f2ff, 0xa8cbee], metal: [0x2c3856, 0x4a5a80, 0x7488b0, 0xbcd0ea], sky: [0x5f9ad4, 0x82b6e2, 0xa8d0ee, 0xcfe6f6, 0xf6eee4], far: 0x8fb4d8, mid: 0x5f86b4, near: 0x3c5a8a, lamp: 0xffe2a0, shaft: 0xf0faff, mote: 0xffffff, open: { sun: 0xfff6e0, sunX: 0.3, sunY: 118, r: 18 }, tex: 'block', cold: 'day' },
  glacier: { rock: [0x1e3a64, 0x2f5c90, 0x4684b8, 0x72b0d8, 0xb8e4f6], deep: 0x122444, cap: [0xffffff, 0xd4f0ff, 0x86c4ec], metal: [0x26365a, 0x425a86, 0x6c88b4, 0xb4d0ec], sky: [0x9fe4f4, 0x68b8e0, 0x4690c8, 0x346ca8, 0x284c84], far: 0x4286bc, mid: 0x2f659c, near: 0x20477a, lamp: 0xffd9a0, shaft: 0xe4fcff, mote: 0xe0f8ff, tex: 'strata', cold: 'under' },
  white: { rock: [0x242c50, 0x3c4a78, 0x5a6c9c, 0x8094be, 0xb8cce8], deep: 0x161c38, cap: [0xffffff, 0xd8e8fc, 0x94b0e0], metal: [0x262e4e, 0x424e78, 0x6c7ca8, 0xb4c4e4], sky: [0x1c2454, 0x2c3c78, 0x42609c, 0x5f8abc, 0x8cb8d8], far: 0x4c6ea6, mid: 0x344e86, near: 0x223560, lamp: 0xffd890, shaft: 0xd8ecff, mote: 0xffffff, open: { sun: 0xf0f6ff, sunX: 0.72, sunY: 58, r: 15 }, tex: 'block', cold: 'night' },
  // Stage 4
  pad: { rock: [0x231f3c, 0x3f3a5c, 0x5e587c, 0x827c9c, 0xb4aec8], deep: 0x151226, cap: [0xe8e0f0, 0xa8a0c0, 0x6a6488], metal: [0x2a2848, 0x4c4a72, 0x7a78a0, 0xc4c0e0], sky: [0x1c1840, 0x3a2258, 0x70306a, 0xb84c66, 0xf08a5c], far: 0x5c3464, mid: 0x3c2650, near: 0x261a3c, lamp: 0xffe08a, shaft: 0xffe8c0, mote: 0xffc890, open: { sun: 0xffc890, sunX: 0.16, sunY: 176, r: 20 }, tex: 'block', site: 'pad' },
  apron: null!,
  bunker: { rock: [0x1c2838, 0x32465a, 0x4c667c, 0x70909e, 0xa8c8cc], deep: 0x101824, cap: [0xc8e0dc, 0x7ca49c, 0x446a70], metal: [0x243244, 0x42586e, 0x6c8a9c, 0xb8d4d8], sky: [0x8a5a48, 0x6c4450, 0x4c3650, 0x342c48, 0x241f38], far: 0x4a3c50, mid: 0x3a3048, near: 0x262238, lamp: 0xffb45c, shaft: 0xffd8a0, mote: 0xffd0a0, tex: 'block', site: 'bunker' },
  tower: { rock: [0x24284c, 0x3e4470, 0x5c6494, 0x8088b4, 0xb8c0e0], deep: 0x14162e, cap: [0xe0e4f8, 0x9aa2cc, 0x5e6698], metal: [0x2c2e54, 0x4a5080, 0x767eae, 0xc8ccec], sky: [0x12143a, 0x24245c, 0x4a347c, 0x945488, 0xe88a78], far: 0x5c4480, mid: 0x443868, near: 0x2c284e, lamp: 0xffd88a, shaft: 0xffe0d0, mote: 0xe0d0ff, open: { sun: 0xffd0a8, sunX: 0.7, sunY: 168, r: 24 }, tex: 'block', site: 'tower' },
};
// Right beside the rocket, so it no longer stands on the horizon
THEMES.apron = { ...THEMES.pad, site: 'apron' };
THEMES.ember.rock[2] = 0x84564f;

const N = 64;
let rockTex: { tone: Float32Array; edge: Float32Array } | null = null;
/** A seamless 64x64 pattern of rounded stones. */
function stones() {
  if (rockTex) return rockTex;
  const r = rng(11), pts: [number, number, number][] = [];
  for (let gy = 0; gy < 6; gy++) for (let gx = 0; gx < 5; gx++) pts.push([(gx + 0.15 + r() * 0.7) * N / 5, (gy + 0.15 + r() * 0.7) * N / 6, r()]);
  const tone = new Float32Array(N * N), edge = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let a = 99, b = 99, q = pts[0], vx = 0, vy = 0;
    for (const p of pts) {
      let dx = x - p[0], dy = y - p[1]; if (dx > N / 2) dx -= N; if (dx < -N / 2) dx += N; if (dy > N / 2) dy -= N; if (dy < -N / 2) dy += N;
      const d = Math.hypot(dx, dy * 1.15); if (d < a) { b = a; a = d; q = p; vx = dx; vy = dy; } else if (d < b) b = d;
    }
    edge[y * N + x] = b - a; tone[y * N + x] = q[2] * 0.3 + (-vx * 0.5 - vy * 0.8) / 11 * 0.45 + 0.4;
  }
  return rockTex = { tone, edge };
}

const texes: Record<string, { tone: Float32Array; edge: Float32Array }> = {};
/** Layered sandstone, or crushed scrap metal, on the same seamless 64x64 grid. */
function texture(kind: Theme['tex']) {
  if (!kind) return stones(); if (texes[kind]) return texes[kind];
  const tone = new Float32Array(N * N), edge = new Float32Array(N * N).fill(9), r = rng(kind === 'junk' ? 23 : 17), w = (x: number) => ((x % N) + N) % N;
  if (kind === 'block') {
    // Cracked concrete, laid in courses
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const row = y >> 4, bx = w(x + (row % 2) * 16), k = (bx >> 5) + row * 2, u = bx % 32, v = y % 16; tone[y * N + x] = 0.42 + Math.sin(k * 2.7) * 0.13 + (v < 2 || u < 2 ? 0.2 : 0) - (v > 12 ? 0.12 : 0) + (r() - 0.5) * 0.12; edge[y * N + x] = v === 15 || u === 31 ? 0.5 : 9; }
    for (let k = 0; k < 7; k++) { let x = r() * N, y = r() * N; for (let i = 0; i < 12; i++) { edge[w(Math.floor(y)) * N + w(Math.floor(x))] = 0.5; x += r() * 3 - 1.3; y += r() * 1.6; } }
  } else if (kind === 'strata') {
    const bands = [0, 7, 11, 20, 27, 33, 43, 49, 57], tint = bands.map(() => 0.28 + r() * 0.5);
    for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) { const q = w(y + Math.sin(x / N * Math.PI * 2) * 2.2 + Math.sin(x / N * Math.PI * 4 + 1) * 1.1); let i = bands.length - 1; while (bands[i] > q) i--; const d = q - bands[i]; tone[y * N + x] = tint[i] + (d < 1.4 ? 0.22 : 0) + (r() - 0.5) * 0.16; edge[y * N + x] = d < 0.7 && Math.sin(x * 0.5 + i * 2) > -0.35 ? 0.5 : 9; }
  } else {
    tone.fill(0.3);
    for (let k = 0; k < 58; k++) {
      const x0 = Math.floor(r() * N), y0 = Math.floor(r() * N), a = 5 + Math.floor(r() * 15), b = 4 + Math.floor(r() * 8), t = 0.22 + r() * 0.6, round = r() < 0.22, R = b * 0.75;
      for (let y = 0; y < (round ? R * 2 : b); y++) for (let x = 0; x < (round ? R * 2 : a); x++) {
        const d = round ? Math.hypot(x + 0.5 - R, y + 0.5 - R) : 0; if (round && d > R) continue; const i = w(y0 + y) * N + w(x0 + x), rim = round ? d > R - 1.1 || d < R * 0.35 : x === a - 1 || y === b - 1;
        tone[i] = t + (!round && (y === 0 || x === 0) ? 0.3 : round && y < R * 0.7 ? 0.14 : 0) - (y === b - 2 ? 0.1 : 0); edge[i] = rim ? 0.5 : 9;
      }
    }
  }
  return texes[kind] = { tone, edge };
}

/** Draws a slice of the level's terrain, tile columns x0 to x1. */
export function terrain(l: LevelData, x0: number, x1: number): Px {
  const T = THEMES[l.theme], p = new Px((x1 - x0) * 16, l.h * 16), s = texture(T.tex);
  const at = (x: number, y: number) => x < 0 || x >= l.w ? '#' : y < 0 ? '#' : y >= l.h ? '#' : l.rows[y][x];
  const sol = (x: number, y: number) => { const c = at(x, y); return c === '#' || c === 'M' || c === 'I'; };
  /** Distance in pixels from the middle of each 4x4 block of a tile to the nearest open space, or null if it is all deep rock. */
  const depth = (tx: number, ty: number): Float32Array | null => {
    const open: number[] = [];
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (!sol(tx + i, ty + j)) open.push(i * 16, j * 16);
    if (!open.length) return null;
    const o = new Float32Array(16);
    for (let k = 0; k < 16; k++) {
      const x = (k & 3) * 4 + 2, y = (k >> 2) * 4 + 2; let m = 1e9;
      for (let i = 0; i < open.length; i += 2) { const dx = Math.max(open[i] - x, 0, x - open[i] - 16), dy = Math.max(open[i + 1] - y, 0, y - open[i + 1] - 16); m = Math.min(m, dx * dx + dy * dy); }
      o[k] = Math.sqrt(m);
    }
    return o;
  };
  for (let ty = 0; ty < l.h; ty++) for (let tx = x0; tx < x1; tx++) {
    const c = at(tx, ty), ox = (tx - x0) * 16, oy = ty * 16;
    if (c === '#' || c === 'M' || c === 'I') {
      const d = depth(tx, ty); if (!d) { p.rect(ox, oy, 16, 16, T.deep); continue; }
      const U = !sol(tx, ty - 1), D = !sol(tx, ty + 1), L = !sol(tx - 1, ty), R = !sol(tx + 1, ty);
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const gx = tx * 16 + x, gy = ty * 16 + y; let col: C;
        const fade = Math.max(0, Math.min(1, (d[(y >> 2) * 4 + (x >> 2)] - 12) / 36));
        if (c !== 'M') {
          const i = (gy % N) * N + gx % N, e = s.edge[i], t = s.tone[i];
          const n = e < 1.3 ? 0 : Math.max(1, Math.min(4, Math.floor(t * 4.2 + dither(gx, gy) * 0.7 + 0.5)));
          col = T.rock[n];
        } else {
          const px = gx % 32, py = gy % 32, seam = px === 0 || py === 0, li = px === 1 || py === 1, rivet = (px === 4 || px === 28) && (py === 4 || py === 28);
          col = seam ? T.metal[0] : rivet ? T.metal[3] : li ? T.metal[2] : ((gx >> 5) + (gy >> 5)) % 2 ? T.metal[1] : mix(T.metal[1], T.metal[0], 0.3);
          if (!seam && py > 12 && py < 20 && (gx >> 5) % 3 === 0 && px > 6 && px < 26) col = py % 3 ? T.metal[0] : T.metal[2];
        }
        if (fade > 0) { const k = Math.floor(fade * 5 + dither(gx, gy)) / 5; col = mix(col, T.deep, Math.min(1, k)); }
        p.set(ox + x, oy + y, col);
      }
      // Lit rims
      const m = c === 'M', lo = m ? T.metal[0] : T.rock[0], hi = m ? T.metal[3] : T.rock[4];
      if (L) for (let y = 0; y < 16; y++) { p.set(ox, oy + y, lo); p.set(ox + 1, oy + y, mix(hi, lo, 0.35)); }
      if (R) for (let y = 0; y < 16; y++) { p.set(ox + 15, oy + y, lo); p.set(ox + 14, oy + y, m ? T.metal[1] : T.rock[1]); }
      if (D) for (let x = 0; x < 16; x++) { const gx = tx * 16 + x, k = m ? 0 : Math.floor((Math.sin(gx * 0.7) + Math.sin(gx * 0.31 + 1)) + 2); for (let y = 0; y < 2; y++) p.set(ox + x, oy + 15 - y, y ? T.rock[1] : lo); for (let y = 0; y < k; y++) if (oy + 16 + y < p.h) p.set(ox + x, oy + 16 + y, y === k - 1 ? lo : T.rock[1]); }
      if (U) {
        // Bare ice: smooth, bright and blue, so it never looks like snow
        if (c === 'I') { for (let y = 0; y < 13; y++) for (let x = 0; x < 16; x++) { const q = (tx * 16 + x + y * 1.4) % 41; if (y > 9 && dither(x, y) < (y - 9) / 4) continue; p.set(ox + x, oy + y, y === 0 ? 0xffffff : y === 1 ? 0xbdf0ff : q < 3 ? 0xe8fbff : q > 20 && q < 22 ? 0xbdf0ff : y < 6 ? 0x5cc4f6 : 0x3f98dc); } }
        else if (m) { p.rect(ox, oy, 16, 1, T.metal[3]); p.rect(ox, oy + 1, 16, 2, T.metal[2]); p.rect(ox, oy + 3, 16, 1, T.metal[0]); }
        else for (let x = 0; x < 16; x++) { const gx = tx * 16 + x, k = 4 + Math.round(Math.sin(gx * 0.9) + Math.sin(gx * 0.37) * 1.4 + Math.sin(gx * 2.1) * 0.6); for (let y = 0; y < k; y++) p.set(ox + x, oy + y, y === 0 ? T.cap[0] : y < k * 0.6 ? T.cap[1] : T.cap[2]); p.set(ox + x, oy + k, T.rock[0]); }
      }
      // Rounded outer corners
      if (!m) for (const [a, b, fx, fy] of [[U, L, 0, 0], [U, R, 1, 0], [D, L, 0, 1], [D, R, 1, 1]] as const) if (a && b) for (const [x, y] of [[0, 0], [1, 0], [0, 1]]) p.clr(ox + (fx ? 15 - x : x), oy + (fy ? 15 - y : y));
    } else if (c === '-') {
      const l0 = at(tx - 1, ty) !== '-', r0 = at(tx + 1, ty) !== '-';
      p.rect(ox, oy, 16, 6, T.metal[1]); p.rect(ox, oy, 16, 1, T.metal[3]); p.rect(ox, oy + 1, 16, 1, T.metal[2]); p.rect(ox, oy + 5, 16, 1, T.metal[0]);
      for (let x = 2; x < 16; x += 5) p.rect(ox + x, oy + 3, 2, 1, T.metal[0]);
      if (l0) { p.rect(ox, oy, 2, 6, T.metal[2]); p.line(ox + 2, oy + 6, ox + 7, oy + 11, T.metal[1]); } if (r0) { p.rect(ox + 14, oy, 2, 6, T.metal[0]); p.line(ox + 13, oy + 6, ox + 8, oy + 11, T.metal[0]); }
    } else if (c === '^' || c === 'v') {
      for (const k of [0, 8]) for (let y = 0; y < 12; y++) { const w = (y + 2) * 0.55, yy = c === '^' ? oy + 4 + y : oy + 11 - y; for (let x = -w; x < w; x++) p.set(ox + k + 4 + x, yy, x < -w * 0.3 ? 0xf4f7ff : x < w * 0.4 ? 0xaab2ca : 0x5f6786); }
      if (c === '^') p.rect(ox, oy + 14, 16, 2, 0x3b3f5c); else p.rect(ox, oy, 16, 2, 0x3b3f5c);
    }
  }
  return p;
}

const wave = (x: number, w: number, seed: number, oct: number[]) => oct.reduce((s, k, i) => s + Math.sin(x / w * Math.PI * 2 * k + seed * (i + 1) * 1.7) / (i + 1), 0);

/** Desert sky: bands of haze, brightest at the horizon, around a low sun. */
function openSky(T: Theme, p: Px): Px {
  const { w, h } = p, o = T.open!, n = T.sky.length - 1, sx = w * o.sunX;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const cloud = Math.sin(x / w * Math.PI * 6 + y * 0.09) * 0.05 + Math.sin(x / w * Math.PI * 14 - y * 0.21) * 0.03, d = Math.max(0, Math.min(0.999, y / (h * 0.72) + cloud));
    let c = T.sky[Math.min(n, Math.floor(d * n + dither(x, y) * 0.95))]; const q = Math.hypot(x - sx, y - o.sunY) / o.r;
    if (q < 1) c = Math.sin(y * 0.55) > 0.72 && y > o.sunY + 3 ? mix(o.sun, c, 0.55) : o.sun; else if (q < 3.1 && (3.1 - q) / 2.1 * 0.8 > dither(x, y)) c = mix(c, o.sun, q < 1.5 ? 0.5 : 0.26);
    p.set(x, y, c);
  }
  if (T.site) { const r = rng(77); for (let i = 0; i < 150; i++) { const x = r() * w, y = r() * r() * 150; p.set(x, y, 0xffffff, 255); if (r() < 0.75) p.set(x, y, mix(p.c(x | 0, Math.min(h - 1, (y | 0) + 1)), 0xffffff, 0.45)); } }
  return T.cold === 'night' ? aurora(p) : p;
}
/** The land under it. 0: far dunes and a dead city. 1: mountains of scrap with cranes. 2: near dunes and wreckage. */
function openLand(theme: string, layer: 0 | 1 | 2, p: Px, base: C, hi: C, lo: C): Px {
  const T = THEMES[theme], { w, h } = p, r = rng(layer * 13 + theme.length * 5 + theme.charCodeAt(0)), px = (x: number, y: number, c: C) => p.set(((Math.round(x) % w) + w) % w, Math.round(y), c);
  const box = (x: number, y: number, a: number, b: number, c: C) => { for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) px(x + i, y + j, c); };
  const bar = (x0: number, y0: number, x1: number, y1: number, c: C, t = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) box(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, t, t, c); };
  const junky = theme === 'scrap' || theme === 'storm', top = (x: number) => h - [84, 58, 20][layer] - wave(x, w, layer + 2, [[1, 3, 7], [2, 3, 8], [2, 5, 9]][layer]) * [11, 13, 7][layer];
  const crane = (x: number, y: number, tall: number, arm: number, c: C, cl: C) => {
    for (const k of [0, 9]) box(x + k, y - tall, 2, tall + 30, c); for (let q = 0; q < tall; q += 9) { bar(x + 1, y - q, x + 9, y - q - 9, c); bar(x + 9, y - q, x + 1, y - q - 9, c); }
    box(x - arm * 0.35, y - tall - 4, arm * 1.35, 3, c); box(x - arm * 0.35, y - tall - 4, arm * 1.35, 1, cl); bar(x + 5, y - tall - 20, x + arm - 4, y - tall - 4, c); bar(x + 5, y - tall - 20, x - arm * 0.35, y - tall - 4, c); box(x + 4, y - tall - 20, 3, 18, c);
    box(x - arm * 0.35, y - tall - 1, 10, 8, c); const L = 14 + tall * 0.3; box(x + arm * 0.7, y - tall - 1, 1, L, c); box(x + arm * 0.7 - 5, y - tall + L - 1, 11, 4, c); box(x + arm * 0.7 - 5, y - tall + L - 1, 11, 1, cl);
  };
  if (layer === 0) {
    // Towers with bites taken out of them
    for (let i = 0; i < 17; i++) { const x = Math.floor((i + r() * 0.7) * w / 17), a = 9 + Math.floor(r() * 15), b = 18 + r() * (i % 5 === 2 ? 92 : 50), y = top(x) - b + 12; for (let k = 0; k < a; k++) { const cut = Math.floor(Math.abs(Math.sin(k * 0.9 + i) * 6) + (k > a * 0.55 ? 5 : 0)); box(x + k, y + cut, 1, b - cut + 8, k < 2 ? hi : k > a - 3 ? lo : base); } for (let yy = y + 11; yy < y + b - 6; yy += 6) for (let k = 3; k < a - 3; k += 4) if (r() < 0.55) box(x + k, yy, 2, 3, r() < 0.5 ? lo : mix(base, T.sky[3], 0.45)); }
  }
  if (layer === 1) {
    crane(118, top(118), 74, 62, base, hi); crane(388, top(388), 52, 46, base, hi);
    const heap = (x0: number, W: number, H: number) => { for (let x = -W; x <= W; x++) { const u = 1 - Math.abs(x) / W, b = H * Math.pow(u, 0.8) + Math.abs(Math.sin(x * 0.7 + x0)) * 5 * Math.min(1, u * 4); box(x0 + x, top(x0) - b + 10, 1, b + 20, base); if (u > 0.05) box(x0 + x, top(x0) - b + 10, 1, 2, x < 0 ? hi : base); }
      for (let k = 0; k < W * 0.7; k++) { const x = (r() - 0.5) * W * 1.5, y = r() * H * 0.8 * (1 - Math.abs(x) / W), a = 3 + r() * 9; if (r() < 0.3) { const R = 2 + r() * 3.5; for (let q = 0; q < 14; q++) px(x0 + x + Math.cos(q * 0.45) * R, top(x0) - y + Math.sin(q * 0.45) * R, lo); } else box(x0 + x, top(x0) - y, a, 1 + r() * 2, r() < 0.5 ? lo : hi); } };
    heap(40, 62, junky ? 66 : 34); heap(236, 84, junky ? 92 : 46); heap(462, 56, junky ? 58 : 30);
    if (theme === 'toxic') for (const x of [186, 318]) { for (let y = 0; y < 66; y++) { const a = 9 + Math.pow(Math.abs(y - 18) / 48, 1.6) * 7; box(x - a, top(x) - 58 + y, a * 2, 1, base); box(x - a, top(x) - 58 + y, 3, 1, hi); box(x + a * 0.4, top(x) - 58 + y, a * 0.6, 1, lo); } for (let k = 0; k < 26; k++) { const a = r() * 6.3, q = r() * 9; box(x + Math.cos(a) * q + k * 0.9, top(x) - 62 - k * 1.7 + Math.sin(a) * 3, 4, 3, mix(base, T.sky[3], 0.5)); } }
  }
  for (let x = 0; x < w; x++) { const y0 = Math.floor(top(x)); for (let y = y0; y < h; y++) { const rip = layer !== 1 && Math.sin((y - y0) * 0.8 + Math.sin(x * 0.05) * 3) > 0.86 && y - y0 > 5; p.set(x, y, y < y0 + 2 ? hi : y > y0 + 22 && dither(x, y) < (y - y0 - 22) / 60 || rip ? lo : base); } }
  if (layer === 2) {
    for (let i = 0; i < 6; i++) { const x = Math.floor((i + r() * 0.7) * w / 6), y = top(x) + 3, k = Math.floor(r() * 4);
      if (k === 0) { for (let q = 0; q < 5; q++) { const a = 15 - Math.abs(q - 1.6) * 3; for (let s = 0; s < a; s++) box(x + q * 7 + Math.pow(s / a, 2) * 5, y - s, 2, 1, s > a - 3 ? hi : base); } bar(x - 4, y - 2, x + 38, y - 3, base, 2); }
      else if (k === 1) { box(x, y - 34, 3, 40, base); box(x, y - 34, 1, 40, hi); box(x - 9, y - 31, 22, 2, base); box(x - 6, y - 25, 16, 2, base); bar(x + 12, y - 31, x + 46, y - 4, base); }
      else if (k === 2) { box(x, y - 9, 34, 11, base); box(x + 7, y - 16, 17, 8, base); box(x + 7, y - 16, 17, 1, hi); box(x, y - 9, 34, 1, hi); box(x + 10, y - 14, 5, 5, lo); for (const a of [7, 27]) for (let q = 0; q < 20; q++) box(x + a + Math.cos(q * 0.32) * 3, y + Math.sin(q * 0.32) * 3, 2, 2, lo); }
      else for (let q = 0; q < 9; q++) bar(x + q, y + 2, x + q * 2.4 - 6, y - 7 - Math.sin(q * 0.4) * 6, q % 3 ? base : hi); }
  }
  return p;
}
/** Fixed backdrop: a dithered glow with shafts of light from openings above. */
export function backdrop(theme: string, w = 720, h = 270): Px {
  const T = THEMES[theme], p = new Px(w, h); if (T.open) return openSky(T, p);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const cx = (x - w * 0.5) / w, d = Math.min(0.999, Math.max(0, y / h * 0.85 + cx * cx * 1.1 + 0.02));
    let k = Math.min(T.sky.length - 1, Math.floor(d * (T.sky.length - 1) + dither(x, y) * 0.9)); let c = T.sky[k];
    for (const [sx, sw, a] of [[0.2, 34, 0.24], [0.42, 60, 0.3], [0.66, 28, 0.22], [0.84, 44, 0.2]]) { const u = x - (w * sx + y * 0.38), v = 1 - Math.abs(u) / sw; if (v > 0 && v * (1 - y / h * 0.75) > dither(x >> 1, y >> 1) * 0.8) c = mix(c, T.shaft, a); }
    p.set(x, y, c);
  }
  return p;
}
/** Repeating silhouettes. layer 0 is farthest. */
export function parallax(theme: string, layer: 0 | 1 | 2): Px {
  const T = THEMES[theme], w = 512, h = 270, p = new Px(w, h), base = [T.far, T.mid, T.near][layer], hi = mix(base, T.sky[0], [0.18, 0.2, 0.16][layer]), lo = mix(base, T.deep, 0.28), r = rng(layer * 7 + theme.length);
  if (T.cold && T.open) return frostLand(layer, p, base, hi, lo, T.sky[3], T.lamp);
  if (T.site) return siteLand(T.site, layer, p, base, hi, lo, T.lamp);
  if (T.open) return openLand(theme, layer, p, base, hi, lo);
  const top = (x: number) => [34, 26, 12][layer] + wave(x, w, layer + 1, [2, 5, 11, 23]) * [16, 14, 8][layer], bot = (x: number) => h - [96, 62, 22][layer] - wave(x, w, layer + 4, [1, 4, 9, 21]) * [18, 16, 8][layer];
  const col = (x0: number, wd: number, waist: number) => { for (let y = 0; y < h; y++) { const t = Math.abs(y / h - 0.5) * 2, ww = wd * (waist + (1 - waist) * t * t) + Math.sin(y * 0.13 + x0) * 2 + Math.sin(y * 0.31) * 1.3; for (let x = -ww; x < ww; x++) p.set(((x0 + x) % w + w) % w, y, x < -ww + 4 ? hi : x > ww * 0.45 ? lo : base); } };
  if (layer < 2) { const n = layer ? 3 : 5; for (let i = 0; i < n; i++) col((i + 0.2 + r() * 0.6) * w / n, layer ? 26 + r() * 16 : 14 + r() * 14, 0.4); }
  for (let x = 0; x < w; x++) { const a = top(x), b = bot(x); for (let y = 0; y < a; y++) p.set(x, y, y > a - 3 ? lo : base); for (let y = Math.floor(b); y < h; y++) p.set(x, y, y < b + 2 ? hi : y > b + 26 && dither(x, y) < (y - b - 26) / 60 ? lo : base); }
  // Hanging stalactites and rising stones
  for (let i = 0; i < [16, 11, 14][layer]; i++) { const x0 = r() * w, L = 18 + r() * [46, 60, 26][layer], W = 3 + r() * [6, 9, 6][layer], up = layer < 2 && r() < 0.35, y0 = up ? bot(x0 | 0) + 4 : top(x0 | 0) - 4; for (let y = 0; y < L; y++) { const ww = W * (1 - y / L); for (let x = -ww; x <= ww; x++) p.set(((x0 + x) % w + w) % w, up ? y0 - y : y0 + y, x < -ww * 0.4 ? hi : x > ww * 0.3 ? lo : base); } }
  if (layer === 1) { // Buried machines, some still powered
    const m = mix(base, T.metal[1], 0.35), mh = mix(m, T.sky[1], 0.3), ml = mix(m, T.deep, 0.35);
    const gear = (gx: number, gy: number, R: number) => { for (let k = 0; k < 12; k++) p.oval(gx + Math.cos(k * Math.PI / 6) * R, gy + Math.sin(k * Math.PI / 6) * R, R * 0.17, R * 0.17, m); p.oval(gx, gy, R, R, m, mh, ml); p.oval(gx, gy, R * 0.68, R * 0.68, ml); for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3 + 0.3; p.line(gx - Math.cos(a) * R * 0.7, gy - Math.sin(a) * R * 0.7, gx + Math.cos(a) * R * 0.7, gy + Math.sin(a) * R * 0.7, m, 4); } p.oval(gx, gy, R * 0.22, R * 0.22, mh); };
    gear(92, 196, 40); gear(150, 226, 24);
    p.rect(300, 120, 64, 150, m); p.rect(300, 120, 64, 3, mh); p.rect(300, 120, 3, 150, mh); p.rect(354, 123, 10, 147, ml); p.rect(312, 92, 10, 30, m); p.rect(312, 92, 3, 30, mh); p.rect(336, 78, 12, 44, m); p.rect(336, 78, 3, 44, mh); p.rect(333, 76, 18, 4, mh);
    for (let y = 0; y < 5; y++) for (let x = 0; x < 4; x++) { const on = r() < 0.4; p.rect(310 + x * 11, 134 + y * 16, 6, 8, on ? T.lamp : ml); }
    p.rect(364, 170, 110, 9, m); p.rect(364, 170, 110, 2, mh); p.rect(364, 178, 110, 2, ml); for (const x of [392, 440]) p.rect(x, 167, 6, 15, mh); p.rect(466, 170, 9, 100, m); p.rect(466, 170, 2, 100, mh);
  }
  if (layer === 2) for (let i = 0; i < 9; i++) { const x0 = Math.floor(r() * w), L = 24 + r() * 50; for (let y = 0; y < L; y++) { const x = x0 + Math.round(Math.sin(y * 0.12 + i) * 2); p.set((x + w) % w, y, base); if (y % 5 < 2) p.set((x + (y % 10 < 5 ? 1 : -1) + w) % w, y, hi); } }
  return p;
}
