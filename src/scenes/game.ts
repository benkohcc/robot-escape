import Phaser from 'phaser';
import { app } from '../app.ts';
import { BOSSES, DT, ENEMY, PLAYER, TILE, spareHealth } from '../sim/constants.ts';
import type { EnemyKind, LevelData, Resume, SimEvent } from '../sim/types.ts';
import { stampAt, ventAt, World } from '../sim/world.ts';
import { terrain, THEMES } from '../art/world-art.ts';
import { addTexture, H, text, type Txt } from './kit.ts';
import { Scenery } from './scenery.ts';
import { Desert, DESERT_ORIGIN, desertFrame, type Stage } from './desert.ts';
import { Frost, FROST_ORIGIN, frostFrame } from './frost.ts';
import { ghost, Site, SITE_ORIGIN, siteFrame } from './site.ts';
import { ENDING } from '../save.ts';
import { nextLevel, type Hud } from './hud.ts';
import { LEVEL_DATA } from './title.ts';

type Img = Phaser.GameObjects.Image;
interface Bit { i: Img; x: number; y: number; vx: number; vy: number; g: number; t: number; max: number; k: number; fade: boolean }
const HINTS: Record<string, [string, string, string]> = {
  move: ['ARROW KEYS OR A AND D TO MOVE', 'USE THE ARROWS TO MOVE', 'STICK TO MOVE'], jump: ['SPACE TO JUMP', 'TAP THE UP ARROW TO JUMP', 'A TO JUMP'], secret: ['PURPLE BOXES HOLD SECRET COINS. BREAK THEM', '', ''], pit: ['HOLD JUMP TO GO HIGHER', 'HOLD JUMP TO GO HIGHER', 'HOLD JUMP TO GO HIGHER'],
  shoot: ['HOLD X OR J TO SHOOT', 'HOLD THE ORANGE BUTTON TO SHOOT', 'HOLD X TO SHOOT'], ride: ['WAIT FOR YOUR RIDE', '', ''], spikes: ['MIND THE SPIKES', '', ''], turret: ['TURRETS FLASH BEFORE THEY FIRE', '', ''], crumble: ["KEEP MOVING. IT WON'T HOLD", '', ''], fuel: ['RED BARRELS EXPLODE', '', ''], boss: ['MAKE IT HIT A WALL, THEN SHOOT THE CORE', '', ''],
  check: ['A LIT BEACON SAVES YOUR PLACE', '', ''], hopper: ['HOPPERS JUMP. AIM WHEN THEY LAND', '', ''], lift: ['LIFTS GO UP AND DOWN', '', ''], spring: ['LAND ON A SPRING TO FLY HIGH', '', ''], vent: ['STEAM BURNS. WAIT FOR THE GAP', '', ''], belt: ['THE FLOOR MOVES WITH YOU OR AGAINST YOU', '', ''], bat: ['ROCK BATS SWOOP AT WHERE YOU STAND', '', ''], spider: ['WATCH THE ROOF', '', ''], teeth: ['LOOSE STONES FALL. YOU CAN SHOOT THEM', '', ''], mortar: ['MORTARS FIRE OVER WALLS. KEEP MOVING', '', ''], chain: ['HOT CHAINS NEVER STOP TURNING', '', ''], guard: ['GUARDS TAKE TWO HITS AND SHOOT TWICE', '', ''], wheel: ['LET THE WHEEL CARRY YOU', '', ''], mole: ['LOOSE SOIL MEANS A MOLE BELOW', '', ''], crusher: ['STRIPED FLOOR, CRUSHER ABOVE', '', ''], rammer: ['SHOTS BOUNCE OFF ITS PLOUGH. JUMP IT', '', ''], cavein: ['THE ROOF IS COMING DOWN. RUN!', '', ''], cavein2: ['HERE IT COMES AGAIN. RUN!', '', ''], splitter: ['BREAK ONE AND TWO CRAWL OUT', '', ''],
  pool: ['TOXIC WASTE BURNS. JUMP OVER IT', '', ''], drone: ['DRONES DROP BOMBS. SHOOT FROM A JUMP', '', ''], sand: ['QUICKSAND SWALLOWS YOU. KEEP JUMPING', '', ''], leaper: ['BUBBLES MEAN SOMETHING IS ABOUT TO LEAP', '', ''], wind: ['THE WIND CARRIES YOUR JUMPS', '', ''], gust: ['TOO FAR? WAIT FOR THE GUST', '', ''], hook: ['HOOKS SWING. JUMP WHEN THEY COME CLOSE', '', ''], tick: ['WALKING BOMBS! SHOOT THEM OR BACK OFF', '', ''], tire: ['TIRES CANNOT BE SHOT. JUMP THEM', '', ''], shield: ['SHOTS BOUNCE OFF. JUMP OVER AND HIT ITS BACK', '', ''],
  ice: ['ICE IS SLIPPERY. LET GO EARLY TO STOP', '', ''], skater: ['SKATERS CANNOT STOP. JUMP OVER THEM', '', ''], thin: ['THIN ICE CRACKS. KEEP MOVING', '', ''], sleeper: ['SOME OF THE FROZEN ROBOTS STILL WORK', '', ''], icicle: ['ICICLES FALL. YOU CAN SHOOT THEM DOWN', '', ''], wall: ['SHOOT THE ICE TO BREAK THROUGH', '', ''], sniper: ['WHEN THE RED LINE STOPS MOVING, YOU MOVE', '', ''], jet: ['FROST SLOWS YOU DOWN. WAIT FOR THE GAP', '', ''], cryo: ['ITS COLD BREATH SLOWS YOU. SHOOT FIRST', '', ''],
  pend: ['WATCH THE SWING, THEN RUN UNDER', '', ''], pitcher: ['SNOWBALLS BOUNCE. YOU CAN SHOOT THEM', '', ''], thaw: ['BRIDGES MELT AND FREEZE AGAIN. WAIT FOR IT', '', ''], prism: ['IT SENDS SHOTS BACK. SHOOT ONLY WHEN IT OPENS', '', ''], avalanche: ['AVALANCHE! RUN!', '', ''], blizzard: ['ON ICE, THE BLIZZARD PUSHES YOU TOO', '', ''], warden: ['BREAK ITS ICE, THEN HIT THE CORE. MIND THE HOLES', '', ''],
  laser: ['LASERS BLINK BEFORE THEY FIRE', '', ''], elite: ['ELITE GUARDS SHOOT LOW, THEN FROM A JUMP', '', ''], door: ['SHOOT THE RED TARGET TO OPEN THE DOOR', '', ''], launcher: ['MISSILES FOLLOW YOU. SHOOT THEM DOWN', '', ''], zap: ['ORANGE PLATES ARE ABOUT TO GO LIVE', '', ''], medic: ['REPAIR-BOTS HEAL THE OTHERS. HIT THEM FIRST', '', ''], engine: ['ENGINE TEST! DUCK INTO A DIP IN THE FLOOR', '', ''], jetter: ['JET TROOPERS CHANGE HEIGHT. MATCH THEM', '', ''], sweep: ['JUMP THE BEAM WHEN IT IS LOW, RUN UNDER WHEN HIGH', '', ''],
  tower: ['THE ROCKET IS UP THERE. CLIMB!', '', ''], stalker: ['SOMETHING SHIMMERS. SHOOT IT TO SEE IT', '', ''], cargo: ['A RED LIGHT MEANS CARGO IS ABOUT TO DROP', '', ''], surge: ['THE ENGINES ARE STARTING. KEEP CLIMBING!', '', ''], gate: ['SHOOT THE CORE WHEN THE DOORS SPRING OPEN', '', ''],
  magnet: ['A MAGNET LIFTS YOU WHILE IT GLOWS', '', ''], rail: ['HANG ON BELOW AND RUN ACROSS', '', ''], trap: ['THESE PULL YOU INTO SPIKES. WAIT', '', ''], torcher: ['A BLUE FLAME MEANS FIRE IS COMING', '', ''], storm: ['THE STORM COMES IN GUSTS. USE THEM', '', ''], carrier: ['CARRIERS DROP WALKING BOMBS', '', ''], king: ['DODGE THE SLAM, THEN SHOOT WHILE IT IS STUCK', '', ''],
};
const ORIGIN: Record<EnemyKind, [number, number]> = { patroller: [0.48, 0.93], guard: [0.48, 0.93], hopper: [0.5, 0.96], turret: [0.42, 0.95], bat: [0.5, 0.85], mortar: [0.45, 0.97], rammer: [0.43, 0.97], spider: [0.5, 0.82], mole: [0.5, 0.97], splitter: [0.5, 0.9], bit: [0.5, 0.88], ...DESERT_ORIGIN as unknown as Record<keyof typeof DESERT_ORIGIN, [number, number]>, ...FROST_ORIGIN as unknown as Record<keyof typeof FROST_ORIGIN, [number, number]>, ...SITE_ORIGIN as unknown as Record<keyof typeof SITE_ORIGIN, [number, number]> };

