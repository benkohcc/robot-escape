import { Px, dither, mix, rng } from './px.ts';
/** Everything that first appears in Stage 2. */
const OUT = 0x14121f, G = 0x8c93ad, K = 0x4b4f6b, D = 0x2c2f48, V = 0x1b1428, EYE = 0xffd23e, RED = 0xff5a3c, W = 0xffffff, HAZ = 0xffc84a;

function drone(f: number, aim: boolean) {
  const p = new Px(34, 24), c = 0xd9a03c, hi = 0xffe49a, lo = 0x8a5628;
  for (const x of [6, 27]) { p.rect(x, 6, 2, 5, K); const a = [9, 5, 2][f]; p.rect(x + 1 - a / 2, 4, a, 1, W, 220); p.rect(x + 1 - a / 2, 5, a, 1, G, 200); }
  p.rect(6, 10, 23, 2, K); p.oval(17, 12, 8, 5.5, c, hi, lo); p.rect(12, 11, 11, 4, V); p.rect(16, 12, 4, 2, aim ? W : RED); p.rect(15, 17, 5, 2, K); p.rect(16, 19, 3, 2, aim ? HAZ : D);
  return p.outline(OUT);
}
function carrier(f: number, aim: boolean) {
  const p = new Px(50, 32), c = 0x8a5648, hi = 0xe8a884, lo = 0x4e2c34;
  for (const x of [5, 43]) { p.rect(x, 7, 3, 7, K); const a = [13, 8, 3][f]; p.rect(x + 1 - a / 2, 5, a, 1, W, 220); p.rect(x + 1 - a / 2, 6, a, 1, G, 200); }
  p.rect(5, 13, 41, 3, K); p.rect(5, 13, 41, 1, G); p.rect(10, 8, 30, 14, c); p.rect(10, 8, 30, 2, hi); p.rect(10, 19, 30, 3, lo); p.rect(13, 12, 24, 5, V); for (const x of [16, 23, 30]) p.rect(x, 13, 4, 3, aim ? W : RED);
  for (let x = 0; x < 28; x++) p.rect(11 + x, 22, 1, 2, x % 8 < 4 ? HAZ : D); p.rect(18, 24, aim ? 4 : 7, 3, K); p.rect(aim ? 28 : 25, 24, aim ? 4 : 7, 3, K);
  return p.outline(OUT);
}
function leaper(down: boolean) {
  const p = new Px(20, 24), c = 0x6fbf3a, hi = 0xe0ffa0, lo = 0x2f7040; const y = (n: number) => down ? 21 - n : n + 1;
  for (let i = 0; i < 17; i++) { const w = i < 6 ? 5.5 : 5.5 * (1 - (i - 6) / 13); p.rect(10 - w, y(i + 1), w * 2, 1, i % 4 === 3 ? lo : c); p.rect(10 - w, y(i + 1), 2, 1, hi); }
  p.rect(5, y(3), 11, 1, W); for (const x of [5, 8, 11, 14]) p.rect(x, y(2), 2, 1, W); p.rect(5, y(6), 3, 1, V); for (const x of [6, 12]) { p.rect(x, y(6), 3, 1, V); p.rect(x, y(7), 3, 1, V); p.set(x + 1, y(6), EYE); }
  p.rect(6, y(18), 9, 1, G); p.rect(4, y(19), 4, 1, G); p.rect(13, y(19), 4, 1, G); return p.outline(OUT);
}
function tick(f: number, lit: boolean) {
  const p = new Px(22, 20), c = lit ? 0xfff0c0 : 0x3a3f5c, hi = lit ? W : 0x7f88b4, lo = lit ? HAZ : 0x20233a;
  for (const [i, x] of [5, 9, 13].entries()) { const s = (i + f) % 2; p.line(x + 1, 13, x + (s ? -1 : 2), 17, G); }
  p.oval(11, 10, 6, 5.5, c, hi, lo); p.rect(10, 2, 2, 3, G); p.rect(11, 0, 3, 3, lit ? RED : HAZ); p.rect(12, 8, 5, 3, V); p.rect(13, 9, 1, 1, RED); p.rect(15, 9, 1, 1, RED); return p.outline(OUT);
}
function shieldBot(f: number, m: 'walk' | 'turn' | 'aim') {
  const p = new Px(34, 28), c = 0x4f9a94, hi = 0xc4fff0, lo = 0x25565c, y = f % 2;
  p.rect(8, 21, 14, 5, D); for (let i = 0; i < 4; i++) p.rect(9 + i * 3 + f, 22, 1, 3, G); p.rect(8, 21, 14, 1, G); p.rect(9, 9 + y, 12, 12, c); p.rect(9, 9 + y, 12, 1, hi); p.rect(9, 9 + y, 2, 12, hi); p.rect(9, 18 + y, 12, 3, lo);
  p.rect(10, 3 + y, 11, 7, c); p.rect(10, 3 + y, 11, 1, hi); p.rect(13, 5 + y, 8, 3, V); p.rect(m === 'turn' ? 13 : 17, 5 + y, 3, 3, m === 'aim' ? W : EYE);
  // The back is all exposed wiring, which is the part to shoot
  p.rect(5, 11 + y, 4, 8, V); p.rect(6, 12 + y, 2, 2, RED); p.rect(6, 16 + y, 2, 2, RED);
  const sx = m === 'turn' ? 20 : 24; p.rect(sx - 3, 13 + y, 4, 3, K); p.rect(sx, 3 + y, 5, 21, 0x9aa6c4); p.rect(sx, 3 + y, 5, 1, W); p.rect(sx, 3 + y, 1, 21, 0x5f6a8c); p.rect(sx + 4, 4 + y, 1, 19, W); p.rect(sx + 1, 11 + y, 3, 5, m === 'aim' ? RED : HAZ); return p.outline(OUT);
}
function torcher(f: number, m: 'walk' | 'aim' | 'burn') {
  const p = new Px(32, 26), c = 0xc2452e, hi = 0xffa070, lo = 0x6e2030, y = f % 2;
  p.rect(8, 19, 15, 5, K); for (let i = 0; i < 4; i++) p.rect(9 + i * 4 - f, 20, 2, 3, G); p.oval(8, 11 + y, 4, 6, 0xb8862c, 0xffe08a, 0x6e4a20); p.rect(7, 3 + y, 2, 3, G);
  p.rect(10, 8 + y, 12, 11, c); p.rect(10, 8 + y, 12, 2, hi); p.rect(10, 16 + y, 12, 3, lo); p.rect(11, 3 + y, 10, 7, K); p.rect(11, 3 + y, 10, 1, G); p.rect(14, 5 + y, 7, 3, V); p.rect(16, 5 + y, 4, 3, m === 'walk' ? RED : W);
  p.rect(19, 12 + y, 9, 3, G); p.rect(19, 14 + y, 9, 1, D); p.rect(27, 11 + y, 2, 5, K); if (m === 'aim') { p.oval(30, 13.5 + y, 2, 2, 0x6fd6ff, W); } return p.outline(OUT);
}
/** The Magnet King: a crane cab on a rail trolley, with one great horseshoe magnet. */
function king(m: 'idle' | 'pull' | 'mad' | 'open', f: number) {
  const p = new Px(92, 72), R = { h: 0xff9c8a, c: 0xc8362e, b: 0x86202e, a: 0x4e1426 }, S = { h: 0xe4e8f5, c: 0xa3a9bf, b: 0x565a78, a: 0x2c2f48 }, Y = 0xf2ac32, cx = 46;
  // Crown of scrap
  for (const [i, h] of [[-20, 8], [-10, 13], [0, 17], [10, 13], [20, 8]] as const) { p.rect(cx + i - 3, 18 - h, 6, h, Y); p.rect(cx + i - 3, 18 - h, 2, h, 0xffe27a); p.rect(cx + i - 1, 16 - h, 2, 3, 0xffe27a); }
  // Cab
  p.rect(cx - 27, 17, 54, 24, R.c); p.rect(cx - 27, 17, 54, 3, R.h); p.rect(cx - 27, 17, 3, 24, R.h); p.rect(cx + 23, 20, 4, 21, R.b); p.rect(cx - 27, 36, 54, 5, R.b); for (const x of [-23, -13, 11, 20]) p.rect(cx + x, 33, 2, 2, R.a);
  for (let x = 0; x < 54; x++) for (let y = 0; y < 4; y++) if ((x + y) % 10 < 5) p.set(cx - 27 + x, 37 + y, Y);
  p.rect(cx - 17, 21, 36, 12, V);
  if (m === 'open') { p.rect(cx - 14, 26, 10, 2, 0x6d7488); p.rect(cx + 6, 26, 10, 2, 0x6d7488); p.rect(cx - 8, 6, 16, 14, S.a); p.oval(cx, 13, 7, 7, 0x36e6ff, W, 0x1b8fd0); p.rect(cx - 13, 3, 5, 15, Y); p.rect(cx + 8, 3, 5, 15, Y); }
  else { const e = m === 'mad' ? 0xff3b30 : m === 'pull' ? 0x9ff6ff : 0xffb52e; for (const x of [-12, 7]) { p.rect(cx + x, 23, 8, 7, e); p.rect(cx + x + 4, 24, 3, 3, W); } p.line(cx - 14, 21, cx - 3, 25, R.a, 2); p.line(cx + 16, 21, cx + 5, 25, R.a, 2); }
  // Arms
  for (const s of [-1, 1]) { p.rect(cx + s * 31 - 3, 24, 6, 14, S.b); p.rect(cx + s * 31 - 3, 24, 2, 14, S.c); p.rect(cx + s * 31 - 5, 37 + (f % 2), 10, 4, S.c); p.rect(cx + s * 31 - 5, 40 + (f % 2), 3, 6, S.b); p.rect(cx + s * 31 + 2, 40 + (f % 2), 3, 6, S.b); }
  // Magnet
  p.rect(cx - 5, 41, 10, 5, S.b); p.rect(cx - 5, 41, 3, 5, S.c); for (let y = 0; y < 24; y++) for (let x = -23; x < 23; x++) { const o = Math.hypot(x + 0.5, Math.max(0, 11 - y) * 1.75), i = Math.hypot(x + 0.5, Math.max(0, 13 - y) * 1.6); if (o < 22 && (i > 10 || y < 6)) p.set(cx + x, 45 + y, y > 17 ? (x < -17 || (x > 9 && x < 13) ? W : S.c) : x < -15 || (y < 4 && x < 8) ? R.h : x > 14 ? R.b : R.c); }
  if (m === 'pull' || m === 'mad') for (const x of [-22, 11]) p.rect(cx + x, 67, 11, 2, f % 2 ? 0x9ff6ff : W);
  return p.outline(OUT);
}

