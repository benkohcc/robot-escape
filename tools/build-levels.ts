import { writeFileSync } from 'node:fs';
import { FLOATS } from '../src/sim/constants.ts';
import { stage1 } from './stage1.ts';
import { stage2 } from './stage2.ts';
import { stage3 } from './stage3.ts';
import { stage4 } from './stage4.ts';
const all = [...stage1, ...stage2, ...stage3, ...stage4], only = process.argv.find(a => /^\d-\d+$/.test(a));
for (const l of all) {
  if (l.coins.length !== 5) throw new Error(`${l.id} has ${l.coins.length} coins; every level needs 5`);
  if (l.secrets.length !== 3) throw new Error(`${l.id} has ${l.secrets.length} secret boxes; every level needs 3`);
  writeFileSync(new URL(`../src/levels/${l.id}.json`, import.meta.url), JSON.stringify(l));
  console.log(l.id, l.name, `${l.w}x${l.h}`, 'enemies', l.enemies.length, 'props', l.props.length);
}
if (process.argv.includes('-v')) for (const l of all.filter(l => !only || l.id === only)) {
  const g = l.rows.map(r => [...r]); const put = (x: number, y: number, c: string) => { const r = g[Math.floor(y / 16)]; if (r) r[Math.floor(x / 16)] = c; };
  l.coins.forEach(c => put(c.x, c.y, 'o')); l.enemies.forEach(e => put(e.x, e.y - (FLOATS.includes(e.kind) ? 0 : 8), e.kind[0].toUpperCase())); l.cells.forEach(c => put(c.x, c.y, '+')); l.secrets.forEach(c => put(c.x, c.y, '$')); l.checks.forEach(c => put(c.x, c.y - 8, '!')); l.vents.forEach(c => put(c.x, c.y - (c.dir < 0 ? 8 : -8), 'i')); l.chains.forEach(c => put(c.x, c.y, '@')); l.teeth.forEach(c => put(c.x, c.y + 8, 'V')); l.stamps.forEach(c => put(c.x + 8, c.y + 8, 'X')); l.springs.forEach(c => put(c.x, c.y - 8, 'z')); put(l.spawn.x, l.spawn.y - 8, 'S'); put(l.exit.x, l.exit.y - 8, 'E');
  l.sands.forEach(q => { for (let i = 0; i < q.w; i += 16) put(q.x + i, q.y, 's'); }); l.magnets.forEach(q => { for (let i = 0; i < q.w; i += 16) put(q.x + i, q.y - 16, 'U'); }); l.rolls.forEach(q => { put(q.x0, q.y - 8, '('); put(q.x1, q.y - 8, ')'); });
  l.walls.forEach(q => { for (let i = 0; i < q.h; i += 16) put(q.x, q.y + i, 'H'); }); l.pends.forEach(q => put(q.x, q.y + q.len, '@')); l.thaws.forEach(q => { for (let i = 0; i < q.w; i += 16) put(q.x + i, q.y, 't'); });
  l.beams.forEach(q => { for (let i = 0; i < q.len; i += 16) put(q.vert ? q.x : q.x + i, q.vert ? q.y + i : q.y, q.vert ? '|' : '_'); }); l.doors.forEach(q => { for (let i = 0; i < q.h; i += 16) put(q.x, q.y + i, 'D'); put(q.sx, q.sy, '*'); }); l.zaps.forEach(q => { for (let i = 0; i < q.w; i += 16) put(q.x + i, q.y, 'n'); }); l.falls.forEach(q => put(q.x, q.y0 + 8, 'Y')); l.blasts.forEach(q => { put(q.x, q.y + 8, '['); put(q.x + q.w - 8, q.y + 8, ']'); });
  l.plats.forEach(p => { for (let i = 0; i < p.w; i += 16) { put(p.x + i, p.y, '='); if (p.kind === 'line') put(p.x + p.dx + i, p.y + p.dy, '~'); } }); l.crumbles.forEach(c => { for (let i = 0; i < c.w; i += 16) put(c.x + i, c.y, 'c'); });
  for (let x = 0; x < l.w; x += 200) console.log(g.map(r => r.slice(x, x + 200).join('')).join('\n') + '\n');
}
