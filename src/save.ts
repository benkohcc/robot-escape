import type { Loadout, Power } from './sim/types.ts';
import type { SkinId } from './art/sprites.ts';

export interface Item { id: string; group: 'GUN' | 'MOVE' | 'DEFENSE' | 'SPECIAL' | 'SECRET' | 'SKINS'; name: string; price: number; text: string; live: boolean; needs?: string;
  /** Secret skins only: the ability that works while it is worn, and the riddle shown before it is bought. */
  power?: Power; riddle?: string }
/** Everything the full game will sell. `live` items work now. */
export const ITEMS: Item[] = [
  { id: 'rapid1', group: 'GUN', name: 'RAPID FIRE I', price: 5, text: 'SHOOTS 50% FASTER.', live: true },
  { id: 'rapid2', group: 'GUN', name: 'RAPID FIRE II', price: 10, text: 'EVEN FASTER SHOTS.', live: true, needs: 'rapid1' },
  { id: 'dmg1', group: 'GUN', name: 'DAMAGE I', price: 8, text: 'SHOTS DEAL 8 DAMAGE.', live: true },
  { id: 'dmg2', group: 'GUN', name: 'DAMAGE II', price: 18, text: 'SHOTS DEAL 12 DAMAGE.', live: true, needs: 'dmg1' },
  { id: 'charge', group: 'GUN', name: 'CHARGED SHOT', price: 10, text: 'STOP FIRING FOR A MOMENT AND THE NEXT SHOT HITS 3X AS HARD.', live: true },
  { id: 'pierce', group: 'GUN', name: 'PIERCING SHOT', price: 10, text: 'SHOTS PASS THROUGH ENEMIES.', live: true },
  { id: 'spread', group: 'GUN', name: 'SPREAD SHOT', price: 15, text: 'FIRES THREE SHOTS AT ONCE.', live: true },
  { id: 'hover', group: 'MOVE', name: 'HOVER', price: 5, text: 'HOLD JUMP WHILE FALLING TO FLOAT.', live: true },
  { id: 'dash', group: 'MOVE', name: 'DASH', price: 8, text: 'A QUICK BURST FORWARD, ALSO IN MID-AIR.', live: true },
  { id: 'wall', group: 'MOVE', name: 'WALL JUMP', price: 10, text: 'PUSH AGAINST A WALL TO SLIDE, THEN JUMP OFF IT.', live: true },
  { id: 'double', group: 'MOVE', name: 'DOUBLE JUMP', price: 12, text: 'JUMP AGAIN IN MID-AIR.', live: true },
  { id: 'hp1', group: 'DEFENSE', name: 'EXTRA HEALTH I', price: 5, text: '6 HEALTH INSTEAD OF 5.', live: true },
  { id: 'hp2', group: 'DEFENSE', name: 'EXTRA HEALTH II', price: 10, text: '7 HEALTH INSTEAD OF 6.', live: true, needs: 'hp1' },
  { id: 'rescue', group: 'DEFENSE', name: 'PIT RESCUE', price: 5, text: 'SAVES YOU FROM ONE PIT OR QUICKSAND PER TRY.', live: true },
  { id: 'shield', group: 'DEFENSE', name: 'SHIELD', price: 10, text: 'BLOCKS ONE HIT, THEN RECHARGES.', live: true },
  { id: 'strike', group: 'SPECIAL', name: 'ORBITAL STRIKE', price: 25, text: 'A BEAM FROM THE SKY. 40 DAMAGE, EVERY 12 SECONDS. KEYS C OR K, GAMEPAD Y.', live: true },
  // Paid with secret coins
  { id: 'lode', group: 'SECRET', name: 'LODESTONE', price: 3, text: 'COINS FLY TO YOU, EVEN THROUGH WALLS.', riddle: 'WHAT SHINES CANNOT STAY AWAY.', live: true, power: 'magnet' },
  { id: 'moon', group: 'SECRET', name: 'MOONWALKER', price: 5, text: 'YOU WEIGH LESS. JUMP HIGHER, FALL SLOWER.', riddle: 'IT NEVER LEARNED ABOUT GRAVITY.', live: true, power: 'moon' },
  { id: 'hunter', group: 'SECRET', name: 'HUNTER', price: 6, text: 'YOUR SHOTS CURVE TOWARDS ENEMIES.', riddle: 'IT DOES NOT NEED TO AIM.', live: true, power: 'homing' },
  { id: 'salvage', group: 'SECRET', name: 'SALVAGER', price: 7, text: 'EVERY 4 ROBOTS YOU BEAT REPAIR 1 HEALTH.', riddle: 'THEIR PARTS FIT PERFECTLY.', live: true, power: 'salvage' },
  { id: 'phoenix', group: 'SECRET', name: 'PHOENIX', price: 9, text: 'AT 0 HEALTH, RISE AGAIN WITH 3. ONCE PER TRY.', riddle: 'ENDING IS ONLY HALF THE STORY.', live: true, power: 'phoenix' },
  { id: 'nomad', group: 'SECRET', name: 'NOMAD', price: 8, text: "WIND, QUICKSAND AND MOVING FLOORS CAN'T SHIFT YOU.", riddle: 'THE DESERT LET IT PASS.', live: true, power: 'grip' },
  { id: 'hazmat', group: 'SECRET', name: 'HAZMAT', price: 10, text: 'TOXIC WASTE AND STEAM DO NOT HURT YOU.', riddle: 'IT SWIMS WHERE OTHERS MELT.', live: true, power: 'hazmat' },
  { id: 'volt', group: 'SECRET', name: 'VOLT', price: 12, text: 'EACH HIT SPARKS OVER TO THE NEAREST ROBOT.', riddle: 'STAND TOGETHER, FALL TOGETHER.', live: true, power: 'volt' },
  { id: 'thermal', group: 'SECRET', name: 'THERMAL', price: 8, text: 'NEVER SLIPS ON ICE. COLD WATER AND FROST DO NOT HURT.', riddle: 'WINTER CANNOT GET A GRIP ON IT.', live: true, power: 'thermal' },
  { id: 'stomper', group: 'SECRET', name: 'STOMPER', price: 10, text: 'LAND ON ROBOTS TO BOUNCE AND DEAL 10 DAMAGE.', riddle: 'HEADS ARE STEPPING STONES.', live: true, power: 'stomp' },
  { id: 'glacier', group: 'SECRET', name: 'GLACIER', price: 12, text: 'YOUR SHOTS FREEZE ROBOTS IN PLACE FOR A MOMENT.', riddle: 'EVERYTHING HOLDS STILL FOR IT.', live: true, power: 'freeze' },
  { id: 'rebound', group: 'SECRET', name: 'REBOUND', price: 8, text: 'YOUR SHOTS BOUNCE OFF WALLS, TWICE.', riddle: 'A WALL IS ONLY A SECOND CHANCE.', live: true, power: 'bounce' },
  { id: 'phantom', group: 'SECRET', name: 'PHANTOM', price: 9, text: 'ROBOTS NOTICE YOU ONLY AT HALF THE DISTANCE.', riddle: 'THEY LOOK RIGHT THROUGH IT.', live: true, power: 'stealth' },
  { id: 'nova', group: 'SECRET', name: 'NOVA', price: 10, text: 'GETTING HIT SETS OFF A BLAST. 15 DAMAGE ALL AROUND.', riddle: 'IT TAKES THE HIT, THEN GIVES IT BACK.', live: true, power: 'nova' },
  { id: 'rust', group: 'SKINS', name: 'RUST SKIN', price: 3, text: 'WEATHERED ORANGE, GOLD EYES.', live: true },
  { id: 'moss', group: 'SKINS', name: 'MOSS SKIN', price: 3, text: 'OVERGROWN GREEN, PINK EYES.', live: true },
  { id: 'frost', group: 'SKINS', name: 'FROSTBITE SKIN', price: 5, text: 'ICY BLUE.', live: true },
  { id: 'neon', group: 'SKINS', name: 'NEON SKIN', price: 7, text: 'GLOWS IN THE DARK.', live: true },
  { id: 'gold', group: 'SKINS', name: 'GOLD SKIN', price: 7, text: 'PURE SHOWING OFF.', live: true },
];
export const item = (id: string) => ITEMS.find(i => i.id === id)!;
export const STAGES = [{ name: 'THE CAVES', theme: 'moss' }, { name: 'DESERT AND SCRAPYARDS', theme: 'dune' }, { name: 'THE FROZEN RUINS', theme: 'frost' }, { name: 'THE LAUNCH SITE', theme: 'pad' }];
export const LEVELS = STAGES.flatMap((_, s) => Array.from({ length: 10 }, (_, i) => `${s + 1}-${i + 1}`));
/** The last level has nothing to play: it is the escape itself. */
export const ENDING = '4-10';
export const PLAYABLE = LEVELS.filter(id => id !== ENDING);
export const wearable = (i: Item | null) => !i || i.group === 'SKINS' || i.group === 'SECRET';
export interface Best { time: number; clean: boolean; fast: boolean }
interface Data { v: 2; coins: Record<string, boolean[]>; secrets: Record<string, boolean[]>; owned: string[]; skin: SkinId; best: Record<string, Best>; open: number; set: { music: number; sfx: number; shake: boolean } }
const KEY = 'robot-escape-save';
const fresh = (): Data => ({ v: 2, coins: {}, secrets: {}, owned: [], skin: 'scrap', best: {}, open: 0, set: { music: 7, sfx: 8, shake: true } });

