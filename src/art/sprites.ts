import { Px, mix, rng, type Pal } from './px.ts';
import { moreSprites } from './foes.ts';
import { desertSprites } from './desert.ts';
import { frostSprites } from './frost.ts';
import { siteSprites } from './site.ts';
import { spaceSprites } from './space.ts';
export const OUT = 0x14121f;
export type SkinId = 'scrap' | 'rust' | 'moss' | 'lode' | 'moon' | 'hunter' | 'salvage' | 'phoenix' | 'nomad' | 'hazmat' | 'volt' | 'frost' | 'thermal' | 'stomper' | 'glacier' | 'neon' | 'gold' | 'rebound' | 'phantom' | 'nova';
export const SKINS: Record<SkinId, Pal> = {
  scrap: { h: 0xfffbe8, c: 0xe9e0c4, b: 0xb7a78c, a: 0x7a6a62, t: 0xf08a3c, u: 0xb4512a, v: 0x20283f, e: 0x7af7ff, g: 0x5b6b8c, k: 0x37415f, w: 0xffffff },
  rust: { h: 0xffc27a, c: 0xe0823e, b: 0xab4d25, a: 0x6b2c20, t: 0x8fa2ad, u: 0x586a78, v: 0x2a1a20, e: 0xffe36b, g: 0x6d5a52, k: 0x43332f, w: 0xffffff },
  moss: { h: 0xe3f59a, c: 0x9ccb58, b: 0x5b913f, a: 0x31593a, t: 0xf4d35e, u: 0xb08a2e, v: 0x16302b, e: 0xffb0f0, g: 0x55706a, k: 0x31474a, w: 0xffffff },
  frost: { h: 0xffffff, c: 0xb4e8fa, b: 0x6cb0dc, a: 0x3a6498, t: 0x4a7ae0, u: 0x2a4894, v: 0x14284a, e: 0xffffff, g: 0x6484b0, k: 0x34507c, w: 0xffffff },
  neon: { h: 0x7a4ad8, c: 0x2c1c5c, b: 0x1c1240, a: 0xff3cc8, t: 0x3cffe0, u: 0x1ca8b0, v: 0x0c0820, e: 0x3cffe0, g: 0xff3cc8, k: 0x7a1c78, w: 0xffffff },
  gold: { h: 0xfffbd0, c: 0xffd23e, b: 0xd8921c, a: 0x8c5414, t: 0xffffff, u: 0xd8c8a0, v: 0x3a200c, e: 0xffffff, g: 0xe8a82c, k: 0x9c641c, w: 0xffffff },
  // Secret skins
  rebound: { h: 0xffffff, c: 0xf0f0f4, b: 0xa8acc0, a: 0x5c6080, t: 0xff5aa0, u: 0xb02a6c, v: 0x20142c, e: 0x5affc0, g: 0xff5aa0, k: 0x8c2858, w: 0xffffff },
  phantom: { h: 0x9ab8c8, c: 0x4a6478, b: 0x2c4054, a: 0x182838, t: 0xa8f0e8, u: 0x4a9ca0, v: 0x081018, e: 0xd8fffa, g: 0x3c5468, k: 0x1c2c3c, w: 0xffffff },
  nova: { h: 0xfff0ff, c: 0xc85af0, b: 0x7c2cb8, a: 0x401868, t: 0xffd046, u: 0xe0703a, v: 0x1c0830, e: 0xfff3b0, g: 0x6a4a9c, k: 0x382458, w: 0xffffff },
  lode: { h: 0xf4f7ff, c: 0xb9c4dc, b: 0x7c88a8, a: 0x464f70, t: 0xe8443c, u: 0x9c2036, v: 0x241a2e, e: 0xff8a6a, g: 0x6a7290, k: 0x3a405c, w: 0xffffff },
  moon: { h: 0xf6f0ff, c: 0xb8a4ee, b: 0x7a62bc, a: 0x44347c, t: 0xffe48a, u: 0xc89a3c, v: 0x18143a, e: 0xfff2a8, g: 0x6d6aa0, k: 0x3a3866, w: 0xffffff },
  hunter: { h: 0x8f9ab4, c: 0x4c5670, b: 0x323a52, a: 0x1e2438, t: 0xe23a4e, u: 0x8c1c3a, v: 0x0e0f1c, e: 0xff4a5a, g: 0x5c6480, k: 0x2a3048, w: 0xffd8d8 },
  salvage: { h: 0xfff0a0, c: 0xf0c02e, b: 0xb07c1c, a: 0x644414, t: 0x2f3444, u: 0x1c2030, v: 0x1c2a2c, e: 0x6ff2a0, g: 0x7c8494, k: 0x434a5c, w: 0xffffff },
  phoenix: { h: 0xffe08a, c: 0xff7a32, b: 0xd23a26, a: 0x7a1830, t: 0xffd046, u: 0xe0703a, v: 0x2c0e24, e: 0xfff6c0, g: 0x8a4a4a, k: 0x4e2636, w: 0xffffff },
  nomad: { h: 0xfff0c8, c: 0xe4c088, b: 0xaa7e50, a: 0x64422e, t: 0x3f9aa0, u: 0x226068, v: 0x2a1c1c, e: 0xffc84a, g: 0x8a7058, k: 0x4e3c34, w: 0xffffff },
  hazmat: { h: 0xffffa0, c: 0xf2dc2e, b: 0xae9a1c, a: 0x5a5416, t: 0x2a2f38, u: 0x16181f, v: 0x16301c, e: 0xb8ff3c, g: 0x5e6a48, k: 0x33402e, w: 0xffffff },
  volt: { h: 0xd0f4ff, c: 0x4a78e8, b: 0x2c46ac, a: 0x1a2464, t: 0xffe23e, u: 0xc08a1c, v: 0x0c1030, e: 0xfff27a, g: 0x5864a0, k: 0x2a305e, w: 0xffffff },
  thermal: { h: 0xffd8c0, c: 0xe85a3c, b: 0xa8302e, a: 0x601c2c, t: 0xf4f4f0, u: 0xa8a8b4, v: 0x2a1018, e: 0xffb43c, g: 0x7a5a5c, k: 0x46303a, w: 0xffffff },
  stomper: { h: 0xd8ffb8, c: 0x6cc83c, b: 0x3c8434, a: 0x20482c, t: 0x8a4ad8, u: 0x5a2c98, v: 0x14241c, e: 0xffe23e, g: 0x9aa4b8, k: 0x4a5268, w: 0xffffff },
  glacier: { h: 0xffffff, c: 0x8fdcff, b: 0x4a94e4, a: 0x2a4ca4, t: 0xe0faff, u: 0x7ab8e8, v: 0x101a48, e: 0x9ffcff, g: 0x5a78c0, k: 0x2c3c7c, w: 0xffffff },
};
/** What each secret skin wears on its head. x, y is the top left of the head. */
const CREST: Partial<Record<SkinId, (p: Px, x: number, y: number) => void>> = {
  lode: (p, x, y) => { p.rect(x + 5, y - 5, 2, 5, 0xe8443c).rect(x + 9, y - 5, 2, 5, 0xe8443c).rect(x + 5, y - 2, 6, 2, 0xb02a36).rect(x + 5, y - 6, 2, 2, 0xffffff).rect(x + 9, y - 6, 2, 2, 0xffffff); },
  moon: (p, x, y) => { p.oval(x + 8, y - 3, 3.5, 3.5, 0xffe48a, 0xffffff, 0xe8b84c); for (let j = -6; j <= 0; j++) for (let i = 7; i <= 12; i++) if (Math.hypot(i + 0.5 - 10, j + 0.5 + 4) < 2.8) p.clr(x + i, y + j); },
  hunter: (p, x, y) => { p.rect(x + 7, y + 2, 5, 5, 0x5c6480).rect(x + 8, y + 3, 3, 3, 0xff4a5a).rect(x + 9, y + 3, 1, 1, 0xffffff).rect(x + 5, y - 1, 5, 1, 0xe23a4e); },
  salvage: (p, x, y) => { p.rect(x + 6, y - 3, 6, 2, 0xc3cbe2).rect(x + 6, y - 5, 2, 2, 0xc3cbe2).rect(x + 10, y - 5, 2, 2, 0xc3cbe2).rect(x + 8, y - 1, 2, 2, 0x8c93ad); },
  phoenix: (p, x, y) => { p.rect(x + 5, y - 3, 4, 3, 0xff7a32).rect(x + 3, y - 5, 3, 4, 0xff9a3c).rect(x + 1, y - 7, 2, 4, 0xffd046).rect(x + 7, y - 6, 2, 4, 0xffd046).rect(x + 6, y - 2, 2, 2, 0xfff3b0); },
  nomad: (p, x, y) => { p.rect(x, y - 1, 12, 3, 0x3f9aa0).rect(x + 1, y - 2, 10, 1, 0x8ad8d4).rect(x - 2, y + 1, 3, 3, 0x3f9aa0).rect(x - 4, y + 3, 3, 4, 0x226068); },
  hazmat: (p, x, y) => { p.rect(x + 3, y - 2, 8, 2, 0x2a2f38).rect(x + 9, y + 7, 5, 4, 0x5e6a48).rect(x + 13, y + 8, 2, 2, 0xb8ff3c).rect(x + 5, y - 3, 4, 1, 0xb8ff3c); },
  thermal: (p, x, y) => { p.rect(x, y - 2, 12, 3, 0xf4f4f0).rect(x + 1, y - 4, 10, 2, 0xe85a3c).rect(x - 1, y + 1, 3, 6, 0xf4f4f0).rect(x + 4, y - 6, 4, 2, 0xf4f4f0); },
  stomper: (p, x, y) => { p.rect(x, y - 2, 12, 3, 0x9aa4b8).rect(x + 1, y - 3, 10, 1, 0xe8f0ff); for (const i of [1, 5, 9]) p.rect(x + i, y - 6, 2, 3, 0xe8f0ff).rect(x + i, y - 7, 1, 1, 0xffffff); },
  glacier: (p, x, y) => { for (const [i, h] of [[1, 4], [4, 7], [7, 9], [10, 5]]) p.rect(x + i, y - h, 2, h, 0xbdf0ff).rect(x + i, y - h, 1, h, 0xffffff); },
  rebound: (p, x, y) => { p.oval(x + 6, y - 4, 3.5, 3.5, 0xff5aa0, 0xffd0e4, 0xb02a6c).rect(x + 3, y - 4, 7, 1, 0xffffff); },
  phantom: (p, x, y) => { p.rect(x - 1, y - 2, 11, 3, 0x2c4054).rect(x - 2, y, 4, 9, 0x2c4054).rect(x + 1, y - 3, 7, 1, 0x4a6478).rect(x - 3, y + 7, 3, 5, 0x182838); },
  nova: (p, x, y) => { p.rect(x + 5, y - 7, 2, 7, 0xffd046).rect(x + 2, y - 4, 8, 2, 0xffd046).rect(x + 5, y - 5, 2, 4, 0xffffff).set(x + 3, y - 6, 0xffd046).set(x + 8, y - 6, 0xffd046).set(x + 3, y - 1, 0xffd046).set(x + 8, y - 1, 0xffd046); },
  volt: (p, x, y) => { p.rect(x + 7, y - 7, 3, 2, 0xffe23e).rect(x + 6, y - 5, 3, 2, 0xffe23e).rect(x + 6, y - 4, 5, 1, 0xffe23e).rect(x + 8, y - 3, 2, 2, 0xffe23e).rect(x + 7, y - 1, 2, 1, 0xffffff); },
};
const HEAD = [
  '..hhhhhhcc..',
  '.hhccccccbb.',
  'hhccccccccbb',
  'hccvvvvvvvvb',
  'hccvvvevvevb',
  'hccvvvevvevb',
  'hccvvvvvvvva',
  'tbcccccccbba',
  '.ubbbbbbbaa.',
];
const HURT = [...HEAD.slice(0, 4), 'hccvvevevevb', 'hccvvvevevvb', ...HEAD.slice(6)];
const HAPPY = [...HEAD.slice(0, 4), 'hccvvevevevb', 'hccvvvvvvvvb', ...HEAD.slice(6)].map((r, i) => i === 4 ? 'hccvvevvevvb' : i === 5 ? 'hccvevevevvb' : r);
const BLINK = [...HEAD.slice(0, 4), 'hccvvvvvvvvb', 'hccvvveevevb', ...HEAD.slice(6)].map((r, i) => i === 5 ? 'hccvvvevvevb' : r);
const BODY = ['.hccccb.', 'hccttcba', 'hcctucba', 'bbccccba', '.kkkkkk.'];
const GUN_UP = ['.ggggw.', 'gkeegge', 'gkeegge', '.kkkkk.'];
interface Pose { head?: string[]; hy?: number; by?: number; f?: [number, number]; r?: [number, number]; lean?: number; arm?: 'low' | 'aim' | 'up' }

