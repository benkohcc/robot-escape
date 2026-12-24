export type EnemyKind = 'patroller' | 'hopper' | 'turret' | 'bat' | 'mortar' | 'guard' | 'rammer' | 'spider' | 'mole' | 'splitter' | 'bit'
  // Stage 2
  | 'drone' | 'carrier' | 'leaper' | 'tick' | 'shield' | 'torcher'
  // Stage 3
  | 'skater' | 'sniper' | 'sleeper' | 'pitcher' | 'cryo' | 'prism'
  // Stage 4
  | 'elite' | 'launcher' | 'medic' | 'jetter' | 'stalker';
export type BossKind = 'digger' | 'king' | 'warden' | 'gate';
export type PropKind = 'crate' | 'barrel' | 'fuel' | 'scrap' | 'secret' | 'token';
/** What a secret skin does while it is worn. */
export type Power = '' | 'magnet' | 'moon' | 'homing' | 'salvage' | 'phoenix' | 'grip' | 'hazmat' | 'volt' | 'thermal' | 'stomp' | 'freeze' | 'bounce' | 'stealth' | 'nova';

export interface PlatDef { x: number; y: number; w: number; dx: number; dy: number; period: number; phase: number; 
  /** A swing hangs from a cable: dx is how far it swings to each side and dy how long the cable is. */
  kind: 'line' | 'circle' | 'swing' }
/** A pipe that blows steam on a timer. dir -1 blows up, 1 blows down. */
export interface VentDef { x: number; y: number; len: number; dir: 1 | -1; period: number; on: number; phase: number;
  /** Blows frost instead of steam, which also slows the robot. */
  cold?: boolean }
