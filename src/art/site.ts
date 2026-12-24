import { Px, dither, mix, rng } from './px.ts';
/** Everything that first appears in Stage 4. */
const OUT = 0x14121f, G = 0x9aa2bd, K = 0x4b4f6b, D = 0x262840, V = 0x120f20, RED = 0xff4a3c, W = 0xffffff, HOT = 0xffd23e;

function elite(f: number, m: 'walk' | 'aim' | 'air') {
  const p = new Px(32, 30), c = 0x3c4058, hi = 0x9aa2c8, lo = 0x20223a, au = 0xf2b83c, y = m === 'walk' ? f % 2 : m === 'aim' ? 1 : 0, s = m === 'air' ? 3 : m === 'aim' ? 0 : [3, 0, -3][f];
  p.line(12, 20 + y, 9 + s, 26, lo, 3); p.line(17, 20 + y, 18 - s, 26, c, 3); p.rect(8 + s, 26, 6, 2, G); p.rect(17 - s, 26, 6, 2, G); p.rect(11 + s, 23, 3, 2, au); p.rect(18 - s, 23, 3, 2, au);
  p.rect(9, 12 + y, 13, 10, c); p.rect(9, 12 + y, 13, 1, hi); p.rect(11, 14 + y, 9, 5, lo); p.rect(12, 15 + y, 4, 2, au); p.rect(9, 20 + y, 13, 2, au);
  p.oval(9, 14 + y, 4, 3.4, c, hi, lo); p.oval(22, 14 + y, 4, 3.4, c, hi, lo); p.rect(6, 12 + y, 6, 1, au);
  // A crested helmet with one bright slit
  p.rect(10, 4 + y, 12, 9, c); p.rect(10, 4 + y, 12, 1, hi); p.rect(9, 6 + y, 2, 6, lo); p.rect(13, 1 + y, 3, 4, au); p.rect(11, 2 + y, 3, 3, 0xffe9a0); p.rect(13, 7 + y, 10, 3, V); p.rect(15, 8 + y, 7, 1, m === 'aim' ? W : RED); if (m === 'aim') p.rect(15, 7 + y, 7, 1, RED);
  p.rect(17, 16 + y, 10, 3, G); p.rect(17, 18 + y, 8, 1, K); p.rect(26, 15 + y, 3, 5, m === 'aim' ? HOT : K); return p.outline(OUT);
}
function launcher(aim: boolean) {
  const p = new Px(36, 30), c = 0x6f86a8, hi = 0xd4e4f8, lo = 0x3c4c70;
  for (const x of [7, 13, 20, 26]) p.oval(x, 25, 3.4, 3.2, D, K, OUT); p.rect(5, 19, 24, 5, c); p.rect(5, 19, 24, 1, hi); p.rect(5, 22, 24, 2, lo); for (let x = 6; x < 28; x += 5) p.rect(x, 22, 2, 1, HOT);
  // Two tubes on a tilting rack
  for (const [x, y] of [[7, 13], [10, 8]]) for (let i = 0; i < 17; i++) { const yy = y + 5 - i * 0.42; p.rect(x + i, yy, 1, 5, i % 6 === 0 ? lo : c); p.rect(x + i, yy, 1, 1, hi); p.rect(x + i, yy + 4, 1, 1, lo); }
  for (const [x, y] of [[24, 9], [27, 4]]) { p.oval(x, y + 1, 2.4, 3, aim ? HOT : V); p.rect(x, y, 2, 2, aim ? W : RED); } p.oval(9, 17, 3, 3, V); p.rect(8, 16, 2, 2, aim ? W : HOT); return p.outline(OUT);
}
function medic(f: number, mend: boolean) {
  const p = new Px(28, 24), c = 0xeaf4f4, lo = 0x9ab4bc, g = 0x2fc47a, y = 3;
  for (const s of [-1, 1]) { const a = f ? 7 : 5; p.rect(14 + s * 9 - a / 2, y, a, 1, 0xc8d4e8); p.rect(14 + s * 9, y + 1, 1, 4, K); } p.rect(5, y + 4, 18, 1, K);
  p.oval(14, y + 10, 7, 6.5, c, W, lo); p.rect(12, y + 6, 4, 10, g); p.rect(9, y + 9, 10, 4, g); p.rect(12, y + 6, 1, 10, 0x9affc8); p.rect(17, y + 8, 5, 3, V); p.rect(19, y + 8, 2, 2, mend ? W : 0x6ff2a0);
  p.line(9, y + 15, 6, y + 18, K, 1); p.line(18, y + 15, 21, y + 18, K, 1); if (mend) { p.rect(20, y + 17, 3, 3, 0x9affc8); p.rect(5, y + 17, 3, 3, 0x9affc8); } return p.outline(OUT);
}
function jetter(f: number, aim: boolean) {
  const p = new Px(34, 34), c = 0xf08a2c, hi = 0xffd48a, lo = 0x9c4422;
  // Twin jets on its back
  p.rect(5, 9, 6, 11, K); p.rect(5, 9, 6, 1, G); p.rect(5, 9, 1, 11, G); p.rect(6, 20, 4, 2, D); for (let i = 0; i < (f ? 9 : 6); i++) { const w = 2.6 * (1 - i / 10); p.rect(8 - w, 22 + i, w * 2, 1, i < 2 ? W : i < 5 ? HOT : 0xff7a2c); }
  p.line(13, 20, 11, 27, lo, 2); p.line(17, 20, 16, 26, c, 2); p.rect(10, 27, 4, 2, K); p.rect(15, 26, 4, 2, G); p.rect(10, 12, 11, 9, c); p.rect(10, 12, 11, 1, hi); p.rect(10, 18, 11, 3, lo); p.rect(13, 14, 5, 3, HOT);
  p.oval(16, 7, 6.5, 5.5, c, hi, lo); p.rect(15, 5, 8, 4, V); p.rect(17, 6, 5, 2, aim ? W : 0x7af7ff); p.rect(11, 1, 1, 4, K); p.rect(10, 0, 3, 2, RED);
  p.rect(17, 14, 9, 3, G); p.rect(17, 16, 8, 1, K); p.rect(25, 13, 3, 5, aim ? HOT : K); return p.outline(OUT);
}
function stalker(m: 'idle' | 'aim' | 'go' | 'stun', f: number) {
  const p = new Px(40, 30), c = 0x3f6f86, hi = 0xa8f0e8, lo = 0x1c3850, e = m === 'stun' ? 0x5a6480 : 0xff4ad0, l = m === 'go' ? 4 : 0, y = m === 'aim' ? 4 : m === 'stun' ? 5 : 0;
  if (m === 'go') { p.line(16, 19, 6 + f * 2, 25, lo, 2); p.line(19, 19, 28 - f * 3, 25, c, 2); } else { p.line(16, 19 + y, 12, 25, lo, 2); p.line(20, 19 + y, 23, 25, c, 2); } p.rect(m === 'go' ? 4 + f * 2 : 10, 25, 5, 2, G); p.rect(m === 'go' ? 26 - f * 3 : 21, 25, 5, 2, G);
  p.rect(14 + l / 2, 11 + y, 9, 9, c); p.rect(14 + l / 2, 11 + y, 9, 1, hi); p.rect(14 + l / 2, 17 + y, 9, 3, lo); p.rect(16 + l / 2, 13 + y, 4, 1, e);
  // A narrow head, and a blade on each arm
  const hx = 13 + l, hy = 3 + y + (m === 'stun' ? 2 : 0); for (let i = 0; i < 8; i++) p.rect(hx + (i < 3 ? 3 - i : 0), hy + i, 11 - (i < 3 ? 3 - i : 0) - (i > 5 ? i - 5 : 0), 1, i < 1 ? hi : i > 5 ? lo : c); p.rect(hx + 5, hy + 3, 7, 2, V); p.rect(hx + 7, hy + 3, 4, 2, e);
  const ax = 21 + l / 2, ay = 14 + y, bx = m === 'go' ? 37 : m === 'aim' ? 15 : 28, by = m === 'go' ? 14 : m === 'aim' ? 1 : m === 'stun' ? 25 : 21; p.line(ax, ay, bx, by, W, 2); p.line(ax, ay + 2, bx, by + 1, 0x7ad8e8, 1); p.rect(ax - 2, ay - 1, 4, 4, G); return p.outline(OUT);
}