/** Draws the world and turns its events into sound and sparks. The rules live in World. */
export class Game extends Phaser.Scene {
  level!: LevelData; world!: World; private hud!: Hud; private bg!: Scenery;
  private mode: 'play' | 'menu' | 'count' | 'dead' | 'won' = 'play'; private modeT = 0; private fails = 0; private failAt = -1; private acc = 0; private stop = 0; private shake = 0; private t = 0;
  private cx = 0; private cy = 0; private look = 0; private bot!: Img; private pool: Img[] = []; private bits: Bit[] = [];
  private plats: Img[][] = []; private jets: Img[][] = []; private crumbles: Img[] = []; private coins: Img[] = []; private cells: Img[] = []; private exit!: Img; private anim: { i: Img; k: string; n: number; fps: number }[] = []; private glows: Img[] = [];
  private live = new Map<string, Img>(); private seen = new Set<string>(); private boss: Img | null = null; private core: Img | null = null; private gates: Img[][] = []; private gateP = [0, 1];
  private hints: { t: Txt; g: Phaser.GameObjects.Graphics; x: number; a: number }[] = []; private danger = 0; private mark!: Img[]; private hold = false;
  private from: Resume | null = null; private beacons: { i: Img; g: Img }[] = []; private springs: Img[] = []; private springT: number[] = []; private belts: { i: Img; v: number }[] = []; private dust!: Phaser.GameObjects.Graphics; private desert!: Desert; private frost!: Frost; private site!: Site;
  constructor() { super('Game'); }

  create(data: { id: string }) {
    const l = this.level = LEVEL_DATA[data.id], T = THEMES[l.theme]; app.input.flush();
    this.mode = 'play'; this.acc = this.stop = this.shake = this.t = this.danger = this.look = 0; this.hold = false; this.live.clear(); this.bits = []; this.pool = []; this.anim = []; this.glows = []; this.hints = []; this.from = null;
    this.bg = new Scenery(this, l.theme, 3);
    const N = 32; for (const k of this.textures.getTextureKeys()) if (k.startsWith('land_') && !k.startsWith(`land_${l.id}_`)) this.textures.remove(k);
    for (let x = 0; x < l.w; x += N) { const key = `land_${l.id}_${x}`; if (!this.textures.exists(key)) addTexture(this, key, terrain(l, x, Math.min(l.w, x + N))); this.add.image(x * TILE, 0, key).setOrigin(0).setDepth(10); }
    const put = (x: number, y: number, f: string, d: number) => this.add.image(Math.round(x), Math.round(y), 'art', f).setDepth(d);
    for (const d of l.deco) {
      if (d.kind === 'sock') continue;
      const hang = ['lamp', 'light', 'fan', 'panel', 'gantry'].includes(d.kind), n = d.kind === 'fan' ? 3 : d.kind === 'panel' || d.kind === 'monitor' ? 2 : 0, i = put(d.x, d.y + (hang ? 0 : 1), d.kind + (n ? '0' : ''), 5).setOrigin(0.5, hang ? 0 : 1);
      if (n) this.anim.push({ i, k: d.kind, n, fps: n === 3 ? 14 : 2 });
      if (d.kind === 'lamp' || d.kind === 'light') this.glows.push(put(d.x, d.y + (d.kind === 'lamp' ? 14 : 6), 'glow', 11).setBlendMode('ADD').setTint(T.lamp).setAlpha(0.3).setScale(d.kind === 'lamp' ? 1.5 : 1.2, d.kind === 'lamp' ? 1.5 : 0.8));
      if (d.kind === 'crystal' || d.kind === 'shroom') put(d.x, d.y - 8, 'glow', 6).setBlendMode('ADD').setTint(0x5fd8ff).setAlpha(0.22).setScale(0.6);
    }
    this.beacons = l.checks.map(c => ({ i: put(c.x, c.y + 1, 'check0', 7).setOrigin(0.5, 1), g: put(c.x, c.y - 36, 'glow', 8).setBlendMode('ADD').setTint(0x6ff2a0).setScale(0.7).setVisible(false) }));
    for (const v of l.vents) put(v.x, v.y, 'vent', 12).setOrigin(0.5, v.dir < 0 ? 1 : 0).setFlipY(v.dir > 0);
    for (const c of l.chains) put(c.x, c.y, 'hub', 18); for (const d of l.stamps) for (let x = 0; x < d.w; x += 32) put(d.x + x, d.y + d.len, 'stampMark', 11).setOrigin(0);
    this.belts = l.belts.flatMap(b => Array.from({ length: b.w / 16 }, (_, k) => ({ i: put(b.x + k * 16, b.y, 'belt0', 12).setOrigin(0).setFlipX(b.v < 0), v: b.v })));
    this.springs = l.springs.map(q => put(q.x, q.y + 1, 'spring0', 12).setOrigin(0.5, 1)); this.springT = l.springs.map(() => 0); this.dust = this.add.graphics().setDepth(23);
    this.exit = put(l.exit.x, l.exit.y, 'exit0', 7).setOrigin(0.5, 1); put(l.exit.x, l.exit.y - 22, 'glow', 8).setBlendMode('ADD').setTint(0x9ff6ff).setAlpha(0.35);
    this.plats = l.plats.map(p => Array.from({ length: p.w / 16 }, (_, k) => put(0, 0, k === 0 || k === p.w / 16 - 1 ? 'platEnd' : 'plat', 13).setOrigin(0).setFlipX(k > 0 && k === p.w / 16 - 1)));
    this.jets = l.plats.map(q => [0, 1].map(() => put(0, 0, 'jet', 12).setOrigin(0.5, 0).setVisible(q.kind !== 'swing'))); this.crumbles = l.crumbles.map(c => put(c.x, c.y, c.ice ? 'floe' : T.site ? 'grate' : 'crumble', 13).setOrigin(0));
    this.coins = l.coins.map(c => put(c.x, c.y, 'coin0', 14)); this.cells = l.cells.map(c => put(c.x, c.y, 'cell0', 14));
    this.gates = l.boss ? [l.boss.x0 - 16, l.boss.x1].map(x => Array.from({ length: 5 }, () => put(x, 0, 'gate', 9).setOrigin(0))) : []; this.gateP = [0, 1];
    this.boss = l.boss?.kind === 'digger' ? put(0, -200, 'boss0', 17).setOrigin(0.44, 0.97) : null; this.core = l.boss?.kind === 'digger' ? put(0, 0, 'glow', 18).setBlendMode('ADD').setTint(0x7af7ff).setVisible(false) : null;
    this.desert = new Desert({ put, show: this.show.bind(this), bit: this.bit.bind(this), add: this.add, scale: this.scale } as Stage, l);
    this.frost = new Frost({ put, show: this.show.bind(this), bit: this.bit.bind(this), add: this.add, scale: this.scale } as Stage, l);
    this.site = new Site({ put, show: this.show.bind(this), bit: this.bit.bind(this), add: this.add, scale: this.scale } as Stage, l);
    this.bot = put(0, 0, app.save.d.skin + '_idle0', 20).setOrigin(0.5, 1); this.mark = [0, 1, 2, 3, 4, 5, 6, 7].map(() => put(0, 0, 'glow', 21).setBlendMode('ADD').setTint(0xff7a5a).setScale(0.35, 0.18).setVisible(false));
    for (const h of l.hints) this.hints.push({ t: text(this, h.x, h.y - 76, '', 0xffffff, { ox: 0.5, oy: 0.5 }).setDepth(27).setAlpha(0), g: this.add.graphics().setDepth(26).setAlpha(0), x: h.x, a: 0 });
    const words = () => { this.hints.forEach((h, i) => { const w = HINTS[l.hints[i].id], s = w[app.input.device === 'touch' ? 1 : app.input.device === 'pad' ? 2 : 0] || w[0]; h.t.setText(s); const W = h.t.width + 12; h.g.clear().fillStyle(0x0a0c16, 0.78).fillRect(Math.round(h.x - W / 2), h.t.y - 9, W, 17).fillStyle(0x7af7ff, 0.7).fillRect(Math.round(h.x - W / 2), h.t.y + 8, W, 1); }); this.controls(); };
    app.input.onDevice = words;
    this.fails = 0; this.failAt = -1; this.begin(); this.scene.launch('Hud', { game: this }); this.hud = this.scene.get('Hud') as Hud; words();
    this.mood(); this.cameras.main.fadeIn(250);
    const away = () => { if (this.mode === 'play' || this.mode === 'count') this.openPause(); }; addEventListener('blur', away); document.addEventListener('visibilitychange', away); const mq = matchMedia('(orientation: portrait) and (pointer: coarse)'), turn = () => { if (mq.matches) away(); }; mq.addEventListener('change', turn);
    this.events.once('shutdown', () => { removeEventListener('blur', away); document.removeEventListener('visibilitychange', away); mq.removeEventListener('change', turn); app.hum(0); app.input.onDevice = () => {}; this.scene.stop('Hud'); });
  }
  /** Starts the level, or a retry from the last beacon. The scenery stays, so a retry is almost instant. */
  private begin(from: Resume | null = null) {
    this.from = from; this.world = new World(this.level, this.loadout(), app.save.coins(this.level.id), true, false, from, app.save.secrets(this.level.id)); this.live.forEach(i => i.destroy()); this.live.clear(); this.mode = 'play'; this.modeT = 0; this.acc = 0; this.gateP = [0, 1]; app.input.flush();
    const p = this.world.s.p; this.look = 0; this.cx = p.x; this.cy = p.y; this.aim(1); this.bot.setVisible(true).clearTint(); this.controls();
  }
  private controls() { app.pad.show(this.mode === 'play' || this.mode === 'dead', this.world.loadout.dash, this.world.loadout.strike); }
  private mood() { const l = this.level, b = this.world.s.boss; app.mood({ stage: l.stage, level: l.level, tension: b && b.st === 'sleep' ? 0.85 : l.tension, boss: !!b && b.st !== 'sleep' && b.st !== 'dead', calm: b?.st === 'dead' }); }

