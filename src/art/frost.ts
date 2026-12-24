import { Px, dither, mix, rng } from './px.ts';
/** Everything that first appears in Stage 3. */
const OUT = 0x14121f, G = 0x8c93ad, K = 0x4b4f6b, D = 0x2c2f48, V = 0x1b1428, EYE = 0xffd23e, RED = 0xff5a3c, W = 0xffffff;
const I = { h: 0xf2fdff, c: 0xa6e4fa, b: 0x5fb4e4, a: 0x2f74b4, d: 0x1c4678 };

function skater(f: number, m: 'walk' | 'aim' | 'go') {
  const p = new Px(32, 28), c = 0x3f7fd8, hi = 0xc0e4ff, lo = 0x234a92, l = m === 'go' ? 3 : 0, y = m === 'aim' ? 2 : 0;
  // Two blades, one kicking back at speed
  const s = m === 'go' ? (f ? 5 : 2) : f; p.line(12, 18 + y, 9 - s, 23, K, 2); p.line(18, 18 + y, 20 + (m === 'go' ? 1 : 0), 23, G, 2); p.rect(5 - s, 25, 9, 1, W); p.rect(16, 25, 11, 1, W); p.set(27, 24, W); p.rect(7 - s, 23, 5, 2, K); p.rect(18, 23, 6, 2, K);
  p.oval(15 + l * 0.4, 14 + y, 7, 6, c, hi, lo); p.rect(9 + l, 3 + y, 13, 9, c); p.rect(9 + l, 3 + y, 13, 2, hi); p.rect(9 + l, 10 + y, 13, 2, lo); p.rect(13 + l, 5 + y, 10, 4, V); p.rect(16 + l, 6 + y, 2, 2, m === 'walk' ? EYE : W); p.rect(20 + l, 6 + y, 2, 2, m === 'walk' ? EYE : W);
  // A scarf, streaming behind
  p.rect(8 + l, 11 + y, 12, 2, 0xe8443c); for (let i = 0; i < (m === 'go' ? 7 : 3); i++) p.rect(7 + l - i, 12 + y + Math.round(Math.sin(i * 0.9 + f * 2)), 1, 2, i % 3 ? 0xe8443c : 0xffa08a); return p.outline(OUT);
}
function sniper(aim: boolean) {
  const p = new Px(42, 28), c = 0x9aa6c0, hi = 0xf4f8ff, lo = 0x5a6484;
  p.line(13, 18, 7, 25, K, 2); p.line(16, 18, 21, 25, K, 2); p.line(14, 18, 14, 25, G, 2); for (const x of [5, 13, 20]) p.rect(x, 25, 5, 1, G);
  p.rect(8, 10, 13, 9, c); p.rect(8, 10, 13, 2, hi); p.rect(8, 17, 13, 2, lo); p.rect(10, 3, 10, 8, c); p.rect(10, 3, 10, 1, hi); p.rect(8, 4, 3, 9, 0xf4f8ff); p.oval(18, 7, 3, 3, V); p.rect(17, 6, 3, 3, aim ? W : RED);
  p.rect(16, 13, 22, 2, K); p.rect(16, 13, 22, 1, G); p.rect(37, 12, 3, 4, D); p.rect(21, 10, 6, 2, D); p.rect(26, 10, 2, 2, aim ? W : RED); p.rect(15, 14, 5, 3, lo); return p.outline(OUT);
}
function runner(f: number, y = 0) {
  const p = new Px(26, 28), c = 0xa8604c, hi = 0xf0b89a, lo = 0x63343c;
  p.line(11, 18 + y, 8 + f * 5, 24, K, 2); p.line(15, 18 + y, 18 - f * 5, 24, G, 2); p.rect(6 + f * 5, 24, 5, 2, K); p.rect(16 - f * 5, 24, 5, 2, G);
  p.rect(8, 11 + y, 11, 8, c); p.rect(8, 11 + y, 11, 1, hi); p.rect(8, 17 + y, 11, 2, lo); p.rect(7, 3 + y, 12, 8, c); p.rect(7, 3 + y, 12, 2, hi); p.rect(11, 5 + y, 8, 4, V); p.rect(12, 6 + y, 2, 2, RED); p.rect(16, 6 + y, 2, 2, RED); p.line(18, 13 + y, 23, 11 + y + f, G, 2); p.line(17, 15 + y, 22, 16 + y - f, K, 2); p.rect(12, 0 + y, 1, 3, K); return p;
}
/** A robot caught mid-step in a block of ice. */
function sleeper(crack: boolean) {
  const p = new Px(30, 32), r = runner(0, 0); p.blit(r, 2, 3);
  for (let y = 1; y < 31; y++) for (let x = 2; x < 28; x++) { const cut = (y < 5 && (x < 7 - y || x > 22 + y)) || (y < 3 && x > 15); if (cut) continue; const on = p.a(x, y), edge = x < 4 || y < 3 || x > 25; const s = (x + y * 0.7) % 17; const c = edge ? I.h : s < 2.4 ? I.h : s < 5 ? I.c : I.b; if (on) p.set(x, y, mix(p.c(x, y), c, 0.55)); else p.set(x, y, mix(c, I.b, 0.25), 255); }
  if (crack) for (const [a, b, c, d] of [[14, 2, 10, 11], [10, 11, 16, 17], [16, 17, 9, 29], [16, 17, 25, 21], [10, 11, 4, 14]]) p.line(a, b, c, d, W); return p.outline(OUT);
}
function pitcher(f: number, m: 'walk' | 'aim' | 'throw') {
  const p = new Px(36, 32), c = 0xe08a3c, hi = 0xffd8a0, lo = 0x8c4a2c;
  p.rect(9, 24, 16, 5, K); for (let i = 0; i < 4; i++) p.rect(10 + i * 4 + f, 25, 2, 3, G); p.rect(9, 24, 16, 1, G); p.oval(17, 18, 8.5, 7, c, hi, lo); p.rect(11, 5, 13, 9, c); p.rect(11, 5, 13, 2, hi); p.rect(11, 12, 13, 2, lo); p.rect(15, 7, 10, 4, V); p.rect(18, 8, 2, 2, m === 'walk' ? EYE : W); p.rect(22, 8, 2, 2, m === 'walk' ? EYE : W);
  // Bobble hat
  p.rect(10, 3, 15, 3, 0xe8443c); p.rect(13, 1, 9, 2, 0xe8443c); p.oval(17.5, 0.5, 2, 1.5, W);
  if (m === 'aim') { p.line(12, 17, 6, 9, G, 2); p.oval(6, 6, 5, 5, 0xeaf6ff, W, 0xa8c8e8); } else if (m === 'throw') p.line(20, 17, 30, 15, G, 2); else { p.line(20, 18, 26, 20, G, 2); p.oval(27, 18, 3.5, 3.5, 0xeaf6ff, W, 0xa8c8e8); } return p.outline(OUT);
}
function cryo(f: number, aim: boolean) {
  const p = new Px(32, 26), c = 0x4fc4c8, hi = 0xd8fffa, lo = 0x24707e, y = f % 2;
  p.rect(8, 19, 14, 5, K); for (let i = 0; i < 4; i++) p.rect(9 + i * 3 + f, 20, 1, 3, G); p.rect(8, 19, 14, 1, G); p.oval(8, 12 + y, 4, 6.5, 0xeaf6ff, W, 0x8fb0d0); p.rect(7, 4 + y, 2, 2, G); p.rect(6, 11 + y, 4, 2, 0x3f8fe0);
  p.rect(10, 9 + y, 12, 10, c); p.rect(10, 9 + y, 12, 2, hi); p.rect(10, 16 + y, 12, 3, lo); p.oval(16, 7 + y, 6, 5, c, hi, lo); p.rect(14, 5 + y, 8, 3, V); p.rect(17, 5 + y, 3, 3, aim ? W : EYE);
  // A round mouth that opens before it blows
  p.oval(24, 13 + y, aim ? 5 : 3.5, aim ? 5 : 3.5, G, W, K); p.oval(25, 13 + y, aim ? 3.2 : 1.6, aim ? 3.2 : 1.6, aim ? 0xc8f6ff : V); return p.outline(OUT);
}
function prism(open: boolean, f: number) {
  const p = new Px(34, 34), pal = [0xffffff, 0xd8f4ff, 0xa8d8ff, 0xb8b4ff, 0x7f9cf0, 0x5a6ad0];
  const facet = (dx: number) => { for (let y = -13; y <= 13; y++) { const w = 9 * (1 - Math.abs(y) / 14); for (let x = dx < 0 ? -w : dx > 0 ? 0 : -w; x <= (dx < 0 ? 0 : w); x++) { const k = (x < -w * 0.35 ? 0 : x < w * 0.25 ? 2 : 4) + (y > 0 ? 1 : 0); p.set(17 + x + dx, 17 + y, pal[Math.min(5, k)]); } } };
  if (!open) { facet(0); const q = (f * 9) % 27 - 13; for (let i = -9; i <= 9; i++) if (p.a(17 + i, 17 + q - i * 0.4)) p.set(17 + i, 17 + q - i * 0.4, W); }
  else { facet(-5); facet(5); p.oval(17, 17, 5, 5, RED, 0xffe08a, 0xa02040); p.oval(17, 17, 2, 2, W); }
  return p.outline(OUT);
}