type GatePose = 'stand' | 'arm' | 'rev' | 'hover' | 'slam' | 'open';
/** The Gatekeeper: a walking gate with a cannon on each side. ph 1 to 3 shows how much is left of it. */
function gate(m: GatePose, f: number, ph: number) {
  const p = new Px(120, 96), S = { h: 0xd8dcf0, c: 0x8088a8, b: 0x4c5276, a: 0x292c4a }, R = { h: 0xff9a7a, c: 0xc43c3c, b: 0x7a2038 }, cx = 60, air = m === 'hover' || m === 'slam', y = (m === 'open' ? 36 : 32) + (m === 'stand' ? f : 0), eye = m === 'open' ? 0x4a5070 : ph === 3 ? RED : ph === 2 ? 0xff9a3c : 0x7af7ff;
  // Tracks on the ground, jets in the air
  if (!air) for (const s of [-1, 1]) { p.oval(cx + s * 27, 86, 8, 7, D); p.oval(cx + s * 11, 86, 8, 7, D); p.rect(cx + s * 19 - 9, 79, 18, 14, D); for (let i = 0; i < 6; i++) { const x = (i * 6 + f * 3) % 32; p.rect(cx + s * 19 - 16 + x, 78, 3, 2, K); p.rect(cx + s * 19 - 16 + x, 92, 3, 2, K); } for (const q of [-8, 1, 9]) p.oval(cx + s * 19 + q, 86, 4, 4, K, G, OUT); }
  else for (const s of [-1, 1]) { p.rect(cx + s * 17 - 7, 77, 14, 7, K); p.rect(cx + s * 17 - 7, 77, 14, 1, G); p.rect(cx + s * 17 - 5, 84, 10, 2, D); if (m === 'hover') for (let i = 0; i < 9; i++) { const w = (6 - i * 0.55) * (f ? 1 : 0.8); p.rect(cx + s * 17 - w, 86 + i, w * 2, 1, i < 2 ? W : i < 5 ? HOT : 0xff7a2c); } }
  // Body: two heavy doors that meet in the middle
  const T = y, B = 80; p.rect(cx - 26, T, 52, B - T, S.c); p.rect(cx - 26, T, 52, 3, S.h); p.rect(cx - 26, T, 3, B - T, S.h); p.rect(cx + 22, T + 3, 4, B - T - 3, S.b); p.rect(cx - 26, B - 5, 52, 5, S.a);
  for (let x = 0; x < 52; x++) for (let j = 0; j < 4; j++) if ((x + j + (m === 'rev' ? f * 4 : 0)) % 8 < 4) p.set(cx - 26 + x, B - 5 + j, HOT);
  if (m === 'open') { p.rect(cx - 15, T + 11, 30, 27, V); p.oval(cx, T + 24, 11, 11, 0x36e6ff, W, 0x1b8fd0); p.oval(cx, T + 24, 5, 5, W); for (const s of [-1, 1]) { p.rect(cx + s * 19 - 4, T + 10, 8, 29, S.b); p.rect(cx + s * 19 - 4, T + 10, 8, 2, S.h); } }
  else { for (const s of [-1, 1]) { const x = s < 0 ? cx - 17 : cx + 1; p.rect(x, T + 12, 16, 26, S.b); p.rect(x, T + 12, 16, 1, S.h); p.rect(x + 2, T + 15, 12, 8, S.a); p.rect(x + 2, T + 26, 12, 9, S.a); p.rect(x + 3, T + 27, 10, 1, S.c); p.rect(x + 3, T + 30, 10, 1, S.c); } p.rect(cx - 1, T + 12, 2, 26, V); p.oval(cx, T + 25, 4, 4, ph === 3 ? RED : HOT, W, 0xb56a1e); }
  // Head: one long eye under a brow
  const hy = T - 15 + (m === 'open' ? 5 : m === 'rev' ? 2 : 0); p.rect(cx - 15, hy, 30, 16, S.c); p.rect(cx - 15, hy, 30, 2, S.h); p.rect(cx - 15, hy + 13, 30, 3, S.b); p.rect(cx - 12, hy + 4, 27, 7, V); const ex = m === 'rev' ? 7 : 4; p.rect(cx - 9 + ex, hy + 5, 16, m === 'open' ? 2 : 5, eye); if (m !== 'open') p.rect(cx - 7 + ex, hy + 6, 5, 2, W); if (ph > 1 && m !== 'open') p.line(cx - 12, hy + 3, cx + 13, hy + 6, S.b, 2);
  p.rect(cx - 20, hy - 1, 4, 9, S.b); p.rect(cx - 20, hy - 5, 4, 4, f ? RED : 0x7a2038); p.rect(cx + 16, hy - 1, 4, 9, S.b); p.rect(cx + 16, hy - 5, 4, 4, f ? 0x7a2038 : RED);
  // Shoulders, and arms that end in cannons: one high, one low
  for (const s of [-1, 1]) {
    const sx = cx + s * 31, dy = m === 'slam' ? -9 : m === 'open' ? 9 : m === 'rev' ? 4 : 0; p.oval(sx, T + 8 + dy / 2, 10, 9, R.c, R.h, R.b); p.rect(sx - 6, T + 7 + dy / 2, 12, 2, R.b); p.line(sx + s * 2 - 3, T + 14 + dy, sx + s * 5 - 3, T + 24 + dy, S.b, 7);
    const front = s > 0, gy = m === 'arm' ? (front ? T + 20 : T + 24) : T + 25 + dy, L = m === 'arm' && front ? 20 : 11, gx = front ? sx - 1 : sx - L + 1; p.rect(gx, gy, L, 11, S.c); p.rect(gx, gy, L, 2, S.h); p.rect(gx, gy + 9, L, 2, S.a); p.rect(front ? gx + L : gx - 3, gy - 1, 3, 13, m === 'arm' && front ? HOT : S.b);
  }
  if (m === 'arm') { p.rect(cx + 24, 76, 24, 9, S.c); p.rect(cx + 24, 76, 24, 2, S.h); p.rect(cx + 24, 83, 24, 2, S.a); p.rect(cx + 48, 75, 3, 11, HOT); }
  // Damage
  if (ph > 1) { for (const [a, b, c, d] of [[-24, 5, -15, 12], [-15, 12, -21, 22], [20, 30, 12, 40]]) p.line(cx + a, T + b, cx + c, T + d, V); p.rect(cx - 25, T + 28, 6, 7, S.a); p.rect(cx - 24, T + 29, 3, 3, 0xff9a3c); }
  if (ph > 2) { for (const [a, b, c, d] of [[24, 4, 16, 12], [16, 12, 22, 20], [-6, 0, -2, 11], [-24, 38, -12, 44]]) p.line(cx + a, T + b, cx + c, T + d, RED); p.rect(cx + 15, T + 1, 9, 5, S.a); p.rect(cx + 17, T + 2, 4, 2, RED); p.clr(cx - 26, T).clr(cx - 25, T).clr(cx - 26, T + 1); }
  return p.outline(OUT);
}
/** The rocket, whole. The base sprite in 4-9 is its lower half, drawn larger. */
function rocket(lit: boolean) {
  const p = new Px(76, 170), c = 0xe4e6f0, hi = W, lo = 0x9a9fb8, cx = 38, R = 0xd8413a;
  for (let y = 0; y < 140; y++) { const w = y < 44 ? 15 * Math.pow((y + 1) / 45, 0.6) : y > 116 ? 15 - (y - 116) * 0.12 : 15; for (let x = -w; x < w; x++) { const u = x / w; p.set(cx + x, 6 + y, y < 26 ? (u < -0.35 ? 0xff9a7a : u > 0.4 ? 0x8c2036 : R) : u < -0.5 ? hi : u > 0.45 ? lo : c); } }
  p.rect(cx - 1, 0, 2, 8, G); for (const y of [32, 74, 116]) { p.rect(cx - 15, 6 + y, 30, 3, 0x4c5276); p.rect(cx - 15, 6 + y, 30, 1, G); } p.rect(cx - 15, 98, 30, 8, R); p.rect(cx - 15, 98, 10, 8, 0xff7a5a); p.rect(cx + 8, 98, 7, 8, 0x8c2036);
  // One round window
  p.oval(cx, 58, 8, 8, 0x4c5276, G, D); p.oval(cx, 58, 5.5, 5.5, lit ? 0xffe9a0 : 0x2a4a78, lit ? W : 0x7ab8e8, lit ? 0xf2ac32 : 0x16284a);
  for (const y of [44, 72, 88, 112, 130]) for (const x of [-11, -4, 4, 11]) p.set(cx + x, y, lo);
  for (const s of [-1, 1]) for (let y = 0; y < 48; y++) { const w = Math.min(20, y * 0.62); for (let x = 0; x < w; x++) p.set(cx + s * (14 + x) - (s < 0 ? 1 : 0), 106 + y, x > w - 3 ? (s < 0 ? 0xff9a7a : 0x7a1830) : s < 0 ? R : 0xa82c34); }
  p.rect(cx - 10, 145, 20, 5, 0x4c5276); for (let y = 0; y < 9; y++) { const w = 7 + y * 0.6; p.rect(cx - w, 150 + y, w * 2, 1, y < 1 ? G : K); p.rect(cx - w, 150 + y, 3, 1, G); } p.rect(cx - 3, 108, 6, 34, R); return p.outline(OUT);
}

