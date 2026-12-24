/** Folds the finished build into one HTML file (dist/share/index.html), for sharing as a single page. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const dist = new URL('../dist/', import.meta.url), file = (p: string) => readFileSync(new URL(p.replace(/^\.?\//, ''), dist), 'utf8');
let html = file('index.html').replace(/<!-- hosted -->[\s\S]*?<!-- \/hosted -->/, '<link rel="icon" href="data:,">'), js = '';
html = html.replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, (_, p) => `<style>${file(p)}</style>`);
html = html.replace(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g, (_, p) => { js += file(p); return ''; });
html = html.replace(/<title>[^<]*<\/title>/, m => `${m}\n<meta name="claude:search" content="Robot Escape, a retro 16-bit style platform game set in post-apocalyptic caves, a toxic desert, a frozen city and a rocket launch site. Run, jump and shoot through thirty-nine levels with rising difficulty, twenty-seven kinds of enemy, checkpoints and four boss fights as a little robot, then watch the escape into space, collecting coins and spending them in a shop. Plays with keyboard, gamepad or touch, in the spirit of classic arcade side-scrollers.">`);
html = html.replace('</body>', () => `<script type="module">${js.replace(/<\/script/gi, '<\\/script')}</script>\n</body>`);
if (!js || /(src|href)="\.?\/assets/.test(html)) throw new Error('Some files were not folded in');
mkdirSync(new URL('share/', dist), { recursive: true }); writeFileSync(new URL('share/index.html', dist), html); console.log(`dist/share/index.html ${(html.length / 1e6).toFixed(2)} MB`);
