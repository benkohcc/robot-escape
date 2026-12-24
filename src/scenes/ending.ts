import Phaser from 'phaser';
import { app } from '../app.ts';
import { cloud, greenPlanet, nebula, newWorld, ruinedEarth, stars } from '../art/space.ts';
import { LEVELS, PLAYABLE } from '../save.ts';
import { addTexture, clock, H, INK, text, type Txt } from './kit.ts';
import { Scenery } from './scenery.ts';

type Img = Phaser.GameObjects.Image;
/** When each part begins, in seconds. */
export const CUE = { hatch: 4.6, board: 6.6, count: 8.6, fire: 11.6, lift: 13.6, space: 27, drift: 42, planet: 53, land: 66, down: 73, out: 75.2, credits: 82 };
const clamp = (x: number) => Math.max(0, Math.min(1, x)), at = (t: number, a: number, b: number) => clamp((t - a) / (b - a)), ease = (u: number) => u * u * (3 - 2 * u);
const GROUND = 226;

/** Level 4-10. Nothing to play: everything is worked out from the time, so it looks the same on every device. */
export class Ending extends Phaser.Scene {
  private t = 0; private was = 0; private pics = new Map<string, Img>(); private seen = new Set<string>(); private pad_!: Scenery; private pave!: Phaser.GameObjects.Graphics; private night!: Phaser.GameObjects.Rectangle; private white!: Phaser.GameObjects.Rectangle; private bars!: Phaser.GameObjects.Graphics; private shade!: Phaser.GameObjects.Rectangle;
  private big!: Txt; private say!: Txt; private hint!: Txt; private ask = 0; private roll: { o: Txt | Img; y: number }[] = []; private rollH = 0; private act = 0; private field!: Phaser.GameObjects.TileSprite; private dust!: Phaser.GameObjects.TileSprite; private gone = false;
  constructor() { super('Ending'); }
  create(data: { t?: number }) {
    app.input.flush(); app.pad.show(false, false); app.input.onDevice = () => {}; this.t = data?.t ?? 0; this.was = this.t; this.act = 0; this.ask = 0; this.gone = false; this.pics.clear(); this.roll = [];
    const make = (k: string, f: () => Parameters<typeof addTexture>[2]) => { if (!this.textures.exists(k)) addTexture(this, k, f()); };
    make('end_stars', () => stars(512, 270, 300, 4)); make('end_dust', () => nebula(512, 270)); make('end_earth', () => ruinedEarth()); make('end_green', () => greenPlanet()); for (const i of [0, 1, 2]) make('end_cloud' + i, () => cloud(i + 3, 0xb87a90, 0xf0b0a0)); for (const i of [3, 4]) make('end_cloud' + i, () => cloud(i + 3, 0xe8f6fc, 0xffffff)); for (const i of [0, 1, 2, 3] as const) make('end_home' + i, () => newWorld(i));
    this.pad_ = new Scenery(this, 'apron', 3); this.pave = this.add.graphics().setDepth(-5); this.night = this.add.rectangle(0, 0, 10, H, 0x070918).setOrigin(0).setDepth(-4).setAlpha(0);
    this.dust = this.add.tileSprite(0, 0, 640, H, 'end_dust').setOrigin(0).setDepth(-3.5).setAlpha(0); this.field = this.add.tileSprite(0, 0, 640, H, 'end_stars').setOrigin(0).setDepth(-3).setAlpha(0);
    this.white = this.add.rectangle(0, 0, 10, H, 0xffffff).setOrigin(0).setDepth(40).setAlpha(0); this.shade = this.add.rectangle(0, 0, 10, H, 0x0a1a24, 0.62).setOrigin(0).setDepth(41).setAlpha(0); this.bars = this.add.graphics().setDepth(45);
    this.big = text(this, 0, 74, '', INK.white, { ox: 0.5, k: 6 }).setDepth(50); this.say = text(this, 0, H - 17, '', INK.white, { ox: 0.5 }).setDepth(50); this.hint = text(this, 0, 7, '', INK.dim, { ox: 0.5 }).setDepth(50);
    this.credits(); this.input.on('pointerup', () => this.press()); this.cameras.main.fadeIn(500); this.events.once('shutdown', () => app.hum(0));
  }
  private credits() {
    const S = app.save, medals = PLAYABLE.reduce((n, id) => n + (S.coins(id).every(Boolean) ? 1 : 0) + (S.d.best[id]?.clean ? 1 : 0) + (S.d.best[id]?.fast ? 1 : 0), 0), time = PLAYABLE.reduce((n, id) => n + (S.d.best[id]?.time ?? 0), 0); let y = 0;
    const line = (s: string, tint = INK.white, k = 1, gap = 14) => { this.roll.push({ o: text(this, 0, 0, s, tint, { ox: 0.5, k }).setDepth(46), y }); y += gap; }, pic = (f: string, h: number, scale = 1) => { this.roll.push({ o: this.add.image(0, 0, 'art', f).setOrigin(0.5, 0).setDepth(46).setScale(scale), y }); y += h; };
    line('YOU ESCAPED!', INK.gold, 3, 44); line('ROBOT ESCAPE', INK.cyan, 2, 28); line('THE STORY OF A SMALL ROBOT', INK.dim); line('WHO WOULD NOT STAY', INK.dim, 1, 34);
    line('STARRING', INK.dim, 1, 12); line('THE LITTLE ROBOT', INK.white, 1, 14); pic(S.d.skin + '_win0', 44); line('WITH', INK.dim, 1, 16); for (const [f, h, n] of [['boss0', 66, 'THE DIGGER'], ['kingIdle0', 88, 'MAGNET KING'], ['warden_stand0_01', 96, 'FROST WARDEN'], ['gate_stand0_1', 100, 'THE GATEKEEPER']] as const) { pic(f, h); line(n, INK.white, 1, 26); }
    line('AND 27 KINDS OF ROBOT', INK.white); line('WHO WERE ONLY DOING THEIR JOBS', INK.dim, 1, 34); line('MUSIC', INK.dim); line('PLAYED LIVE BY THE GAME ITSELF', INK.white, 1, 34);
    line('YOUR JOURNEY', INK.gold, 1, 18); line(`COINS ${S.earned}/${PLAYABLE.length * 5}`, INK.white); line(`SECRET COINS ${S.found}/${PLAYABLE.length * 3}`, INK.secret); line(`MEDALS ${medals}/${PLAYABLE.length * 3}`, INK.cyan); line(`BEST TIMES ADDED UP ${clock(time)}`, INK.white, 1, 40); line('THANK YOU FOR PLAYING', INK.white, 1, 60); this.rollH = y; line('THE END', INK.gold, 3, 30); for (const q of this.roll) q.o.setVisible(false);
  }
  private press() {
    if (this.t < 0.6 || this.gone) return; const end = this.t >= CUE.credits;
    if (end && this.t > this.stopAt) { this.gone = true; app.sfx('go'); this.cameras.main.fadeOut(400); this.time.delayedCall(420, () => this.scene.start('Select', { at: LEVELS.length - 1 })); return; }
    if (this.ask <= 0) { this.ask = 2.5; return; } this.ask = 0; app.sfx('pick'); this.t = this.was = end ? this.stopAt : CUE.credits;
  }
  /** When the credits have rolled to their last line. */
  private get stopAt() { return CUE.credits + (this.rollH + 160) / 26; }
  private pic(key: string, tex: string, frame: string | undefined, x: number, y: number, depth: number): Img { let i = this.pics.get(key); if (!i) { i = this.add.image(0, 0, tex, frame); this.pics.set(key, i); } this.seen.add(key); if (frame) i.setFrame(frame); return i.setVisible(true).setPosition(Math.round(x), Math.round(y)).setDepth(depth); }
  private puffs(key: string, n: number, t: number, life: number, x: number, y: number, move: (u: number, k: number) => [number, number], size: number, col: number[], depth = 9) { for (let k = 0; k < n; k++) { const u = (t / life + k / n) % 1, [dx, dy] = move(u, k * 2.399); this.pic(key + k, 'art', 'puff', x + dx, y + dy, depth).setScale(size * (0.4 + u)).setAlpha((1 - u) * 0.85).setTint(col[k % col.length]); } }
  private ship(x: number, y: number, o: { rot?: number; k?: number; lit?: boolean; burn?: number }) {
    const k = o.k ?? 1, r = o.rot ?? 0, back = 72 * k, f = Math.floor(this.t * 20) % 3; if (o.burn) this.pic('plume', 'art', 'plume' + f, x - Math.sin(r) * back, y + Math.cos(r) * back, 10).setOrigin(0.5, 0).setRotation(r).setScale(k * (0.7 + o.burn * 0.3), k * o.burn);
    return this.pic('ship', 'art', o.lit ? 'rocket1' : 'rocket0', x, y, 11).setRotation(r).setScale(k);
  }
  update(_: number, ms: number) {
    const dt = Math.min(ms / 1000, 0.1); app.input.poll(); const m = app.input.take(); if (m === 'ok' || m === 'pause' || m === 'back') this.press(); this.t += dt; this.ask = Math.max(0, this.ask - dt);
    const t = this.t, w = this.scale.width, hit = (c: number) => this.was < c && t >= c; this.seen.clear(); this.say.setText(''); this.big.setText(''); this.white.setSize(w, H); this.night.setSize(w, H); this.shade.setSize(Math.round(w * 0.62), H); this.say.x = this.hint.x = w / 2; this.big.x = Math.round(w * 0.32);
    const act = t < CUE.space - 2 ? 1 : t < CUE.land ? 2 : 3; if (act !== this.act) { this.act = act; app.mood({ stage: 5, level: act, tension: act === 1 ? 0.9 : act === 2 ? 0.3 : 0.05, calm: true }); }
    this.cameras.main.setScroll(0, 0); if (t < CUE.space) this.launch(t, w, hit); else if (t < CUE.land) this.space(t, w, hit); else this.home(t, w, hit);
    this.pad_.show(t < CUE.space); this.pave.setVisible(t < CUE.space); for (const [k, i] of this.pics) if (!this.seen.has(k)) i.setVisible(false);
    // Film bars until the credits, and a way out for anyone who has seen it
    const b = Math.round(22 * (1 - at(t, CUE.credits - 1, CUE.credits)) * at(t, 0, 0.8)); this.bars.clear().fillStyle(0x05060e).fillRect(0, 0, w, b).fillRect(0, H - b, w, b); const tap = app.input.device === 'touch' ? 'TAP' : 'PRESS'; this.hint.setText(this.ask > 0 ? `${tap} AGAIN TO SKIP` : '').setDepth(60); this.say.setTint(INK.white); this.was = t;
  }
  private bot(x: number, y: number, f: string, left = false) { return this.pic('bot', 'art', `${app.save.d.skin}_${f}`, x, y + 1, 14).setOrigin(0.5, 1).setFlipX(left); }