function drawRobot(pal: Pal, q: Pose, crest?: (p: Px, x: number, y: number) => void): Px {
  const p = new Px(28, 28), cx = 8, by = 16 + (q.by ?? 0), l = q.lean ?? 0;
  const leg = (f: [number, number], back: boolean) => {
    const hx = back ? cx + 3 : cx + 6, hy = by + 5, fx = hx + f[0], fy = 25 + f[1], c = back ? pal.k : pal.g;
    p.line(hx, hy, fx, fy, c, 2); p.rect(fx - 1, fy, 5, 2, back ? pal.a : pal.b); if (!back) p.rect(fx, fy, 3, 1, pal.c);
  };
  leg(q.r ?? [0, 0], true);
  // back arm
  p.rect(cx + l, by + 1, 2, 4, pal.k);
  leg(q.f ?? [0, 0], false);
  p.map(cx + 2 + l, by - 1, BODY, pal);
  p.map(cx - 1 + l * 2, by - 10 + (q.hy ?? 0), q.head ?? HEAD, pal);
  // antenna with a lit tip
  const ax = cx + 2 + l * 2 - Math.sign(l), ay = by - 13 + (q.hy ?? 0);
  p.line(ax + 1, ay + 1, ax + 1, ay + 3, pal.a); p.rect(ax, ay, 2, 2, pal.e);
  crest?.(p, cx - 1 + l * 2, by - 9 + (q.hy ?? 0));
  if (q.arm === 'aim') { p.rect(cx + 6 + l, by, 3, 3, pal.b); p.map(cx + 9 + l, by - 1, GUN_UP, pal); }
  else if (q.arm === 'up') { p.rect(cx + 8, by - 4, 3, 5, pal.b); p.map(cx + 9, by - 9, ['.eee.', 'gkkkg', 'gkkkg', '.ggg.'], pal); }
  else { p.rect(cx + 6 + l, by, 3, 3, pal.b); p.map(cx + 5 + l, by + 2, ['ggwge.', 'gkkkge', 'gkkkge', '.ggg..'], pal); }
  return p.outline(OUT);
}
const RUN: Pose[] = [
  { f: [4, -1], r: [-4, -2] }, { f: [2, 0], r: [-3, -4], by: 1 }, { f: [-1, 0], r: [1, -3] },
  { f: [-4, -2], r: [5, -1] }, { f: [-4, -4], r: [3, 0], by: 1 }, { f: [0, -3], r: [-1, 0] },
];
export function robotFrames(skin: SkinId): Record<string, Px> {
  const p = SKINS[skin], o: Record<string, Px> = {}, robot = (pal: Pal, q: Pose) => drawRobot(pal, q, CREST[skin]);
  for (const [s, arm] of [['', 'low'], ['_s', 'aim']] as const) {
    o['idle0' + s] = robot(p, { arm }); o['idle1' + s] = robot(p, { arm, hy: 1 }); o['idle2' + s] = robot(p, { arm, head: BLINK });
    RUN.forEach((q, i) => o[`run${i}${s}`] = robot(p, { ...q, lean: 1, arm }));
    o['jump' + s] = robot(p, { arm, f: [2, -4], r: [-2, -1], by: -1 }); o['fall' + s] = robot(p, { arm, f: [3, -2], r: [-3, -3], hy: -1 });
    o['hover' + s] = robot(p, { arm, f: [0, -2], r: [0, -2], by: -1 });
    o['dash' + s] = robot(p, { arm: 'aim', lean: 2, f: [-4, -3], r: [-6, -4], by: 1 });
  }
  o.hurt = robot(p, { head: HURT, lean: -1, f: [3, -2], r: [-2, -3], arm: 'low' });
  o.win0 = robot(p, { head: HAPPY, arm: 'up' }); o.win1 = robot(p, { head: HAPPY, arm: 'up', by: -2, f: [1, -2], r: [-1, -2] });
  return o;
}

