/** Paints the Home Screen icons and the picture shown with shared links from the game's own art. */
import { mkdirSync, copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { allSprites } from '../src/art/sprites.ts';
import { logo } from '../src/art/font.ts';
import { backdrop, parallax } from '../src/art/world-art.ts';
import { Px } from '../src/art/px.ts';
import { savePng } from './png.ts';
const pub = new URL('../public/', import.meta.url), at = (f: string) => new URL(f, pub).pathname, s = allSprites(); mkdirSync(pub, { recursive: true });
const icon = (n: number) => { const p = new Px(n, n), sky = backdrop('pad', 720, 270); p.blit(sky, 0, 0, 300, 150 - n, n, n); p.rect(0, n - 9, n, 9, 0x2a2f4a).rect(0, n - 9, n, 2, 0x7a86b8); return p.blit(s.scrap_idle0.scale(2), Math.round(n / 2) - 28, n - 9 - 56 + 2); };
savePng(icon(64).scale(8), at('icon-512.png')); savePng(icon(64).scale(3), at('icon-192.png')); savePng(icon(60).scale(3), at('icon-180.png')); savePng(icon(64), at('icon-64.png'));
const c = new Px(400, 210); c.blit(backdrop('pad', 720, 270), 0, 0, 160, 50, 400, 210); for (const i of [0, 1, 2] as const) c.blit(parallax('pad', i), 0, 0, 60, 60, 400, 210);
const a = logo('ROBOT', 6, [0xeaffff, 0x9ff6ff, 0x4fd6ff, 0x2a8fd0, 0x1b4f8f], 0x0a0c16), b = logo('ESCAPE', 6, [0xfff3b0, 0xffd046, 0xf2ac32, 0xe0703a, 0x8c2f4a], 0x0a0c16);
c.blit(a, Math.round(200 - a.w / 2), 16); c.blit(b, Math.round(200 - b.w / 2), 22 + a.h); c.blit(s.scrap_idle0.scale(3), 158, 122); savePng(c.scale(3), at('share.png'));
writeFileSync(at('licenses.txt'), ['Robot Escape uses these open source libraries.', ...['phaser/LICENSE.md', 'matter-js/LICENSE'].map(f => `== ${f.split('/')[0]} ==\n\n${readFileSync(new URL('../node_modules/' + f, import.meta.url), 'utf8').trim()}`)].join('\n\n') + '\n');