type Pose = 'stand' | 'inhale' | 'breath' | 'crouch' | 'leap' | 'open';
/** The Frost Warden: a riot-control robot that froze at its post. */
function warden(m: Pose, f: number, ice: boolean, mad: boolean) {
  const p = new Px(104, 92), S = { h: 0xc8d4ea, c: 0x7c8cb0, b: 0x4c5a80, a: 0x2a3354 }, cx = 50, low = m === 'crouch' ? 8 : m === 'open' ? 4 : m === 'stand' ? f : 0, y = 26 + low, eye = m === 'open' ? 0x5a6480 : mad ? 0xff3b30 : 0x6fe8ff;
  // Legs
  for (const s of [-1, 1]) { const kx = cx + s * (m === 'crouch' ? 18 : m === 'leap' ? 12 : 13), top = y + 44, end = m === 'leap' ? 80 : 88; p.line(cx + s * 9 - 3, top, kx - 3, (top + end) / 2, S.b, 7); p.line(kx - 3, (top + end) / 2, cx + s * 13 - 3, end - 5, S.c, 6); p.rect(cx + s * 13 - 9 + 2, end - 5, 17, 6, S.b); p.rect(cx + s * 13 - 7, end - 5, 17, 2, S.h); }
  // Torso
  p.rect(cx - 20, y + 16, 40, 24, S.c); p.rect(cx - 20, y + 16, 40, 3, S.h); p.rect(cx - 20, y + 16, 3, 24, S.h); p.rect(cx + 14, y + 19, 6, 21, S.b); p.rect(cx - 14, y + 40, 28, 7, S.b); p.rect(cx - 14, y + 40, 28, 2, S.a); for (let x = 0; x < 28; x++) for (let j = 0; j < 4; j++) if ((x + j) % 8 < 4) p.set(cx - 14 + x, y + 42 + j, 0xffc84a);
  if (m === 'open') { p.rect(cx - 12, y + 19, 24, 18, S.a); p.oval(cx, y + 28, 8, 8, 0x36e6ff, W, 0x1b8fd0); p.rect(cx - 19, y + 18, 7, 20, S.b); p.rect(cx + 12, y + 18, 7, 20, S.b); } else { p.rect(cx - 11, y + 21, 22, 15, S.b); p.rect(cx - 9, y + 23, 18, 2, S.a); p.rect(cx - 9, y + 27, 18, 2, S.a); p.rect(cx - 9, y + 31, 18, 2, S.a); p.rect(cx - 17, y + 21, 4, 5, 0xffd046); }
  // Head with a beacon bar
  const hx = cx - 11 + (m === 'inhale' ? -4 : m === 'breath' ? 6 : 2), hy = y + (m === 'inhale' ? -1 : m === 'breath' ? 3 : m === 'open' ? 5 : 1); p.rect(hx, hy, 24, 16, S.c); p.rect(hx, hy, 24, 2, S.h); p.rect(hx, hy + 13, 24, 3, S.b); p.rect(hx + 6, hy + 4, 19, 6, V); p.rect(hx + 11, hy + 5, 5, m === 'open' ? 2 : 4, eye); p.rect(hx + 19, hy + 5, 5, m === 'open' ? 2 : 4, eye);
  p.rect(hx + 3, hy - 4, 9, 4, f % 2 && m !== 'open' ? 0xff5a4a : 0x8c2436); p.rect(hx + 12, hy - 4, 9, 4, f % 2 || m === 'open' ? 0x24468c : 0x4a9aff); if (m === 'breath' || m === 'inhale') { p.rect(hx + 15, hy + 11, 11, 5, V); p.rect(hx + 17, hy + 12, 9, 3, 0xd8fbff); }
  // Shoulders and fists
  for (const s of [-1, 1]) { const sx = cx + s * 26, up = m === 'crouch' ? 4 : 0, drop = m === 'open' ? 8 : m === 'leap' ? -18 : m === 'crouch' ? 5 : 6; p.line(sx - 3, y + 24 + up, sx + s * 5 - 3, y + 34 + drop, S.b, 7); p.oval(sx + s * 5, y + 40 + drop, 8, 7, S.c, S.h, S.b); p.rect(sx + s * 5 - 5, y + 42 + drop, 10, 1, S.a); p.oval(sx, y + 21 + up, 10, 8, S.c, S.h, S.b); }
  if (ice) {
    // Plates of ice over chest, shoulders and head
    const chunk = (x: number, q: number, w: number, h: number) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if ((i < 3 && j < 3 - i) || (i > w - 4 && j > h - 4 + (w - 1 - i))) continue; const s = (i + j * 0.8) % 13; p.set(x + i, q + j, i < 2 || j < 2 ? I.h : s < 2 ? W : s < 6 ? I.c : I.b); } for (let i = 2; i < w - 2; i += 4) { const L = 2 + (i * 7 + w) % 5; for (let j = 0; j < L; j++) p.rect(x + i, q + h + j, j < L / 2 ? 2 : 1, 1, I.c); } };
    chunk(cx - 38, y + 11, 21, 14); chunk(cx + 17, y + 11, 21, 14); chunk(cx - 15, y + 18, 30, 17); chunk(hx - 1, hy - 1, 13, 5); for (const s of [-1, 1]) chunk(cx + s * 13 - 8, (m === 'leap' ? 80 : 88) - 13, 13, 7);
    for (const [x, h] of [[-34, 9], [-28, 13], [25, 12], [32, 8]]) for (let j = 0; j < h; j++) p.rect(cx + x - (j / h) * 2.5, y + 11 - h + j, 1 + (j / h) * 5, 1, j < 3 ? W : I.c);
  }
  return p.outline(OUT);
}