  /** The robot reaches the rocket, climbs in, and leaves the ground behind. */
  private launch(t: number, w: number, hit: (c: number) => boolean) {
    const X = Math.round(w * 0.64), up = Math.max(0, t - CUE.lift), rise = up * up * 9 + up * 4, follow = Math.max(0, rise - 40), shake = t > CUE.fire && app.save.d.set.shake ? Math.sin(t * 90) * (t < CUE.lift + 4 ? 2 : 0.8) : 0, foot = GROUND + follow * 0.9; if (shake) this.cameras.main.setScroll(Math.round(shake), Math.round(Math.cos(t * 77) * shake));
    this.pad_.scroll(60, -follow * 4.5); this.pave.clear(); if (foot < H + 40) { this.pave.fillStyle(0x5e587c).fillRect(-8, foot, w + 16, H + 60).fillStyle(0xd0c8e0).fillRect(-8, foot, w + 16, 2).fillStyle(0x3f3a5c).fillRect(-8, foot + 9, w + 16, 2); for (let x = -8; x < w + 8; x += 12) this.pave.fillStyle(x / 12 % 2 ? 0xffd23e : 0x231f3c).fillRect(x, foot + 3, 12, 4); this.pave.fillStyle(0x3f3a5c).fillRect(X + 44, foot - 176, 5, 176).fillRect(X + 62, foot - 176, 5, 176).fillStyle(0x7a78a0).fillRect(X + 44, foot - 176, 1, 176); for (let y = 0; y < 176; y += 22) this.pave.fillStyle(0x4c4a72).fillRect(X + 44, foot - 176 + y, 23, 2); const arm = 1 - ease(at(t, CUE.count, CUE.fire)); if (arm > 0) this.pave.fillStyle(0x6a6488).fillRect(X + 44 - 26 * arm, foot - 120, 26 * arm, 6).fillRect(X + 44 - 26 * arm, foot - 60, 26 * arm, 6); }
    this.pic('flood', 'art', 'floodlight', Math.round(w * 0.12), foot + 1, 6).setOrigin(0.5, 1); this.pic('flood2', 'art', 'floodlight', Math.round(w * 0.94), foot + 1, 6).setOrigin(0.5, 1);
    const burn = t < CUE.fire ? 0 : Math.min(1.1, 0.25 + (t - CUE.fire) * 0.45), y = GROUND - 84 - Math.min(rise, 40) + (rise > 40 ? Math.min(28, (rise - 40) * 0.05) : 0); this.ship(X, y, { lit: t > CUE.count, burn }); if (burn) this.pic('heat', 'art', 'glow', X, y + 96, 9).setBlendMode('ADD').setTint(0xffa03c).setScale(2.6, 1.6).setAlpha(0.5 + Math.sin(t * 40) * 0.1);
    // Walk in, one look back, and gone
    const door = ease(at(t, CUE.hatch - 0.6, CUE.hatch)) * (1 - ease(at(t, CUE.count - 0.9, CUE.count - 0.3))); if (door > 0) this.pic('door', 'art', 'hatchway', X, y + 68, 12).setOrigin(0.5, 1).setScale(0.95, door * 0.95);
    const run = at(t, 0.4, CUE.hatch), x = -14 + (X - 26 + 14) * run; if (t < CUE.board + 1.1) { const go = at(t, CUE.board, CUE.board + 0.7), b = this.bot(x + 26 * go, GROUND - 14 * go, run < 1 ? 'run' + Math.floor(t * 11) % 6 : go > 0 ? 'run' + Math.floor(t * 9) % 6 : t < CUE.hatch + 0.9 ? 'idle0' : 'win' + Math.floor(t * 5) % 2, run >= 1 && t < CUE.board - 0.4); b.setAlpha(1 - at(t, CUE.board + 0.7, CUE.board + 1)); }
    if (hit(CUE.hatch - 0.6) || hit(CUE.count - 0.9)) app.sfx('hatchway'); if (hit(CUE.fire)) app.sfx('launch');
    const n = 5 - Math.floor(t - CUE.count); if (t >= CUE.count && n > 0) { this.big.setText(String(n)).setScale(1.25 - 0.25 * clamp(((t - CUE.count) % 1) * 5)); if (Math.floor(t - CUE.count) !== Math.floor(this.was - CUE.count)) app.sfx('count'); } else if (n === 0) this.big.setText('LIFT-OFF').setScale(0.7);
    if (burn && foot < H + 90) this.puffs('sm', 26, t, 1.5, X, foot - 6, (u, k) => [Math.sign(Math.sin(k * 5)) * (12 + u * w * 0.55) * (0.5 + Math.abs(Math.cos(k)) * 0.6), -u * 34 * Math.abs(Math.sin(k * 3)) + 4], 5, [0xfff0d0, 0xd8b8b8, 0xa890a8, 0xffc890], 12.5); if (up > 0.5) this.puffs('tr', 12, t, 0.8, X, y + 130, (u, k) => [Math.sin(k) * 10 * (1 + u), u * 130], 3, [0xffd8a0, 0xc8a8b0, 0x9888a0], 8);
    // Through the clouds, into the dark
    const deep = ease(at(t, CUE.lift + 5, CUE.space - 2)); if (up > 2.2 && deep < 0.9) for (let k = 0; k < 7; k++) { const v = (follow * (0.8 + k % 3 * 0.25) + k * 97) % 420; this.pic('cl' + k, 'end_cloud' + k % 3, undefined, (k * 0.29 % 1) * w * 1.1, v - 70, k % 3 === 0 ? 20 : 5).setScale(k % 3 === 0 ? 2 : 1).setAlpha(0.85 * (1 - deep) * clamp((up - 2.2) * 2)); }
    this.night.setAlpha(deep); this.field.setSize(w, H).setAlpha(deep); this.dust.setSize(w, H).setAlpha(0); this.field.tilePositionY = -follow * 0.3; this.field.tilePositionX = 0; this.white.setAlpha(t > CUE.space - 0.5 ? (t - CUE.space + 0.5) * 2 : 0).setFillStyle(0x070918);
    if (t > 1 && t < 4) this.say.setText('ONE SEAT. NO GUARDS LEFT.'); if (t > CUE.lift + 5 && t < CUE.lift + 10) this.say.setText('THE CAVES. THE DESERT. THE ICE. ALL OF IT, FALLING AWAY.');
  }
  /** The ruined Earth shrinks, a long quiet drift, and then something green. */
  private space(t: number, w: number, hit: (c: number) => boolean) {
    this.night.setAlpha(1); this.field.setSize(w, H).setAlpha(1); this.dust.setSize(w, H).setAlpha(0.8 * at(t, CUE.space + 4, CUE.drift)); const go = t - CUE.space; this.field.tilePositionX = go * 9; this.dust.tilePositionX = go * 4; this.field.tilePositionY = this.dust.tilePositionY = 0;
    this.white.setFillStyle(t > CUE.land - 3 ? 0xffffff : 0x070918).setAlpha(t > CUE.land - 3 ? ease(at(t, CUE.land - 1.8, CUE.land)) : 1 - at(t, CUE.space, CUE.space + 0.8));
    const u = at(t, CUE.space, CUE.drift), s = 2.3 * Math.pow(0.035, ease(u) * 0.9 + u * 0.1); if (t < CUE.planet) this.pic('earth', 'end_earth', undefined, w * (0.34 - 0.2 * ease(u)) - Math.max(0, t - CUE.drift) * 5, H * (1.06 - 0.5 * ease(u)), 2).setScale(s).setRotation(go * 0.012);
    const p = at(t, CUE.planet, CUE.land), e = p * p, k = 0.03 + e * 2.7; if (p > 0) { this.pic('green', 'end_green', undefined, w * (0.86 - 0.3 * ease(p)), H * (0.36 + 0.12 * p), 3).setScale(k).setRotation(-0.2 + p * 0.15); if (p < 0.5) this.pic('gg', 'art', 'glow', w * (0.86 - 0.3 * ease(p)), H * (0.36 + 0.12 * p), 2.5).setBlendMode('ADD').setTint(0x9ff6e0).setScale(0.5 + e * 3).setAlpha(0.7); }
    const sail = ease(at(t, CUE.space, CUE.space + 9)), dive = ease(at(t, CUE.planet + 5, CUE.land)), x = w * (0.4 + sail * 0.12 - Math.sin(t * 0.2) * 0.02 + dive * 0.06), y = H * (0.86 - sail * 0.36) + Math.sin(t * 0.7) * 4; this.ship(x, y, { rot: 0.35 + sail * 1.1 + Math.sin(t * 0.33) * 0.04, k: 1 - sail * 0.42 - dive * 0.42, lit: true, burn: go < 6 ? 0.8 - go * 0.12 : p > 0.75 ? 0.4 : 0 });
    // One shooting star, for luck
    const f = at(t, CUE.drift + 5, CUE.drift + 5.8); if (f > 0 && f < 1) for (let n = 0; n < 8; n++) this.pic('ss' + n, 'art', 'px', w * 0.85 - (f * 220 - n * 7), 40 + f * 70 - n * 2.2, 1).setTint(0xffffff).setAlpha(1 - n / 8);
    if (go > 3 && go < 8) this.say.setText('IT WAS HOME ONCE.'); if (t > CUE.drift + 1 && t < CUE.drift + 5) this.say.setText('NOBODY IS CHASING YOU NOW.'); if (t > CUE.planet + 2 && t < CUE.planet + 6) this.say.setText('...WHAT IS THAT?'); void hit;
  }
  /** Down through a blue sky, and out onto the grass. */
  private home(t: number, w: number, hit: (c: number) => boolean) {
    this.night.setAlpha(0); this.field.setAlpha(0); this.dust.setAlpha(0); this.white.setFillStyle(0xffffff).setAlpha(1 - ease(at(t, CUE.land, CUE.land + 1.6))); const X = Math.round(w * 0.8), fall = ease(at(t, CUE.land + 0.6, CUE.down)), pan = (1 - ease(at(t, CUE.land, CUE.down))) * 46; for (const i of [0, 1, 2, 3]) this.pic('home' + i, 'end_home' + i, undefined, w / 2, H / 2 + pan * [0, 0.3, 0.7, 1.3][i], [-2, -1, 0, 13][i]);
    for (const k of [0, 1, 2, 3]) this.pic('hc' + k, 'end_cloud' + (3 + k % 2), undefined, ((k * 0.31 + t * (0.004 + k % 2 * 0.003)) % 1.3 - 0.15) * w, 36 + k * 17 + pan * 0.2, -1.5).setAlpha(0.9).setScale(k % 2 ? 1 : 0.7);
    for (const k of [0, 1, 2, 3, 4]) this.pic('bd' + k, 'art', 'bird' + Math.floor(t * 5 + k * 0.7) % 2, ((t * 0.03 + k * 0.035) % 1.2 - 0.1) * w, 70 + (k % 3) * 9 + Math.sin(t * 1.3 + k) * 4, -0.5);
    const g = GROUND + 4, burn = t < CUE.down + 0.3 ? 0.9 - 0.4 * at(t, CUE.down - 1, CUE.down + 0.3) : 0, y = -120 + (g - 84 + 120) * fall; this.ship(X, y, { lit: true, burn }); if (t > CUE.down - 2.2 && t < CUE.down + 1.8) this.puffs('ds', 18, t, 1.2, X, g, (u, k) => [Math.sign(Math.sin(k * 5)) * (8 + u * 100), -u * 20 * Math.abs(Math.sin(k))], 3.4 * (1 - at(t, CUE.down + 0.6, CUE.down + 1.8)) + 0.2, [0xffffff, 0xf0f8d8, 0xd8f0c0], 13.5);
    if (hit(CUE.land + 0.8)) app.sfx('retro'); if (hit(CUE.down)) app.sfx('stamp'); if (hit(CUE.out - 0.8)) app.sfx('hatchway'); for (const c of [76.5, 79, 81.5, 88, 95, 103, 112]) if (hit(c)) app.sfx('chirp', (c % 3 - 1) * 0.6);
    const door = ease(at(t, CUE.out - 0.8, CUE.out - 0.2)); if (door > 0) this.pic('door', 'art', 'hatchway', X, y + 68, 12).setOrigin(0.5, 1).setScale(0.95, 0.95 * door);
    if (t > CUE.out) { const hop = at(t, CUE.out + 0.4, CUE.out + 1), walk = at(t, CUE.out + 1, CUE.out + 2.8), wait = t > CUE.out + 2.8, joy = t > CUE.out + 4.6, x = X - 22 * hop - 34 * walk, by = g + 2 - 16 * (1 - hop) - Math.sin(hop * Math.PI) * 10, glad = joy && (t - CUE.out) % 5 < 2.6; this.bot(x, by - (glad ? Math.abs(Math.sin(t * 6)) * 7 : 0), hop < 1 && hop > 0 ? 'jump' : walk < 1 && hop >= 1 ? 'run' + Math.floor(t * 9) % 6 : glad ? 'win' + Math.floor(t * 5) % 2 : t % 3.2 < 0.12 ? 'idle2' : 'idle' + Math.floor(t * 2) % 2, t < CUE.credits || !wait ? true : Math.floor(t / 5) % 2 === 0).setDepth(14).setAlpha(at(t, CUE.out, CUE.out + 0.3)); }
    if (t > CUE.out + 2.8 && t < CUE.credits - 1) this.say.setText('A NEW WORLD.');
    // Credits, over the left of the view, so the robot keeps its place in the sun
    const c = t - CUE.credits, on = c > -0.5; this.shade.setAlpha(ease(clamp(c + 0.5))); const lift = Math.min(c * 26, this.rollH + 160), cx = Math.round(w * 0.31); for (const q of this.roll) { const yy = Math.round(H + 8 + q.y - lift - (c > 0 ? 0 : 999)); q.o.setVisible(on && yy > -110 && yy < H + 4).setPosition(cx, yy); }
    if (t > this.stopAt) this.say.setText(t % 1.2 < 0.85 ? (app.input.device === 'touch' ? 'TAP TO CONTINUE' : 'PRESS START') : '').setPosition(cx, H - 24);
    else this.say.y = H - 17;
  }
}