export function desertSprites(o: Record<string, Px>) {
  for (const f of [0, 1, 2]) { o['drone' + f] = drone(f, false); o['droneAim' + f] = drone(f, true); o['carrier' + f] = carrier(f, false); o['carrierAim' + f] = carrier(f, true); }
  o.leaper0 = leaper(false); o.leaperDown = leaper(true); for (const f of [0, 1]) { o['tick' + f] = tick(f, false); o['tickLit' + f] = tick(f, true); o['shield' + f] = shieldBot(f, 'walk'); o['torcher' + f] = torcher(f, 'walk'); o['kingIdle' + f] = king('idle', f); o['kingPull' + f] = king('pull', f); o['kingMad' + f] = king('mad', f); }
  o.shieldTurn = shieldBot(0, 'turn'); o.shieldAim = shieldBot(0, 'aim'); o.torcherAim = torcher(0, 'aim'); o.torcherBurn = torcher(0, 'burn'); o.kingOpen = king('open', 0);
  o.streak = new Px(9, 1).rect(0, 0, 9, 1, W);
  const bit = (w: number, h: number, c: number, hi: number) => { const p = new Px(w, h); p.rect(1, 1, w - 2, h - 2, c); p.rect(1, 1, w - 2, 1, hi); return p.outline(OUT); };
  for (const [k, c, hi] of [['drone', 0xd9a03c, 0xffe49a], ['carrier', 0x8a5648, 0xe8a884], ['leaper', 0x6fbf3a, 0xe0ffa0], ['tick', 0x3a3f5c, 0x7f88b4], ['shield', 0x4f9a94, 0xc4fff0], ['torcher', 0xc2452e, 0xffa070], ['king', 0xc8362e, 0xff9c8a]] as const) { o[k + '_g0'] = bit(k === 'king' ? 13 : 9, k === 'king' ? 10 : 8, c, hi); o[k + '_g1'] = bit(k === 'king' ? 11 : 8, k === 'king' ? 9 : 6, G, W); }
  { const p = new Px(12, 14); p.oval(6, 8, 4, 4.5, 0x3a3f5c, 0x9aa6d0, 0x20233a); p.rect(3, 1, 6, 3, RED); p.rect(5, 3, 2, 2, G); o.bomb = p.outline(OUT); }
  for (const i of [0, 1, 2]) { const p = new Px(22, 22); if (i === 0) { p.rect(3, 6, 16, 11, 0x9a6a4a); p.rect(3, 6, 16, 2, 0xe0b080); p.rect(3, 14, 16, 3, 0x5c3a34); p.rect(6, 9, 4, 4, V); p.rect(12, 9, 4, 4, V); } else if (i === 1) { p.oval(11, 11, 8, 8, 0x3a3f5c, 0x7f88b4, 0x20233a); p.oval(11, 11, 4, 4, 0x8c93ad, W, K); } else { p.line(3, 17, 17, 3, G, 4); p.line(3, 4, 16, 16, 0xb5663a, 4); p.rect(8, 8, 6, 6, K); } o['junk' + i] = p.outline(OUT); }
  for (const f of [0, 1]) { const p = new Px(20, 16); for (let x = 0; x < 16; x++) { const a = 11 * Math.sin((x + 1) / 17 * Math.PI) * (0.75 + 0.25 * Math.sin(x * 1.9 + f * 3)); for (let y = 0; y < a; y++) p.set(2 + x, 15 - y, y > a - 2 ? W : y > a * 0.5 ? 0x9ff6ff : 0x4fd6ff); } o['wave' + f] = p; }
  // Flame, by age: three frames of tumbling fire
  for (const f of [0, 1, 2]) { const p = new Px(56, 26), r = rng(f * 7 + 3); for (let x = 0; x < 54; x++) { const a = (2.5 + x * 0.17) * (1 - Math.pow(x / 56, 5)) + Math.sin(x * 0.5 + f * 2.1) * 1.6; for (let y = -a; y <= a; y++) { const q = Math.abs(y) / a + x / 90 + r() * 0.16; p.set(1 + x, 13 + y, q < 0.4 ? 0xfff6c0 : q < 0.72 ? 0xffc83e : q < 1.05 ? 0xff7a2c : 0xc4301c, q > 1.15 ? 170 : 240); } } o['flame' + f] = p; }
  for (const f of [0, 1, 2, 3]) { const p = new Px(22, 22), a0 = f * Math.PI / 8; p.oval(11, 11, 9, 9, 0x35364c, 0x6a6c86, 0x1e1f30); for (let k = 0; k < 8; k++) { const a = a0 + k * Math.PI / 4; p.rect(Math.round(11 + Math.cos(a) * 8.6) - 1, Math.round(11 + Math.sin(a) * 8.6) - 1, 2, 2, 0x14121f); } p.oval(11, 11, 5, 5, G, W, K); p.oval(11, 11, 3.4, 3.4, 0x1e1f30); for (let k = 0; k < 2; k++) { const a = a0 + k * Math.PI / 2; p.line(11 + Math.cos(a) * 4, 11 + Math.sin(a) * 4, 11 - Math.cos(a) * 4, 11 - Math.sin(a) * 4, G); } o['tire' + f] = p.outline(OUT); }
  { const p = new Px(36, 46); p.rect(2, 2, 32, 43, 0x6a4a3e); p.rect(2, 2, 32, 2, 0xe0a878); p.rect(2, 2, 2, 43, 0xb0785a); p.rect(31, 4, 3, 41, 0x3e2a30); p.oval(18, 31, 12, 13, OUT); p.oval(18, 33, 10, 11, 0x05040a); for (let x = 0; x < 30; x++) for (let y = 0; y < 5; y++) p.set(3 + x, 9 + y, (x + y) % 10 < 5 ? HAZ : D); for (const [x, y] of [[5, 5], [29, 5], [5, 40], [29, 40]]) p.rect(x, y, 2, 2, 0xe0a878); o.chute = p.outline(OUT); }
  // Toxic waste: a bright skin over a murky body
  for (const f of [0, 1, 2, 3]) { const p = new Px(16, 18), a = f * Math.PI / 2, r = rng(5); for (let x = 0; x < 16; x++) { const t = 3 + Math.round(Math.sin(x / 16 * Math.PI * 2 + a) * 1.3); for (let y = t; y < 18; y++) p.set(x, y, y === t ? 0xf4ffb0 : y < t + 3 ? 0xb8f03c : mix(0x5fae2c, 0x2f6a34, Math.min(1, (y - t) / 16 + dither(x, y) * 0.3)), y < t + 3 ? 235 : 215); } for (let k = 0; k < 3; k++) { const x = Math.floor(r() * 14), y = 6 + Math.floor((r() * 11 - f * 2.75 + 22) % 11); p.rect(x, y, 2, 2, 0xc8ff5a, 220); } o['acid' + f] = p; const q = new Px(16, 16); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) q.set(x, y, mix(0x2f6a34, 0x1d4030, dither(x, y) * 0.6 + y / 40), 220); q.rect((f * 4 + 3) % 14, 12 - f * 3, 2, 2, 0x6fbf3a, 200); o['acidDeep' + f] = q; }
  // Quicksand creeps towards its middle
  for (const f of [0, 1, 2, 3]) { const p = new Px(16, 18); for (let x = 0; x < 16; x++) for (let y = 2; y < 18; y++) { const u = Math.sin((x + f * 4) / 16 * Math.PI * 2 + y * 0.9); p.set(x, y, y === 2 ? 0xffe8a8 : y < 5 ? 0xe0b060 : u > 0.72 ? 0xe8bc70 : u < -0.7 ? 0x9a6a38 : 0xc08a48); } o['sand' + f] = p; } { const p = new Px(16, 16); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p.set(x, y, dither(x, y) < 0.3 ? 0xa87840 : 0x8c6034); o.sandDeep = p; }
  // Magnet block, off and on
  for (const on of [0, 1]) { const p = new Px(16, 22); p.rect(0, 0, 16, 16, 0x86202e); p.rect(0, 0, 16, 2, on ? 0xff9c8a : 0xc8362e); p.rect(0, 2, 16, 9, on ? 0xe8443c : 0xa82c30); p.rect(0, 10, 16, 6, on ? W : 0xa3a9bf); p.rect(0, 14, 16, 2, on ? 0x9ff6ff : 0x565a78); p.rect(0, 0, 1, 16, 0x4e1426); p.rect(7, 4, 2, 4, on ? 0xffe27a : 0x6e2030); if (on) { p.rect(1, 16, 14, 1, 0x9ff6ff, 200); p.rect(3, 17, 10, 1, 0x4fd6ff, 140); } o['magnet' + on] = p; }
  for (const f of [0, 1, 2]) { const p = new Px(16, 6); for (let x = 0; x < 16; x++) { const y = Math.round(2.5 + Math.sin(x / 16 * Math.PI * 2 + f * 2.1) * 2); p.set(x, y, 0xbdf8ff, 210); p.set(x, y + 1, 0x4fd6ff, 130); } o['field' + f] = p; }
  { const p = new Px(26, 14); p.rect(2, 6, 22, 6, K); p.rect(2, 6, 22, 1, G); p.oval(13, 6, 5, 4, G, W, D); p.rect(5, 8, 3, 2, HAZ); p.rect(18, 8, 3, 2, HAZ); o.pulley = p.outline(OUT); } o.rail = new Px(16, 12).rect(0, 0, 16, 12, D).rect(0, 0, 16, 2, G).rect(0, 9, 16, 3, K).rect(0, 9, 16, 1, 0xb4bcd4).rect(3, 4, 3, 3, K).rect(11, 4, 3, 3, K);
  // Windsock: limp, half full and flying
  for (const f of [0, 1, 2, 3]) { const p = new Px(44, 46); p.rect(10, 4, 2, 41, G); p.rect(10, 4, 1, 41, W); p.rect(7, 42, 8, 3, K); p.oval(11, 4, 2, 2, HAZ); for (let i = 0; i < 26; i++) { const t = i / 26, dr = [0.12, 0.72, 1, 1][f], x = 12 + i * dr, y = 8 + i * Math.sqrt(1 - dr * dr) * 0.95 + (f > 1 ? Math.sin(i * 0.5 + f * 2.6) * 1.4 * t : 0), h = 9 * (1 - t * 0.5); p.rect(x, y, 2, h, Math.floor(i / 5) % 2 ? W : 0xe8502c); if (f) p.rect(x, y + h - 2, 2, 2, Math.floor(i / 5) % 2 ? 0xc8c0d0 : 0xa02c28); } o['sock' + f] = p.outline(OUT); }
  // Things that litter the desert
  { const p = new Px(26, 34), c = 0x6f8a4a, hi = 0xc4d47e, lo = 0x3e5638; p.rect(11, 3, 6, 31, c); p.rect(11, 3, 2, 31, hi); p.rect(15, 4, 2, 30, lo); p.rect(3, 12, 4, 10, c); p.rect(3, 12, 1, 10, hi); p.rect(5, 19, 7, 4, c); p.rect(20, 8, 4, 9, c); p.rect(20, 8, 1, 9, hi); p.rect(16, 14, 6, 4, c); for (let y = 6; y < 32; y += 5) p.rect(13, y, 1, 2, 0xf0f4d0); o.cactus = p.outline(OUT); }
  { const p = new Px(34, 18); p.oval(9, 10, 7, 6, 0xe8dcc0, 0xfffbe8, 0xa8967e); p.rect(5, 9, 3, 3, V); p.rect(10, 9, 3, 3, V); p.rect(5, 15, 8, 2, 0xc8b89a); p.line(19, 14, 31, 10, 0xe8dcc0, 2); p.oval(31, 10, 2, 2, 0xfffbe8); p.line(20, 9, 29, 16, 0xc8b89a, 2); o.bones = p.outline(OUT); }
  { const p = new Px(66, 42); for (let i = 0; i < 5; i++) { const x = 8 + i * 12, H = 34 - Math.abs(i - 1.6) * 6; for (let s = 0; s < H; s++) { const u = s / H; p.rect(x + u * u * 9, 41 - s, 3 - u * 1.5, 1, 0xe0d2b4); p.rect(x + u * u * 9, 41 - s, 1, 1, 0xfffbe8); } } p.rect(2, 37, 60, 4, 0xb8a688); p.rect(2, 37, 60, 1, 0xf0e6cc); o.ribs = p.outline(OUT); }
  { const p = new Px(24, 12); for (let i = 0; i < 11; i++) p.line(6 + i, 11, i * 2 + 1, 3 + Math.abs(i - 5) * 0.8, i % 3 ? 0xc89a4e : 0xf0d08a); o.tuft = p; }
  { const p = new Px(24, 30); p.rect(3, 4, 18, 24, 0x8a9a34); p.rect(3, 4, 4, 24, 0xd8e87a); p.rect(17, 4, 4, 24, 0x525e28); for (const y of [4, 11, 20, 27]) p.rect(3, y, 18, 2, 0x5e6a2c); p.oval(12, 16, 4.5, 4, HAZ); p.rect(11, 13, 2, 4, OUT); p.rect(11, 18, 2, 1, OUT); p.rect(18, 9, 3, 12, 0xb8f03c); p.rect(19, 21, 2, 4, 0xb8f03c); o.drum = p.outline(OUT); }
  { const p = new Px(48, 34); const t = (x: number, y: number) => { p.oval(x, y, 9, 5, 0x35364c, 0x6a6c86, 0x1e1f30); p.oval(x, y - 1, 4.5, 2, 0x0c0b14); }; t(13, 28); t(33, 28); t(14, 21); t(32, 21); t(23, 14); o.tirepile = p.outline(OUT); }
  { const p = new Px(76, 36), c = 0x9a5438, hi = 0xe8a070, lo = 0x5a2c2c; p.rect(4, 16, 66, 12, c); p.rect(4, 16, 66, 2, hi); p.rect(4, 25, 66, 3, lo); p.rect(18, 5, 32, 12, c); p.rect(18, 5, 32, 2, hi); p.rect(21, 8, 11, 8, V); p.rect(35, 8, 12, 8, V); p.line(23, 15, 30, 8, 0x6a5a68); p.rect(66, 18, 4, 4, 0x4a3a40); for (const x of [18, 56]) { p.oval(x, 28, 7, 6.5, 0x2a2b3e, 0x54566e, 0x14121f); p.oval(x, 28, 3, 3, K); } p.rect(8, 20, 7, 3, 0xc47a4c); p.rect(38, 20, 12, 3, 0x6e3830); o.wreck = p.outline(OUT); }
  { const p = new Px(64, 38), r = rng(9); for (let x = -28; x <= 28; x++) { const a = 30 * Math.pow(1 - Math.abs(x) / 30, 0.75); p.rect(32 + x, 37 - a, 1, a, 0x6a4a44); } for (let k = 0; k < 44; k++) { const x = (r() - 0.5) * 48, y = r() * 27 * (1 - Math.abs(x) / 30), c = [0xb5663a, G, 0x7a8099, 0xc89a4e, 0x4f6a80][Math.floor(r() * 5)]; if (r() < 0.25) { p.oval(32 + x, 35 - y, 4, 4, c, W, D); p.oval(32 + x, 35 - y, 1.6, 1.6, D); } else { const a = 4 + r() * 9, b = 2 + r() * 4; p.rect(32 + x - a / 2, 35 - y - b, a, b, c); p.rect(32 + x - a / 2, 35 - y - b, a, 1, mix(c, W, 0.5)); } } o.scrapheap = p.outline(OUT); }
}