const FOE: Pal = { h: 0xf2a7b5, c: 0xc84a63, b: 0x8c2a4d, a: 0x551c3d, v: 0x1b1428, e: 0xffd23e, g: 0x8c93ad, k: 0x4b4f6b, w: 0xffffff, r: 0xff5a3c };
const WHITE = (s: Px) => { const o = new Px(s.w, s.h); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.a(x, y)) o.set(x, y, 0xffffff); return o; };
function patroller(step: number, aim: boolean, F: Pal = FOE): Px {
  const p = new Px(26, 24), y = step % 2;
  p.rect(6, 17, 13, 5, F.k); for (let i = 0; i < 4; i++) p.rect(7 + i * 3 + (step % 3), 18, 1, 3, F.g); p.rect(6, 17, 13, 1, F.g); p.rect(5, 18, 1, 3, F.k); p.rect(19, 18, 1, 3, F.k);
  p.map(6, 5 + y, ['..hhhhhhcc..', '.hcccccccbb.', 'hccccccccbba', 'hcvvvvvvvvva', aim ? 'hcvvvvwwwwva' : 'hcvvvveeeeva', 'hcvvvvvvvvva', 'bccccccccbba', 'bbccaccaabba', '.bbbbbbbbaa.', '..bbbbbbaa..', '...gkkkkg...', '...gkkkkg...'], F);
  p.rect(9, 3 + y, 1, 2, F.k); p.rect(8, 2 + y, 3, 1, aim ? F.r : F.a);
  p.rect(14, 13 + y, 3, 3, F.k); p.rect(16, 13 + y, 7, 2, F.g); p.rect(16, 15 + y, 5, 1, F.k); p.rect(22, 12 + y, 1, 4, aim ? F.e : F.k);
  return p.outline(OUT);
}
function hopper(air: boolean, squash: boolean): Px {
  const p = new Px(24, 26), y = air ? 2 : squash ? 8 : 6;
  const V: Pal = { ...FOE, h: 0xffd59a, c: 0xe38a3a, b: 0xa65227, a: 0x632c26 };
  p.oval(12, y + 6, 7, 6, V.c, V.h, V.b); p.rect(5, y + 7, 14, 3, V.b); p.rect(5, y + 9, 14, 1, V.a);
  p.rect(11, y + 3, 7, 4, V.v); p.rect(13, y + 4, 2, 2, V.e); p.rect(16, y + 4, 1, 2, V.e);
  p.rect(16, y + 8, 5, 2, V.g); p.rect(20, y + 7, 1, 4, V.k);
  const ly = y + 10, bot = 23, n = air ? 3 : 2;
  for (const x of [8, 14]) { for (let i = 0; i < bot - ly; i++) p.rect(x + (Math.floor(i / n) % 2 ? 1 : 0), ly + i, 2, 1, i % 2 ? V.g : V.k); p.rect(x - 1, bot, 5, 2, V.k); p.rect(x - 1, bot, 5, 1, V.g); }
  return p.outline(OUT);
}
function turret(aim: boolean): Px {
  const p = new Px(26, 20);
  p.rect(4, 15, 14, 3, FOE.k); p.rect(4, 15, 14, 1, FOE.g); p.oval(11, 10, 7, 7, 0x9a5cc0, 0xdcb0f0, 0x5b3486); p.rect(4, 14, 14, 1, 0x3d255f);
  p.rect(9, 7, 7, 4, FOE.v); p.rect(12, 8, 3, 2, aim ? 0xffffff : FOE.r); p.rect(16, 9, 7, 3, FOE.g); p.rect(16, 11, 7, 1, FOE.k); p.rect(22, 8, 2, 5, aim ? FOE.e : FOE.k);
  return p.outline(OUT);
}

