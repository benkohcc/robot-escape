import Phaser from 'phaser';
import { app } from '../app.ts';
import { ENDING, LEVELS, STAGES } from '../save.ts';
import l1 from '../levels/1-1.json'; import l2 from '../levels/1-2.json'; import l3 from '../levels/1-3.json'; import l4 from '../levels/1-4.json'; import l5 from '../levels/1-5.json';
import l6 from '../levels/1-6.json'; import l7 from '../levels/1-7.json'; import l8 from '../levels/1-8.json'; import l9 from '../levels/1-9.json'; import l10 from '../levels/1-10.json';
import m1 from '../levels/2-1.json'; import m2 from '../levels/2-2.json'; import m3 from '../levels/2-3.json'; import m4 from '../levels/2-4.json'; import m5 from '../levels/2-5.json';
import m6 from '../levels/2-6.json'; import m7 from '../levels/2-7.json'; import m8 from '../levels/2-8.json'; import m9 from '../levels/2-9.json'; import m10 from '../levels/2-10.json';
import n1 from '../levels/3-1.json'; import n2 from '../levels/3-2.json'; import n3 from '../levels/3-3.json'; import n4 from '../levels/3-4.json'; import n5 from '../levels/3-5.json';
import n6 from '../levels/3-6.json'; import n7 from '../levels/3-7.json'; import n8 from '../levels/3-8.json'; import n9 from '../levels/3-9.json'; import n10 from '../levels/3-10.json';
import o1 from '../levels/4-1.json'; import o2 from '../levels/4-2.json'; import o3 from '../levels/4-3.json'; import o4 from '../levels/4-4.json'; import o5 from '../levels/4-5.json';
import o6 from '../levels/4-6.json'; import o7 from '../levels/4-7.json'; import o8 from '../levels/4-8.json'; import o9 from '../levels/4-9.json';
import type { LevelData } from '../sim/types.ts';
import { Button, clock, H, INK, panel, text, type Txt } from './kit.ts';
import { Scenery } from './scenery.ts';
export const LEVEL_DATA = Object.fromEntries([l1, l2, l3, l4, l5, l6, l7, l8, l9, l10, m1, m2, m3, m4, m5, m6, m7, m8, m9, m10, n1, n2, n3, n4, n5, n6, n7, n8, n9, n10, o1, o2, o3, o4, o5, o6, o7, o8, o9].map(l => [l.id, l as unknown as LevelData])) as Record<string, LevelData>;