/** Solid ice that shots break open. */
export interface WallDef { x: number; y: number; w: number; h: number }
/** A heavy bob on a rod. x, y is the pivot, `wide` how far it swings to each side. */
export interface PendDef { x: number; y: number; len: number; wide: number; period: number; phase: number }
/** A bridge of ice that is there for `on` seconds of every period, then melts away. */
export interface ThawDef { x: number; y: number; w: number; period: number; on: number; phase: number }
/** Hot links turning around a hub. A negative period turns the other way. */
export interface ChainDef { x: number; y: number; r: number; period: number; phase: number; arms: number }
/** A block that slams down on a timer. x is its left edge. */
export interface StampDef { x: number; y: number; w: number; len: number; period: number; phase: number }
/** A moving floor. v is its speed, negative to the left. */
export interface BeltDef { x: number; y: number; w: number; v: number }
/** Quicksand from its surface at y down to the bottom of the level. */
export interface SandDef { x: number; y: number; w: number }
/** Moving air. v is how fast it carries a jumping robot, negative to the left. A period of 0 never stops. */
export interface WindDef { x: number; y: number; w: number; h: number; v: number; period: number; on: number; phase: number; storm: boolean }
/** A scrapyard magnet that lifts the robot from up to `len` below its face at y. */
export interface MagnetDef { x: number; y: number; w: number; len: number; period: number; on: number; phase: number }
/** Tires that keep rolling between x0 and x1 on the floor at y. v is negative to the left; hop is how high they bounce. */
export interface RollDef { x0: number; x1: number; y: number; v: number; period: number; phase: number; hop: number }
/** A laser between two emitters. It blinks before it comes on; a period of 0 is always on. It can slide sideways by `slide` and back every `trip` seconds. */
export interface BeamDef { x: number; y: number; len: number; vert: boolean; period: number; on: number; phase: number; slide: number; trip: number }
/** A steel door. Shooting the switch at sx, sy opens it for `hold` seconds. */
export interface DoorDef { x: number; y: number; h: number; sx: number; sy: number; hold: number }
/** A strip of floor that carries current for `on` seconds of every period. */
export interface ZapDef { x: number; y: number; w: number; period: number; on: number; phase: number }
/** The exhaust of a rocket engine: fire that fills this box from the nozzle on one side. */
export interface BlastDef { x: number; y: number; w: number; h: number; dir: 1 | -1; period: number; on: number; phase: number }
/** Cargo that drops from y0 and breaks on the deck at y1. x is its middle. */
export interface FallDef { x: number; y0: number; y1: number; period: number; phase: number }
/** Fire that climbs the tower from y0 to y1 once the robot is above `trigger`. */
export interface SurgeDef { trigger: number; y0: number; y1: number; speed: number }
export interface LevelData {
  id: string; stage: number; level: number; name: string; theme: string;
  /** 0 to 1: how tense the music is. */
  tension: number;
  /** Target time in seconds for the time medal. */
  par: number;
  w: number; h: number;
  /** One string per tile row. . empty, # rock, M metal, - plank (one-way), ^ spikes, v ceiling spikes, ~ toxic waste, I slippery ice, w freezing water, P the floor panels of the Frost Warden's arena */
  rows: string[];
  spawn: { x: number; y: number };
  exit: { x: number; y: number };
  coins: { x: number; y: number }[];
  cells: { x: number; y: number }[];
  /** Three boxes that each hold a secret coin. */
  secrets: { x: number; y: number }[];
  enemies: { kind: EnemyKind; x: number; y: number; dir: 1 | -1 }[];
  plats: PlatDef[];
  crumbles: { x: number; y: number; w: number; ice?: boolean }[];
  props: { kind: PropKind; x: number; y: number }[];
  deco: { kind: string; x: number; y: number; v?: number }[];
  hints: { x: number; y: number; id: string }[];
  /** Places to restart from, in order. */
  checks: { x: number; y: number }[];
  vents: VentDef[]; chains: ChainDef[]; stamps: StampDef[]; belts: BeltDef[]; /** v is the speed of the throw, where it differs from the usual one. */ springs: { x: number; y: number; v?: number }[];
  sands: SandDef[]; winds: WindDef[]; magnets: MagnetDef[]; rolls: RollDef[];
  walls: WallDef[]; pends: PendDef[]; thaws: ThawDef[];
  beams: BeamDef[]; doors: DoorDef[]; zaps: ZapDef[]; blasts: BlastDef[]; falls: FallDef[]; surges: SurgeDef[];
  /** The way leads up a tower instead of to the right. */
  climb?: boolean;
  /** Stalactites that drop when the robot comes near. y is the rock they hang from. */
  teeth: { x: number; y: number }[];
  /** The tunnel collapses behind the robot from x0 to x1. */
  cavein?: { trigger: number; x0: number; x1: number; speed: number; snow?: boolean };
  boss?: { kind: BossKind; x0: number; x1: number; floor: number; trigger: number };
}

/** What the player owns. Changing it mid-level takes effect on the next step. */
export interface Loadout { rapid: number; damage: number; health: number; hover: boolean; dash: boolean; pierce: boolean; double: boolean; shield: boolean; rescue: boolean; charge: boolean; spread: boolean; wall: boolean; strike: boolean; power: Power }
export const BASE_LOADOUT: Loadout = { rapid: 0, damage: 0, health: 0, hover: false, dash: false, pierce: false, double: false, shield: false, rescue: false, charge: false, spread: false, wall: false, strike: false, power: '' };