/** Saves from the 3-level demo: its 1-10 is now 1-7 and its boss is 1-10. Times are dropped because the levels changed. */
function upgrade(x: any) {
  const won = (id: string) => !!x.best?.[id];
  return { ...x, v: 2, best: {}, coins: { '1-1': x.coins?.['1-1'], '1-7': x.coins?.['1-10'], '1-10': x.coins?.['1-20'] }, open: won('1-20') ? 10 : won('1-10') ? 7 : won('1-1') ? 1 : 0 };
}
const count = (r: Record<string, boolean[]>) => LEVELS.reduce((n, id) => n + (r[id]?.filter(Boolean).length ?? 0), 0);
/** Accepts only well-formed data, because backup codes are typed in by people. */
export function clean(x: any): Data | null {
  if (!x || typeof x !== 'object') return null;
  if (x.v === 1) x = upgrade(x);
  if (x.v !== 2) return null;
  const d = fresh();
  for (const id of PLAYABLE) {
    if (Array.isArray(x.coins?.[id])) d.coins[id] = [0, 1, 2, 3, 4].map(i => x.coins[id][i] === true);
    if (Array.isArray(x.secrets?.[id])) d.secrets[id] = [0, 1, 2].map(i => x.secrets[id][i] === true);
    const b = x.best?.[id]; if (b && Number.isFinite(b.time) && b.time > 0) d.best[id] = { time: b.time, clean: b.clean === true, fast: b.fast === true };
  }
  const left = { coins: count(d.coins), secrets: count(d.secrets) };
  if (Array.isArray(x.owned)) for (const id of new Set<string>(x.owned)) { const it = ITEMS.find(i => i.id === id); const purse = it?.group === 'SECRET' ? 'secrets' : 'coins'; if (it?.live && it.price <= left[purse]) { d.owned.push(id); left[purse] -= it.price; } }
  if (x.skin === 'scrap' || d.owned.includes(x.skin)) d.skin = x.skin;
  d.open = Math.max(0, Math.min(LEVELS.length - 1, Math.floor(Number(x.open)) || 0));
  // Anyone who had already beaten the last level when a new stage arrived can go straight on
  LEVELS.forEach((id, i) => { if (d.best[id]) d.open = Math.max(d.open, Math.min(LEVELS.length - 1, i + 1)); });
  const vol = (v: any, o: number) => Number.isFinite(v) ? Math.max(0, Math.min(10, Math.round(v))) : o;
  d.set = { music: vol(x.set?.music, 7), sfx: vol(x.set?.sfx, 8), shake: x.set?.shake !== false };
  return d;
}
const sum = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h.toString(36).padStart(7, '0').slice(-4); };

