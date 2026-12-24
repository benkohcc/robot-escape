import Phaser from 'phaser';
import { app } from '../app.ts';
import { ITEMS, wearable, type Item } from '../save.ts';
import { backupDialog } from '../ui/backup.ts';
import type { SkinId } from '../art/sprites.ts';
import { Button, H, INK, panel, text, wrap, type Txt } from './kit.ts';
import type { Game } from './game.ts';

/** What each shelf holds, and how wide its slots are. */
const SHELVES: { w: number; parts: { label: string; group: Item['group']; from?: number; to?: number }[] }[] = [
  { w: 36, parts: [{ label: 'GUN', group: 'GUN' }] },
  { w: 31, parts: [{ label: 'MOVE', group: 'MOVE' }, { label: 'DEFENSE', group: 'DEFENSE' }] },
  { w: 36, parts: [{ label: 'SECRET SKINS', group: 'SECRET', to: 7 }] },
  { w: 36, parts: [{ label: 'MORE SECRET SKINS', group: 'SECRET', from: 7 }] },
  { w: 35, parts: [{ label: 'SKINS', group: 'SKINS' }, { label: 'SPECIAL', group: 'SPECIAL' }] },
];
const STATE: Record<string, [string, string]> = { SKINS: ['WEAR', 'WEARING'], X: ['', 'OWNED'] };