export function frostSprites(o: Record<string, Px>) {
  for (const f of [0, 1]) { o['skater' + f] = skater(f, 'walk'); o['skaterGo' + f] = skater(f, 'go'); o['sleeperGo' + f] = runner(f, f).outline(OUT); o['pitcher' + f] = pitcher(f, 'walk'); o['cryo' + f] = cryo(f, false); }
  o.skaterAim = skater(0, 'aim'); o.sniper0 = sniper(false); o.sniperAim = sniper(true); o.sleeper0 = sleeper(false); o.sleeperWake = sleeper(true); o.pitcherAim = pitcher(0, 'aim'); o.pitcherThrow = pitcher(0, 'throw'); o.cryoAim = cryo(0, true); for (const f of [0, 1, 2]) o['prism' + f] = prism(false, f); o.prismOpen = prism(true, 0);
  for (const f of [0, 1]) for (const mad of [0, 1]) for (const ice of [0, 1]) o[`warden_stand${f}_${mad}${ice}`] = warden('stand', f, !!ice, !!mad);
  for (const m of ['inhale', 'breath', 'crouch', 'leap'] as const) for (const mad of [0, 1]) for (const ice of [0, 1]) o[`warden_${m}_${mad}${ice}`] = warden(m, 1, !!ice, !!mad); o.warden_open = warden('open', 0, false, false);
  const bit = (w: number, h: number, c: number, hi: number) => { const p = new Px(w, h); p.rect(1, 1, w - 2, h - 2, c); p.rect(1, 1, w - 2, 1, hi); return p.outline(OUT); };
  for (const [k, c, hi] of [['skater', 0x3f7fd8, 0xc0e4ff], ['sniper', 0x9aa6c0, 0xf4f8ff], ['sleeper', 0xa8604c, 0xf0b89a], ['pitcher', 0xe08a3c, 0xffd8a0], ['cryo', 0x4fc4c8, 0xd8fffa], ['prism', 0xa8d8ff, 0xffffff], ['warden', 0x7c8cb0, 0xc8d4ea]] as const) { const b = k === 'warden'; o[k + '_g0'] = bit(b ? 13 : 9, b ? 10 : 8, c, hi); o[k + '_g1'] = bit(b ? 11 : 8, b ? 9 : 6, k === 'prism' || b ? I.b : G, W); }
  // Shots
  { const p = new Px(18, 18); p.oval(9, 9, 7, 7, 0xeaf6ff, W, 0xa0c0e4); p.rect(5, 11, 3, 1, 0xa0c0e4); p.rect(11, 6, 2, 1, 0xa0c0e4); p.rect(10, 12, 2, 2, 0xc0d8f0); o.snowball = p.outline(0x46608c); }
  for (const f of [0, 1]) { const p = new Px(20, 18), r = rng(f + 4); for (let i = 0; i < 26; i++) { const a = r() * 6.3, d = r() * 7; p.oval(10 + Math.cos(a) * d, 9 + Math.sin(a) * d * 0.8, 2.2, 2, d < 3 ? W : d < 5 ? 0xc8f4ff : 0x8fdcff); } o['puffCold' + f] = p; }
  { const p = new Px(22, 7); p.rect(1, 2, 14, 2, RED); p.rect(6, 2, 13, 2, 0xffe08a); p.rect(14, 1, 6, 4, W); o.dart = p; }
  for (const f of [0, 1]) { const p = new Px(16, 12); for (let i = 0; i < 12; i++) p.rect(2 + i, 6 - Math.round(Math.sin(i / 11 * Math.PI) * 3), 1, 1 + Math.round(Math.sin(i / 11 * Math.PI) * 5), [0xff8ab0, 0xffe08a, 0x9ff6ff, 0xc8a0ff][(i >> 1) + f & 3]); p.rect(5, 5, 7, 2, W); o['ray' + f] = p.outline(0x4a1c6a); }
  // Freezing water, dark and clear with drifting floes
  for (const f of [0, 1, 2, 3]) { const p = new Px(16, 18), a = f * Math.PI / 2; for (let x = 0; x < 16; x++) { const t = 3 + Math.round(Math.sin(x / 16 * Math.PI * 2 + a)); for (let y = t; y < 18; y++) p.set(x, y, y === t ? W : y === t + 1 ? 0x9fe0ff : mix(0x3f8cd0, 0x1c4a8c, Math.min(1, (y - t) / 15 + dither(x, y) * 0.25)), y < t + 2 ? 240 : 205); } p.rect((f + 3) % 12, 2, 5, 2, 0xe8f8ff); p.rect((f + 3) % 12, 4, 5, 1, 0x9fd0f0); o['water' + f] = p; const q = new Px(16, 16); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) q.set(x, y, mix(0x1c4a8c, 0x122e60, dither(x, y) * 0.5 + y / 32), 215); q.rect((f * 5 + 2) % 13, 5 + f * 2, 3, 1, 0x3f8cd0, 200); o['waterDeep' + f] = q; }
  { const p = new Px(48, 14); p.rect(0, 0, 48, 9, I.b); p.rect(0, 0, 48, 2, W); p.rect(0, 2, 48, 2, I.c); p.rect(0, 7, 48, 2, I.a); for (let x = 3; x < 48; x += 11) p.line(x, 6, x + 4, 3, I.h); for (let x = 1; x < 48; x += 6) for (let y = 0; y < 2 + x * 7 % 4; y++) p.rect(x, 9 + y, y < 2 ? 2 : 1, 1, I.c); p.rect(0, 0, 1, 9, W); p.rect(47, 0, 1, 9, I.d); o.floe = p; const q = new Px(48, 14).blit(p, 0, 0); for (const [a, b, c, d] of [[8, 0, 13, 8], [13, 4, 22, 2], [24, 0, 21, 8], [35, 0, 39, 8], [30, 5, 38, 4]]) q.line(a, b, c, d, I.d); o.floeCrack = q; }
  for (const s of [0, 1]) { const p = new Px(16, 14); p.rect(0, 0, 16, 8, s ? 0x86d0f4 : 0x7fd4ff); p.rect(0, 0, 16, 2, W); p.rect(0, 6, 16, 2, 0x3f8cd0); p.line(3, 5, 6, 2, W); p.line(10, 5, 13, 2, 0xd8f8ff); for (const x of [2, 8, 13]) for (let y = 0; y < (s ? 5 : 3); y++) p.rect(x, 8 + y, 1, 1, s && y === 4 ? W : I.c); if (s) { p.rect(5, 1, 2, 3, 0x3f8cd0); p.rect(11, 3, 2, 3, 0x3f8cd0); } o['bridge' + s] = p; }
  // An ice wall in three states
  for (const s of [0, 1, 2]) { const p = new Px(16, 16), r = rng(s * 5 + 2); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const q = (x + y * 0.75) % 12; p.set(x, y, x < 2 ? W : x > 13 ? I.a : q < 1.6 ? I.h : q < 5 ? I.c : I.b, 235); } for (let k = 0; k < s * 3; k++) { let x = r() * 16, y = r() * 16; for (let i = 0; i < 9; i++) { p.set(x, y, i % 3 ? I.d : W); x += r() * 3 - 1.5; y += r() * 2; } } o['iceWall' + s] = p; }
  { const p = new Px(34, 34); p.oval(17, 17, 13, 13, 0x6d7494, 0xd7ddec, 0x343a58); p.oval(17, 17, 7, 7, K, G, D); p.oval(17, 17, 3, 3, 0xffc84a, 0xfff0b0, 0xb56a1e); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + 0.39; p.rect(Math.round(17 + Math.cos(a) * 10) - 1, Math.round(17 + Math.sin(a) * 10) - 1, 2, 2, 0x20243c); } p.rect(8, 6, 12, 2, W); p.rect(6, 8, 6, 2, W); for (const x of [10, 15, 20, 24]) for (let y = 0; y < 3 + x % 3; y++) p.set(x, 29 + y - Math.abs(x - 17) * 0.35, I.c); o.bob = p.outline(OUT); }
  { const p = new Px(46, 14); p.rect(0, 4, 46, 7, K); p.rect(0, 4, 46, 2, G); p.rect(0, 2, 46, 2, W); p.oval(23, 8, 5, 5, G, W, D); for (let x = 2; x < 46; x += 7) for (let y = 0; y < 2 + x % 3; y++) p.set(x, 11 + y, I.c); o.gantry = p.outline(OUT); }
  for (const f of [0, 1, 2]) { const p = new Px(20, 16), r = rng(f + 9); for (let y = 0; y < 16; y++) for (let x = 0; x < 20; x++) { const w = 6.5 + Math.sin((y + f * 5.3) * 0.7) * 1.6, d = Math.abs(x - 10 + Math.sin((y + f * 5.3) * 0.5)); if (d < w) p.set(x, y, d < w * 0.35 ? W : d < w * 0.7 ? 0xb8f0ff : 0x6fc8f8, d < w * 0.35 ? 235 : d < w * 0.7 ? 190 : 110); } for (let k = 0; k < 5; k++) { const x = 4 + r() * 12, y = r() * 15; p.set(x, y, W).set(x + 1, y, W).set(x, y + 1, W); } o['frostJet' + f] = p; }
  for (const f of [0, 1, 2]) { const p = new Px(150, 34), r = rng(f * 11 + 3); for (let x = 0; x < 150; x++) { const a = 5 + Math.min(11, x * 0.12) + Math.sin(x * 0.16 + f * 2.1) * 2 - Math.max(0, x - 132) * 0.6; for (let y = -a; y <= a; y++) { const q = Math.abs(y) / a + r() * 0.3; p.set(x, 17 + y, q < 0.4 ? W : q < 0.75 ? 0xc8f4ff : 0x8fd8ff, q < 0.75 ? 225 : 150); } } o['breath' + f] = p; }
  // Floor panels of the Warden's arena, plain and coated with ice
  { const p = new Px(16, 18); p.rect(0, 0, 16, 16, 0x4c5a80); p.rect(0, 0, 16, 2, 0xc8d4ea); p.rect(0, 2, 16, 2, 0x7c8cb0); p.rect(0, 13, 16, 3, 0x2a3354); for (let x = 1; x < 16; x += 4) p.rect(x, 6, 2, 5, 0x34406a); o.slab0 = p; const q = new Px(16, 18).blit(p, 0, 0); q.rect(0, 0, 16, 5, I.c); q.rect(0, 0, 16, 2, W); q.line(3, 4, 6, 2, W); for (const x of [2, 7, 12]) for (let y = 0; y < 3 + x % 3; y++) q.rect(x, 5 + y, 1, 1, I.c); o.slab1 = q; const e = new Px(4, 16).rect(0, 0, 4, 16, 0x2a3354).rect(1, 0, 1, 16, 0x7c8cb0); o.slabEnd = e; }
  { const p = new Px(20, 30); for (let y = 0; y < 27; y++) { const w = 7 * (1 - y / 28); for (let x = -w; x < w; x++) p.set(10 + x, 1 + y, x < -w * 0.3 ? W : x < w * 0.4 ? I.c : I.b); } o.icicle = p.outline(0x1c4678); }
  for (const f of [0, 1, 2]) { const p = new Px(34, 26), t = [8, 5, 1.5][f]; for (let a = 0; a < 60; a++) { const u = a * Math.PI / 30; p.rect(17 + Math.cos(u) * 11, 13 + Math.sin(u) * t, 2, 1, 0x35c9f5); } p.oval(17, 13, 8, 6.5, 0x9ff6ff, W, 0x4fd6ff); p.oval(17, 13, 4.5, 3.5, W); p.rect(1, 12, 9, 2, 0x35c9f5, 170); o['heavy' + f] = p; }
  // Icicles and rolling snow for each frozen theme
  for (const k of ['frost', 'glacier', 'white']) {
    const p = new Px(18, 26); for (let y = 0; y < 23; y++) { const w = 6.5 * (1 - y / 24) + Math.sin(y * 0.8) * 0.5; for (let x = -w; x < w; x++) p.set(9 + x, y, x < -w * 0.35 ? W : x > w * 0.35 ? I.b : I.c); } o['tooth_' + k] = p.outline(I.d);
    [[14, 13], [12, 14], [15, 14]].forEach(([a, b], i) => { const q = new Px(34, 34); q.oval(17, 17, a, b, 0xdceefc, W, 0x9cc0e4); q.oval(12 + i * 3, 20 - i * 2, 4, 3, 0xb8d4f0); q.oval(21 - i * 3, 11 + i * 3, 3, 2, 0xb8d4f0); q.oval(17, 9, 4, 2, W); o[`rubble${i}_${k}`] = q.outline(0x6f9cd0); });
  }
  // The frozen city
  { const p = new Px(38, 14); for (let x = -18; x <= 18; x++) { const h = 10 * Math.pow(1 - Math.abs(x) / 19, 0.6) + Math.sin(x * 0.7) * 1; for (let y = 0; y < h; y++) p.set(19 + x, 13 - y, y > h - 3 ? W : x > 4 ? 0xa8c8ea : 0xd8ecfc); } o.snowpile = p.outline(0x6f94c4); }
  { const p = new Px(46, 58), c = 0x5a4a62, hi = 0x9c8aa4; const br = (x: number, y: number, a: number, L: number, t: number) => { const x1 = x + Math.cos(a) * L, y1 = y + Math.sin(a) * L; p.line(x, y, x1, y1, c, t); p.line(x, y, x1, y1, hi, 1); if (t < 3) p.line(x, y - 1, x1, y1 - 1, W, 1); if (L > 6) { br(x1, y1, a - 0.5, L * 0.66, Math.max(1, t - 1)); br(x1, y1, a + 0.55, L * 0.6, Math.max(1, t - 1)); } }; br(22, 56, -1.55, 19, 4); o.deadtree = p.outline(OUT); }
  { const p = new Px(34, 32); for (const [x, h, w, s] of [[8, 16, 7, -0.25], [17, 29, 10, 0.05], [26, 13, 6, 0.3]]) for (let y = 0; y < h; y++) { const t = Math.min(1, y / (w * 1.3)), a = Math.max(1, w * t), ox = x + (h - y) * s; for (let i = 0; i < a; i++) p.set(ox - a / 2 + i, 32 - h + y, i < a * 0.3 ? W : i < a * 0.65 ? I.c : I.b); } o.iceshard = p.outline(I.d); }
  { const p = new Px(30, 74); p.rect(12, 14, 3, 58, K); p.rect(12, 14, 1, 58, G); p.rect(8, 70, 11, 3, K); p.rect(12, 10, 14, 3, K); p.rect(12, 8, 14, 2, W); p.rect(21, 13, 7, 4, 0x3a4468); p.rect(22, 16, 5, 2, 0xffe8a0); for (const x of [14, 18, 24]) for (let y = 0; y < 3 + x % 4; y++) p.set(x, (x > 20 ? 18 : 13) + y, I.c); o.lamppost = p.outline(OUT); }
  { const p = new Px(74, 34), c = 0x5a86b0, hi = 0xc4e4f8, lo = 0x34547c; p.rect(4, 15, 66, 12, c); p.rect(4, 24, 66, 3, lo); p.rect(18, 5, 34, 11, c); p.rect(21, 8, 12, 7, V); p.rect(36, 8, 13, 7, V); p.line(23, 14, 29, 8, I.b); p.line(39, 14, 45, 8, I.b); for (const x of [18, 56]) { p.oval(x, 27, 6.5, 6, 0x2a2b3e, 0x54566e, OUT); p.oval(x, 27, 3, 3, G); } p.rect(67, 17, 3, 4, 0xffe8a0); p.rect(17, 2, 36, 4, W); p.rect(4, 13, 14, 3, W); p.rect(52, 13, 18, 3, W); p.rect(4, 17, 66, 1, hi); for (let x = 5; x < 70; x += 5) for (let y = 0; y < 2 + x * 3 % 5; y++) p.set(x, 27 + y, I.c); o.frozencar = p.outline(OUT); }
  { const p = new Px(60, 52); for (const x of [5, 52]) { p.rect(x, 10, 3, 41, K); p.rect(x, 10, 1, 41, G); } p.rect(2, 6, 56, 5, K); p.rect(2, 3, 56, 4, W); p.rect(9, 13, 42, 25, 0x3f6a94, 150); p.line(14, 36, 30, 14, 0xc8ecff); p.line(18, 36, 34, 14, 0xc8ecff); p.rect(14, 42, 32, 3, 0x8a6a5a); p.rect(14, 42, 32, 1, W); p.rect(17, 45, 2, 6, K); p.rect(41, 45, 2, 6, K); for (let x = 3; x < 58; x += 5) for (let y = 0; y < 3 + x * 7 % 5; y++) p.set(x, 11 + y, I.c); o.busstop = p.outline(OUT); }
  { const p = new Px(30, 34); p.blit(sleeper(false), 0, 2); for (let y = 3; y < 33; y++) for (let x = 1; x < 29; x++) if (p.a(x, y)) p.set(x, y, mix(p.c(x, y), 0x2f5a94, 0.45)); o.frozenbot = p; }
}