export class Save {
  d: Data = fresh();
  /** False when the browser won't keep data, for example in private browsing. */
  works = true;
  constructor() { try { this.d = clean(JSON.parse(localStorage.getItem(KEY) ?? 'null')) ?? fresh(); } catch { /* start fresh */ } this.write(); }
  write() { try { localStorage.setItem(KEY, JSON.stringify(this.d)); } catch { this.works = false; } }
  coins(id: string) { return this.d.coins[id] ??= [false, false, false, false, false]; }
  secrets(id: string) { return this.d.secrets[id] ??= [false, false, false]; }
  get earned() { return count(this.d.coins); }
  get found() { return count(this.d.secrets); }
  private spent(secret: boolean) { return this.d.owned.map(item).filter(i => (i.group === 'SECRET') === secret).reduce((n, i) => n + i.price, 0); }
  get balance() { return this.earned - this.spent(false); }
  /** Secret coins left to spend. */
  get secretBalance() { return this.found - this.spent(true); }
  /** What the player has in the currency this item costs. */
  purse(it: Item) { return it.group === 'SECRET' ? this.secretBalance : this.balance; }
  has(id: string) { return this.d.owned.includes(id); }
  buy(id: string): boolean {
    const it = item(id); if (!it.live || this.has(id) || this.purse(it) < it.price || (it.needs && !this.has(it.needs))) return false;
    this.d.owned.push(id); if (wearable(it)) this.d.skin = id as SkinId; this.write(); return true;
  }
  loadout(): Loadout { return { rapid: this.has('rapid2') ? 2 : this.has('rapid1') ? 1 : 0, damage: this.has('dmg2') ? 2 : this.has('dmg1') ? 1 : 0, health: (this.has('hp1') ? 1 : 0) + (this.has('hp2') ? 1 : 0), hover: this.has('hover'), dash: this.has('dash'), pierce: this.has('pierce'), double: this.has('double'), shield: this.has('shield'), rescue: this.has('rescue'), charge: this.has('charge'), spread: this.has('spread'), wall: this.has('wall'), strike: this.has('strike'), power: ITEMS.find(i => i.id === this.d.skin)?.power ?? '' }; }
  finish(id: string, time: number, noHits: boolean, par: number) {
    const o = this.d.best[id], record = !o || time < o.time;
    this.d.best[id] = { time: record ? time : o.time, clean: noHits || !!o?.clean, fast: time <= par || !!o?.fast };
    this.d.open = Math.max(this.d.open, Math.min(LEVELS.length - 1, LEVELS.indexOf(id) + 1)); this.write(); return record;
  }
  code() { const s = btoa(JSON.stringify({ ...this.d, set: undefined })).replace(/=+$/, ''); return `RE1-${s}-${sum(s)}`; }
  load(code: string): boolean {
    const m = code.replace(/\s/g, '').match(/^RE1-([A-Za-z0-9+/]+)-([a-z0-9]{4})$/); if (!m || sum(m[1]) !== m[2]) return false;
    try { const d = clean(JSON.parse(atob(m[1]))); if (!d) return false; d.set = this.d.set; this.d = d; this.write(); return true; } catch { return false; }
  }
}
