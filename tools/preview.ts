import { allSprites } from '../src/art/sprites.ts';
import { fontSheet, logo } from '../src/art/font.ts';
import { Px } from '../src/art/px.ts';
import { savePng } from './png.ts';
const out = process.argv[2], s = allSprites();
s.font = fontSheet(); s.logo = logo('ROBOT', 6, [0xeaffff, 0x9ff6ff, 0x4fd6ff, 0x2a8fd0, 0x1b4f8f], 0x0a0c16);
const p = new Px(640, 560).rect(0, 0, 640, 560, 0x35506a); let x = 4, y = 4, row = 0;
for (const k in s) { if (/^(rust|moss)_(?!idle0$|run1$)/.test(k)) continue; const q = s[k]; if (x + q.w > 636) { x = 4; y += row + 3; row = 0; } p.blit(q, x, y); x += q.w + 3; row = Math.max(row, q.h); }
savePng(p.scale(2), out); console.log(Object.keys(s).length, 'sprites, bottom', y + row);