/** The Digger. `st`: 0 closed, 1 core exposed. `f`: animation frame 0-2. */
function digger(f: number, open: boolean, mad: boolean): Px {
  const p = new Px(100, 62), Y = { h: 0xffe27a, c: 0xf2ac32, b: 0xb96a22, a: 0x6e3820, s: 0x2c2434, g: 0xa3a9bf, k: 0x565a78, d: 0x353650 };
  // tracks
  p.oval(24, 51, 9, 8, Y.d); p.oval(62, 51, 9, 8, Y.d); p.rect(24, 43, 38, 16, Y.d);
  for (let i = 0; i < 12; i++) { const x = 17 + (i * 5 + f * 2) % 54; p.rect(x, 42, 3, 2, Y.k); p.rect(70 - (x - 17), 58, 3, 2, Y.k); }
  for (const x of [25, 37, 49, 61]) { p.oval(x, 51, 5, 5, Y.k, Y.g, Y.d); p.rect(x - 1, 50, 2, 2, Y.s); }
  // hull
  p.rect(16, 22, 50, 21, Y.c); p.rect(16, 22, 50, 2, Y.h); p.rect(16, 39, 50, 4, Y.b); p.rect(16, 22, 2, 20, Y.h); p.rect(62, 24, 4, 18, Y.b);
  for (let x = 0; x < 50; x++) for (let y = 0; y < 5; y++) if ((x + y) % 10 < 5) p.set(16 + x, 34 + y, Y.s);
  for (const x of [20, 32, 44, 58]) p.rect(x, 28, 2, 2, Y.a);
  // exhausts
  for (const x of [18, 24]) { p.rect(x, 12, 4, 11, Y.k); p.rect(x, 12, 1, 11, Y.g); p.rect(x - 1, 11, 6, 2, Y.g); }
  // cab with one big eye
  p.rect(42, 8, 22, 16, Y.c); p.rect(42, 8, 22, 2, Y.h); p.rect(42, 8, 2, 16, Y.h); p.rect(61, 10, 3, 14, Y.b); p.rect(47, 12, 15, 8, Y.s);
  const eye = open ? 0x6d7488 : mad ? 0xff3b30 : 0xffb52e; p.rect(open ? 50 : 54, open ? 16 : 13, open ? 9 : 6, open ? 2 : 6, eye); if (!open) { p.rect(56, 14, 2, 2, 0xffffff); if (mad) p.line(51, 11, 60, 14, Y.a, 2); }
  // core hatch
  if (open) { p.rect(29, 23, 13, 14, Y.s); p.oval(35.5, 30, 6, 6, 0x36e6ff, 0xffffff, 0x1b8fd0); p.rect(27, 16, 15, 5, Y.c); p.rect(27, 16, 15, 1, Y.h); p.rect(28, 21, 2, 2, Y.k); }
  else { p.rect(29, 24, 13, 9, Y.b); p.rect(30, 25, 11, 7, Y.a); p.rect(31, 26, 9, 1, Y.b); p.rect(31, 28, 9, 1, Y.b); p.rect(31, 30, 9, 1, Y.b); }
  // drill
  p.rect(66, 24, 5, 20, Y.k); p.rect(66, 24, 5, 2, Y.g); p.rect(71, 22, 3, 24, Y.g); p.rect(73, 22, 1, 24, Y.d);
  for (let x = 0; x < 23; x++) { const r = 12 * (1 - x / 24); for (let y = -r; y < r; y++) { const u = (x * 0.9 + y * 0.55 + f * 3) % 9; const s = ((u + 9) % 9) < 3.2; p.set(74 + x, 34 + y, s ? Y.d : y < -r * 0.35 ? 0xe4e8f5 : y > r * 0.45 ? Y.k : Y.g); } }
  return p.outline(OUT);
}