const wv = (x: number, w: number, s: number, oct: number[]) => oct.reduce((n, k, i) => n + Math.sin(x / w * Math.PI * 2 * k + s * (i + 1) * 1.7) / (i + 1), 0);
/** A drowned skyline. 0: far towers in haze. 1: leaning, broken blocks hung with ice. 2: drifts, wires and lamp posts. */
export function frostLand(layer: 0 | 1 | 2, p: Px, base: number, hi: number, lo: number, sky: number, lamp: number): Px {
  const { w, h } = p, r = rng(layer * 17 + 5), snow = mix(base, W, [0.45, 0.5, 0.42][layer]), px = (x: number, y: number, c: number) => p.set(((Math.round(x) % w) + w) % w, Math.round(y), c), box = (x: number, y: number, a: number, b: number, c: number) => { for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) px(x + i, y + j, c); };
  const top = (x: number) => h - [80, 50, 20][layer] - wv(x, w, layer + 3, [[1, 3, 7], [2, 3, 8], [2, 5, 9]][layer]) * [6, 9, 7][layer];
  const tower = (x: number, a: number, b: number, lean: number, lit: number) => { const y0 = top(x) + 14; for (let y = 0; y < b; y++) { const o = lean * y; for (let k = 0; k < a; k++) { const cut = Math.abs(Math.sin(k * 0.7 + x)) * 5 + (k > a * 0.6 ? 6 : 0); if (y > b - cut) continue; const cap = y > b - cut - (layer ? 4 : 3); px(x + k + o, y0 - y, cap ? snow : k < 2 ? hi : k > a - (layer ? 7 : 4) ? lo : base); } } const gx = layer ? 7 : 4, gy = layer ? 9 : 6, ww = layer ? 3 : 2; for (let y = 10; y < b - 14; y += gy) for (let k = 4; k < a - (layer ? 9 : 5); k += gx) if (r() < 0.7) { const c = r() < lit ? lamp : lo; for (let j = 0; j < ww + 1; j++) for (let i = 0; i < ww; i++) px(x + k + i + lean * (y + j), y0 - y - j, c); if (layer && r() < 0.5) for (let j = 0; j < 4; j++) px(x + k + lean * y, y0 - y + 1 + j, snow); } };
  if (layer === 0) for (let i = 0; i < 19; i++) tower(Math.floor((i + r() * 0.6) * w / 19), 12 + Math.floor(r() * 16), 34 + r() * (i % 4 === 1 ? 104 : 58), 0, 0.03);
  if (layer === 1) { for (const [x, a, b, l] of [[18, 46, 96, 0.05], [120, 34, 138, -0.09], [206, 56, 74, 0], [302, 40, 122, 0.12], [396, 52, 88, -0.04], [468, 30, 60, 0]]) tower(x, a, b, l, 0.05); }
  for (let x = 0; x < w; x++) { const y0 = Math.floor(top(x)); for (let y = y0; y < h; y++) p.set(x, y, y < y0 + [2, 4, 6][layer] ? snow : y > y0 + 26 && dither(x, y) < (y - y0 - 26) / 60 ? lo : mix(base, snow, y < y0 + 14 && dither(x, y) < 0.35 - (y - y0) / 45 ? 0.6 : 0)); }
  if (layer === 2) for (let i = 0; i < 5; i++) {
    const x = Math.floor((i + 0.3) * w / 5), y = top(x); box(x, y - 62, 3, 68, base); box(x, y - 62, 1, 68, hi); box(x - 11, y - 58, 25, 2, base); box(x - 11, y - 60, 25, 2, snow);
    for (let k = 0; k <= w / 5; k++) { const u = k / (w / 5), sag = Math.sin(u * Math.PI) * 17; px(x + k, y - 57 + sag + (top(x + w / 5) - y) * u, base); if (k % 9 === 0) for (let j = 0; j < 3 + k % 4; j++) px(x + k, y - 56 + sag + (top(x + w / 5) - y) * u + j, snow); }
    if (i % 2) for (let k = -14; k <= 14; k++) { const b = 9 * Math.pow(1 - Math.abs(k) / 15, 0.6); box(x + 44 + k, top(x + 44) - b, 1, b + 3, k > 4 ? base : snow); }
  }
  void sky; return p;
}
/** Curtains of light over the night sky. */
export function aurora(p: Px) { for (let x = 0; x < p.w; x++) for (const [y0, a, c, k] of [[34, 16, 0x5cffc0, 1], [62, 12, 0x7ab0ff, 2]]) { const b = y0 + Math.sin(x * 0.013 * k + k) * a + Math.sin(x * 0.041) * 5, s = 0.5 + 0.5 * Math.sin(x * 0.05 * k + Math.sin(x * 0.017) * 3); for (let y = 0; y < 34; y++) { const u = s * (1 - y / 34) * 0.62; if (u > dither(x, y + 2)) p.set(x, b - y, mix(p.c(x, Math.max(0, b - y | 0)), c, 0.4)); } } return p; }