  /** What the shop sold, plus spare health after many failures at one beacon. */
  private loadout() { const l = app.save.loadout(); return { ...l, health: l.health + spareHealth(this.fails) }; }
  refit() { this.world.setLoadout(this.loadout()); this.bot.setFrame(app.save.d.skin + '_idle0'); }
  private freeze(scene: string) { if (this.mode !== 'play' && this.mode !== 'count') return; this.mode = 'menu'; this.hud.setBig(''); app.hum(0); app.sfx('pick'); this.controls(); this.scene.launch(scene, { from: 'Game' }); this.scene.bringToTop(scene); }
  openShop() { this.freeze('Shop'); }
  openPause() { this.freeze('Pause'); }
  menuClosed() { this.mode = 'count'; this.modeT = 1.35; this.controls(); }
  /** True once a beacon has been lit in this run. */
  get saved() { return this.world.s.check >= 0; }
  /** The clock keeps running, and a retry counts as damage taken. */
  private retry(): Resume | null { const s = this.world.s; return s.check < 0 ? null : { check: s.check, time: this.world.time, hits: s.hits + 1 }; }
  leave(to: 'restart' | 'retry' | 'select') { if (to !== 'select') { this.begin(to === 'retry' ? this.retry() : null); this.mood(); this.cameras.main.fadeIn(200); } else this.scene.start('Select', { at: Object.keys(LEVEL_DATA).indexOf(this.level.id) }); }

  update(_: number, ms: number) {
    // Snapping to common refresh rates keeps motion perfectly even
    let dt = Math.min(ms / 1000, 0.1); for (const hz of [120, 90, 60, 30]) if (Math.abs(dt - 1 / hz) < 0.12 / hz) { dt = 1 / hz; break; }
    app.input.poll(); this.t += dt;
    if (this.mode === 'play' || this.mode === 'count') { const m = app.input.take(); if (m === 'shop') this.openShop(); else if (m === 'pause') this.openPause(); }
    if (this.mode === 'count') { const o = Math.ceil(this.modeT / 0.45); this.modeT -= dt; const n = Math.ceil(this.modeT / 0.45); if (n !== o || this.modeT > 1.33) { if (n > 0) { this.hud.setBig(String(n)); app.sfx('count'); } } if (this.modeT <= 0) { this.mode = 'play'; this.hud.setBig(''); app.sfx('go'); app.input.flush(); this.controls(); } }
    if (this.mode !== 'menu' && this.mode !== 'count') {
      this.stop -= dt; if (this.stop <= 0) { this.acc += dt; const bits = this.mode === 'play' ? app.input.bits() : 0; while (this.acc >= DT - 1e-6) { this.world.step(bits); this.acc -= DT; } }
      for (const e of this.world.events.splice(0)) this.react(e); this.stepBits(dt); this.after(dt);
    }
    this.draw(dt); this.hud.sync(this.world, dt);
  }

  private after(dt: number) {
    const w = this.world, p = w.s.p, l = this.level;
    if (this.mode === 'dead' && (this.modeT -= dt) <= 0) {
      const at = w.s.check, was = spareHealth(this.fails); this.fails = at === this.failAt ? this.fails + 1 : 1; this.failAt = at;
      this.begin(this.retry()); this.mood(); this.cameras.main.fadeIn(180); if (spareHealth(this.fails) > was) this.hud.say('SPARE PARTS FOUND: +1 HEALTH UNTIL THE NEXT BEACON', 4); return;
    }
    if (this.mode === 'won' && (this.modeT -= dt) <= 0 && !this.hold) {
      this.hold = true; const S = app.save, id = l.id, time = w.time, clean = w.s.hits === 0, record = S.finish(id, time, clean, l.par), next = nextLevel(id);
      this.hud.results({ time, record, secrets: S.secrets(id).filter(Boolean).length, coins: S.coins(id).filter(Boolean).length, clean, fast: time <= l.par, par: l.par, boss: !!l.boss }, () => { this.cameras.main.fadeOut(200); this.time.delayedCall(220, () => { if (next && next !== ENDING) this.scene.restart({ id: next }); else this.scene.start('Ending'); }); });
    }
    // How threatened the player is, which the music follows
    let d = p.hp <= 2 && p.hp > 0 ? 0.45 : 0; for (const e of w.s.enemies) { const q = Math.hypot(e.x - p.x, (e.y - p.y) * 1.5); if (q < 210) d += (e.st === 'aim' ? 0.45 : 0.3) * (1 - q / 260); } if (w.s.cave.st === 1) d += 0.8; this.danger = Math.min(1, d); if (app.music) app.music.danger = this.danger;
    let hum = 0; for (const q of w.s.plats) hum = Math.max(hum, 1 - Math.hypot(q.x - p.x, q.y - p.y) / 190); app.hum(this.mode === 'play' ? Math.max(0, hum) : 0);
  }