/** Opens from the bag icon at any time. The level behind it stays frozen until it closes. */
export class Shop extends Phaser.Scene {
  private from = 'Game'; private at = 0; private cells: { it: Item | null; x: number; y: number; row: number; w: number; g: Phaser.GameObjects.Graphics; img: Phaser.GameObjects.Image; tag: Txt }[] = [];
  private title!: Txt; private body!: Txt; private price!: Txt; private bal!: Txt; private bal2!: Txt; private buy!: Button; private shut!: Button; private bot!: Phaser.GameObjects.Image; private t = 0; private msg = 0;
  constructor() { super('Shop'); }
  create(data: { from: string }) {
    this.from = data.from; app.input.flush(); app.pad.show(false, false); app.music?.duck(true); this.cells = []; this.at = 0; this.t = 0;
    const w = this.scale.width, X = Math.round(w / 2 - 214) + Math.round(Math.max(0, app.safe().l - app.safe().r) / 4);
    this.add.rectangle(0, 0, w, H, 0x0a0c16, 0.78).setOrigin(0).setInteractive(); const g = this.add.graphics(); panel(g, X, 6, 428, 258, 0x46608c, 0x10172e);
    text(this, X + 12, 15, 'SHOP', INK.white, { k: 2 }); this.add.image(X + 86, 24, 'art', 'gear1').setScale(1.4); this.bal = text(this, X + 98, 15, '', INK.gold, { k: 2 }); this.add.image(X + 164, 24, 'art', 'star1').setScale(1.4); this.bal2 = text(this, X + 176, 15, '', INK.secret, { k: 2 });
    SHELVES.forEach(({ w: wide, parts }, row) => {
      const y = 42 + row * 44, cw = Math.min(32, wide - 1); let x = X + 12;
      const add = (it: Item | null) => {
        const i = this.cells.length, gg = this.add.graphics(), cx = x + cw / 2, img = this.add.image(cx, y + 21, 'art', it ? (wearable(it) ? (it.live ? it.id + '_idle0' : 'i_lock') : 'i_' + it.id) : 'scrap_idle0');
        const tag = text(this, cx, y + 32, '', INK.gold, { ox: 0.5 }); this.cells.push({ it, x, y: y + 9, row, w: cw, g: gg, img, tag });
        this.add.zone(x, y + 6, wide, 36).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', () => { if (this.at !== i) { this.at = i; app.sfx('move'); this.draw(); } }); x += wide;
      };
      parts.forEach((p, k) => { if (k) x += 10; text(this, x, y, p.label, p.group === 'SECRET' ? INK.secret : INK.dim); if (p.group === 'SKINS') add(null); ITEMS.filter(i => i.group === p.group).slice(p.from ?? 0, p.to).forEach(add); });
    });
    const px = X + 274; panel(g, px, 42, 144, 176, 0x34466e, 0x1a2344); this.bot = this.add.image(px + 72, 104, 'art', 'scrap_idle0').setOrigin(0.5, 1).setScale(2);
    this.title = text(this, px + 72, 112, '', INK.white, { ox: 0.5 }); this.body = text(this, px + 8, 126, '', INK.dim); this.price = text(this, px + 72, 172, '', INK.gold, { ox: 0.5 });
    this.buy = new Button(this, px + 8, 186, 128, 26, 'BUY', () => this.act()); this.shut = new Button(this, px, 226, 144, 30, this.from === 'Game' ? 'BACK TO GAME' : 'BACK', () => this.close()); this.draw();
    const re = () => this.scene.restart(data); const w0 = w, f = () => { if (this.scale.width !== w0) re(); }; this.scale.on('resize', f); this.events.once('shutdown', () => this.scale.off('resize', f));
  }
  private draw() {
    const S = app.save; this.bal.setText(String(S.balance)); this.bal2.setText(String(S.secretBalance));
    this.cells.forEach((c, i) => {
      const live = !c.it || c.it.live, own = !c.it || S.has(c.it.id), worn = c.it ? S.d.skin === c.it.id : S.d.skin === 'scrap', on = i === this.at;
      c.g.clear(); panel(c.g, c.x, c.y, c.w, 33, on ? 0x7af7ff : own ? 0x2f8a62 : 0x34466e, on ? 0x2b4a78 : 0x161e3a); c.img.setAlpha(live ? 1 : 0.32); c.img.y = c.y + 12; if (c.img.height > 20) c.img.setScale(0.75); this.shade(c.img, c.it); c.tag.y = c.y + 23;
      const skin = wearable(c.it); c.tag.setText(!live ? 'SOON' : skin && worn ? 'ON' : own ? 'OK' : String(c.it!.price)).setTint(!live ? INK.dark : own ? INK.green : S.purse(c.it!) < c.it!.price ? INK.red : c.it!.group === 'SECRET' ? INK.secret : INK.gold);
    });
    const it = this.cells[this.at].it, own = !it || S.has(it.id), skin = wearable(it), worn = it ? S.d.skin === it.id : S.d.skin === 'scrap', live = !it || it.live, hid = it?.group === 'SECRET' && !own, have = it ? S.purse(it) : 0, wait = !own && !!it?.needs && !S.has(it.needs);
    this.title.setText(hid ? '???' : it?.name ?? 'SCRAP SKIN').setTint(it?.group === 'SECRET' ? INK.secret : INK.white); this.body.setText(wrap(hid ? it!.riddle! + ' WEARING IT GIVES A SECRET ABILITY.' : live ? it?.text ?? 'YOUR ORIGINAL SHELL.' : it!.text + ' COMING IN THE FULL GAME.', 21));
    this.price.setText(own ? '' : hid ? `${it!.price} SECRET COINS` : `PRICE ${it!.price}`).setTint(live && have < it!?.price ? INK.red : hid ? INK.secret : INK.gold);
    this.buy.label.setText(!live ? 'COMING SOON' : own ? (skin ? STATE.SKINS[worn ? 1 : 0] : STATE.X[1]) : wait ? 'BUY LEVEL I FIRST' : have < it!.price ? `NEED ${it!.price - have} MORE` : 'BUY'); this.buy.draw(live && !wait && (!own ? have >= it!.price : skin && !worn)); this.shut.draw(false);
  }
  /** Secret skins stay in shadow until they are bought. */
  private shade(i: Phaser.GameObjects.Image, it: Item | null) { if (it?.group === 'SECRET' && !app.save.has(it.id)) i.setTint(0x4c2a8c).setTintMode(Phaser.TintModes.FILL); else i.setTintMode(Phaser.TintModes.MULTIPLY).clearTint(); }
  private act() {
    const c = this.cells[this.at], S = app.save, it = c.it, skin = wearable(it);
    if (!it || S.has(it.id)) { if (!skin) return; S.d.skin = (it?.id ?? 'scrap') as SkinId; S.write(); app.sfx('skin'); }
    else if (S.buy(it.id)) app.sfx(skin ? 'skin' : 'buy'); else { app.sfx('poor'); this.msg = 0.3; }
    // Purchases work at once, even in the middle of a fight
    if (this.from === 'Game') (this.scene.get('Game') as Game).refit(); this.draw();
  }
  private close() { if (this.t < 0.15) return; app.sfx('pick'); app.music?.duck(false); app.input.flush(); this.scene.stop(); if (this.from === 'Game') (this.scene.get('Game') as Game).menuClosed(); else this.scene.resume(this.from); }
  update(_: number, d: number) {
    this.t += d / 1000; app.input.poll(); this.msg = Math.max(0, this.msg - d / 1000); this.bal.setTint(this.msg > 0 && Math.floor(this.msg * 20) % 2 ? INK.red : INK.gold);
    const it = this.cells[this.at].it, look = it && wearable(it) && it.live ? it.id : it ? app.save.d.skin : 'scrap', id = it?.id;
    this.bot.setFrame(`${look}_${id === 'hover' ? 'hover' : id === 'dash' ? 'dash' : it?.group === 'GUN' ? 'idle0_s' : Math.floor(this.t * 2) % 2 ? 'idle1' : 'idle0'}`); this.shade(this.bot, it);
    const m = app.input.take(); if (!m) return; const c = this.cells[this.at], row = (r: number) => this.cells.map((x, i) => ({ x, i })).filter(o => o.x.row === r);
    const o = this.at; if (m === 'left' && this.cells[this.at - 1]?.row === c.row) this.at--; if (m === 'right' && this.cells[this.at + 1]?.row === c.row) this.at++;
    if (m === 'up' || m === 'down') { const r = row(c.row + (m === 'up' ? -1 : 1)); if (r.length) this.at = r.reduce((a, b) => Math.abs(b.x.x - c.x) < Math.abs(a.x.x - c.x) ? b : a).i; }
    if (this.at !== o) { app.sfx('move'); this.draw(); } if (m === 'ok') this.act(); if (m === 'shop' || m === 'pause' || m === 'back') this.close();
  }
}

