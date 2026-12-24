import { Px, type Pal } from './px.ts';
const OUT = 0x14121f, G = 0x8c93ad, K = 0x4b4f6b, D = 0x2c2f48, V = 0x1b1428, EYE = 0xffd23e, RED = 0xff5a3c, W = 0xffffff;

function bat(up: boolean, mad: boolean) {
  const p = new Px(32, 22), c = 0x4fb0a8, hi = 0xb8f4e4, lo = 0x23606e;
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const x = 16 + s * (6 + i), y = up ? 9 - Math.round(i * 0.7) : 10 + Math.round(i * 0.55), h = 6 - Math.floor(i * 0.45) - (i % 3 === 2 ? 1 : 0); p.rect(x, y, 1, h, i % 3 === 2 ? K : lo); p.set(x, y, G); }
  p.oval(16, 11, 6, 5.5, c, hi, lo); p.rect(11, 4, 2, 4, c); p.rect(19, 4, 2, 4, c); p.rect(12, 9, 9, 4, V); p.rect(13, 10, 2, 2, mad ? RED : EYE); p.rect(18, 10, 2, 2, mad ? RED : EYE); p.rect(14, 15, 1, 2, W); p.rect(17, 15, 1, 2, W);
  return p.outline(OUT);
}
function mortar(aim: boolean) {
  const p = new Px(28, 26), c = 0x7f8f4a, hi = 0xd2dc8a, lo = 0x4a5a30;
  p.rect(5, 19, 17, 5, K); for (let i = 0; i < 4; i++) p.rect(7 + i * 4, 20, 2, 3, G); p.rect(5, 19, 17, 1, G);
  p.line(13, 14, 19, 5, lo, 6); p.line(13, 13, 18, 5, c, 4); p.line(12, 12, 17, 4, hi, 1); p.rect(16, 2, 7, 3, aim ? EYE : K);
  p.oval(12, 15, 7, 5, c, hi, lo); p.rect(12, 14, 6, 3, V); p.rect(14, 14, 3, 2, aim ? W : RED);
  return p.outline(OUT);
}
function rammer(step: number, mode: 'go' | 'mad' | 'stun') {
  const p = new Px(42, 26), c = 0xc9553a, hi = 0xffa878, lo = 0x7c2a30;
  p.rect(7, 19, 22, 5, D); for (const x of [10, 18, 26]) { p.oval(x, 21, 3, 3, K, G, D); p.rect(x - 1 + step, 20, 1, 2, W); }
  p.rect(8, 8, 20, 11, c); p.rect(8, 8, 20, 2, hi); p.rect(8, 16, 20, 3, lo); p.rect(5, 10, 3, 6, K); p.rect(3, 9, 3, 2, G); p.rect(12, 5, 8, 4, lo); p.rect(12, 5, 8, 1, hi);
  p.rect(18, 10, 8, 5, V); if (mode === 'stun') { p.line(19, 10, 21, 13, EYE); p.line(21, 10, 19, 13, EYE); p.line(23, 10, 25, 13, EYE); p.line(25, 10, 23, 13, EYE); } else { p.rect(20, 11, 2, 3, mode === 'mad' ? W : EYE); p.rect(23, 11, 2, 3, mode === 'mad' ? W : EYE); }
  // plough
  for (let y = 0; y < 17; y++) { const x = 30 + Math.round(Math.abs(y - 6) * -0.25 + (y > 10 ? (y - 10) * 0.9 : 0)); p.rect(x, 7 + y, 4, 1, y < 2 ? W : mode === 'mad' ? 0xffc84a : 0xa9b0c8); p.set(x + 3, 7 + y, 0x666c88); }
  return p.outline(OUT);
}
function spider(aim: boolean) {
  const p = new Px(26, 20), c = 0x8a5cd0, hi = 0xd8bcff, lo = 0x4a2c80;
  for (const s of [-1, 1]) for (const [a, b] of [[-3, -5], [0, -2], [3, 2]]) { p.line(13 + s * 5, 10 + a, 13 + s * 10, 8 + a + b * 0.4, K); p.line(13 + s * 10, 8 + a + b * 0.4, 13 + s * 11, 13 + a, G); }
  p.oval(13, 10, 6, 5.5, c, hi, lo); p.rect(9, 10, 9, 4, V); for (const x of [10, 13, 16]) p.rect(x, 11, 1, 2, aim ? W : RED); p.rect(12, 3, 3, 2, G);
  return p.outline(OUT);
}
function mole() {
  const p = new Px(26, 24), c = 0xb8894a, hi = 0xf0d08a, lo = 0x6e4a2c;
  p.rect(6, 11, 14, 11, c); p.oval(13, 11, 7, 6, c, hi, lo); p.rect(6, 19, 14, 3, lo); p.rect(9, 9, 10, 5, V); p.rect(14, 10, 3, 3, EYE); p.rect(20, 13, 4, 3, G); p.rect(23, 12, 1, 5, K); p.rect(10, 1, 6, 4, G); p.rect(11, 0, 4, 2, W); p.rect(9, 4, 8, 2, K);
  return p.outline(OUT);
}
function splitter(k: 'stand' | 'air', small: boolean) {
  const p = new Px(small ? 18 : 28, small ? 18 : 28), c = 0x3fae7a, hi = 0xb4ffd0, lo = 0x1c6552, m = small ? 9 : 14, r = small ? 5 : 8, y = small ? 8 : (k === 'air' ? 12 : 14);
  for (const s of [-1, 1]) { p.rect(m + s * (r - 2) - 1, y + r - 1, 3, small ? 3 : k === 'air' ? 6 : 4, K); p.rect(m + s * (r - 1) - 2, y + r + (small ? 1 : k === 'air' ? 4 : 2), 4, 2, G); }
  p.oval(m, y, r, r - 0.5, c, hi, lo); if (!small) for (let i = -7; i < 8; i++) p.rect(m, y + i, 1, 1, i % 2 ? OUT : 0xffc84a);
  for (const s of small ? [0] : [-1, 1]) { p.rect(m + s * 4 - 1, y - 2, 3, 4, V); p.rect(m + s * 4, y - 1, 2, 2, EYE); } return p.outline(OUT);
}
export function moreSprites(o: Record<string, Px>, patroller: (step: number, aim: boolean, pal: Pal) => Px) {
  const S: Pal = { h: 0xd8f0ff, c: 0x5a86c8, b: 0x34549a, a: 0x202f64, v: V, e: 0x7af7ff, g: 0xb4bcd4, k: K, w: W, r: 0x7af7ff };
  const armour = (p: Px) => { const q = new Px(p.w, p.h).blit(p, 0, 0); q.rect(16, 17, 6, 1, 0xb4bcd4); q.rect(7, 13, 6, 4, 0xb4bcd4); q.rect(7, 13, 6, 1, W); q.rect(8, 15, 4, 1, 0x34549a); return q; };
  for (const i of [0, 1, 2]) o['guard' + i] = armour(patroller(i, false, S)); o.guardAim = armour(patroller(0, true, S));
  o.bat0 = bat(true, false); o.bat1 = bat(false, false); o.batAim = bat(true, true); o.batDive = bat(false, true);
  o.mortar0 = mortar(false); o.mortarAim = mortar(true); o.rammer0 = rammer(0, 'go'); o.rammer1 = rammer(1, 'go'); o.rammerMad0 = rammer(0, 'mad'); o.rammerMad1 = rammer(1, 'mad'); o.rammerStun = rammer(0, 'stun');
  o.spider0 = spider(false); o.spiderAim = spider(true); o.mole0 = mole(); o.splitter0 = splitter('stand', false); o.splitterAir = splitter('air', false); o.bit0 = splitter('stand', true);
  { const p = new Px(26, 12); for (let x = -11; x <= 11; x++) { const h = Math.round(7 * (1 - x * x / 130) + Math.sin(x * 2.1)); for (let y = 0; y < h; y++) p.set(13 + x, 11 - y, y > h - 3 ? 0xc9a878 : (x + y) % 3 ? 0x7c5c44 : 0x5a4036); } o.moleDig = p.outline(OUT); }
  const bit = (w: number, h: number, c: number, hi: number) => { const p = new Px(w, h); p.rect(1, 1, w - 2, h - 2, c); p.rect(1, 1, w - 2, 1, hi); return p.outline(OUT); };
  for (const [k, c, hi] of [['guard', 0x5a86c8, 0xd8f0ff], ['bat', 0x4fb0a8, 0xb8f4e4], ['mortar', 0x7f8f4a, 0xd2dc8a], ['rammer', 0xc9553a, 0xffa878], ['spider', 0x8a5cd0, 0xd8bcff], ['mole', 0xb8894a, 0xf0d08a], ['splitter', 0x3fae7a, 0xb4ffd0], ['bit', 0x3fae7a, 0xb4ffd0]] as const) { o[k + '_g0'] = bit(9, 8, c, hi); o[k + '_g1'] = bit(8, 6, G, W); }

  // Checkpoint: a beacon that lights up
  for (const on of [0, 1]) { const p = new Px(24, 44); p.rect(5, 38, 14, 5, K); p.rect(5, 38, 14, 1, G); p.rect(10, 14, 4, 25, G); p.rect(10, 14, 1, 25, W); p.rect(13, 14, 1, 25, K); p.rect(7, 12, 10, 3, K); p.rect(7, 12, 10, 1, G); p.oval(12, 7, 5, 5, on ? 0x6ff2a0 : 0x3a4468, on ? W : 0x7a86b0, on ? 0x1f9a62 : 0x232a48); if (on) { p.rect(14, 17, 8, 7, 0x49e08a); p.rect(14, 17, 8, 1, 0xd8ffe8); p.rect(16, 19, 2, 3, W); p.rect(19, 19, 1, 3, W); } else { p.rect(8, 22, 8, 4, 0x5a6488); p.rect(8, 22, 8, 1, 0x8c97bb); } o['check' + on] = p.outline(OUT); }
  { const p = new Px(18, 10); p.rect(1, 5, 16, 4, K); p.rect(1, 5, 16, 1, G); p.rect(4, 1, 10, 5, 0x6d7494); p.rect(4, 1, 10, 1, W); p.rect(6, 2, 6, 2, OUT); p.rect(2, 7, 2, 1, 0xffc84a); p.rect(14, 7, 2, 1, 0xffc84a); o.vent = p.outline(OUT); }
  for (const f of [0, 1, 2]) { const p = new Px(20, 16); for (let y = 0; y < 16; y++) for (let x = 0; x < 20; x++) { const w = 6 + Math.sin((y + f * 5.3) * 0.62) * 2, d = Math.abs(x - 10 + Math.sin((y + f * 5.3) * 0.4) * 1.5); if (d < w) p.set(x, y, d < w * 0.45 ? W : 0xd4ecf4, d < w * 0.45 ? 230 : d < w * 0.8 ? 165 : 90); } o['steam' + f] = p; }
  { const p = new Px(14, 14); p.oval(7, 7, 5, 5, 0xff7a2c, 0xfff0a0, 0xc02c1c); p.rect(5, 5, 2, 2, W); o.link = p.outline(0x4a1424); const h = new Px(20, 20); h.oval(10, 10, 8, 8, 0x6d7494, 0xc3cbe2, 0x3d425f); h.oval(10, 10, 4, 4, D); h.rect(9, 9, 2, 2, 0xffc84a); for (const [x, y] of [[9, 3], [9, 15], [3, 9], [15, 9]]) h.rect(x, y, 2, 2, D); o.hub = h.outline(OUT); }
  { const p = new Px(34, 20); p.rect(1, 1, 32, 13, 0x6d7494); p.rect(1, 1, 32, 2, 0xc3cbe2); p.rect(1, 1, 2, 13, 0xa3a9c4); p.rect(31, 1, 2, 13, 0x3d425f); for (let x = 0; x < 28; x++) for (let y = 0; y < 5; y++) p.set(3 + x, 5 + y, (x + y) % 8 < 4 ? 0xffc84a : D); for (let k = 0; k < 4; k++) for (let y = 0; y < 5; y++) p.rect(1 + k * 8 + y, 14 + y, 8 - y * 2, 1, y < 3 ? 0xa9b0c8 : W); o.stamp = p.outline(OUT); o.stampRod = new Px(14, 16).rect(0, 0, 14, 16, 0x4b5070).rect(0, 0, 3, 16, 0x9ba2bd).rect(11, 0, 3, 16, 0x2f3452).rect(3, 2, 8, 1, 0x2f3452).rect(3, 10, 8, 1, 0x2f3452); const m = new Px(32, 3); for (let x = 0; x < 32; x++) for (let y = 0; y < 3; y++) m.set(x, y, (x + y) % 8 < 4 ? 0xffc84a : D); o.stampMark = m; }
  for (const f of [0, 1, 2, 3]) { const p = new Px(16, 9); p.rect(0, 0, 16, 9, D); p.rect(0, 0, 16, 1, 0xc3cbe2); p.rect(0, 1, 16, 2, 0x5a5f7d); for (const x of [0, 8]) { const u = (x + f * 2) % 16; for (let i = 0; i < 3; i++) { p.set((u + i) % 16, 1 + i, 0xffc84a); p.set((u + i + 1) % 16, 1 + i, 0xffc84a); } } p.oval(4, 6, 2.4, 2.4, K, G, D); p.oval(12, 6, 2.4, 2.4, K, G, D); o['belt' + f] = p; }
  for (const up of [0, 1]) { const p = new Px(28, 24), top = up ? 2 : 14; p.rect(3, 20, 22, 3, K); p.rect(3, 20, 22, 1, G); for (let y = top + 3; y < 20; y++) { const s = Math.round(Math.sin((y - top) * (up ? 0.95 : 1.9)) * 5); p.rect(12 + s, y, 4, 1, y % 2 ? 0xc3cbe2 : G); } p.rect(3, top, 22, 4, 0xe0483c); p.rect(3, top, 22, 1, 0xffb0a0); p.rect(3, top + 3, 22, 1, 0x8c2036); o['spring' + up] = p.outline(OUT); }
  for (const [k, c, hi, lo] of [['moss', 0x6d6a80, 0xbfb3ae, 0x2b2c44], ['fungus', 0x5a6a86, 0xb4d0d4, 0x24304a], ['crystal', 0x685a95, 0xc4b2dc, 0x2a2348], ['ember', 0x84564f, 0xdcb08c, 0x35222f]] as const) {
    const p = new Px(18, 26); for (let y = 0; y < 23; y++) { const w = 7 * (1 - y / 24) + Math.sin(y * 0.9) * 0.6; for (let x = -w; x < w; x++) p.set(9 + x, y, x < -w * 0.35 ? hi : x > w * 0.35 ? lo : c); } o['tooth_' + k] = p.outline(OUT);
    [[13, 12], [11, 13], [14, 14]].forEach(([a, b], i) => { const q = new Px(34, 34); q.oval(17, 17, a, b, c, hi, lo); q.line(10 + i * 2, 11, 15, 20 - i, lo); q.line(21, 9 + i, 18 + i, 15, lo); q.rect(9, 24, 5, 2, lo); o[`rubble${i}_${k}`] = q.outline(OUT); });
  }
}