export interface PlayerState {
  x: number; y: number; vx: number; vy: number; dir: 1 | -1;
  hp: number; ground: boolean; coyote: number; buffer: number; jumping: boolean;
  /** Riding: 0 none, n>0 platform n-1, n<0 crumble -n-1 */
  ride: number; rideProp: number;
  inv: number; stun: number; fire: number; shootPose: number;
  dash: number; dashCd: number; dashAir: boolean; hover: number; hovering: boolean;
  prevIn: number; step: number; pushing: boolean; sprung: boolean;
  /** Double jump still unused in this jump. */
  spare: boolean;
  /** Seconds until the shield is back. 0 means it is up. */
  guard: number;
  /** Pixels deep in quicksand, and whether a magnet is holding the robot. */
  sunk: number; cling: boolean;
  /** Last solid ground, where a pit rescue returns to. */
  safeX: number; safeY: number;
  /** Seconds of cold left, which slows the robot, and whether it stands on something slippery. */
  chill: number; slick: boolean;
  /** Seconds since the last shot, for the charged shot. */
  rest: number;
  /** Sliding down a wall: 0 no, or the side the wall is on. */
  wall: -1 | 0 | 1;
  /** Seconds until the orbital strike is ready again. */
  strike: number;
}
export interface EnemyState {
  id: number; kind: EnemyKind; x: number; y: number; vx: number; vy: number; dir: 1 | -1;
  hp: number; st: 'move' | 'aim' | 'air' | 'wait' | 'charge' | 'stun'; tm: number; cd: number; n: number; flash: number; ground: boolean; hx: number; hy: number;
  /** Seconds left frozen solid by the Glacier skin. */
  cold: number;
}
export interface ToothState { st: 0 | 1 | 2 | 3; tm: number; y: number; vy: number }
/** Where a retry begins: the checkpoint, plus the time and hits already on the clock. */
export interface Resume { check: number; time: number; hits: number; rescued?: boolean }
export interface Bullet { id: number; x: number; y: number; vx: number; vy: number; own: boolean; dmg: number; life: number; grav: boolean;
  /** What it looks like, if not the usual shot, and the enemies a piercing shot has already passed. */
  art?: 'bomb' | 'junk' | 'wave' | 'snow' | 'frost' | 'dart' | 'ray' | 'missile' | 'bolt'; past?: number[];
  /** Slows the robot, or is a charged shot. */
  chill?: boolean; big?: boolean;
  /** Times it has bounced off a wall. */
  hops?: number }
export interface PlatState { x: number; y: number; dx: number; dy: number }
export interface CrumbleState { st: 0 | 1 | 2 | 3; tm: number; y: number; vy: number }
export interface Rock { x: number; y: number; vy: number; wait: number }
export interface BossState {
  x: number; y: number; vx: number; vy: number; dir: 1 | -1; hp: number; max: number;
  st: 'sleep' | 'drop' | 'roar' | 'rev' | 'charge' | 'stun' | 'recover' | 'lob' | 'dying' | 'dead'
    // Magnet King
    | 'pull' | 'throw' | 'aim' | 'slam' | 'rise'
    // Frost Warden
    | 'idle' | 'windup' | 'breath' | 'crouch' | 'leap' | 'rain' | 'freeze'
    // The Gatekeeper
    | 'volley' | 'hover';
  tm: number; n: number; flash: number; chain: number; phase: 1 | 2 | 3;
  /** Ice armour left, which attack comes next, and where a leap will land. */
  armor: number; turn: number; tx: number;
  /** Seconds the Gatekeeper's floor has been live. */
  grid: number;
}
export interface SimState {
  n: number; seed: number; status: 'play' | 'dead' | 'won'; ids: number;
  p: PlayerState; enemies: EnemyState[]; bullets: Bullet[]; plats: PlatState[]; crumbles: CrumbleState[];
  coins: boolean[]; secrets: boolean[]; cells: boolean[]; rocks: Rock[]; boss: BossState | null; gate: boolean;
  /** Phoenix: already risen in this try. Salvager: robots beaten since the last repair. */
  risen: boolean; scrap: number;
  /** The pit rescue has been used in this run. */
  rescued: boolean;
  hits: number; check: number; teeth: ToothState[]; cave: { st: 0 | 1 | 2; x: number };
  /** Strength left in each ice wall. */
  walls: number[];
  /** Seconds each door stays open, the fires in the tower, and the orbital strike on its way. */
  doors: number[]; surges: { st: 0 | 1 | 2; y: number }[]; strike: { x: number; y: number; tm: number } | null;
  /** In the Frost Warden's arena: floor panels that are broken, and floor tiles coated with ice. */
  holes: boolean[]; rime: boolean[];
}
export interface SimEvent { type: string; x: number; y: number; dir?: number; n?: number; kind?: string; tx?: number; ty?: number }