function gibs(o: Record<string, Px>) {
  const bit = (w: number, h: number, c: number, hi: number) => { const p = new Px(w, h); p.rect(1, 1, w - 2, h - 2, c); p.rect(1, 1, w - 2, 1, hi); return p.outline(OUT); };
  o.patroller_g0 = bit(9, 8, FOE.c, FOE.h); o.patroller_g1 = bit(8, 6, FOE.g, FOE.w); o.hopper_g0 = bit(9, 8, 0xe38a3a, 0xffd59a); o.hopper_g1 = bit(8, 5, FOE.g, FOE.w);
  o.turret_g0 = bit(9, 8, 0x9a5cc0, 0xdcb0f0); o.turret_g1 = bit(9, 5, FOE.k, FOE.g); o.boss_g0 = bit(13, 10, 0xf2ac32, 0xffe27a); o.boss_g1 = bit(11, 9, 0x565a78, 0xa3a9bf);
  o.shard0 = bit(10, 6, 0x8a4ad8, 0xd9a0ff); o.shard1 = bit(8, 6, 0x4c2a8c, 0x9a6af0);
  o.splinter0 = bit(11, 5, 0xa8703f, 0xd9a464); o.splinter1 = bit(9, 5, 0x7d4d2f, 0xa8703f); o.pebble0 = bit(8, 7, 0x8a7a76, 0xc3b4a4); o.pebble1 = bit(6, 6, 0x655a62, 0x9a8c88);
}
function items(o: Record<string, Px>) {
  // Coin: a brass gear that spins
  [7, 6, 4, 1.6, 4, 6].forEach((r, i) => { const p = new Px(18, 18); if (r > 2) { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; p.rect(Math.round(9 + Math.cos(a) * r) - 1, Math.round(9 + Math.sin(a) * 7) - 1, 2, 2, 0xe09a2c); } p.oval(9, 9, r, 7, 0xffd046, 0xfff3b0, 0xe09a2c); p.oval(9, 9, r * 0.42, 3, 0xb56a1e); p.oval(9.4, 9.4, r * 0.25, 1.8, 0xffe88a); } else p.rect(8, 2, 3, 14, 0xffd046).rect(8, 2, 1, 14, 0xfff3b0); o['coin' + i] = p.outline(OUT); });
  for (const i of [0, 1]) { const p = new Px(16, 18); p.rect(6, 1, 4, 2, 0xb9c3d6); p.rect(3, 3, 10, 13, i ? 0x6ff2a0 : 0x37cf7a); p.rect(3, 3, 2, 13, 0xc9ffe0); p.rect(11, 3, 2, 13, 0x1c8a58); p.rect(7, 6, 2, 7, 0xffffff); p.rect(5, 8, 6, 2, 0xffffff); o['cell' + i] = p.outline(OUT); }
  // Shot: a bright core with a ring in orbit around it
  for (const i of [0, 1, 2]) { const p = new Px(20, 14), t = [4.5, 2.5, 1][i]; for (let a = 0; a < 40; a++) { const u = a * Math.PI / 20; p.set(10 + Math.cos(u) * 5.5, 7 + Math.sin(u) * t, 0x35c9f5); } p.oval(10, 7, 4, 3, 0x9ff6ff, 0xffffff, 0x4fd6ff); p.rect(1, 6, 4, 2, 0x35c9f5, 150); p.rect(3, 6, 3, 1, 0x9ff6ff, 220); o['shot' + i] = p; }
  for (const i of [0, 1]) { const p = new Px(12, 12); p.oval(6, 6, 4, 4, 0xff5a3c, 0xffe08a, 0xb8203c); p.oval(6, 6, 2 - i * 0.6, 2 - i * 0.6, 0xffffff); o['bad' + i] = p.outline(0x4a1030); }
  { const p = new Px(20, 20); p.oval(10, 10, 8, 7, 0x8a7a76, 0xc9baa8, 0x574c58); p.line(6, 8, 9, 12, 0x574c58); p.line(12, 5, 14, 9, 0x574c58); p.rect(4, 14, 3, 2, 0x574c58); o.rock = p.outline(OUT); }
  // Secret box: violet, bolted shut, with a star on it
  { const p = new Px(18, 18); p.rect(1, 1, 16, 16, 0x6a3cc0).rect(3, 3, 12, 12, 0x3c2278).rect(1, 1, 16, 1, 0xd9a0ff).rect(1, 1, 1, 16, 0xb07af0).rect(1, 16, 16, 1, 0x2c1660).rect(16, 1, 1, 16, 0x442490); for (const [x, y] of [[2, 2], [14, 2], [2, 14], [14, 14]]) p.rect(x, y, 2, 2, 0xffd046);
    p.map(5, 4, ['...ss...', '...ss...', 'ssssssss', '.ssssss.', '..ssss..', '.sssss..', '.ss..ss.', '.s....s.'].map(r => r), { s: 0xf0d0ff }); o.secret = p.outline(OUT); }
  // Secret coin: a violet star that spins
  [6, 5, 3, 1.4, 3, 5].forEach((r, i) => { const p = new Px(16, 16); p.oval(8, 8, r, 6.5, 0xb46cff, 0xf6e2ff, 0x6a34c8); if (r > 2) { const k = r / 6; p.rect(Math.round(8 - 1 * k), 4, Math.max(1, Math.round(2 * k)), 8, 0xffffff); p.rect(Math.round(8 - 4 * k), 7, Math.round(8 * k), 2, 0xffffff); } o['token' + i] = p.outline(0x2c1660); }); o.token = o.token0;
  // Crate, barrels, scrap
  { const p = new Px(18, 18); p.rect(1, 1, 16, 16, 0xa8703f); p.rect(3, 3, 12, 12, 0x7d4d2f); for (let i = 0; i < 12; i++) p.rect(3 + i, 3 + i, 2, 1, 0xc08a50); p.rect(1, 1, 16, 1, 0xe2b071); p.rect(1, 1, 1, 16, 0xd9a464); p.rect(1, 16, 16, 1, 0x5c3626); for (const [x, y] of [[2, 2], [15, 2], [2, 15], [15, 15]]) p.set(x, y, 0xf5e0b0); o.crate = p; for (let i = 0; i < 18; i++) for (const [x, y] of [[i, 0], [i, 17], [0, i], [17, i]]) p.set(x, y, OUT); }
  for (const [k, c, hi, lo] of [['barrel', 0x4f86a8, 0x9ed0e0, 0x2d5474], ['fuel', 0xd8413a, 0xff9a7a, 0x8c2036]] as const) { const p = new Px(18, 18); p.oval(9, 9, 7.5, 7.5, c, hi, lo); p.oval(9, 9, 4.5, 4.5, lo); if (k === 'fuel') { p.rect(8, 6, 2, 5, 0xffe36b); p.rect(8, 12, 2, 1, 0xffe36b); p.rect(7, 8, 4, 2, 0xffe36b); } else { p.rect(8, 6, 2, 6, hi); p.rect(6, 8, 6, 2, hi); } o[k] = p.outline(OUT); }
  { const p = new Px(13, 13); for (let k = 0; k < 6; k++) p.rect(Math.round(6 + Math.cos(k * Math.PI / 3) * 4.5) - 1, Math.round(6 + Math.sin(k * Math.PI / 3) * 4.5) - 1, 3, 3, 0x8c93ad); p.oval(6.5, 6.5, 4, 4, 0xa9b0c8, 0xe0e5f2, 0x666c88); p.rect(5, 5, 3, 3, OUT); o.scrap0 = p.outline(OUT); }
  o.scrap1 = new Px(14, 8).rect(1, 1, 12, 6, 0x7a8099).rect(1, 1, 12, 1, 0xc2c9dc).rect(3, 3, 2, 2, OUT).rect(9, 3, 2, 2, OUT); o.scrap2 = new Px(10, 10).rect(1, 1, 8, 8, 0xb5663a).rect(1, 1, 8, 1, 0xe8a06a).rect(3, 3, 4, 4, 0x6b3528);
}
function scenery(o: Record<string, Px>) {
  const R = rng(5);
  { const p = new Px(16, 22); p.rect(7, 0, 2, 8, 0x3a3c52); p.rect(3, 7, 10, 3, 0x8c93ad); p.rect(3, 7, 10, 1, 0xcfd5e6); p.rect(4, 10, 8, 7, 0xffdf8a); p.rect(6, 11, 4, 5, 0xffffff); p.rect(4, 17, 8, 1, 0x5a5f7d); o.lamp = p.outline(OUT); }
  { const p = new Px(26, 20); for (const [x, h, r, c, hi, lo] of [[8, 13, 6, 0x4fd8c8, 0xc8fff0, 0x23869a], [18, 7, 5, 0x4fd8c8, 0xc8fff0, 0x23869a]] as const) { p.rect(x - 1, 19 - h, 3, h, 0xd8d2c0); p.rect(x + 1, 19 - h, 1, h, 0x9a92a0); for (let y = -4; y <= 0; y++) for (let i = -r; i <= r; i++) if (i * i / (r * r) + y * y / 18 <= 1) p.set(x + i, 19 - h + y, y < -2 ? hi : i > r * 0.4 ? lo : c); } o.shroom = p.outline(OUT); }
  { const p = new Px(30, 16); for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.12 + i * 0.127), L = 11 + R() * 3; for (let t = 0; t < L; t++) { const x = 15 + Math.cos(a) * t, y = 15 + Math.sin(a) * t * 0.95 + t * t * 0.03; p.rect(x, y, 2, 1, t > L * 0.6 ? 0x9be36a : t > 4 ? 0x4fa84e : 0x2c6b45); if (t % 3 === 1) p.set(x, y + 1, 0x4fa84e); } } o.fern = p; }
  { const p = new Px(28, 24); for (const [x, h, w] of [[7, 13, 6], [14, 22, 8], [22, 10, 5]]) for (let y = 0; y < h; y++) { const t = Math.min(1, y / (w * 0.9)), ww = Math.max(1, w * t); for (let i = 0; i < ww; i++) p.set(x - ww / 2 + i, 24 - h + y, i < ww * 0.35 ? 0xe8ffff : i < ww * 0.7 ? 0x6fd6ff : 0x4b6be0); } o.crystal = p.outline(OUT); }
  const gear = (r: number, c: number, hi: number, lo: number) => { const p = new Px(r * 2 + 10, r * 2 + 10), m = r + 5; for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; p.oval(m + Math.cos(a) * (r + 1), m + Math.sin(a) * (r + 1), 3, 3, c); } p.oval(m, m, r, r, c, hi, lo); p.oval(m, m, r * 0.62, r * 0.62, lo); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; p.line(m + Math.cos(a) * r * 0.6, m + Math.sin(a) * r * 0.6, m - Math.cos(a) * r * 0.6, m - Math.sin(a) * r * 0.6, c, 2); } p.oval(m, m, r * 0.26, r * 0.26, hi); return p.outline(OUT); };
  o.gear = gear(16, 0x7c5a52, 0xb08a74, 0x4d3642); o.gearBig = gear(26, 0x6d6884, 0x9d9ab5, 0x433f5c);
  { const p = new Px(40, 34); p.rect(4, 26, 32, 7, 0x4b4f6b); p.rect(4, 26, 32, 1, 0x9ba2bd); p.rect(6, 4, 28, 22, 0x2b3350); p.rect(8, 6, 24, 18, 0x3e86a0); p.rect(8, 6, 24, 3, 0x9fe8ee); p.rect(8, 6, 5, 18, 0x6cc3d0); p.rect(5, 2, 30, 3, 0x8c93ad); p.rect(5, 2, 30, 1, 0xd7ddec); p.rect(30, 28, 3, 3, 0x7dff9a); p.rect(25, 28, 3, 3, 0xffc84a); o.pod = p.outline(OUT); }
  { const p = new Px(34, 30); p.rect(2, 20, 30, 7, 0x5f6684); p.rect(2, 20, 30, 2, 0xa3a9c4); p.rect(2, 26, 30, 1, 0x3a3e5a); p.rect(8, 4, 8, 17, 0x5f6684); p.rect(8, 4, 2, 17, 0xa3a9c4); p.rect(6, 2, 12, 4, 0x7d84a3); p.rect(6, 2, 12, 1, 0xc3c9de); p.rect(22, 18, 4, 11, 0x7d84a3); o.pipe = p.outline(OUT); }
  for (const f of [0, 1, 2]) { const p = new Px(36, 36); p.rect(1, 1, 34, 34, 0x3b3f5c); p.rect(1, 1, 34, 2, 0x6b7192); p.oval(18, 18, 15, 15, 0x171a2c); for (let k = 0; k < 4; k++) for (let t = 2; t < 14; t++) for (let u = 0; u < 5; u++) { const a = k * Math.PI / 2 + f * Math.PI / 6 + u * 0.09 + t * 0.03; p.set(18 + Math.cos(a) * t, 18 + Math.sin(a) * t, u < 2 ? 0x7b82a4 : 0x545a7b); } p.oval(18, 18, 3, 3, 0x9ba2bd); for (const [x, y] of [[3, 4], [31, 4], [3, 31], [31, 31]]) p.rect(x, y, 2, 2, 0x8c93ad); o['fan' + f] = p; }
  for (const f of [0, 1]) { const p = new Px(28, 24); p.rect(1, 1, 26, 22, 0x4b5070); p.rect(1, 1, 26, 1, 0x8c93ad); p.rect(4, 4, 13, 9, 0x10261f); for (let i = 0; i < 11; i++) p.set(5 + i, 8 + Math.round(Math.sin(i + f * 2) * 2.4), 0x5cff9d); for (let i = 0; i < 6; i++) p.rect(20 + i % 2 * 3, 4 + (i >> 1) * 4, 2, 2, (i + f) % 3 ? 0x7a2f3e : 0xff6b5a); p.rect(4, 16, 20, 4, 0x30344e); for (let i = 0; i < 5; i++) p.rect(5 + i * 4, 17, 2, 2, (i + f) % 2 ? 0xffc84a : 0x6d5a3a); o['panel' + f] = p.outline(OUT); }
  o.light = new Px(30, 8).rect(1, 0, 28, 3, 0x5a5f7d).rect(3, 3, 24, 3, 0xe8fbff).rect(3, 5, 24, 1, 0x9adcf0);
  { const p = new Px(120, 84), c = 0x545a78, hi = 0x8d94b4, lo = 0x353a55; p.rect(6, 24, 108, 58, c); p.rect(6, 24, 108, 2, hi); p.rect(6, 70, 108, 12, lo); for (const x of [16, 40, 64, 88]) { p.rect(x, 6, 18, 22, c); p.rect(x, 6, 3, 22, hi); p.rect(x + 15, 6, 3, 22, lo); p.rect(x - 2, 4, 22, 4, hi); } p.oval(34, 50, 17, 17, lo); p.oval(34, 50, 13, 13, 0xd6622e, 0xffc45a, 0x8c2f2a); for (let i = -12; i < 13; i += 5) p.rect(33 + i, 37, 2, 27, lo); p.oval(86, 50, 13, 13, lo); p.oval(86, 50, 10, 10, 0xe9edf7, 0xffffff, 0xb8bfd6); p.line(86, 50, 92, 44, 0xd8413a, 2); for (let i = 0; i < 12; i++) p.rect(10 + i * 9, 66, 2, 2, hi); o.engine = p.outline(OUT); }
  { const p = new Px(70, 30); for (let x = 0; x < 52; x++) { const r = 13 * (1 - x / 56); for (let y = -r; y < r; y++) p.set(52 - x + 12, 16 + y, ((x + y * 0.6 + 60) % 11) < 4 ? 0x4a3a44 : y < -r * 0.3 ? 0xb59a8a : 0x7c675f); } p.rect(62, 2, 6, 28, 0x5a4a50); o.drill = p.outline(OUT); }
  { const p = new Px(26, 30); p.rect(12, 14, 3, 16, 0x5a5f7d); p.rect(2, 2, 22, 15, 0xf2ac32); p.rect(2, 2, 22, 1, 0xffe9a0); for (let x = 0; x < 22; x++) for (const y of [2, 3, 15, 16]) if ((x + y) % 6 < 3) p.set(2 + x, y, OUT); p.rect(12, 5, 3, 6, OUT); p.rect(12, 12, 3, 2, OUT); o.warn = p.outline(OUT); }
  // Exit: a lift with doors that open
  for (const f of [0, 1, 2, 3]) { const p = new Px(44, 52); p.rect(1, 3, 42, 49, 0x565c7c); p.rect(1, 3, 42, 2, 0xb4bbd4); p.rect(1, 3, 2, 49, 0x8c93ad); p.rect(8, 11, 28, 41, 0xeafcff); p.rect(8, 11, 28, 4, 0xb8f2ff); const w = 14 - f * 4; if (w > 0) { p.rect(8, 11, w, 41, 0x3e4566); p.rect(8 + w - 1, 11, 1, 41, 0x8c93ad); p.rect(36 - w, 11, w, 41, 0x3e4566); p.rect(36 - w, 11, 1, 41, 0x8c93ad); } for (let x = 0; x < 28; x++) if (x % 8 < 4) p.rect(8 + x, 8, 1, 2, 0xffc84a); p.rect(18, 0, 8, 5, f ? 0x7dff9a : 0xffc84a); p.rect(38, 26, 3, 5, 0x7dff9a); o['exit' + f] = p.outline(OUT); }
  { const p = new Px(16, 12); p.rect(0, 0, 16, 9, 0x6d7494); p.rect(0, 0, 16, 2, 0xc3cbe2); p.rect(0, 7, 16, 2, 0x3d425f); p.rect(3, 4, 2, 2, 0x2b2f48); p.rect(11, 4, 2, 2, 0x2b2f48); o.plat = p; const e = new Px(16, 12).blit(p, 0, 0); e.rect(0, 0, 3, 9, 0xffc84a); e.rect(0, 0, 3, 2, 0xfff0b0); e.rect(0, 7, 3, 2, 0xb56a1e); o.platEnd = e; o.jet = new Px(8, 8).rect(1, 0, 6, 3, 0x4be0ff).rect(2, 0, 4, 5, 0xbdf8ff).rect(3, 5, 2, 3, 0x4be0ff); }
  { const p = new Px(48, 14); p.rect(0, 0, 48, 11, 0x9a7b62); p.rect(0, 0, 48, 2, 0xe0c39a); p.rect(0, 9, 48, 2, 0x5c4640); for (const [x, y, a, b] of [[8, 2, 12, 9], [12, 6, 17, 4], [25, 2, 22, 10], [34, 2, 38, 7], [38, 7, 35, 10]]) p.line(x, y, a, b, 0x4a3638); for (let x = 0; x < 48; x += 5) p.rect(x, 11, 3, 1 + x % 3, 0x5c4640); o.crumble = p; }
  { const p = new Px(16, 16); p.rect(0, 0, 16, 16, 0x5a4036); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if ((x + y) % 16 < 8) p.set(x, y, 0xf2ac32); p.rect(0, 0, 2, 16, 0xffe9a0); p.rect(14, 0, 2, 16, 0x6e3820); o.gate = p; }
}
function ui(o: Record<string, Px>) {
  const pip = (on: boolean) => { const p = new Px(9, 11); p.rect(1, 1, 7, 9, on ? 0x49e08a : 0x2a3048); if (on) { p.rect(1, 1, 7, 2, 0xc9ffe0); p.rect(6, 3, 2, 7, 0x1f9a62); } return p.outline(0x0a0c16).rect(0, 0, 9, 1, 0x0a0c16).rect(0, 10, 9, 1, 0x0a0c16).rect(0, 0, 1, 11, 0x0a0c16).rect(8, 0, 1, 11, 0x0a0c16); };
  o.pip1 = pip(true); o.pip0 = pip(false);
  const g = (on: boolean) => { const p = new Px(11, 11); if (on) { p.oval(5.5, 5.5, 4, 4, 0xffd046, 0xfff3b0, 0xe09a2c); p.rect(5, 4, 2, 3, 0xb56a1e); } else { p.oval(5.5, 5.5, 4, 4, 0x6a7496); p.oval(5.5, 5.5, 2.8, 2.8, 0x2a3048); } return p.outline(0x0a0c16); }; o.gear1 = g(true); o.gear0 = g(false);
  const st = (on: boolean) => { const p = new Px(11, 11); p.oval(5.5, 5.5, 4, 4, on ? 0xb46cff : 0x5c5284, on ? 0xf6e2ff : undefined, on ? 0x6a34c8 : undefined); if (on) p.rect(5, 3, 1, 5, 0xffffff).rect(3, 5, 5, 1, 0xffffff); else p.oval(5.5, 5.5, 2.8, 2.8, 0x2a2648); return p.outline(0x0a0c16); }; o.star1 = st(true); o.star0 = st(false);
  // Shop button: a bag with a gear on it
  { const p = new Px(28, 26); p.rect(1, 1, 26, 24, 0x1e2744); p.rect(1, 1, 26, 1, 0x7af7ff); p.rect(1, 1, 1, 24, 0x4aa8c8); p.rect(26, 1, 1, 24, 0x24506e); p.rect(1, 24, 26, 1, 0x24506e); p.rect(10, 4, 8, 2, 0xffe9a0); p.rect(9, 5, 2, 5, 0xffe9a0); p.rect(17, 5, 2, 5, 0xffe9a0); p.rect(5, 9, 18, 13, 0xf2ac32); p.rect(5, 9, 18, 2, 0xffe27a); p.rect(5, 20, 18, 2, 0xb96a22); p.oval(14, 15.5, 4, 4, 0xfff3b0); p.oval(14, 15.5, 1.6, 1.6, 0xb96a22); o.shopIcon = p.outline(0x0a0c16); }
  const ic = (k: string, f: (p: Px) => void) => { const p = new Px(20, 20); f(p); o['i_' + k] = p.outline(0x0a0c16); };
  const orb = (p: Px, x: number, y: number, r = 3) => p.oval(x, y, r, r, 0x4fd6ff, 0xffffff, 0x2a8fd0);
  const boot = (p: Px, x: number, y: number) => { p.rect(x, y, 5, 7, 0xe9e0c4); p.rect(x, y + 7, 9, 3, 0xf08a3c); p.rect(x, y, 5, 1, 0xffffff); };
  const heart = (p: Px, c = 0x49e08a) => p.map(3, 3, ['..hhh..ccc..', '.hhccccccccc', '.hcccccccccc', '.ccccccccccb', '..ccccccccb.', '...ccccccb..', '....ccccb...', '.....ccb....', '......b.....'], { h: 0xd8ffe8, c, b: 0x1f9a62 });
  ic('rapid1', p => { orb(p, 5, 6); orb(p, 11, 10); orb(p, 16, 14, 2.5); }); ic('rapid2', p => { for (const y of [5, 10, 15]) { orb(p, 6, y, 2.5); orb(p, 14, y, 2.5); } });
  ic('dmg1', p => { orb(p, 10, 10, 6); }); ic('dmg2', p => { orb(p, 10, 10, 8); p.rect(9, 5, 3, 10, 0xffffff); p.rect(5, 9, 10, 3, 0xffffff); });
  ic('charge', p => { orb(p, 13, 10, 5); p.rect(1, 7, 6, 1, 0x35c9f5); p.rect(0, 10, 6, 1, 0x9ff6ff); p.rect(1, 13, 6, 1, 0x35c9f5); }); ic('pierce', p => { p.rect(1, 9, 17, 2, 0x9ff6ff); p.rect(13, 6, 2, 8, 0x4fd6ff); p.rect(15, 7, 2, 6, 0x4fd6ff); p.rect(6, 3, 2, 14, 0x8c93ad); });
  ic('spread', p => { p.line(3, 10, 15, 4, 0x35c9f5, 1); p.line(3, 10, 15, 16, 0x35c9f5, 1); p.line(3, 10, 16, 10, 0x35c9f5, 1); orb(p, 15, 4, 2.5); orb(p, 16, 10, 2.5); orb(p, 15, 16, 2.5); });
  ic('hover', p => { boot(p, 5, 2); p.rect(5, 13, 2, 5, 0x4be0ff); p.rect(9, 13, 2, 4, 0x9ff6ff); p.rect(12, 13, 2, 3, 0x4be0ff); }); ic('dash', p => { boot(p, 8, 5); p.rect(1, 6, 5, 1, 0x9ff6ff); p.rect(2, 9, 4, 1, 0x4be0ff); p.rect(0, 12, 6, 1, 0x9ff6ff); });
  ic('wall', p => { p.rect(2, 1, 4, 18, 0x8c93ad); p.rect(2, 1, 1, 18, 0xd7ddec); boot(p, 8, 5); }); ic('double', p => { boot(p, 5, 1); for (const y of [13, 16]) { p.rect(4, y, 4, 1, 0xffd046); p.rect(12, y, 4, 1, 0xffd046); p.rect(7, y - 1, 6, 1, 0xffd046); } });
  ic('hp1', p => heart(p)); ic('hp2', p => { heart(p); p.rect(9, 5, 2, 6, 0xffffff); p.rect(7, 7, 6, 2, 0xffffff); }); ic('rescue', p => { p.oval(10, 10, 7, 7, 0xffffff); for (const [x, y] of [[8, 2], [8, 13], [2, 8], [13, 8]]) p.rect(x, y, 4, 4, 0xf0503c); p.oval(10, 10, 3, 3, 0x1a2440); });
  ic('shield', p => p.map(4, 2, ['hhhhhccccccb', 'hccccccccccb', 'hccccwwccccb', 'hcccwwwwcccb', 'hccccwwccccb', 'hccccccccccb', '.hccccccccb.', '.hccccccccb.', '..hccccccb..', '...hccccb...', '....hccb....', '.....bb.....'], { h: 0xbdeeff, c: 0x3f8fe0, b: 0x24508f, w: 0xffffff }));
  ic('strike', p => { p.rect(7, 0, 6, 14, 0x9ff6ff); p.rect(9, 0, 2, 16, 0xffffff); p.oval(10, 16, 8, 3, 0x35c9f5); p.oval(10, 16, 4, 1.5, 0xffffff); }); ic('lock', p => { p.rect(6, 3, 8, 2, 0x8c93ad); p.rect(5, 4, 2, 6, 0x8c93ad); p.rect(13, 4, 2, 6, 0x8c93ad); p.rect(3, 9, 14, 9, 0x5a5f7d); p.rect(3, 9, 14, 1, 0xa3a9c4); p.rect(9, 12, 2, 4, 0x1a1d30); });
  for (const [k, c, hi] of [['coins', 0xffd046, 0xfff3b0], ['clean', 0x49e08a, 0xd8ffe8], ['time', 0x4fd6ff, 0xe8ffff], ['none', 0x2a3048, 0x3c4464]] as const) { const p = new Px(18, 22); if (k !== 'none') p.rect(4, 0, 4, 8, 0xd8413a).rect(10, 0, 4, 8, 0xd8413a); p.oval(9, 13, 7, 7, c, hi, mix(c, 0, 0.35)); p.oval(9, 13, 3.5, 3.5, hi); o['medal_' + k] = p.outline(0x0a0c16); o['mini_' + k] = new Px(9, 9).oval(4.5, 4.5, 3.5, 3.5, c, hi, mix(c, 0, 0.35)).outline(0x0a0c16); }
}
/** Soft round glow, stepped into bands so it still looks like pixel art. */
function glow(r: number): Px { const p = new Px(r * 2, r * 2); for (let y = 0; y < r * 2; y++) for (let x = 0; x < r * 2; x++) { const d = 1 - Math.hypot(x + 0.5 - r, y + 0.5 - r) / r; if (d > 0) p.set(x, y, 0xffffff, Math.floor(d * d * 9) / 9 * 200); } return p; }

