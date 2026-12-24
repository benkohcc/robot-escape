import { Px } from './px.ts';
/** 5x7 capital letters, one byte per column with the lowest bit at the top. */
const G: Record<string, string> = {
  A: '7E1111117E', B: '7F49494936', C: '3E41414122', D: '7F4141221C', E: '7F49494941', F: '7F09090901', G: '3E4149497A', H: '7F0808087F', I: '00417F4100', J: '2040413F01', K: '7F08142241', L: '7F40404040', M: '7F020C027F',
  N: '7F0408107F', O: '3E4141413E', P: '7F09090906', Q: '3E4151215E', R: '7F09192946', S: '4649494931', T: '01017F0101', U: '3F4040403F', V: '1F2040201F', W: '3F4038403F', X: '6314081463', Y: '0708700807', Z: '6151494543',
  0: '3E5149453E', 1: '00427F4000', 2: '4261514946', 3: '2141454B31', 4: '1814127F10', 5: '2745454539', 6: '3C4A494930', 7: '0171090503', 8: '3649494936', 9: '064949291E',
  '!': '00005F0000', '?': '0201510906', '.': '0060600000', ',': '0050300000', ':': '0036360000', '-': '0808080808', '+': '08083E0808', '/': '2010080402', '(': '001C224100', ')': '0041221C00', "'": '0005030000', '%': '2313086462', '=': '1414141414', '<': '0814224100', '>': '0041221408', '*': '14083E0814', '&': '3649552250',
};
export const CHARS = ' ' + Object.keys(G).join('');
export const glyph = (ch: string, x: number, y: number) => { const g = G[ch]; return !!g && x < 5 && y < 7 && (parseInt(g.slice(x * 2, x * 2 + 2), 16) >> y & 1) === 1; };
/** White letters with a dark lower-right shadow, in 7x9 cells, 16 per row. */
export function fontSheet(): Px {
  const p = new Px(16 * 7, Math.ceil(CHARS.length / 16) * 9);
  [...CHARS].forEach((c, i) => { const ox = i % 16 * 7, oy = (i / 16 | 0) * 9; for (const pass of [0, 1]) for (let y = 0; y < 7; y++) for (let x = 0; x < 5; x++) if (glyph(c, x, y)) { if (pass) p.set(ox + x, oy + y, 0xffffff); else p.set(ox + x + 1, oy + y + 1, 0x0a0c16); } });
  return p;
}
/** Big lettering with a vertical color ramp, a bevel and an outline. */
export function logo(text: string, k: number, ramp: number[], edge: number): Px {
  const p = new Px(text.length * 6 * k + 4, 7 * k + 6);
  [...text].forEach((c, i) => { for (let y = 0; y < 7; y++) for (let x = 0; x < 5; x++) if (glyph(c, x, y)) for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) {
    const top = v === 0 && !glyph(c, x, y - 1), bot = v === k - 1 && !glyph(c, x, y + 1);
    p.set(2 + (i * 6 + x) * k + u, 2 + y * k + v, top ? 0xffffff : bot ? ramp[ramp.length - 1] : ramp[Math.min(ramp.length - 2, (y * k + v) / (7 * k) * (ramp.length - 1) | 0)]);
  } });
  p.outline(edge); const q = new Px(p.w, p.h);
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.a(x, y)) q.set(x, y + 2, edge);
  return q.blit(p, 0, 0);
}