  private pan(x: number) { return Phaser.Math.Clamp((x - this.cx - this.scale.width / 2) / (this.scale.width / 2), -1, 1); }
  private kick(n: number) { if (app.save.d.set.shake) this.shake = Math.max(this.shake, n); }
  private react(e: SimEvent) {
    const { x, y } = e, d = e.dir ?? 0, pan = this.pan(x), near = Math.abs(pan) < 1 && (!this.level.climb || Math.abs(y - this.cy - H / 2) < 170) || ['die', 'win', 'coin', 'secret', 'rise', 'rescue', 'gust', 'surge', 'strikeReady'].includes(e.type);
    if (near) app.sfx(e.type === 'die' && e.kind === 'pit' || e.kind === 'sand' ? 'pit' : e.type, pan, e.n ?? 0);
    switch (e.type) {
      case 'step': this.burst(x, y, 1, [0xbfb3ae], 14, 20, 0.25); break;
      case 'jump': this.burst(x, y, 5, [0xe8e0d0, 0xbfb3ae], 45, 20, 0.3); break;
      case 'land': if ((e.n ?? 0) > 150) this.burst(x, y, 6, [0xe8e0d0, 0xbfb3ae], 60, 22, 0.32); break;
      case 'dash': this.burst(x - d * 8, y, 9, [0x7af7ff, 0xffffff], 70, 0, 0.3, 0, -d * 90); break;
      case 'shot': this.burst(x, y, 3, [0xffffff, 0x9ff6ff], 60, 0, 0.12, 0, d * 70); break;
      case 'enemyShot': this.burst(x, y, 3, [0xffe08a, 0xff5a3c], 50, 0, 0.15, 0, d * 40); break;
      case 'hitWall': this.burst(x, y, 5, [0x9ff6ff, 0x4fd6ff, 0xffffff], 95, 60, 0.25, 200, -d * 50); break;
      case 'puff': this.burst(x, y, 4, [0xff9a7a, 0xff5a3c], 60, 40, 0.22); break;
      case 'tink': this.burst(x, y, 5, [0xffffff, 0xffe27a], 130, 70, 0.25, 300, -d * 90); break;
      case 'hitEnemy': this.burst(x, y, 7, [0xffffff, 0xffd23e, 0x9ff6ff], 110, 40, 0.3, 250, d * 30); this.stop = 0.03; break;
      case 'hitBoss': this.burst(x, y, 8, [0xffffff, 0x36e6ff, 0xffd046], 130, 50, 0.35, 250, -d * 40); break;
      case 'killEnemy': this.boom(x, y, 14); this.stop = 0.055; this.kick(3); break;
      case 'crateBreak': case 'barrelBreak': this.burst(x, y, 8, [0xd9a464, 0xa8703f, 0xe8e0d0], 90, 50, 0.4, 300); break;
      case 'fuelBoom': this.boom(x, y, 30); this.ring(x, y); this.kick(7); this.stop = 0.05; break;
      case 'coin': { const S = app.save, id = this.level.id; S.coins(id)[e.n!] = true; S.write(); const p = this.world.s.p; if (Math.hypot(x - p.x, y - p.y) > 30) { const i = this.add.image(x, y, 'art', 'coin0').setDepth(24); this.tweens.add({ targets: i, x: p.x + 6, y: p.y + 8, scale: 0.5, duration: 150, ease: 'Quad.in', onComplete: () => i.destroy() }); } this.burst(x, y, 10, [0xffd046, 0xfff3b0, 0xffffff], 80, 30, 0.45); this.hud.bump(); if (S.balance >= 5 && !S.d.owned.length) this.hud.say('TAP THE BAG ANY TIME TO SPEND YOUR COINS'.replace('TAP', app.input.device === 'touch' ? 'TAP' : app.input.device === 'pad' ? 'START OR' : 'PRESS TAB OR CLICK').replace('START OR THE BAG', 'PRESS START'), 5); break; }
      case 'secretBreak': this.burst(x, y, 16, [0xd9a0ff, 0x8a4ad8, 0xffffff, 0xffd046], 120, 60, 0.6, 220); this.kick(3); this.stop = 0.04; break;
      case 'secretBack': this.burst(x, y, 14, [0xd9a0ff, 0xffffff], 70, 20, 0.6, 0); break;
      case 'secret': {
        const S = app.save, id = this.level.id; S.secrets(id)[e.n!] = true; S.write(); this.burst(x, y, 22, [0xd9a0ff, 0xffffff, 0xb46cff], 120, 40, 0.8, 60); this.hud.bump();
        const cheap = S.secretBalance >= 3 && S.loadout().power === '' && !S.has('lode'); this.hud.say(cheap ? 'SECRET COIN! SPEND THEM ON SECRET SKINS IN THE SHOP' : `SECRET COIN ${S.secrets(id).filter(Boolean).length}/3`, cheap ? 5 : 2); break;
      }
      case 'repair': this.burst(x, y, 12, [0x6ff2a0, 0xffffff, 0xf0c02e], 70, 50, 0.6, -60); break;
      case 'rise': this.boom(x, y, 30); this.ring(x, y); this.kick(8); this.stop = 0.12; this.burst(x, y, 24, [0xffd046, 0xff7a32, 0xfff3b0], 150, 90, 0.9, -40); this.hud.say('THE PHOENIX RISES', 2); break;
      case 'cell': this.burst(x, y, 10, [0x6ff2a0, 0xffffff], 60, 50, 0.5, -60); break;
      case 'crumble': this.burst(x, y + 10, 5, [0x9a7b62, 0x5c4640], 40, -10, 0.4, 400); break;
      case 'crumbleFall': this.burst(x, y + 8, 9, [0x9a7b62, 0x5c4640, 0xe0c39a], 70, 0, 0.5, 400); break;
      case 'hurt': this.stop = 0.09; this.kick(4 + (e.n ?? 1) * 2); this.burst(x, y, 9, [0xffffff, 0xff7a6a, 0xffd23e], 130, 60, 0.35, 300); break;
      case 'die': this.mode = 'dead'; this.modeT = e.kind === 'pit' || e.kind === 'sand' ? 0.7 : 0.95; this.kick(8); if (e.kind === 'sand') this.burst(x, y, 16, [0xffe8a8, 0xe0b060, 0xc08a48], 60, 60, 0.6, 250); else if (e.kind !== 'pit') { this.boom(x, y, 18); this.bot.setVisible(false); for (let i = 0; i < 4; i++) this.world.props?.gib(x, y, 'scrap' + (i % 3), (i - 1.5) * 90, -210); } break;
      case 'check': this.burst(x, y - 36, 18, [0x6ff2a0, 0xffffff, 0xd8ffe8], 100, 40, 0.7, 60); this.hud.say('CHECKPOINT', 1.6); if (this.fails) { this.fails = 0; this.refit(); const w = this.world; w.s.p.hp = Math.min(w.s.p.hp, w.maxHp); } this.failAt = this.world.s.check; break;
      case 'spring': this.springT[e.n!] = 0.22; this.burst(x, y - 8, 8, [0xffffff, 0xffb0a0], 90, 60, 0.3); break;
      case 'stamp': this.kick(near ? 3 : 0); for (const s of [-1, 1]) this.burst(x + s * 14, y, 5, [0xe8e0d0, 0x9ba2bd], 60, 20, 0.35, 120, s * 50); break;
      case 'lob': this.burst(x, y - 6, 6, [0xffffff, 0xc9baa8], 45, 50, 0.4, -20); break;
      case 'crash': this.kick(4); this.burst(x, y, 12, [0xffffff, 0xffe27a, 0xc9baa8], 130, 50, 0.4, 300, -d * 50); break;
      case 'skid': this.burst(x, y + 6, 7, [0xe8e0d0, 0xbfb3ae], 60, 20, 0.35); break;
      case 'dig': this.burst(x, y, 8, [0x9a7b62, 0x5c4640, 0xc9a878], 60, 60, 0.4, 350); break;
      case 'pop': this.burst(x, y, 12, [0x9a7b62, 0x5c4640, 0xc9a878], 110, 90, 0.5, 400); break;
      case 'cavein': this.kick(12); this.hud.say('RUN!', 1.6); break;
      case 'caveEnd': if (this.level.cavein?.snow) { this.kick(8); this.burst(x, y, 24, [0xffffff, 0xd8ecfc, 0xa8c8ea], 120, 50, 0.8, 100, 60); break; } this.kick(10); this.burst(x, y, 20, [0xc9baa8, 0x8a7a76], 120, 50, 0.8, 100, 60); break;
      case 'rumble': this.kick(Math.max(1.5, 5 - Math.abs(x - this.world.s.p.x) / 60)); break;
      case 'rockWarn': this.burst(x, y, 6, this.level.stage === 3 ? [0xffffff, 0xa6e4fa] : [0xc9baa8, 0x8a7a76], 25, 0, 0.6, 200); break;
      case 'rockBreak': this.burst(x, y, 6, this.level.stage === 3 ? [0xffffff, 0xa6e4fa] : [0xc9baa8, 0x8a7a76], 80, 50, 0.35, 300); break;
      case 'gate': this.kick(4); this.mood(); break;
      case 'bossLand': this.kick(12); for (const s of [-1, 1]) this.burst(x + s * 20, y, 14, [0xe8c8a0, 0xa4523c, 0xffffff], 160, 40, 0.6, 120, s * 90); break;
      case 'bossRev': this.kick(3); break;
      case 'bossCrash': this.kick(11); this.stop = 0.07; this.burst(x, y, 20, [0xffffff, 0xffe27a, 0xc9baa8], 190, 60, 0.5, 300, -d * 70); break;
      case 'bossPhase': this.kick(7); this.boom(x, y + 14, 14); break;
      case 'bossPop': this.boom(x, y, 7); this.kick(3); break;
      case 'bossDying': this.stop = 0.25; this.kick(9); break;
      case 'bossDead': this.boom(x, y, 60); this.ring(x, y); this.kick(15); this.cameras.main.flash(250, 255, 244, 214); this.mood(); break;
      case 'sand': if ((e.n ?? 0) > 60) this.burst(x, y, 9, [0xffe8a8, 0xe0b060, 0xc08a48], 70, 40, 0.4, 300); break;
      case 'sizzle': case 'dissolve': this.burst(x, y, 12, [0xf4ffb0, 0xb8f03c, 0x5fae2c], 80, 80, 0.5, 250); break;
      case 'bubble': this.burst(x, y, 6, [0xeaffc0, 0xffffff], 40, 40, 0.4, 150); break;
      case 'leap': this.burst(x, y, 10, this.level.theme === 'dune' ? [0xffe8a8, 0xe0b060] : [0xd8ff7a, 0xffe8a8, 0x7fc040], 80, 90, 0.5, 350); break;
      case 'jump2': this.ring(x, y); this.burst(x, y, 8, [0x7af7ff, 0xffffff], 70, -20, 0.3); break;
      case 'shieldHit': this.ring(x, y); this.stop = 0.06; this.kick(3); this.burst(x, y, 16, [0x7af7ff, 0xffffff, 0x4fa8ff], 140, 30, 0.4, 0); break;
      case 'rescue': this.ring(x, y); this.kick(5); this.burst(x, y, 22, [0x7af7ff, 0xffffff, 0x6ff2a0], 130, 60, 0.7, 40); this.hud.say('PIT RESCUE USED', 2); break;
      case 'zap': for (let k = 0; k <= 9; k++) { const u = k / 9; this.bit(x + (e.tx! - x) * u, y + (e.ty! - y) * u + (k % 9 ? (Math.random() - 0.5) * 12 : 0), 0, 0, k % 2 ? 0xfff27a : 0xffffff, 0.22, 1.6); } this.burst(e.tx!, e.ty!, 6, [0xfff27a, 0xffffff], 90, 20, 0.25); break;
      case 'bomb': case 'hatch': this.burst(x, y, 3, [0xffffff, 0xc9baa8], 30, -10, 0.25); break;
      case 'tickBoom': this.boom(x, y, 18); this.ring(x, y); this.kick(5); this.stop = 0.03; break;
      case 'gust': if (e.n) this.kick(2); break;
      case 'cling': this.burst(x, y, 6, [0x9ff6ff, 0xffffff], 60, -20, 0.25); break;
      case 'kingIn': this.kick(9); for (const q of [-1, 1]) this.burst(x + q * 30, y - 40, 14, [0xffe27a, 0xffffff, 0xff9a3c], 150, 20, 0.6, 320); break;
      case 'kingThrow': this.kick(2); this.burst(x, y, 7, [0xffe27a, 0xffffff], 90, 0, 0.3, 200); break;
      case 'kingSlam': this.kick(13); this.stop = 0.07; for (const q of [-1, 1]) this.burst(x + q * 26, y - 3, 14, [0xffffff, 0xffe27a, 0x9ff6ff], 190, 50, 0.5, 260, q * 90); break;
      case 'kingRise': this.kick(3); this.burst(x, y + 40, 10, [0x9ff6ff, 0xffffff], 80, 20, 0.4); break;
      case 'iceCrack': this.burst(x, y + 8, 6, [0xffffff, 0xa6e4fa], 45, 10, 0.4, 300); break;
      case 'iceFall': this.burst(x, y + 6, 14, [0xffffff, 0xa6e4fa, 0x5fb4e4], 90, 20, 0.5, 380); break;
      case 'iceForm': for (let k = 0; k < (e.n ?? 32); k += 8) this.bit(x - (e.n ?? 32) / 2 + k + 4, y + 2, (Math.random() - 0.5) * 20, -30 - Math.random() * 20, 0xffffff, 0.35, 1); break;
      case 'iceGone': for (let k = 0; k < (e.n ?? 32); k += 7) this.bit(x - (e.n ?? 32) / 2 + k + 3, y + 5, 0, 20 + Math.random() * 40, k % 2 ? 0xa6e4fa : 0xffffff, 0.6, 1.5, 420); break;
      case 'splash': this.burst(x, y, 18, [0xffffff, 0x9fe0ff, 0x3f8cd0], 80, 110, 0.6, 380); break;
      case 'plop': this.burst(x, y, 8, [0xffffff, 0x9fe0ff], 45, 70, 0.45, 340); break;
      case 'chill': case 'iced': this.burst(x, y, 12, [0xffffff, 0xc8f4ff, 0x8fdcff], 70, 10, 0.55, 40); break;
      case 'lock': this.burst(x, y, 4, [0xff5a3c, 0xffffff], 40, 0, 0.15, 0); break;
      case 'snipe': this.kick(1.5); this.burst(x + d * 16, y - 1, 8, [0xffffff, 0xffe08a, 0xff5a3c], 90, 0, 0.18, 0, d * 120); break;
      case 'prismOpen': this.burst(x, y, 6, [0xff8ab0, 0xffe08a, 0x9ff6ff], 50, 0, 0.3, 0); break;
      case 'prismShot': case 'reflect': this.burst(x, y, 8, [0xff8ab0, 0xffe08a, 0x9ff6ff, 0xc8a0ff, 0xffffff], 95, 0, 0.3, 0, d * 40); break;
      case 'wake': this.burst(x, y, 7, [0xffffff, 0xa6e4fa], 50, 20, 0.35, 250); break;
      case 'thawOut': this.kick(2); this.burst(x, y, 20, [0xffffff, 0xa6e4fa, 0x5fb4e4], 130, 60, 0.55, 380); break;
      case 'skate': this.burst(x, y, 3, [0xffffff, 0xc8f4ff], 35, 35, 0.3, 200, -d * 40); break;
      case 'pitch': this.burst(x, y, 5, [0xffffff, 0xd8ecfc], 45, 20, 0.3, 200); break;
      case 'frostShot': this.burst(x, y, 7, [0xffffff, 0xc8f4ff], 50, 0, 0.3, 0, d * 60); break;
      case 'snowBreak': this.burst(x, y, 10, [0xffffff, 0xd8ecfc, 0xa8c8ea], 80, 40, 0.4, 300); break;
      case 'wallHit': this.burst(x, y, 9, [0xffffff, 0xa6e4fa], 100, 40, 0.35, 320, -d * 60); break;
      case 'wallBreak': { this.kick(4); this.stop = 0.04; const q = this.level.walls[e.n!]; for (let k = 0; k < q.h; k += 12) this.burst(x, q.y + k + 6, 8, [0xffffff, 0xa6e4fa, 0x5fb4e4], 120, 30, 0.6, 420, d * 50); break; }
      case 'charged': this.burst(x + this.world.s.p.dir * 8, y, 8, [0x7af7ff, 0xffffff], 55, 0, 0.25, 0); break;
      case 'heavy': this.kick(3); this.burst(x, y, 12, [0xffffff, 0x9ff6ff, 0x35c9f5], 110, 0, 0.25, 0, d * 90); break;
      case 'wallJump': this.burst(x, y + 6, 8, [0xe8f0ff, 0xbfc8dc], 60, 20, 0.3, 100, d * 40); break;
      case 'stomp': this.ring(x, y); this.kick(3); this.burst(x, y, 10, [0xffffff, 0xffe23e], 110, 30, 0.35, 250); break;
      case 'chip': this.burst(x, y, 9, [0xffffff, 0xa6e4fa, 0x5fb4e4], 110, 50, 0.45, 380, -d * 60); break;
      case 'armorBreak': this.kick(9); this.stop = 0.09; this.ring(x, y); this.burst(x, y, 40, [0xffffff, 0xa6e4fa, 0x5fb4e4], 220, 90, 0.8, 420); this.hud.say('THE CORE IS OPEN!', 1.4); break;
      case 'wardenRain': this.kick(6); break;
      case 'wardenLand': this.kick(12); this.stop = 0.06; for (const q of [-1, 1]) this.burst(x + q * 22, y - 2, 14, [0xffffff, 0xc8f4ff, 0x8c93ad], 180, 50, 0.5, 280, q * 90); break;
      case 'panelBreak': this.kick(6); this.burst(x, y, 20, [0xffffff, 0xa6e4fa, 0x4c5a80], 140, 70, 0.6, 420); for (let k = -1; k < 3; k++) this.world.props?.gib(x + k * 16 - 8, y + 4, 'slab0', k * 40, -120 - Math.random() * 60); break;
      case 'wardenFreeze': this.kick(2); break;
      case 'floorFreeze': this.kick(5); this.cameras.main.flash(180, 200, 240, 255); break;
      case 'fizz': this.burst(x, y, 7, [0x6ff2a0, 0xffffff], 60, 0, 0.25, 0); break;
      case 'strikeCall': this.burst(x + d * 8, y, 8, [0x7af7ff, 0xffffff], 70, 40, 0.3, 0); break;
      case 'strikeHit': this.kick(11); this.stop = 0.05; this.cameras.main.flash(120, 190, 245, 255); this.ring(x, y); this.burst(x, y + 8, 26, [0xffffff, 0x7af7ff, 0x4fd6ff], 210, 80, 0.6, 320); break;
      case 'strikeReady': this.burst(x, y, 8, [0x7af7ff, 0xffffff], 50, 30, 0.4, 0); break;
      case 'nova': this.ring(x, y); this.kick(6); this.burst(x, y, 30, [0xffffff, 0xffd046, 0xc85af0], 260, 0, 0.45, 0); break;
      case 'rebound': this.burst(x, y, 6, [0xffffff, 0xff5aa0], 90, 0, 0.22, 0, d * 40); break;
      case 'switch': this.burst(x, y, 12, [0x6ff2a0, 0xffffff], 90, 20, 0.35, 60); break;
      case 'doorOpen': this.kick(2); break;
      case 'doorShut': this.kick(3); this.burst(x, y + this.level.doors[e.n!].h / 2, 8, [0xb8b0c8, 0xffffff], 70, 10, 0.35, 80); break;
      case 'engineOn': this.kick(5); break;
      case 'engineWarn': this.kick(1.5); break;
      case 'cargoCrash': this.kick(4); this.burst(x, y, 14, [0xffc08a, 0xc46a2c, 0xb8b0c8], 120, 50, 0.45, 300); break;
      case 'surge': this.kick(10); this.hud.say('CLIMB!', 1.8); break;
      case 'roarFire': this.kick(1.6); break;
      case 'surgeEnd': this.kick(4); this.hud.say('THE FIRE STOPS HERE', 2); break;
      case 'missile': this.burst(x, y, 8, [0xffffff, 0xffb43c, 0xa8a4b8], 60, 0, 0.35, 0); break;
      case 'missileBoom': this.boom(x, y, 12); this.kick(2); break;
      case 'lockOn': this.burst(x, y, 4, [0xff4a3c, 0xffffff], 40, 0, 0.2, 0); break;
      case 'uncloak': case 'cloak': this.burst(x, y, 14, [0xa8f0e8, 0xffffff, 0x3f6f86], 70, 0, 0.35, 0); break;
      case 'lunge': this.burst(x, y + 8, 6, [0xffffff, 0xff4ad0], 60, 0, 0.25, 0, -d * 60); break;
      case 'mend': for (let k = 0; k <= 7; k++) { const u = k / 7; this.bit(x + (e.tx! - x) * u, y + (e.ty! - y) * u + Math.sin(u * 9) * 3, 0, -8, k % 2 ? 0x6ff2a0 : 0xffffff, 0.3, 1.2); } this.burst(e.tx!, e.ty!, 6, [0x6ff2a0, 0xd8ffe8], 40, 40, 0.5, -40); break;
      case 'gateRev': this.kick(3); break;
      case 'gateShot': this.burst(x, y, 7, [0xffffff, 0xff8ac0, 0xff4a8a], 80, 0, 0.2, 0, d * 90); break;
      case 'gateLift': this.kick(4); for (const q of [-1, 1]) this.burst(x + q * 18, y, 12, [0xffffff, 0xffb43c, 0x8a8098], 130, 0, 0.5, 60, q * 60); break;
      case 'gateSlam': this.kick(14); this.stop = 0.07; for (const q of [-1, 1]) this.burst(x + q * 26, y - 3, 16, [0xffffff, 0xffe27a, 0xb8b0c8], 200, 50, 0.5, 260, q * 90); break;
      case 'gridOn': this.kick(2); break;
      case 'win': this.mode = 'won'; this.modeT = 1; this.controls(); app.mood({ stage: this.level.stage, level: this.level.level, tension: 0.05, calm: true }); this.burst(x, y - 24, 22, [0xffd046, 0x7af7ff, 0xffffff, 0x6ff2a0], 130, 80, 0.9, 160); break;
    }
  }
  private img() { return this.pool.pop() ?? this.add.image(0, 0, 'art', 'px'); }
  private bit(x: number, y: number, vx: number, vy: number, c: number, t: number, k: number, g = 0, f = 'px', fade = false) { if (this.bits.length > 260) return; const i = this.img().setVisible(true).setFrame(f).setTint(c).setDepth(25).setAlpha(1).setBlendMode('NORMAL'); this.bits.push({ i, x, y, vx, vy, g, t, max: t, k, fade }); }
  private burst(x: number, y: number, n: number, col: number[], sp: number, up: number, t: number, g = 120, push = 0) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = sp * (0.35 + Math.random() * 0.65); this.bit(x, y, Math.cos(a) * s + push, Math.sin(a) * s - up, col[i % col.length], t * (0.6 + Math.random() * 0.6), Math.random() < 0.35 ? 1.5 : 1, g); } }
  private boom(x: number, y: number, n: number) { for (let i = 0; i < Math.min(12, n / 2); i++) { const a = Math.random() * 6.3, r = Math.random() * n * 0.7; this.bit(x + Math.cos(a) * r, y + Math.sin(a) * r, Math.cos(a) * 22, Math.sin(a) * 22 - 14, [0xffffff, 0xffe08a, 0xff9a3c, 0x6b5a68][i % 4], 0.22 + Math.random() * 0.32, 1 + Math.random() * (n / 16), -20, 'puff'); } this.burst(x, y, n, [0xffffff, 0xffe08a, 0xff7a3c, 0xd8413a], 120 + n * 2, 40, 0.5, 260); }
  private ring(x: number, y: number) { const i = this.add.image(x, y, 'art', 'glow').setDepth(24).setBlendMode('ADD').setTint(0xffd08a).setScale(0.4); this.tweens.add({ targets: i, scale: 2.4, alpha: 0, duration: 260, onComplete: () => i.destroy() }); }
  private stepBits(dt: number) {
    for (let k = this.bits.length - 1; k >= 0; k--) { const b = this.bits[k]; b.t -= dt; if (b.t <= 0) { b.i.setVisible(false); this.pool.push(b.i); this.bits.splice(k, 1); continue; } b.vy += b.g * dt; b.vx *= 1 - 2 * dt; b.x += b.vx * dt; b.y += b.vy * dt; const u = b.t / b.max; b.i.setPosition(Math.round(b.x), Math.round(b.y)).setScale(b.k * (u > 0.5 ? 1 : 0.5 + u)); }
  }

  private aim(f: number) {
    const W = this.scale.width, l = this.level, p = this.world.s.p, b = this.world.s.boss; this.look += ((p.dir * 34 + p.vx * 0.12) - this.look) * Math.min(1, f * 0.45);
    let tx = p.x + PLAYER.w / 2 + this.look - W / 2; let ty = p.y - H * 0.55 + (p.vy > 200 ? 26 : 0);
    if (b && this.world.s.gate && b.st !== 'dead') { const a = l.boss!; if (a.kind !== 'digger') ty = a.floor - 198; tx = W >= a.x1 - a.x0 + 32 ? (a.x0 + a.x1 - W) / 2 : Phaser.Math.Clamp(tx, a.x0 - 16, a.x1 + 16 - W); }
    this.cx += (tx - this.cx) * f; this.cy += (ty - this.cy) * f; this.cx = Phaser.Math.Clamp(this.cx, 0, l.w * TILE - W); this.cy = Phaser.Math.Clamp(this.cy, 0, l.h * TILE - H);
  }
  /** One image per thing that comes and goes, keyed by name. */
  private show(key: string, frame: string, x: number, y: number, depth: number, flip = false, rot = 0): Img {
    let i = this.live.get(key); if (!i) { i = this.add.image(0, 0, 'art', frame); this.live.set(key, i); } this.seen.add(key);
    return i.setFrame(frame).setPosition(Math.round(x), Math.round(y)).setDepth(depth).setFlipX(flip).setRotation(rot);
  }
  private draw(dt: number) {
    const w = this.world, s = w.s, p = s.p, l = this.level, t = this.t, frozen = this.mode === 'menu' || this.mode === 'count'; this.seen.clear();
    if (!frozen && this.mode !== 'dead') this.aim(1 - Math.exp(-dt * 8)); this.shake = Math.max(0, this.shake - dt * (this.shake * 5 + 8)); const q = frozen ? 0 : this.shake, sx = Math.round((Math.random() - 0.5) * q), sy = Math.round((Math.random() - 0.5) * q);
    this.cameras.main.setScroll(Math.round(this.cx) + sx, Math.round(this.cy) + sy); this.bg.scroll(this.cx + sx, this.cy + sy - (l.climb ? l.h * TILE - H : 0));
    for (const a of this.anim) a.i.setFrame(a.k + Math.floor(t * a.fps) % a.n); this.glows.forEach((g, i) => g.setAlpha(0.27 + Math.sin(t * 2.3 + i * 1.9) * 0.03 + (Math.sin(t * 13 + i * 7) > 0.985 ? -0.12 : 0)));
    s.plats.forEach((q, i) => { this.plats[i].forEach((im, k) => im.setPosition(Math.round(q.x + k * 16), Math.round(q.y))); this.jets[i].forEach((im, k) => im.setPosition(Math.round(q.x + (k ? l.plats[i].w - 10 : 10)), Math.round(q.y + 9)).setScale(1, 0.8 + ((Math.floor(t * 20) + k) % 2) * 0.5)); });
    s.crumbles.forEach((c, i) => this.crumbles[i].setVisible(c.st < 3).setPosition(l.crumbles[i].x + (c.st === 1 ? Math.round(Math.sin(t * 70)) : 0), Math.round(c.y)).setAlpha(c.st === 2 ? Math.max(0, c.tm / 0.8) : 1).setFrame(l.crumbles[i].ice ? (c.st ? 'floeCrack' : 'floe') : THEMES[l.theme].site ? 'grate' : 'crumble'));
    const spin = Math.floor(t * 9); l.coins.forEach((c, i) => this.coins[i].setVisible(!s.coins[i]).setFrame('coin' + (spin + i) % 6).setY(Math.round(c.y + Math.sin(t * 3 + i) * 2))); l.cells.forEach((c, i) => this.cells[i].setVisible(!s.cells[i]).setFrame('cell' + Math.floor(t * 3) % 2).setY(Math.round(c.y + Math.sin(t * 2.5 + i) * 1.5)));
    const open = s.boss && s.boss.st !== 'dead' ? 9 : Math.abs(p.x - l.exit.x) + Math.abs(p.y + 20 - l.exit.y); this.exit.setFrame('exit' + (s.boss && s.boss.st !== 'dead' ? 0 : open < 40 ? 3 : open < 60 ? 2 : open < 80 ? 1 : 0));

    if (w.props) for (const o of w.props.list) { const b = o.body; if (Math.abs(b.position.x - this.cx - 300) > 480) continue;
      if (o.kind === 'token') { this.show('p' + o.id, 'token' + Math.floor(t * 10) % 6, b.position.x, b.position.y, 22); this.show('g' + o.id, 'glow', b.position.x, b.position.y, 21).setBlendMode('ADD').setTint(0xb46cff).setScale(0.55).setAlpha(0.6); continue; }
      if (o.kind === 'secret') this.show('g' + o.id, 'glow', b.position.x, b.position.y, 14).setBlendMode('ADD').setTint(0xb46cff).setScale(0.6).setAlpha(0.35 + Math.sin(t * 3 + o.id) * 0.15);
      const i = this.show('p' + o.id, o.sprite, b.position.x, b.position.y, 15, false, b.angle); i.setAlpha(o.life < 0.8 ? Math.max(0, o.life / 0.8) : 1); }
    for (const e of s.enemies) {
      if (Math.abs(e.x - this.cx - 300) > 480) continue; if ((e.kind === 'mole' && e.st === 'move') || (e.kind === 'leaper' && e.st !== 'air')) continue; const d = ENEMY[e.kind], left = e.dir < 0, o = ORIGIN[e.kind], blink = e.st === 'aim' && Math.floor(t * 16) % 2 === 0;
      const f = desertFrame(e, t, blink) || frostFrame(e, t, blink) || siteFrame(e, t, blink) || (e.kind === 'patroller' || e.kind === 'guard' ? (blink ? e.kind + 'Aim' : e.kind + (Math.abs(e.vx) > 5 ? Math.floor(t * 8 + e.id) % 3 : 0))
        : e.kind === 'bat' ? (e.st === 'air' ? 'batDive' : blink ? 'batAim' : 'bat' + Math.floor(t * 9 + e.id) % 2) : e.kind === 'mortar' ? (blink ? 'mortarAim' : 'mortar0')
        : e.kind === 'rammer' ? (e.st === 'stun' ? 'rammerStun' : (e.st === 'charge' || blink ? 'rammerMad' : 'rammer') + Math.floor(e.st === 'charge' || e.st === 'aim' ? t * 20 : t * 6) % 2)
        : e.kind === 'spider' ? (e.st === 'air' || blink ? 'spiderAim' : 'spider0') : e.kind === 'mole' ? (e.st === 'aim' ? 'moleDig' : 'mole0') : e.kind === 'splitter' ? (e.ground ? 'splitter0' : 'splitterAir') : e.kind === 'bit' ? 'bit0'
        : e.kind === 'turret' ? (blink ? 'turretAim' : 'turret0') : !e.ground ? 'hopperAir' : e.tm < 0.18 ? 'hopperSq' : 'hopper0');
      if (e.kind === 'spider') for (let y = e.hy - 4, k = 0; y < e.y; y += 6, k++) this.show(`w${e.id}_${k}`, 'px', e.x + 7, y + 3, 15).setScale(0.5, 3).setTint(0xc3cbe2);
      const i = this.show('e' + e.id, f, e.x + d.w / 2 + ((e.kind === 'rammer' || e.kind === 'carrier' || e.kind === 'sleeper') && e.st === 'aim' ? Math.sin(t * 70) : 0), e.y + d.h + 1, 16, left).setOrigin(left ? 1 - o[0] : o[0], o[1]); i.setAlpha(ghost(e, t)); this.white(i, e.flash > 0); if (e.flash <= 0) { if (e.cold > 0) i.setTint(0x8fd8ff); else i.clearTint(); }
    }
    s.bullets.forEach(b => { if (this.site.bullet(b, t)) return; if (b.own) this.show('b' + b.id, (b.big ? 'heavy' : 'shot') + (Math.floor(t * 24) + b.id) % 3, b.x, b.y, 22, b.vx < 0); else if (b.art === 'snow') this.show('b' + b.id, 'snowball', b.x, b.y, 22, false, t * 7 * Math.sign(b.vx)); else if (b.art === 'frost') this.show('b' + b.id, 'puffCold' + Math.floor(t * 10) % 2, b.x, b.y, 22, b.vx < 0); else if (b.art === 'dart' || b.art === 'ray') this.show('b' + b.id, b.art === 'dart' ? 'dart' : 'ray' + Math.floor(t * 14) % 2, b.x, b.y, 22, false, Math.atan2(b.vy, b.vx)); else if (b.art) this.show('b' + b.id, b.art === 'bomb' ? 'bomb' : b.art === 'junk' ? 'junk' + b.id % 3 : 'wave' + Math.floor(t * 16) % 2, b.x, b.y - (b.art === 'wave' ? 2 : 0), 22, b.vx < 0, b.art === 'junk' ? t * 8 : 0); else this.show('b' + b.id, b.grav ? 'pebble0' : 'bad' + Math.floor(t * 14) % 2, b.x, b.y, 22, false, b.grav ? t * 9 : 0); });
    this.mark.forEach((m, i) => { const r = s.rocks[i]; m.setVisible(!!r); if (r) m.setPosition(Math.round(r.x), l.boss!.floor - 1).setAlpha(0.35 + 0.35 * (Math.floor(t * 12) % 2)); }); s.rocks.forEach((r, i) => { this.show('r' + i, l.boss!.kind === 'warden' ? 'icicle' : 'rock', r.x + (r.wait > 0 ? Math.sin(t * 60 + i) : 0), r.y, 21, false, r.wait > 0 || l.boss!.kind === 'warden' ? 0 : t * 4); });
    this.drawHazards(dt, frozen);
    this.desert.draw(s, w.s.n * DT, this.cx, this.cy, dt, frozen); this.frost.draw(s, w.s.n * DT, this.cx, this.cy, dt, frozen, this.world.loadout.charge); this.site.draw(s, w.s.n * DT, this.cx, this.cy, dt, frozen);
    if (this.world.loadout.shield && this.mode !== 'dead') { const up = p.guard <= 0; this.show('guard', 'glow', p.x + 6, p.y + 10, 21).setBlendMode('ADD').setTint(0x4fa8ff).setScale(0.95).setAlpha(up ? 0.3 + Math.sin(t * 4) * 0.06 : 0); }
    if (s.boss) this.drawBoss(dt);

    const sk = app.save.d.skin + '_', aim = p.shootPose > 0 ? '_s' : ''; let f = 'idle0';
    if (this.mode === 'won') f = 'win' + (Math.floor(t * 5) % 2); else if (p.stun > 0) f = 'hurt'; else if (p.dash > 0) f = 'dash' + aim; else if (p.hovering || p.cling) f = 'hover' + aim; else if (!p.ground) f = (p.vy < 40 ? 'jump' : 'fall') + aim;
    else if (Math.abs(p.vx) > 14) f = `run${Math.floor(p.x / 9.5 % 6 + 6) % 6}${aim}`; else f = `idle${t % 3.2 < 0.12 ? 2 : Math.floor(t * 2.2) % 2}${aim}`;
    this.bot.setFrame(sk + f).setPosition(Math.round(p.x + PLAYER.w / 2), Math.round(p.y + PLAYER.h + 1)).setFlipX(p.dir < 0); if (this.mode !== 'dead') this.bot.setVisible(!(p.inv > 0 && p.stun <= 0 && this.mode === 'play' && Math.floor(t * 18) % 2 === 0)); this.white(this.bot, p.stun > 0.14); if (p.stun <= 0.14) { if (p.chill > 0) this.bot.setTint(0x9fdcff); else this.bot.clearTint(); }
    if (!frozen) { if (p.hovering && Math.random() < 0.7) this.bit(p.x + 3 + Math.random() * 7, p.y + 21, 0, 60, 0x7af7ff, 0.2, 1); if (p.dash > 0) this.bit(p.x + 6 - p.dir * 6, p.y + 4 + Math.random() * 14, -p.dir * 40, 0, 0x7af7ff, 0.22, 2); if (Math.random() < dt * 5) this.bit(this.cx + Math.random() * this.scale.width, this.cy + Math.random() * H, 6, -5, THEMES[l.theme].mote, 2.4, 0.5); }
    // Only the nearest hint shows, so two close together never overlap
    let near = this.hints[0]; for (const h of this.hints) if (Math.abs(p.x - h.x) < Math.abs(p.x - near.x)) near = h;
    for (const h of this.hints) { h.a += ((h === near && Math.abs(p.x - h.x) < 92 && this.mode === 'play' && t > 1.9 ? 1 : 0) - h.a) * Math.min(1, dt * 9); h.t.setAlpha(h.a); h.g.setAlpha(h.a); }
    for (const [k, i] of this.live) if (!this.seen.has(k)) { i.destroy(); this.live.delete(k); }
  }
  private drawHazards(dt: number, frozen: boolean) {
    const w = this.world, s = w.s, l = this.level, t = w.s.n * DT, on = (x: number) => Math.abs(x - this.cx - 300) < 480;
    this.beacons.forEach((b, i) => { const lit = i <= s.check; b.i.setFrame(lit ? 'check1' : 'check0'); b.g.setVisible(lit).setAlpha(0.45 + Math.sin(this.t * 3) * 0.12); });
    this.belts.forEach(b => b.i.setFrame('belt' + Math.floor(t * Math.abs(b.v) / 2) % 4));
    this.springs.forEach((q, i) => { if (!frozen) this.springT[i] = Math.max(0, this.springT[i] - dt); q.setFrame(this.springT[i] > 0 ? 'spring1' : 'spring0'); });
    l.vents.forEach((d, i) => {
      if (!on(d.x)) return; const st = ventAt(d, t); if (st === 1 && !frozen && Math.random() < dt * 26) this.bit(d.x + (Math.random() - 0.5) * 6, d.y + d.dir * 6, 0, d.dir * 45, 0xe8f6fa, 0.4, 1, 0, 'puff');
      if (st === 2) { for (let y = 0; y < d.len; y += 16) this.show(`v${i}_${y}`, (d.cold ? 'frostJet' : 'steam') + (Math.floor(this.t * 16) + y / 16) % 3, d.x, d.dir < 0 ? d.y - y - 8 : d.y + y + 8, 21).setAlpha(0.92 - y / d.len * 0.3).setFlipY(d.dir > 0); if (!frozen && Math.random() < dt * 30) this.bit(d.x, d.y + d.dir * d.len, (Math.random() - 0.5) * 60, d.dir * 20, 0xd4ecf4, 0.4, 1.5, 0, 'puff'); }
    });
    l.chains.forEach((d, i) => { if (on(d.x)) for (let a = 0; a < d.arms; a++) { const q = Math.PI * 2 * (t / d.period + d.phase + a / d.arms); for (let r = 12; r <= d.r; r += 12) this.show(`c${i}_${a}_${r}`, 'link', d.x + Math.cos(q) * r, d.y + Math.sin(q) * r, 17); } });
    l.stamps.forEach((d, i) => {
      if (!on(d.x)) return; const k = stampAt(d, t), out = Math.max(8, d.len * k), jig = k === 0 && stampAt(d, t + 0.4) > 0 ? Math.round(Math.sin(this.t * 80)) : 0, x = d.x + d.w / 2 + jig;
      this.show(`s${i}`, 'stamp', x, d.y + out - 9, 9); for (let y = d.y + out - 26, n = 0; y > d.y - 12; y -= 16, n++) this.show(`s${i}_${n}`, 'stampRod', x, y, 8);
    });
    s.teeth.forEach((q, i) => { const d = l.teeth[i]; if (q.st < 3 && on(d.x)) this.show('t' + i, 'tooth_' + l.theme, d.x + (q.st === 1 ? Math.round(Math.sin(this.t * 70)) : 0), q.y - 2, 9 + (q.st === 2 ? 10 : 0)).setOrigin(0.5, 0); });
    // The collapse: a wall of tumbling rock with nothing but dark behind it
    this.dust.clear(); const v = s.cave; if (!v.st || v.x < this.cx - 60) return;
    this.dust.fillStyle(l.cavein?.snow ? 0xc4daf2 : THEMES[l.theme].deep).fillRect(this.cx - 40, this.cy - 40, v.x - 14 - this.cx + 40, H + 80);
    const roll = v.st === 1 ? v.x : 0; for (let y = -1; y < 13; y++) for (const c of [0, 1]) { const yy = Math.floor(this.cy / 24) * 24 + y * 24 + c * 12, n = Math.abs(Math.floor(yy / 12)) % 3; this.show(`q${y}_${c}`, `rubble${n}_${l.theme}`, v.x - 14 - c * 16 + Math.sin(yy * 1.7 + roll * 0.2) * 4, yy, 24, false, roll * 0.03 + yy); }
    if (v.st === 1 && !frozen && Math.random() < dt * 40) this.bit(v.x, this.cy + Math.random() * H, 20 + Math.random() * 60, -20, l.cavein?.snow ? 0xffffff : 0xa8988c, 0.6, 1.8, 60, 'puff');
  }
  private white(i: Img, on: boolean) { if (on) i.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL); else if (i.tintMode !== Phaser.TintModes.MULTIPLY) i.setTintMode(Phaser.TintModes.MULTIPLY).clearTint(); }
  private drawBoss(dt: number) {
    const s = this.world.s, b = s.boss!, a = this.level.boss!, t = this.t, open = b.st === 'stun' || b.st === 'dying', rage = b.st === 'rev' || b.st === 'dying', left = b.dir < 0;
    [s.gate ? 1 : 0, b.st === 'dead' ? 0 : 1].forEach((to, k) => { this.gateP[k] += (to - this.gateP[k]) * Math.min(1, dt * 12); this.gates[k].forEach((g, n) => g.setY(Math.round(a.floor - 80 + n * 16 - (1 - this.gateP[k]) * 82))); });
    if (this.desert.boss(s, t, this.mode === 'menu' || this.mode === 'count', (i, on) => this.white(i, on)) || this.frost.boss(s, t, this.mode === 'menu' || this.mode === 'count', (i, on) => this.white(i, on)) || this.site.boss(s, t, this.mode === 'menu' || this.mode === 'count', (i, on) => this.white(i, on))) return; const i = this.boss!, BOSS = BOSSES.digger;
    const run = b.st === 'charge' ? b.x / 5 : rage ? t * 22 : t * 3, f = open ? 'bossOpen' : (b.phase === 2 || rage ? 'bossMad' : 'boss') + Math.floor(((run % 3) + 3) % 3);
    i.setVisible(b.st !== 'dead' && b.st !== 'sleep').setFrame(f).setFlipX(left).setOrigin(left ? 0.56 : 0.44, 0.97).setPosition(Math.round(b.x + BOSS.w / 2 + (rage ? Math.sin(t * 80) * 1.5 : 0)), Math.round(b.y + BOSS.h + 1 - (b.st === 'charge' ? Math.floor(t * 18) % 2 : 0))); this.white(i, b.flash > 0.04 || (b.st === 'dying' && Math.floor(t * 9) % 3 === 0));
    this.core!.setVisible(open).setPosition(i.x + (left ? 9 : -9), Math.round(b.y + 13)).setAlpha(0.6 + Math.sin(t * 14) * 0.3).setScale(0.55);
    if (this.mode === 'menu' || this.mode === 'count') return;
    if (b.st === 'charge') this.bit(b.x + (left ? BOSS.w : 0), a.floor - 3, (left ? 1 : -1) * (30 + Math.random() * 50), -30 - Math.random() * 50, 0xc9baa8, 0.45, 1.6, 60, 'puff'); if ((rage || b.phase === 2) && Math.random() < dt * 22) this.bit(i.x + (left ? 24 : -24), b.y - 8, (Math.random() - 0.5) * 20, -45, 0x5a4a58, 0.6, 1.4, -20, 'puff');
  }
}