export function allSprites(): Record<string, Px> {
  const o: Record<string, Px> = {};
  for (const s of Object.keys(SKINS) as SkinId[]) { const f = robotFrames(s); for (const k in f) o[`${s}_${k}`] = f[k]; }
  for (const i of [0, 1, 2]) { o['patroller' + i] = patroller(i, false); } o.patrollerAim = patroller(0, true);
  o.hopper0 = hopper(false, false); o.hopperSq = hopper(false, true); o.hopperAir = hopper(true, false); o.turret0 = turret(false); o.turretAim = turret(true);
  for (const f of [0, 1, 2]) { o['boss' + f] = digger(f, false, false); o['bossMad' + f] = digger(f, false, true); } o.bossOpen = digger(0, true, false);
  for (const k of ['patroller0', 'hopper0', 'hopperAir', 'turret0', 'bossOpen']) o[k + '_w'] = WHITE(o[k]);
  moreSprites(o, patroller); desertSprites(o); frostSprites(o); siteSprites(o); spaceSprites(o);
  gibs(o); items(o); scenery(o); ui(o); o.glow = glow(48); o.px = new Px(2, 2).rect(0, 0, 2, 2, 0xffffff);
  o.puff = new Px(8, 8).oval(4, 4, 4, 4, 0xffffff);
  return o;
}