export class Title extends Phaser.Scene {
  private bg!: Scenery; private bot!: Phaser.GameObjects.Image; private press!: Txt; private t = 0;
  constructor() { super('Title'); }
  create() {
    app.input.flush(); app.pad.show(false, false); app.mood({ stage: 1, level: 1, tension: 0.1, calm: true });
    const w = this.scale.width, st = Math.floor(app.save.d.open / 10); this.bg = new Scenery(this, STAGES[st].theme, 3); this.t = 0;
    const a = this.add.image(w / 2, 24, 'art', 'logo1').setOrigin(0.5, 0), b = this.add.image(w / 2, 82, 'art', 'logo2').setOrigin(0.5, 0);
    this.add.image(w / 2, 205, 'art', 'glow').setScale(1.6, 0.8).setAlpha(0.3).setTint(0x7af7ff).setBlendMode('ADD');
    this.bot = this.add.image(w / 2, 214, 'art', 'scrap_run0').setOrigin(0.5, 1).setScale(2); this.press = text(this, w / 2, 224, '', INK.white, { ox: 0.5 });
    text(this, w / 2, H - 14, `STAGE ${st + 1}: ${STAGES[st].name}`, st ? INK.white : INK.dim, { ox: 0.5 });
    this.tweens.add({ targets: [a, b], y: '+=3', duration: 1700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    const words = () => this.press.setText(app.input.device === 'touch' ? 'TAP TO START' : 'PRESS START'); words(); app.input.onDevice = words;
    this.input.on('pointerup', () => this.go()); this.cameras.main.fadeIn(300); relayout(this);
  }
  private go() { if (this.t < 0.3) return; app.sfx('go'); this.scene.start('Select'); }
  update(_: number, d: number) {
    this.t += d / 1000; app.input.poll(); this.bg.scroll(this.t * 60, 0);
    this.bot.setFrame(`${app.save.d.skin}_run${Math.floor(this.t * 11) % 6}`); this.press.setVisible(this.t % 1 < 0.65);
    const m = app.input.take(); if (m === 'ok' || m === 'shop') this.go();
  }
}
/** Rebuilds a menu screen when the window changes size. */
export function relayout(s: Phaser.Scene, data?: object) {
  const w = s.scale.width, f = () => { if (s.scale.width !== w) s.scene.restart(data); };
  s.scale.on('resize', f); s.events.once('shutdown', () => s.scale.off('resize', f));
}

const CW = 80, CH = 58, GAP = 6, SHOP = LEVELS.length, SETTINGS = SHOP + 1, PER = 10;
export class Select extends Phaser.Scene {
  private bg!: Scenery; private btns: Button[] = []; private at = 0; private cards: { g: Phaser.GameObjects.Graphics; x: number; y: number }[] = []; private x = 0; private page = 0; private name!: Txt; private info!: Txt;
  constructor() { super('Select'); }
  create(data: { at?: number; page?: number }) {
    app.input.flush(); app.pad.show(false, false); app.input.onDevice = () => {}; app.mood({ stage: 1, level: 1, tension: 0.1, calm: true });
    const w = this.scale.width, S = app.save, at = data?.at ?? S.d.open, page = this.page = data?.page ?? Math.floor(Math.min(at, SHOP - 1) / PER); this.bg = new Scenery(this, STAGES[page].theme, 3); this.cards = [];
    this.add.rectangle(0, 0, w, H, 0x0a0c16, 0.45).setOrigin(0);
    const head = text(this, w / 2, 10, `STAGE ${page + 1}: ${STAGES[page].name}`, INK.white, { ox: 0.5, k: 2 });
    // Arrows turn to the other stages
    for (const d of [-1, 1]) if (STAGES[page + d]) { const ax = w / 2 + d * (head.width / 2 + 22); text(this, ax, 10, d < 0 ? '<' : '>', INK.gold, { ox: 0.5, k: 2 }); this.add.zone(ax, 16, 48, 34).setInteractive({ useHandCursor: true }).on('pointerup', () => this.turn(d)); }
    this.at = at; const x0 = Math.round((w - CW * 5 - GAP * 4) / 2);
    LEVELS.slice(page * PER, page * PER + PER).forEach((id, n0) => {
      const i = page * PER + n0, x = x0 + n0 % 5 * (CW + GAP), y = 34 + Math.floor(n0 / 5) * (CH + GAP), open = i <= S.d.open, g = this.add.graphics(), m = x + CW / 2; this.cards.push({ g, x, y });
      text(this, m, y + 7, id, open ? (LEVEL_DATA[id]?.boss ? INK.red : INK.cyan) : INK.dark, { ox: 0.5, k: 2 });
      if (!open) this.add.image(m, y + 37, 'art', 'i_lock');
      else if (id === ENDING) { text(this, m, y + 26, 'THE', INK.gold, { ox: 0.5 }); text(this, m, y + 38, 'ESCAPE', INK.gold, { ox: 0.5 }); }
      else {
        const c = S.coins(id), b = S.d.best[id]; for (let k = 0; k < 5; k++) this.add.image(m - 26 + k * 13, y + 31, 'art', c[k] ? 'gear1' : 'gear0');
        [c.every(Boolean) ? 'coins' : 'none', b?.clean ? 'clean' : 'none', b?.fast ? 'time' : 'none'].forEach((k, n) => this.add.image(m - 33 + n * 11, y + 46, 'art', 'mini_' + k)); S.secrets(id).forEach((on, n) => this.add.image(m + 8 + n * 11, y + 46, 'art', on ? 'star1' : 'star0'));
      }
      const z = this.add.zone(x, y, CW, CH).setOrigin(0).setInteractive({ useHandCursor: open }); z.on('pointerup', () => { this.at = i; this.mark(); this.play(i); }); z.on('pointerover', () => { this.at = i; this.mark(); });
    });
    this.name = text(this, w / 2, 163, '', INK.white, { ox: 0.5 }); this.info = text(this, w / 2, 177, '', INK.dim, { ox: 0.5 });
    const bw = 118; this.btns = [new Button(this, w / 2 - bw - 6, 194, bw, 28, 'SHOP', () => this.shop(), () => { this.at = SHOP; this.mark(); }), new Button(this, w / 2 + 6, 194, bw, 28, 'SETTINGS', () => this.settings(), () => { this.at = SETTINGS; this.mark(); })];
    this.add.image(w / 2 - 78, 238, 'art', 'gear1'); text(this, w / 2 - 68, 234, `${S.balance} COIN${S.balance === 1 ? '' : 'S'}`, INK.gold);
    this.add.image(w / 2 + 14, 238, 'art', 'star1'); text(this, w / 2 + 24, 234, `${S.secretBalance} SECRET`, INK.secret);
    if (!S.works) text(this, w / 2, 254, "THIS BROWSER WON'T KEEP YOUR PROGRESS. USE A BACKUP CODE IN SETTINGS.", INK.red, { ox: 0.5 });
    this.mark(); if (data?.page === undefined) this.cameras.main.fadeIn(200); relayout(this, { at: this.at, page });
    this.events.on('resume', () => this.scene.restart({ at: this.at, page })); this.events.once('shutdown', () => this.events.off('resume'));
  }
  private turn(d: number) { app.sfx('move'); const page = this.page + d; this.scene.restart({ page, at: page * PER + (d > 0 ? 0 : PER - 1) }); }
  private mark() {
    this.cards.forEach((c, i) => { c.g.clear(); panel(c.g, c.x, c.y, CW, CH, this.at === this.page * PER + i ? 0x7af7ff : 0x34466e, this.at === this.page * PER + i ? 0x223358 : 0x151d38); }); this.btns.forEach((b, i) => b.draw(this.at === SHOP + i));
    const id = LEVELS[this.at], S = app.save, b = S.d.best[id]; if (!id) { this.name.setText(''); this.info.setText(''); return; }
    if (this.at > S.d.open) { this.name.setText('LOCKED'); this.info.setText(`BEAT ${LEVELS[this.at - 1]} FIRST`); return; }
    if (id === ENDING) { this.name.setText('THE ESCAPE'); this.info.setText('WATCH THE ENDING'); return; }
    this.name.setText(LEVEL_DATA[id].name); this.info.setText(`${b ? `BEST ${clock(b.time)}` : 'NOT BEATEN YET'}   TARGET ${clock(LEVEL_DATA[id].par).slice(0, -2)}`);
  }
  private play(i: number) { if (i > app.save.d.open) return app.sfx('poor'); app.sfx('go'); if (LEVELS[i] === ENDING) this.scene.start('Ending'); else this.scene.start('Game', { id: LEVELS[i] }); }
  private shop() { app.sfx('pick'); this.scene.pause(); this.scene.launch('Shop', { from: 'Select' }); }
  private settings() { app.sfx('pick'); this.scene.pause(); this.scene.launch('Pause', { from: 'Select' }); }
  update(_: number, d: number) {
    app.input.poll(); this.x += d * 0.012; this.bg.scroll(this.x, 0); const m = app.input.take(); if (!m) return;
    const o = this.at, k = o - this.page * PER, menu = o >= SHOP, base = this.page * PER;
    if (m === 'left') { if (o === SETTINGS) this.at = SHOP; else if (!menu && k > 0) this.at--; else if (!menu && this.page > 0) return this.turn(-1); }
    if (m === 'right') { if (o === SHOP) this.at = SETTINGS; else if (!menu && k < PER - 1) this.at++; else if (!menu && STAGES[this.page + 1]) return this.turn(1); }
    if (m === 'down' && !menu) this.at = k < 5 ? o + 5 : k < 8 ? SHOP : SETTINGS; if (m === 'up') this.at = menu ? base + (o === SHOP ? 6 : 8) : k >= 5 ? o - 5 : o;
    if (o !== this.at) { this.mark(); app.sfx('move'); } if (m === 'shop') this.shop(); if (m === 'pause') this.settings();
    if (m === 'ok') this.at < SHOP ? this.play(this.at) : this.at === SHOP ? this.shop() : this.settings();
  }
}
