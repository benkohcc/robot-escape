export const TILE = 16;
/** Fixed simulation step. The game always advances in these steps, whatever the screen's refresh rate. */
export const HZ = 120;
export const DT = 1 / HZ;

export const PLAYER = {
  w: 12, h: 20,
  run: 138, accel: 1000, airAccel: 760, friction: 1300, airFriction: 420,
  overspeedGround: 700, overspeedAir: 140,
  jump: 348, spring: 490, gravUp: 900, gravCut: 2300, gravDown: 1250, maxFall: 330,
  coyote: 0.09, buffer: 0.12,
  invuln: 1.15, stun: 0.2,
  health: 5, damages: [5, 8, 12],
  fireGaps: [0.29, 0.19, 0.13], shotSpeed: 330, shotLife: 0.8,
  dashSpeed: 330, dashTime: 0.16, dashCooldown: 0.7,
  hoverFall: 42, hoverTime: 0.65,
  /** Quicksand: how fast it swallows the robot, how deep is too deep, and the pace while wading. */
  sink: 5, sinkMax: 23, wade: 72,
  /** Shield recharge, in seconds. */
  shieldTime: 9,
  /** Slippery ice: slow to start, slower to stop. */
  iceAccel: 420, iceFriction: 130,
  /** Cold: how long it lasts, and the pace while it does. */
  chillTime: 1.8, chilled: 88,
  /** Charged shot: seconds without firing, and how many times stronger it hits. */
  chargeTime: 1.2, chargeTimes: 3,
  wallSlide: 78, wallKick: 205,
};

/** Input is one bitmask per step, so runs can be recorded and replayed. */
export const IN = { LEFT: 1, RIGHT: 2, JUMP: 4, FIRE: 8, DASH: 16, STRIKE: 32 } as const;

export const ENEMY = {
  patroller: { w: 14, h: 18, hp: 5 },
  hopper: { w: 14, h: 15, hp: 5 },
  turret: { w: 14, h: 14, hp: 10 },
  bat: { w: 14, h: 12, hp: 5 },
  mortar: { w: 16, h: 14, hp: 10 },
  guard: { w: 14, h: 18, hp: 10 },
  rammer: { w: 22, h: 16, hp: 15 },
  spider: { w: 14, h: 12, hp: 5 },
  mole: { w: 16, h: 14, hp: 5 },
  splitter: { w: 18, h: 17, hp: 10 },
  bit: { w: 10, h: 9, hp: 5 },
  drone: { w: 18, h: 12, hp: 10 },
  carrier: { w: 30, h: 16, hp: 15 },
  leaper: { w: 12, h: 14, hp: 5 },
  tick: { w: 12, h: 11, hp: 5 },
  shield: { w: 16, h: 20, hp: 15 },
  torcher: { w: 16, h: 18, hp: 10 },
  skater: { w: 16, h: 20, hp: 15 },
  sniper: { w: 16, h: 20, hp: 15 },
  sleeper: { w: 14, h: 20, hp: 10 },
  pitcher: { w: 18, h: 20, hp: 10 },
  cryo: { w: 16, h: 18, hp: 10 },
  prism: { w: 18, h: 20, hp: 10 },
  elite: { w: 16, h: 20, hp: 20 },
  launcher: { w: 20, h: 16, hp: 15 },
  medic: { w: 14, h: 14, hp: 10 },
  jetter: { w: 14, h: 20, hp: 15 },
  stalker: { w: 14, h: 20, hp: 15 },
} as const;

/** Robots the Salvager skin must beat for one point of health. */
export const SALVAGE = 4;

/** Enemies placed by their middle, because they float or sit on a wall. */
export const FLOATS: string[] = ['turret', 'bat', 'drone', 'carrier', 'prism', 'medic', 'jetter'];
/** How far a torcher's flame and a tick's blast reach. */
export const FLAME = 50, TICK_BLAST = 34;

export const BOSSES = { digger: { w: 58, h: 42, hp: 150, name: 'THE DIGGER' }, king: { w: 60, h: 44, hp: 250, name: 'MAGNET KING' }, warden: { w: 46, h: 58, hp: 350, name: 'FROST WARDEN' }, gate: { w: 50, h: 46, hp: 500, name: 'THE GATEKEEPER' } } as const;

/** How many shots' worth of damage an ice wall takes, and the Frost Warden's armour in each half of the fight. */
export const WALL_HP = 15, ARMOR = [30, 40] as const;
/** Width of one floor panel in the Frost Warden's arena, how far its breath reaches, and the size of a pendulum's bob. */
export const PANEL = 64, BREATH = 150, BOB = 13;

/** The orbital strike: seconds between strikes, warning, how long the beam lasts, half its width, and its damage to robots and bosses. */
export const STRIKE = { wait: 12, warn: 0.4, time: 0.5, half: 24, dmg: 40, boss: 25 } as const;
/** How far a repair-bot reaches, and the size of falling cargo. */
export const MEND = 130, CARGO = 28;
/** Help after repeated failures at the same beacon: one extra health after 4 tries, two after 8, until the next beacon. */
export const spareHealth = (fails: number) => Math.min(2, Math.floor(fails / 4));
/** How far a lit beacon shelters the robot from enemy shots, to each side. */
export const SHELTER = 30;
