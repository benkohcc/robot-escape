/** Paints a stretch of a level as it will look in the game: preview-level.ts <id> <tile x> <tile y> <out.png> */
import { readFileSync } from 'node:fs';
import { Px } from '../src/art/px.ts';
import { allSprites } from '../src/art/sprites.ts';
import { backdrop, parallax, terrain } from '../src/art/world-art.ts';
import { savePng } from './png.ts';
const [id, tx, ty, out] = process.argv.slice(2), l = JSON.parse(readFileSync(new URL(`../src/levels/${id}.json`, import.meta.url), 'utf8')), X = +tx * 16, Y = +ty * 16;
const W = 640, H = 270, p = new Px(W, H), s = allSprites(); p.blit(backdrop(l.theme), -40, 0);
for (const i of [0, 1] as const) { const q = parallax(l.theme, i); const o = Math.floor(X * [0.15, 0.35][i]) % 512; p.blit(q, -o, 0); p.blit(q, 512 - o, 0); }
const put = (k: string, x: number, y: number) => { const q = s[k]; if (q) p.blit(q, Math.round(x - q.w / 2 - X), Math.round(y - q.h - Y)); };
for (const d of l.deco) { const k = s[d.kind] ? d.kind : d.kind + '0'; const hang = ['lamp', 'light', 'fan', 'panel'].includes(d.kind); put(k, d.x, d.y + (hang ? s[k].h : 1)); }
put('exit0', l.exit.x, l.exit.y); for (const c of l.checks) put('check1', c.x, c.y + 1); for (const c of l.vents) { for (let y = 0; y < c.len; y += 16) put('steam0', c.x, c.dir < 0 ? c.y - y : c.y + y + 16); } for (const c of l.stamps) put('stamp', c.x + 16, c.y + 11); for (const c of l.teeth) put('tooth_' + l.theme, c.x, c.y + 24);
p.blit(terrain(l, +tx, +tx + 40), 0, -Y);
for (const c of l.coins) put('coin0', c.x, c.y + 9); for (const c of l.cells) put('cell0', c.x, c.y + 9); for (const o of l.props) put(o.kind === 'scrap' ? 'scrap0' : o.kind, o.x, o.y + 9);
for (const e of l.enemies) put(e.kind + '0', e.x, e.kind === 'turret' || e.kind === 'bat' ? e.y + 9 : e.kind === 'spider' ? e.y + 16 : e.y + 1); for (const c of l.chains) { put('hub', c.x, c.y + 10); for (let r = 12; r <= c.r; r += 12) for (let a = 0; a < c.arms; a++) put('link', c.x + Math.cos(0.7 + a * Math.PI) * r, c.y + 7 + Math.sin(0.7 + a * Math.PI) * r); } for (const c of l.belts) for (let i = 0; i < c.w; i += 16) p.blit(s.belt0, c.x + i - X, c.y - Y); for (const c of l.springs) put('spring0', c.x, c.y + 1); for (const c of l.stamps) p.blit(s.stampMark, c.x - X, c.y + c.len - Y); for (const q of l.plats) for (let i = 0; i < q.w; i += 16) p.blit(s.plat, q.x + i - X, q.y - Y); for (const c of l.crumbles) p.blit(s.crumble, c.x - X, c.y - Y);
put('scrap_run1', l.spawn.x, l.spawn.y + 2); savePng(p.scale(2), out);