export class Pause extends Phaser.Scene {
  private from = 'Game'; private rows: { b: Button; label: () => string; side?: (d: number) => void }[] = []; private at = 0; private busy = false;
  constructor() { super('Pause'); }
  create(data: { from: string }) {
    this.from = data.from; app.input.flush(); app.pad.show(false, false); app.music?.duck(true); this.rows = []; this.at = 0; this.busy = false; const w = this.scale.width, S = app.save.d.set, game = this.from === 'Game';
    this.add.rectangle(0, 0, w, H, 0x0a0c16, 0.72).setOrigin(0).setInteractive(); text(this, w / 2, 14, game ? 'PAUSED' : 'SETTINGS', INK.white, { ox: 0.5, k: 2 });
    const bar = (n: number) => '='.repeat(n) + '-'.repeat(10 - n), vol = (k: 'music' | 'sfx') => (d: number) => { S[k] = d ? Phaser.Math.Clamp(S[k] + d, 0, 10) : (S[k] >= 10 ? 0 : S[k] + 1); app.volumes(); app.save.write(); app.sfx('pick'); };
    const list: [() => string, (d: number) => void, boolean][] = [
      [() => game ? 'RESUME' : 'BACK', () => this.close(), false], ...(game ? [[() => 'SHOP', () => this.toShop(), false], ...((this.scene.get('Game') as Game).saved ? [[() => 'LAST CHECKPOINT', () => this.leave('retry'), false]] : []), [() => 'RESTART LEVEL', () => this.leave('restart'), false]] as [() => string, () => void, boolean][] : []),
      [() => `MUSIC  < ${bar(S.music)} >`, vol('music'), true], [() => `SOUND  < ${bar(S.sfx)} >`, vol('sfx'), true], [() => `SCREEN SHAKE  ${S.shake ? 'ON' : 'OFF'}`, () => { S.shake = !S.shake; app.save.write(); app.sfx('pick'); }, true],
      ...(document.fullscreenEnabled ? [[() => `FULLSCREEN  ${document.fullscreenElement ? 'ON' : 'OFF'}`, () => { const e = document.fullscreenElement; void (e ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}); }, false] as [() => string, () => void, boolean]] : []),
      ...(game ? [[() => 'LEVEL SELECT', () => this.leave('select'), false] as [() => string, () => void, boolean]] : [[() => 'BACKUP CODE', () => this.backup(), false] as [() => string, () => void, boolean]]),
    ];
    const gap = Math.min(31, Math.floor(232 / list.length));
    list.forEach(([label, act, side], i) => { const b = new Button(this, w / 2 - 110, 36 + i * gap, 220, gap - 3, label(), () => { this.at = i; act(0); this.draw(); }, () => { this.at = i; this.draw(); }); this.rows.push({ b, label, side: side ? act : undefined }); });
    this.draw(); const w0 = w, f = () => { if (this.scale.width !== w0) this.scene.restart(data); }; this.scale.on('resize', f); this.events.once('shutdown', () => this.scale.off('resize', f));
  }
  private draw() { this.rows.forEach((r, i) => { r.b.label.setText(r.label()); r.b.draw(i === this.at); }); }
  private backup() { this.busy = true; backupDialog(app.save, ok => { this.busy = false; app.volumes(); if (ok) this.close(); }); }
  private toShop() { app.sfx('pick'); app.input.flush(); this.scene.stop(); this.scene.launch('Shop', { from: 'Game' }); this.scene.bringToTop('Shop'); }
  private leave(to: 'restart' | 'retry' | 'select') { app.music?.duck(false); app.input.flush(); this.scene.stop(); (this.scene.get('Game') as Game).leave(to); }
  private close() { app.sfx('pick'); app.music?.duck(false); app.input.flush(); this.scene.stop(); if (this.from === 'Game') (this.scene.get('Game') as Game).menuClosed(); else this.scene.resume(this.from); }
  update() {
    app.input.poll(); const m = app.input.take(); if (!m || this.busy) return; const r = this.rows[this.at];
    if (m === 'up') this.at = (this.at + this.rows.length - 1) % this.rows.length; if (m === 'down') this.at = (this.at + 1) % this.rows.length; if (m === 'up' || m === 'down') { app.sfx('move'); this.draw(); }
    if ((m === 'left' || m === 'right') && r.side) { r.side(m === 'left' ? -1 : 1); this.draw(); } if (m === 'ok') { r.b.act(); } if (m === 'pause' || m === 'back') this.close();
  }
}