export function siteSprites(o: Record<string, Px>) {
  for (const f of [0, 1, 2]) o['elite' + f] = elite(f, 'walk'); o.eliteAim = elite(1, 'aim'); o.eliteAir = elite(0, 'air'); o.launcher0 = launcher(false); o.launcherAim = launcher(true);
  for (const f of [0, 1]) { o['medic' + f] = medic(f, false); o['medicMend' + f] = medic(f, true); o['jetter' + f] = jetter(f, false); o['jetterAim' + f] = jetter(f, true); o['stalkerGo' + f] = stalker('go', f); } o.stalker0 = stalker('idle', 0); o.stalkerAim = stalker('aim', 0); o.stalkerStun = stalker('stun', 0);
  for (const ph of [1, 2, 3]) for (const f of [0, 1]) for (const m of ['stand', 'arm', 'rev', 'hover', 'slam', 'open'] as const) o[`gate_${m}${f}_${ph}`] = gate(m, f, ph);
  const bit = (w: number, h: number, c: number, hi: number) => { const p = new Px(w, h); p.rect(1, 1, w - 2, h - 2, c); p.rect(1, 1, w - 2, 1, hi); return p.outline(OUT); };
  for (const [k, c, hi] of [['elite', 0x3c4058, 0xf2b83c], ['launcher', 0x6f86a8, 0xd4e4f8], ['medic', 0xeaf4f4, W], ['jetter', 0xf08a2c, 0xffd48a], ['stalker', 0x3f6f86, 0xa8f0e8], ['gate', 0x8088a8, 0xd8dcf0]] as const) { const b = k === 'gate'; o[k + '_g0'] = bit(b ? 14 : 9, b ? 10 : 8, c, hi); o[k + '_g1'] = bit(b ? 11 : 8, b ? 9 : 6, b ? 0xc43c3c : K, b ? 0xff9a7a : G); }
  // Shots
  { const p = new Px(20, 11); p.rect(3, 3, 11, 5, 0xe4e6f0); p.rect(3, 3, 11, 1, W); p.rect(3, 7, 11, 1, 0x9a9fb8); p.rect(14, 3, 2, 5, RED); p.rect(16, 4, 2, 3, RED); p.rect(2, 1, 4, 2, RED); p.rect(2, 8, 4, 2, 0x8c2036); p.rect(7, 4, 2, 3, HOT); o.missile = p.outline(OUT); }
  for (const f of [0, 1]) { const p = new Px(26, 14); p.oval(14, 7, 9, 4.4, 0xff4a8a, 0xffc0e0, 0xa01c6a); p.oval(16, 7, 5, 2.2, W); p.rect(1 + f * 2, 6, 7, 2, 0xff4a8a, 160); o['bolt' + f] = p.outline(0x4a1030); }
  // A laser's housing; it hangs from the roof and stands on the floor
  for (const f of [0, 1]) { const p = new Px(16, 12); p.rect(2, 0, 12, 5, K); p.rect(2, 0, 12, 1, G); p.rect(4, 5, 8, 4, 0x6d7494); p.rect(4, 5, 2, 4, 0xc3cbe2); p.rect(6, 9, 4, 2, f ? W : 0x7a2038); p.rect(11, 2, 2, 2, f ? RED : 0x7a2038); o['emit' + f] = p.outline(OUT); }
  { const p = new Px(16, 16); p.rect(0, 0, 16, 16, 0x6d7494); p.rect(0, 0, 3, 16, 0xc3cbe2); p.rect(13, 0, 3, 16, 0x343a58); p.rect(3, 0, 10, 16, 0x575e80); for (let y = 0; y < 16; y++) for (let x = 5; x < 11; x++) p.set(x, y, (x + y) % 8 < 4 ? HOT : V); p.rect(3, 15, 10, 1, 0x343a58); p.rect(1, 3, 1, 2, D); p.rect(1, 11, 1, 2, D); o.door = p; o.doorEnd = new Px(16, 16).blit(p, 0, 0).rect(0, 12, 16, 4, 0x343a58).rect(0, 12, 16, 1, W); }
  // The switch that opens it: a target, red while shut
  for (const f of [0, 1]) { const p = new Px(20, 20), c = f ? 0x37cf7a : 0xe23a3e, hi = f ? 0xd8ffe8 : 0xffc0b0, lo = f ? 0x1c8a58 : 0x8c1c30; p.oval(10, 10, 8.5, 8.5, K, G, D); p.oval(10, 10, 6, 6, c, hi, lo); p.oval(10, 10, 3, 3, W); p.oval(10, 10, 1.4, 1.4, c); o['switch' + f] = p.outline(OUT); }
  // Live floor: grey plates that spark when the current comes
  for (const f of [0, 1, 2, 3]) { const p = new Px(16, 9); p.rect(0, 0, 16, 7, [0x5a6284, 0xc8862c, 0x3f8fe0, 0x6fb8ff][f]); p.rect(0, 0, 16, 1, [0xaab2d0, 0xffe08a, W, W][f]); p.rect(0, 6, 16, 1, D); for (const x of [2, 7, 12]) p.rect(x, 2, 2, 4, [0x343a58, 0x8c4a1c, 0xd8f8ff, W][f]); o['live' + f] = p; }
  for (const f of [0, 1, 2]) { const p = new Px(16, 16), r = rng(f * 7 + 1); let y = 11; for (let x = 0; x < 16; x++) { y += r() * 6 - 3.2; y = Math.max(2, Math.min(14, y)); p.rect(x, y, 1, 2, r() < 0.5 ? W : 0x9ff6ff); } for (let k = 0; k < 2; k++) p.line(r() * 14, 15, r() * 14, 3 + r() * 6, 0x6fd8ff); o['spark' + f] = p; }
  // Engine: a great bell, and its fire in 32-pixel pieces
  { const p = new Px(44, 92); for (let x = 0; x < 40; x++) { const h = 20 + Math.pow(x / 40, 0.6) * 24; for (let y = -h; y < h; y++) p.set(2 + x, 46 + y, y < -h + 3 ? 0xd8dcf0 : y < -h * 0.3 ? 0x9aa2bd : y > h * 0.5 ? 0x343a58 : 0x6d7494); if (x % 9 === 0) for (let y = -h; y < h; y++) p.set(2 + x, 46 + y, 0x4b4f6b); } p.oval(41, 46, 4, 40, V); p.oval(42, 46, 2.5, 33, 0x5a2a3c); o.nozzle = p.outline(OUT); }
  for (const f of [0, 1, 2]) { const p = new Px(32, 80), r = rng(f * 5 + 3); for (let x = 0; x < 32; x++) { const n = Math.sin((x + f * 11) / 32 * Math.PI * 2) * 3 + Math.sin((x + f * 21) / 32 * Math.PI * 4) * 2; for (let y = 0; y < 80; y++) { const u = Math.abs(y - 40 + n * 0.4) / (38 + n * 0.5); if (u > 1) continue; const q = u + (r() - 0.5) * 0.14; p.set(x, y, q < 0.3 ? W : q < 0.52 ? 0xfff0a0 : q < 0.75 ? 0xffb43c : 0xff6a2c, q < 0.75 ? 245 : 200); } } o['blast' + f] = p; const e = new Px(40, 80); for (let x = 0; x < 40; x++) { const h = 38 * Math.sqrt(Math.max(0, 1 - (x / (32 + f * 4)) ** 2)); for (let y = -h; y < h; y++) { const q = Math.abs(y) / 38 + x / 50 + (r() - 0.5) * 0.2; p.w; e.set(x, 40 + y, q < 0.35 ? W : q < 0.6 ? 0xfff0a0 : q < 0.85 ? 0xffb43c : 0xff6a2c, 235); } } o['blastEnd' + f] = e; }
  // Falling cargo and its hatch
  { const p = new Px(32, 32); p.rect(1, 1, 30, 30, 0xc46a2c); p.rect(1, 1, 30, 2, 0xffc08a); p.rect(1, 1, 2, 30, 0xffb070); p.rect(29, 3, 2, 28, 0x7a3a24); p.rect(1, 29, 30, 2, 0x7a3a24); for (const x of [7, 13, 19, 25]) p.rect(x, 4, 1, 24, 0x8c4a28); p.rect(6, 11, 20, 10, 0xf0e4d0); p.rect(8, 13, 9, 2, OUT); p.rect(8, 17, 6, 2, OUT); p.rect(20, 13, 4, 6, RED); for (const [x, y] of [[1, 1], [27, 1], [1, 27], [27, 27]]) p.rect(x, y, 4, 4, G); o.cargo = p.outline(OUT); }
  for (const f of [0, 1]) { const p = new Px(40, 9); p.rect(1, 0, 38, 5, K); p.rect(1, 4, 38, 1, D); for (let x = 1; x < 39; x++) if ((x >> 2) % 2) p.rect(x, 1, 1, 2, HOT); p.rect(17, 5, 6, 3, f ? RED : 0x7a2038); if (f) p.rect(18, 5, 3, 1, W); o['chuteLamp' + f] = p; }
  // Fire that fills the tower
  for (const f of [0, 1, 2, 3]) { const p = new Px(32, 40); for (let x = 0; x < 32; x++) { const a = (x / 32 + f / 4) * Math.PI * 2, h = 17 + Math.sin(a) * 8 + Math.sin(a * 2 + 1 + f) * 6 + Math.sin(a * 5) * 2; for (let y = 0; y < h; y++) { const q = y / h; p.set(x, 39 - y, q < 0.3 ? 0xfff0a0 : q < 0.62 ? 0xffb43c : q < 0.85 ? 0xff6a2c : 0xc42c3c, q > 0.85 ? 200 : 245); } } o['tfire' + f] = p; }
  { const p = new Px(48, 14); p.rect(0, 0, 48, 8, 0x5a5f7d); p.rect(0, 0, 48, 2, 0xc3cbe2); p.rect(0, 7, 48, 2, 0x2b2f48); for (let x = 2; x < 46; x += 6) p.rect(x, 3, 4, 3, 0x20243c); for (const [a, b, c, d] of [[7, 1, 11, 7], [28, 1, 24, 8], [39, 2, 42, 7]]) p.line(a, b, c, d, 0xb5663a); for (const x of [3, 21, 41]) p.rect(x, 9, 3, 3, 0xb5663a); o.grate = p; }
  // Scenery
  { const p = new Px(46, 96); p.rect(21, 22, 4, 73, K); p.rect(21, 22, 1, 73, G); p.rect(14, 91, 18, 4, 0x6d7494); p.rect(14, 91, 18, 1, 0xc3cbe2); for (let y = 34; y < 90; y += 14) p.rect(18, y, 10, 1, G); p.rect(4, 4, 38, 20, D); p.rect(4, 4, 38, 1, G); for (const [x, y] of [[7, 7], [19, 7], [31, 7], [7, 15], [19, 15], [31, 15]]) { p.rect(x, y, 9, 6, 0xfff0b0); p.rect(x + 1, y + 1, 5, 3, W); } o.floodlight = p.outline(OUT); }
  { const p = new Px(66, 42); for (const x of [2, 32, 61]) { p.rect(x, 4, 3, 38, 0x6d7494); p.rect(x, 4, 1, 38, 0xc3cbe2); } for (let y = 9; y < 40; y++) for (let x = 5; x < 61; x++) if ((x + y) % 6 === 0 || (x - y + 60) % 6 === 0) p.set(x, y, 0x7f86a8, 190); p.rect(2, 8, 62, 1, G); for (let x = 3; x < 63; x += 4) { p.set(x, 5, G).set(x + 1, 4, G).set(x + 2, 5, G).set(x + 1, 6, G); } p.rect(24, 17, 18, 12, HOT); p.rect(25, 18, 16, 10, 0xffe9a0); p.map(29, 19, ['..kkkk..', '.kkkkkk.', '.k.kk.k.', '.kkkkkk.', '..k.kk..', '..kkkk..'], { k: OUT }); o.fence = p; }
  for (const f of [0, 1]) { const p = new Px(44, 30); p.rect(20, 0, 4, 5, K); p.rect(2, 4, 40, 25, 0x3b3f5c); p.rect(2, 4, 40, 1, G); p.rect(5, 7, 34, 18, 0x0e1c2c); p.rect(5, 7, 34, 1, 0x1c3a50); p.line(14, 22, 14, 13, 0x7af7ff); p.line(13, 14, 15, 14, 0x7af7ff); for (let i = 0; i < 9; i++) p.set(17 + i * 2, 21 - Math.round(i * i * 0.13), 0x6ff2a0); p.rect(27, 9, 10, 4, f ? RED : 0x7a2038); p.rect(7, 10, 5, 1, 0x4aa8c8); p.rect(7, 12, 3, 1, 0x4aa8c8); p.rect(7, 27, 4, 1, 0x7dff9a); o['monitor' + f] = p.outline(OUT); }
  { const p = new Px(36, 44); p.rect(1, 2, 34, 42, 0x4b5070); p.rect(1, 2, 34, 2, G); p.rect(5, 7, 26, 37, 0x343a58); p.oval(18, 24, 11, 14, 0x575e80, 0x9aa2bd, 0x2b2f48); p.oval(18, 24, 5, 5, D); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; p.line(18, 24, 18 + Math.cos(a) * 7, 24 + Math.sin(a) * 7, G); } p.oval(18, 24, 2, 2, RED); o.hatch = p.outline(OUT); }
  { const p = new Px(58, 70); p.oval(29, 14, 25, 12, 0xc8ccdc, W, 0x8a90ac); p.rect(4, 14, 50, 48, 0xc8ccdc); p.rect(4, 14, 7, 48, W); p.rect(41, 14, 13, 48, 0x8a90ac); p.oval(29, 61, 25, 6, 0x8a90ac); for (const y of [26, 50]) p.rect(4, y, 50, 2, 0x8a90ac); p.rect(4, 32, 50, 12, RED); p.rect(4, 32, 7, 12, 0xffa08a); p.rect(41, 32, 13, 12, 0x8c2036); p.rect(18, 35, 20, 6, 0xfff0e0); p.rect(20, 37, 16, 2, RED); for (const x of [10, 44]) p.rect(x, 62, 5, 8, K); p.rect(26, 0, 6, 4, G); o.tank = p.outline(OUT); }
  { const p = new Px(56, 34); for (const [y, c, hi, lo] of [[6, 0xd8a03c, 0xffe9a0, 0x8c5a24], [15, 0x6d7494, 0xc3cbe2, 0x343a58], [24, 0xc43c3c, 0xff9a7a, 0x7a2038]] as const) { p.rect(1, y, 54, 6, c); p.rect(1, y, 54, 1, hi); p.rect(1, y + 5, 54, 1, lo); for (const x of [9, 34]) { p.rect(x, y - 1, 4, 8, c); p.rect(x, y - 1, 1, 8, hi); } } p.rect(22, 0, 3, 34, K); p.rect(48, 0, 3, 34, K); p.oval(35, 9, 4, 4, RED, 0xffa08a, 0x7a2038); o.pipes = p.outline(OUT); }
  { const p = new Px(16, 18); for (let y = 0; y < 14; y++) { const w = 1 + y * 0.36; p.rect(8 - w, 1 + y, w * 2, 1, y > 4 && y < 8 ? W : 0xff7a2c); p.rect(8 - w, 1 + y, 1, 1, 0xffc08a); } p.rect(1, 15, 14, 2, 0xc44a1c); o.cone = p.outline(OUT); }
  { const p = new Px(20, 26); p.rect(2, 2, 16, 23, 0x3f8f8a); p.rect(2, 2, 4, 23, 0x8ad8cc); p.rect(14, 2, 4, 23, 0x24605f); for (const y of [2, 9, 17, 24]) p.rect(1, y, 18, 1, 0x24605f); p.rect(6, 11, 7, 5, HOT); p.rect(9, 12, 1, 3, OUT); o.drum = p.outline(OUT); }
  { const p = new Px(14, 24); p.rect(3, 3, 8, 20, HOT); p.rect(3, 3, 2, 20, 0xfff0b0); p.rect(9, 3, 2, 20, 0xb87a1e); for (const y of [6, 13]) p.rect(3, y, 8, 3, OUT); p.oval(7, 3, 4, 2, 0xffe08a); p.rect(1, 22, 12, 2, K); o.bollard = p.outline(OUT); }
  { const p = new Px(26, 30); p.rect(2, 2, 22, 26, 0x3b3f5c); p.rect(2, 2, 22, 1, G); o.lift0 = p.outline(OUT); }
  o.rocket0 = rocket(false); o.rocket1 = rocket(true);
  // The foot of the rocket, close up, with the way in
  { const p = new Px(190, 260), c = 0xe4e6f0, cx = 95; for (let y = 0; y < 206; y++) for (let x = -46; x < 46; x++) p.set(cx + x, y, x < -26 ? W : x > 24 ? (dither(x + 60, y) < (x - 24) / 22 ? 0x7c829e : 0x9a9fb8) : c); for (const y of [0, 96, 190]) { p.rect(cx - 46, y, 92, 7, 0x4c5276); p.rect(cx - 46, y, 92, 2, G); } p.rect(cx - 46, 62, 92, 20, 0xd8413a); p.rect(cx - 46, 62, 22, 20, 0xff7a5a); p.rect(cx + 24, 62, 22, 20, 0x8c2036); for (let y = 14; y < 190; y += 16) for (const x of [-38, -14, 14, 38]) p.rect(cx + x, y, 2, 2, 0x9a9fb8);
    for (const s of [-1, 1]) for (let y = 0; y < 150; y++) { const w = Math.min(46, y * 0.5); for (let x = 0; x < w; x++) p.set(cx + s * (45 + x) - (s < 0 ? 1 : 0), 92 + y, x > w - 5 ? (s < 0 ? 0xff9a7a : 0x7a1830) : s < 0 ? 0xd8413a : 0xa82c34); } p.rect(cx - 30, 206, 60, 10, 0x4c5276); for (let y = 0; y < 42; y++) { const w = 24 + y * 0.42; for (let x = -w; x < w; x++) p.set(cx + x, 216 + y, y % 9 === 0 ? K : x < -w * 0.5 ? G : x > w * 0.4 ? 0x343a58 : 0x6d7494); } o.rocketfoot = p.outline(OUT); }
}

