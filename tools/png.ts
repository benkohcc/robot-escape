import { deflateSync, crc32 } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import type { Px } from '../src/art/px.ts';
export function savePng(p: Px, file: string) {
  const raw = Buffer.alloc((p.w * 4 + 1) * p.h); for (let y = 0; y < p.h; y++) Buffer.from(p.d.buffer, y * p.w * 4, p.w * 4).copy(raw, y * (p.w * 4 + 1) + 1);
  const chunk = (t: string, d: Buffer) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), c = Buffer.alloc(4); l.writeUInt32BE(d.length); c.writeUInt32BE(crc32(b) >>> 0); return Buffer.concat([l, b, c]); };
  const h = Buffer.alloc(13); h.writeUInt32BE(p.w, 0); h.writeUInt32BE(p.h, 4); h[8] = 8; h[9] = 6;
  writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', h), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}
