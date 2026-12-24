import Phaser from 'phaser';
import { app } from '../app.ts';
import { LEVELS } from '../save.ts';
import { BOSSES } from '../sim/constants.ts';
import type { World } from '../sim/world.ts';
import { clock, H, INK, panel, text, type Txt } from './kit.ts';
import { tMinus } from './site.ts';
import type { Game } from './game.ts';

export class Hud extends Phaser.Scene {
  private game_!: Game; private pips: Phaser.GameObjects.Image[] = []; private coins: Phaser.GameObjects.Image[] = []; private bag!: Phaser.GameObjects.Image; private hold!: Phaser.GameObjects.Graphics; private holdZ!: Phaser.GameObjects.Zone; private bagZ!: Phaser.GameObjects.Zone;
  private stars: Phaser.GameObjects.Image[] = []; private bal2!: Txt; private bal!: Txt; private clk!: Txt; private boss!: Phaser.GameObjects.Graphics; private bossT!: Txt; private count!: Txt; private beam!: Phaser.GameObjects.Image; private beamT!: Txt; private banner!: Phaser.GameObjects.Container; private big!: Txt; private note!: Txt; private noteT = 0; private over: Phaser.GameObjects.GameObject[] = []; private skip: (() => void) | null = null; private flash = 0; private lastHp = 0; private hpSeen = 1;
  constructor() { super('Hud'); }
  create(data: { game: Game }) {
    this.game_ = data.game; this.pips = []; this.coins = []; this.stars = []; this.over = []; this.skip = null; this.noteT = 0; this.hpSeen = 1;
    for (let i = 0; i < 9; i++) this.pips.push(this.add.image(0, 0, 'art', 'pip1').setOrigin(0)); for (let i = 0; i < 5; i++) this.coins.push(this.add.image(0, 0, 'art', 'gear0').setOrigin(0));
    for (let i = 0; i < 3; i++) this.stars.push(this.add.image(0, 0, 'art', 'star0').setOrigin(0)); this.bal2 = text(this, 0, 0, '', INK.secret, { ox: 1 });
    this.bal = text(this, 0, 0, '', INK.gold, { ox: 1 }); this.clk = text(this, 0, 0, '', INK.dim);
    this.bag = this.add.image(0, 0, 'art', 'shopIcon').setOrigin(1, 0); this.bagZ = this.add.zone(0, 0, 44, 40).setOrigin(1, 0).setInteractive({ useHandCursor: true }); this.bagZ.on('pointerup', () => this.game_.openShop());
    this.hold = this.add.graphics(); this.holdZ = this.add.zone(0, 0, 30, 40).setOrigin(1, 0).setInteractive({ useHandCursor: true }); this.holdZ.on('pointerup', () => this.game_.openPause());
    this.boss = this.add.graphics(); this.bossT = text(this, 0, 0, BOSSES[this.game_.level.boss?.kind ?? 'digger'].name, INK.white, { ox: 0.5 }).setVisible(false);
    this.count = text(this, 0, 33, '', INK.gold, { ox: 0.5 }).setVisible(false); this.beam = this.add.image(0, 0, 'art', 'i_strike').setOrigin(0).setVisible(false); this.beamT = text(this, 0, 0, '', INK.cyan);
    this.big = text(this, 0, 104, '', INK.white, { ox: 0.5, k: 5 }); this.note = text(this, 0, 56, '', INK.white, { ox: 0.5 });
    const l = this.game_.level, g = this.add.graphics(); g.fillStyle(0x0a0c16, 0.6).fillRect(-400, -4, 800, 44).fillStyle(0x7af7ff, 0.8).fillRect(-400, -4, 800, 1).fillRect(-400, 39, 800, 1);
    this.banner = this.add.container(0, 72, [g, text(this, 0, 2, `STAGE ${l.stage}  LEVEL ${l.level}`, INK.cyan, { ox: 0.5 }), text(this, 0, 15, l.name, INK.white, { ox: 0.5, k: 2 })]);
    this.tweens.add({ targets: this.banner, alpha: 0, delay: 1500, duration: 400 }); this.place(); this.scale.on('resize', this.place, this); this.events.once('shutdown', () => this.scale.off('resize', this.place, this));
    this.input.on('pointerup', () => { if (this.skip) this.skip(); });
  }
  private place() {
    const w = this.scale.width, k = H / Math.max(1, innerHeight), s = app.safe(), L = 8 + s.l * k, R = w - 6 - s.r * k, T = 6;
    this.pips.forEach((p, i) => p.setPosition(L + i * 10, T)); this.coins.forEach((c, i) => c.setPosition(L - 1 + i * 12, T + 14)); this.stars.forEach((c, i) => c.setPosition(L + 65 + i * 12, T + 14)); this.bal2.setPosition(R - 2, T + 39); this.clk.setPosition(L, T + 29); this.beam.setPosition(L - 2, T + 41); this.beamT.setPosition(L + 21, T + 48); this.count.x = w / 2;
    this.bag.setPosition(R, T); this.bagZ.setPosition(R + 6, 0); this.bal.setPosition(R - 2, T + 28); this.hold.setPosition(R - 48, T); this.holdZ.setPosition(R - 32, 0);
    this.hold.clear().fillStyle(0x0a0c16).fillRect(0, 2, 16, 20).fillStyle(0x46608c).fillRect(1, 3, 14, 18).fillStyle(0x1e2744).fillRect(2, 4, 12, 16).fillStyle(0xe8f6ff).fillRect(5, 8, 2, 8).fillRect(9, 8, 2, 8);
    this.banner.x = this.big.x = this.note.x = this.bossT.x = w / 2;
  }
  say(s: string, secs = 3) { this.note.setText(s); this.noteT = secs; }
  setBig(s: string) { if (this.big.text !== s) { this.big.setText(s); if (s) { this.big.setScale(1.5); this.tweens.add({ targets: this.big, scale: 1, duration: 160 }); } } }
  bump() { this.flash = 0.25; }
  sync(w: World, dt: number) {
    const p = w.s.p; if (p.hp < this.lastHp) this.flash = 0.4; this.lastHp = p.hp; this.flash = Math.max(0, this.flash - dt);
    this.pips.forEach((q, i) => q.setVisible(i < w.maxHp).setFrame(i < p.hp ? 'pip1' : 'pip0').setY(6 + (p.hp <= 2 && p.hp > 0 && i < p.hp && Math.floor(w.time * 5) % 2 ? -1 : 0)));
    this.coins.forEach((c, i) => c.setFrame(w.s.coins[i] ? 'gear1' : 'gear0')); this.stars.forEach((c, i) => c.setFrame(w.s.secrets[i] ? 'star1' : 'star0')); this.bal2.setText(app.save.found ? `${app.save.secretBalance} SECRET` : ''); this.bal.setText(`${app.save.balance} COIN${app.save.balance === 1 ? "" : "S"}`); this.clk.setText(clock(w.time));
    const gun = w.loadout.strike, left = p.strike; this.beam.setVisible(gun).setAlpha(left > 0 ? 0.35 : 1); this.beamT.setVisible(gun).setText(left > 0 ? String(Math.ceil(left)) : 'READY').setTint(left > 0 ? INK.dim : INK.cyan); app.pad.charge(left <= 0);
    this.noteT -= dt; this.note.setVisible(this.noteT > 0 && !this.over.length);
    const b = w.s.boss, on = !!b && !['sleep', 'dead', 'drop'].includes(b.st); this.bossT.setVisible(on); this.count.setVisible(on && this.game_.level.boss?.kind === 'gate'); if (this.count.visible) this.count.setText(`LAUNCH IN T-MINUS ${tMinus(b!.hp, b!.max)}`).setTint(b!.phase === 3 && Math.floor(w.time * 3) % 2 ? INK.red : INK.gold); this.boss.clear();
    if (on) { const W = 180, x = Math.round(this.scale.width / 2 - W / 2), f = b!.hp / b!.max; this.hpSeen += (f - this.hpSeen) * Math.min(1, dt * 4); this.bossT.y = 8; this.boss.fillStyle(0x0a0c16).fillRect(x - 2, 19, W + 4, 10).fillStyle(0x3a1a2c).fillRect(x, 21, W, 6).fillStyle(0xfff0c0).fillRect(x, 21, Math.round(W * this.hpSeen), 6).fillStyle(b!.phase === 3 ? 0xff3b30 : b!.phase === 2 ? 0xff5a3c : 0xf2ac32).fillRect(x, 21, Math.round(W * f), 6).fillStyle(0x0a0c16); for (const k of this.game_.level.boss?.kind === 'gate' ? [1 / 3, 2 / 3] : [1 / 2]) this.boss.fillRect(Math.round(x + W * k), 21, 1, 6); }
  }
  results(o: { time: number; secrets: number; record: boolean; coins: number; clean: boolean; fast: boolean; par: number; boss: boolean }, done: () => void) {
    const w = this.scale.width, x = Math.round(w / 2 - 120), g = this.add.graphics(); panel(g, x, 52, 240, 160, 0x7af7ff, 0x141b34); const put = (t: Phaser.GameObjects.GameObject) => { this.over.push(t); return t; }; put(g);
    put(text(this, w / 2, 62, o.boss ? 'BOSS DEFEATED!' : 'LEVEL CLEAR!', INK.gold, { ox: 0.5, k: 2 })); put(text(this, w / 2, 88, `TIME ${clock(o.time)}${o.record ? '  NEW BEST!' : ''}`, INK.white, { ox: 0.5 }));
    const M: [string, boolean, string][] = [['coins', o.coins === 5, `${o.coins}/5 COINS`], ['clean', o.clean, 'NO DAMAGE'], ['time', o.fast, `UNDER ${clock(o.par).slice(0, -2)}`]];
    M.forEach(([k, ok, label], i) => { const mx = w / 2 + (i - 1) * 74, im = this.add.image(mx, 126, 'art', 'medal_none').setScale(1.5); put(im); put(text(this, mx, 150, label, ok ? INK.white : INK.dark, { ox: 0.5 })); if (ok) this.time.delayedCall(350 + i * 260, () => { if (!im.active) return; im.setFrame('medal_' + k).setScale(2.4); this.tweens.add({ targets: im, scale: 1.5, duration: 180 }); app.sfx('medal', 0, i); }); });
    put(text(this, w / 2, 168, `SECRET COINS ${o.secrets}/3`, o.secrets ? INK.secret : INK.dark, { ox: 0.5 }));
    put(text(this, w / 2, 186, app.input.device === 'touch' ? 'TAP TO CONTINUE' : 'PRESS START', INK.dim, { ox: 0.5 }));
    let gone = false; const go = () => { if (gone) return; gone = true; this.skip = null; done(); }; this.time.delayedCall(500, () => { this.skip = go; }); this.time.delayedCall(4200, go);
  }
  update() { if (this.skip) { const m = app.input.take(); if (m === 'ok') this.skip(); } }
}
export const nextLevel = (id: string) => LEVELS[LEVELS.indexOf(id) + 1];