const wv = (x: number, w: number, s: number, oct: number[]) => oct.reduce((n, k, i) => n + Math.sin(x / w * Math.PI * 2 * k + s * (i + 1) * 1.7) / (i + 1), 0);
/** Backdrops. pad: a launch field at dusk, with the rocket waiting. bunker: tanks and pipes behind glass. tower: clouds below, and other towers. */
export function siteLand(kind: 'pad' | 'apron' | 'bunker' | 'tower', layer: 0 | 1 | 2, p: Px, base: number, hi: number, lo: number, lamp: number): Px {
  const { w, h } = p, r = rng(layer * 19 + (kind === 'apron' ? 3 : kind.length) * 3), px = (x: number, y: number, c: number) => p.set(((Math.round(x) % w) + w) % w, Math.round(y), c), box = (x: number, y: number, a: number, b: number, c: number) => { for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) px(x + i, y + j, c); };
  const bar = (x0: number, y0: number, x1: number, y1: number, c: number, t = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) box(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, t, t, c); };
  const lattice = (x: number, y0: number, y1: number, a: number, c: number, cl: number, step = 14) => { box(x, y0, 3, y1 - y0, c); box(x + a, y0, 3, y1 - y0, c); box(x, y0, 1, y1 - y0, cl); for (let y = y0; y < y1; y += step) { box(x, y, a, 2, c); bar(x + 1, y, x + a, y + step, c); bar(x + a, y, x + 1, y + step, c); } };
  const lights = (x: number, y: number, a: number, b: number, k: number) => { for (let j = 4; j < b - 4; j += 7) for (let i = 3; i < a - 3; i += 6) if (r() < k) box(x + i, y + j, 2, 2, r() < 0.8 ? lamp : RED); };
  if (kind === 'bunker') {
    if (layer === 0) { for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) { const s = x % 64, m = y % 54; if (s < 5 || m < 4) px(x, y, s < 1 || m < 1 ? hi : lo); else if (y > 210) px(x, y, base); } for (let i = 0; i < 8; i++) { const x = i * 64 + 18; if (r() < 0.6) { box(x, 60 + (i % 3) * 54, 34, 20, lo); lights(x, 60 + (i % 3) * 54, 34, 20, 0.55); } } }
    if (layer === 1) { for (const [x, a, y0] of [[24, 58, 120], [190, 74, 92], [356, 52, 138]]) { for (let y = y0; y < h; y++) for (let k = 0; k < a; k++) { const top = y - y0 < 14 && Math.abs(k - a / 2) > a / 2 * Math.sqrt(1 - ((14 - (y - y0)) / 14) ** 2); if (!top) px(x + k, y, k < 5 ? hi : k > a * 0.72 ? lo : base); } box(x, y0 + 40, a, 3, lo); box(x, y0 + 84, a, 3, lo); box(x + 8, y0 + 50, 4, 24, lamp); } for (const y of [36, 50]) { box(0, y, w, 7, base); box(0, y, w, 1, hi); box(0, y + 6, w, 1, lo); for (let x = 20; x < w; x += 90) box(x, y - 2, 6, 11, hi); } for (const x of [120, 300, 452]) { box(x, 43, 8, 230, base); box(x, 43, 2, 230, hi); box(x + 6, 43, 2, 230, lo); } }
    if (layer === 2) { box(0, 0, w, 16, base); box(0, 15, w, 2, lo); for (const x of [60, 316]) lattice(x, 16, h, 30, base, hi, 24); for (let x = 0; x < w; x++) { const y = 26 + Math.abs(Math.sin(x / w * Math.PI * 3)) * 16; box(x, y, 1, 3, base); } box(0, h - 26, w, 26, base); box(0, h - 26, w, 2, hi); for (let x = 0; x < w; x += 12) box(x, h - 40, 2, 14, base); box(0, h - 42, w, 2, hi); }
    return p;
  }
  if (kind === 'tower') {
    // Clouds seen from above, with the tops of things sticking out
    const top = (x: number) => h - [74, 48, 18][layer] - Math.abs(wv(x, w, layer + 2, [[2, 5, 9], [3, 7, 13], [2, 6, 11]][layer])) * [12, 14, 9][layer];
    if (layer === 0) for (let i = 0; i < 9; i++) { const x = (i + r() * 0.6) * w / 9, b = 30 + r() * 60, a = 8 + r() * 10; box(x, top(x) - b, a, b + 30, base); box(x, top(x) - b, 1, b, hi); lights(x, top(x) - b, a, b, 0.25); box(x + a / 2, top(x) - b - 9, 1, 9, base); px(x + a / 2, top(x) - b - 10, RED); }
    if (layer === 1) for (const x of [70, 330]) { lattice(x, 34, h, 26, base, hi, 18); box(x - 10, 60, 46, 4, base); box(x - 10, 132, 46, 4, base); box(x + 12, 14, 2, 20, base); box(x + 11, 12, 4, 3, RED); lights(x - 8, 64, 42, 12, 0.5); }
    if (layer === 2) for (const x of [200, 440]) { bar(x, 0, x + 60, h, base, 2); bar(x + 14, 0, x + 74, h, base); }
    for (let x = 0; x < w; x++) { const y0 = Math.floor(top(x)); for (let y = y0; y < h; y++) p.set(x, y, y < y0 + 3 ? hi : y < y0 + 12 && dither(x, y) > (y - y0) / 12 ? mix(base, hi, 0.45) : y > y0 + 34 && dither(x, y) < (y - y0 - 34) / 50 ? lo : base); }
    return p;
  }
  const top = (x: number) => h - [70, 46, 18][layer] - wv(x, w, layer + 1, [1, 3, 7]) * [3, 2, 2][layer];
  if (layer === 0) {
    // The rocket on its pad, lit from below, and beams that sweep the haze
    for (const [x, a] of [[250, -0.32], [306, 0.3], [90, 0.5], [430, -0.45]]) for (let y = 0; y < 190; y++) { const q = 2 + y * 0.09; for (let k = -q; k < q; k++) if (dither(Math.round(k + 90), y) < 0.34 * (1 - y / 190)) px(x + a * y + k, h - 74 - y, mix(base, lamp, 0.5)); }
    const x = 278, y0 = h - 74; if (kind === 'pad') { for (let y = 0; y < 128; y++) { const a = y < 26 ? 8 * Math.pow((y + 1) / 27, 0.6) : 8; box(x - a, y0 - 128 + y, a * 2, 1, y < 18 ? 0xb8504a : mix(base, W, 0.55)); box(x - a, y0 - 128 + y, 3, 1, mix(base, W, 0.8)); } for (const s of [-1, 1]) for (let y = 0; y < 34; y++) box(s > 0 ? x + 8 : x - 8 - y * 0.34, y0 - 34 + y, y * 0.34, 1, 0x9c3c46); lattice(x + 22, y0 - 138, y0 + 8, 13, base, hi, 12); for (const y of [30, 62, 96]) box(x + 8, y0 - y - 20, 15, 2, base); box(x + 28, y0 - 150, 1, 12, base); px(x + 28, y0 - 151, RED); }
    for (let i = 0; i < 12; i++) { const bx = (i + r() * 0.5) * w / 12, b = 10 + r() * 24, a = 16 + r() * 22; if (kind === 'pad' && Math.abs(bx + a / 2 - x) < 46) continue; box(bx, y0 - b + 6, a, b + 12, base); box(bx, y0 - b + 6, a, 1, hi); lights(bx, y0 - b + 6, a, b, 0.4); }
  }
  if (layer === 1) {
    for (const [x, a, b] of [[20, 74, 44], [166, 60, 62], [372, 92, 50]]) { const y = top(x) - b; for (let k = 0; k < a; k++) { const c = 10 * Math.sin(k / a * Math.PI); box(x + k, y - c, 1, b + c + 20, k < 3 ? hi : k > a - 8 ? lo : base); box(x + k, y - c, 1, 2, hi); } box(x + a * 0.3, y + b * 0.42, a * 0.4, b * 0.6 + 8, lo); lights(x + 4, y + 4, a - 8, 16, 0.5); }
    for (const x of [122, 312, 492]) { box(x, top(x) - 88, 3, 96, base); box(x, top(x) - 88, 1, 96, hi); box(x - 11, top(x) - 98, 25, 12, base); for (const k of [-9, -1, 7]) box(x + k, top(x) - 95, 6, 6, lamp); }
    const dx = 262, dy = top(262) - 50; for (let a = -17; a <= 17; a++) { const q = 11 * (1 - (a / 17) ** 2); box(dx + a, dy + a * 0.55, 1, q + 2, a < 0 ? hi : base); } bar(dx, dy + 9, dx + 5, top(262) + 6, base, 4); bar(dx, dy + 2, dx + 12, dy - 12, base);
  }
  for (let x = 0; x < w; x++) { const y0 = Math.floor(top(x)); for (let y = y0; y < h; y++) p.set(x, y, y < y0 + 2 ? hi : y > y0 + 20 && dither(x, y) < (y - y0 - 20) / 50 ? lo : base); }
  if (layer === 2) for (let i = 0; i < 7; i++) { const x = (i + r() * 0.4) * w / 7, y = top(x); if (i % 3 === 0) { for (const k of [0, 34, 68]) box(x + k, y - 30, 2, 34, base); for (let k = 0; k < 68; k++) for (let j = 0; j < 26; j++) if ((k + j) % 7 === 0 || (k - j + 70) % 7 === 0) px(x + k, y - 28 + j, base); box(x, y - 30, 70, 1, hi); } else if (i % 3 === 1) { box(x, y - 16, 46, 20, base); box(x + 32, y - 24, 14, 12, base); box(x, y - 16, 32, 1, hi); box(x + 38, y - 21, 6, 6, lo); for (const k of [8, 36]) for (let q = 0; q < 18; q++) box(x + k + Math.cos(q * 0.35) * 4, y + 2 + Math.sin(q * 0.35) * 4, 2, 2, lo); } else { box(x, y - 24, 3, 28, base); box(x - 4, y - 28, 11, 6, base); box(x - 2, y - 26, 7, 3, lamp); } }
  return p;
}
