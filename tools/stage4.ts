import { LevelKit } from './level-kit.ts';
import { Path } from './path-kit.ts';
import { Tower } from './tower-kit.ts';
/*
 * Stage 4 is the launch site. Every level adds something new:
 *  1 elite guards, lasers                     6 the tower, cloaked stalkers
 *  2 missile launchers, doors with switches   7 falling cargo
 *  3 repair-bots, live floors                 8 fire that climbs the tower
 *  4 engine tests                             9 the Gatekeeper
 *  5 jet troopers, sweeping lasers           10 the ending, which has nothing to play
 */
const META = (n: number, name: string, theme: string, tension: number, par: number) => ({ id: `4-${n}`, stage: 4, level: n, name, theme, tension, par });
const level = (n: number, name: string, theme: string, tension: number, par: number, plants = ['cone', 'drum', 'bollard']) => new Path(META(n, name, theme, tension, par), 21, plants);
export const ROUTES: Record<string, [number, number, number][]> = {};

function l1() {
  const p = level(1, 'PERIMETER', 'pad', 0.15, 95); p.start(); p.sky();
  let s = p.floor(20); p.hint('laser', s + 6, p.y).laser(s + 12).laser(s + 17, 2.8, 0.5); s = p.floor(30); p.hint('elite', s + 2, p.y).foe('elite', s + 20, p.y).prop('crate', s + 9, p.y).prop('crate', s + 9, p.y, 1).coin(s + 13, p.y - 3).deco('floodlight', s + 6, p.y); p.gap(5); s = p.floor(16); p.foe('guard', s + 9, p.y).secret(s + 5, p.y).deco('fence', s + 13, p.y); p.up(3); s = p.floor(10); p.laser(s + 6, 2.6); p.gap(4); s = p.floor(8); p.foe('drone', s + 5, p.y - 6); p.down(3); p.rest();
  // Lasers along the fence, and a platform between them
  s = p.floor(34); p.laser(s + 6, 2.6, 0).laser(s + 11, 2.6, 0.33).laser(s + 16, 2.6, 0.66).coin(s + 13, p.y - 3).foe('elite', s + 28, p.y).deco('floodlight', s + 22, p.y); s = p.ride(16, 5.2); p.beamV(s + 8, p.y - 8, p.y + 4, 2.6, 0.2); s = p.floor(22); p.nook(s + 7).foe('shield', s + 12, p.y).foe('turret', s + 19, p.y - 1); s = p.lift(5, 4.3); s = p.floor(14); p.foe('sniper', s + 11, p.y); p.gap(5); p.down(3); p.floor(6); p.down(2); p.rest();
  // The middle stretch mixes what the level has shown so far
  p.roofed(9).hall(); s = p.floor(40); p.laser(s + 7, 2.5).belt(s + 10, s + 18, p.y, -50).laser(s + 20, 2.5, 0.5).foe('elite', s + 27, p.y).foe('guard', s + 34, p.y).coin(s + 14, p.y - 3).deco('monitor', s + 4, p.y - 5).deco('monitor', s + 30, p.y - 5); p.sky(); s = p.slabs(4); p.foe('drone', s + 13, p.y - 6); s = p.floor(26); p.foe('tick', s + 9, p.y).foe('tick', s + 12, p.y).nook(s + 16, 2).foe('elite', s + 21, p.y); p.up(3); s = p.floor(8); p.gap(5); p.down(3); s = p.floor(6); p.coin(s + 2, p.y - 3); p.rest();
  s = p.floor(36); p.laser(s + 7, 2.4).foe('shield', s + 13, p.y).laser(s + 18, 2.4, 0.5).foe('sniper', s + 31, p.y).deco('floodlight', s + 24, p.y); s = p.gap(6); p.crumble(s + 1.5, p.y); s = p.floor(26); p.foe('elite', s + 9, p.y).foe('elite', s + 19, p.y).coin(s + 14, p.y - 3).laser(s + 23, 2.6); p.finish();
  return p.done();
}

function l2() {
  const p = level(2, 'LOCKDOWN', 'bunker', 0.24, 100); p.start(); p.hall();
  let s = p.floor(24); p.hint('door', s + 6, p.y).door(s + 17, s + 15, p.y - 2, 3).deco('monitor', s + 10, p.y - 5); s = p.floor(30); p.hint('launcher', s + 2, p.y).foe('launcher', s + 20, p.y).coin(s + 12, p.y - 3).prop('barrel', s + 9, p.y).deco('monitor', s + 25, p.y - 5); s = p.gap(5); s = p.floor(22); p.nook(s + 6).foe('elite', s + 13, p.y).door(s + 20, s + 18, p.y - 5, 3.4); p.up(2); p.floor(6); p.rest();
  // The switch is far from its door: keep running
  s = p.floor(36); p.fill(s + 6, p.y - 1, s + 6, p.y - 1, 'M').steel(s + 26, p.y - 11, p.y - 1, s + 8, p.y - 2, 3.3).foe('tick', s + 16, p.y).coin(s + 20, p.y - 3).foe('launcher', s + 32, p.y).deco('hatch', s + 13, p.y); s = p.ride(16, 5.2); s = p.floor(30); p.laser(s + 7, 2.6).foe('guard', s + 13, p.y).door(s + 20, s + 17, p.y - 4, 3).foe('shield', s + 26, p.y); s = p.lift(5, 4.3); s = p.floor(12); p.foe('launcher', s + 9, p.y); p.down(3); p.floor(5); p.down(2); p.rest();
  // The middle stretch mixes what the level has shown so far
  s = p.floor(38); p.foe('elite', s + 10, p.y).laser(s + 15, 2.5).laser(s + 20, 2.5, 0.5).foe('launcher', s + 29, p.y).door(s + 35, s + 33, p.y - 2, 3).coin(s + 18, p.y - 3).deco('monitor', s + 6, p.y - 5); s = p.gap(17); p.plat(s + 1, p.y, 3, 0, -3, 3.4).plat(s + 7, p.y - 3, 3, 0, 4, 3.4).plat(s + 13, p.y, 3, 0, -3, 3.4); s = p.floor(26); p.nook(s + 8, 2).foe('guard', s + 13, p.y).foe('turret', s + 23, p.y - 1).foe('tick', s + 18, p.y); p.up(3); s = p.floor(12); p.door(s + 9, s + 7, p.y - 4, 3); p.gap(5); p.down(3); s = p.floor(6); p.coin(s + 3, p.y - 3); p.rest();
  s = p.floor(40); p.steel(s + 14, p.y - 11, p.y - 1, s + 12, p.y - 2, 2.8).foe('launcher', s + 21, p.y).foe('elite', s + 28, p.y).door(s + 37, s + 35, p.y - 5, 3).secret(s + 10, p.y).deco('monitor', s + 24, p.y - 5); s = p.gap(5); s = p.floor(26); p.foe('shield', s + 8, p.y).foe('launcher', s + 21, p.y).coin(s + 14, p.y - 3).laser(s + 17, 2.6); p.finish();
  return p.done();
}

function l3() {
  const p = level(3, 'FUEL LINES', 'bunker', 0.33, 100, ['drum', 'pipes', 'cone']); p.start(); p.hall();
  let s = p.floor(26); p.hint('zap', s + 5, p.y).zap(s + 10, s + 14, p.y, 3).zap(s + 18, s + 22, p.y, 3, 0.5); s = p.floor(34); p.hint('medic', s + 3, p.y).foe('elite', s + 19, p.y).foe('medic', s + 25, p.y - 4).coin(s + 10, p.y - 3).prop('fuel', s + 14, p.y).deco('tank', s + 29, p.y); s = p.gap(5); s = p.floor(18); p.nook(s + 6).foe('torcher', s + 11, p.y); p.up(3); p.floor(5); p.gap(4); p.down(3); p.floor(6); p.rest();
  s = p.floor(40); p.zap(s + 6, s + 10, p.y, 2.9, 0).zap(s + 11, s + 15, p.y, 2.9, 0.33).zap(s + 16, s + 20, p.y, 2.9, 0.66).coin(s + 13, p.y - 3).foe('shield', s + 28, p.y).foe('medic', s + 34, p.y - 4).deco('tank', s + 24, p.y); s = p.pool(16); p.plat(s + 1, p.y - 1, 3, 10, 0, 5); s = p.floor(28); p.prop('fuel', s + 10, p.y).prop('fuel', s + 11, p.y).foe('guard', s + 13, p.y).foe('launcher', s + 23, p.y).secret(s + 6, p.y); s = p.lift(5, 4.3); s = p.floor(14); p.zap(s + 4, s + 8, p.y, 2.8).foe('drone', s + 10, p.y - 5); p.down(3); p.floor(5); p.down(2); p.rest();
  // The middle stretch mixes what the level has shown so far
  s = p.floor(44); p.shower(s + 7, 2.7).zap(s + 11, s + 15, p.y, 2.7, 0.4).foe('elite', s + 24, p.y).foe('medic', s + 29, p.y - 4).foe('torcher', s + 33, p.y).door(s + 41, s + 39, p.y - 3, 3).coin(s + 19, p.y - 3).deco('tank', s + 20, p.y); s = p.gap(17); p.crumble(s + 1, p.y).crumble(s + 7, p.y - 1).crumble(s + 13, p.y); s = p.floor(30); p.nook(s + 9, 2).foe('tick', s + 13, p.y).foe('mortar', s + 20, p.y).laser(s + 25, 2.6); p.up(3); s = p.floor(9); p.gap(5); p.down(3); s = p.floor(6); p.coin(s + 2, p.y - 3); p.rest();
  s = p.floor(46); p.zap(s + 6, s + 11, p.y, 2.7).laser(s + 13, 2.7, 0.5).zap(s + 15, s + 20, p.y, 2.7).foe('elite', s + 29, p.y).foe('elite', s + 37, p.y).foe('medic', s + 34, p.y - 5).prop('fuel', s + 25, p.y).coin(s + 17, p.y - 3); s = p.pool(7); p.plank(s + 2, s + 4, p.y - 2); s = p.floor(16); p.foe('launcher', s + 11, p.y); p.finish();
  return p.done();
}

function l4() {
  const p = level(4, 'ENGINE TEST', 'bunker', 0.42, 105, ['pipes', 'drum', 'cone']); p.start(); p.hall();
  let s = p.floor(12); p.hint('engine', s + 6, p.y); s = p.trench(40, -1); p.coin(s + 19, p.y + 1); s = p.floor(24); p.foe('elite', s + 12, p.y).foe('medic', s + 18, p.y - 4).deco('monitor', s + 7, p.y - 5); s = p.gap(5); s = p.floor(14); p.nook(s + 6).foe('guard', s + 10, p.y); p.up(2); p.floor(6); p.rest();
  // From behind this time, and with company
  s = p.floor(8); s = p.trench(52, 1, 5); p.foe('drone', s + 26, p.y - 6).foe('turret', s + 47, p.y - 1).coin(s + 31, p.y - 3); s = p.floor(8); s = p.ride(16, 5); s = p.floor(26); p.zap(s + 6, s + 10, p.y, 2.8).foe('launcher', s + 21, p.y).foe('shield', s + 15, p.y); s = p.lift(5, 4.2); s = p.floor(13); p.secret(s + 6, p.y).foe('jetter', s + 10, p.y - 4); p.down(3); p.floor(5); p.down(2); p.rest();
  // The middle stretch mixes what the level has shown so far
  s = p.floor(30); p.laser(s + 7, 2.5).door(s + 19, s + 16, p.y - 4, 3).foe('elite', s + 25, p.y).foe('tick', s + 12, p.y); s = p.trench(40, -1, 4.8); p.foe('launcher', s + 34, p.y).coin(s + 14, p.y - 3); s = p.floor(8); s = p.slabs(3, 1); s = p.floor(22); p.nook(s + 8, 2).foe('torcher', s + 12, p.y).foe('sniper', s + 19, p.y); p.gap(5); p.down(2); s = p.floor(7); p.coin(s + 2, p.y - 3); p.rest();
  s = p.floor(26); p.foe('elite', s + 12, p.y).foe('medic', s + 17, p.y - 4).zap(s + 19, s + 23, p.y, 2.7); s = p.trench(52, -1, 4.6); p.foe('drone', s + 20, p.y - 6).foe('drone', s + 38, p.y - 6).coin(s + 30, p.y + 1); s = p.floor(18); p.foe('shield', s + 12, p.y); p.finish();
  return p.done();
}

function l5() {
  const p = level(5, 'FLIGHT DECK', 'pad', 0.52, 105); p.start(); p.sky();
  let s = p.floor(34); p.hint('jetter', s + 3, p.y).foe('jetter', s + 21, p.y - 4).coin(s + 12, p.y - 3).deco('floodlight', s + 8, p.y).deco('fence', s + 28, p.y); s = p.floor(26); p.hint('sweep', s + 1, p.y).beamH(s + 7, s + 20, p.y, 6, 0, 0, 1, 4, 3.4); p.gap(5); s = p.floor(18); p.nook(s + 7).foe('elite', s + 12, p.y); p.up(3); s = p.floor(6); p.gap(4); p.down(3); p.floor(5); p.rest();
  // Gusts from the engines, over a long drop
  s = p.floor(10); let a = s + 6; p.gap(6); s = p.floor(8); p.foe('jetter', s + 12, p.y - 6); p.gap(7); s = p.floor(9); p.wind(a, s + 2, 0, 31, 60, 4.6, 2.8).deco('sock', a, p.y, 60); s = p.floor(34); p.beamV(s + 7, p.y - 8, p.y, 2.6, 0, 1.2, 5, 5).foe('launcher', s + 21, p.y).foe('guard', s + 28, p.y).coin(s + 17, p.y - 3); s = p.gap(18); p.swing(s + 2, p.y - 1, 4, 3, 7, 3.4).swing(s + 11, p.y - 1, 4, 3, 7, 3.4, 0.5); s = p.floor(16); p.secret(s + 6, p.y).foe('shield', s + 11, p.y); p.up(3); p.floor(5); p.rest();
  // The middle stretch mixes what the level has shown so far
  s = p.floor(40); p.foe('elite', s + 11, p.y).foe('jetter', s + 20, p.y - 5).laser(s + 24, 2.5).foe('medic', s + 32, p.y - 4).foe('elite', s + 30, p.y).deco('floodlight', s + 16, p.y).coin(s + 15, p.y - 3); s = p.lift(6, 4.4); s = p.floor(20); p.beamH(s + 4, s + 14, p.y, 6, 0, 0, 1, 4, 3.2).foe('turret', s + 18, p.y - 1); s = p.gap(17); p.plat(s + 1, p.y, 3, 5, 0, 3.6).plat(s + 9, p.y, 3, 5, 0, 3.6, 0.5).foe('jetter', s + 9, p.y - 6); s = p.floor(22); p.nook(s + 8, 2).foe('carrier', s + 14, p.y - 7).foe('guard', s + 18, p.y); p.down(3); s = p.floor(6); p.coin(s + 2, p.y - 3); p.down(3); p.rest();
  s = p.floor(8); s = p.trench(40, 1, 5); p.foe('jetter', s + 30, p.y - 6); s = p.floor(9); a = s + 5; p.gap(5); p.floor(8); p.gap(5); s = p.floor(9); p.wind(a, s + 1, 0, 31, -42, 4.4, 2.3, 0.2).deco('sock', a, p.y, -42); s = p.floor(34); p.beamH(s + 5, s + 16, p.y, 6, 0, 0, 1, 4, 3).foe('elite', s + 22, p.y).foe('sniper', s + 30, p.y).coin(s + 19, p.y - 3); p.finish();
  return p.done();
}

function l6() {
  const t = new Tower(META(6, 'THE TOWER', 'tower', 0.62, 105), 11); t.tip('tower', 6);
  t.enemy('elite', 22).gold(16).up('steps');
  t.tip('stalker', 6).enemy('stalker', 20).box(13).up('lift');
  t.bar(11).bar(17, 2.8, 0.5).enemy('jetter', 25, 3).up('steps');
  t.live(9, 13).gold(16).enemy('guard', 22).up('spring');
  t.beacon().enemy('stalker', 18).enemy('stalker', 26).up('slabs');
  t.hole(10, 13).hole(18, 21).enemy('drone', 16, 5).enemy('turret', 28, 1).up('lift');
  t.shut(24, 21, 4, 3).enemy('elite', 14).gold(19).up('steps');
  t.beacon().live(12, 16, 2.8).enemy('launcher', 26).box(21, 3).up('spring');
  t.enemy('elite', 18).enemy('medic', 23, 3).gold(26).up('steps');
  t.bar(10, 2.6).enemy('stalker', 17).bar(23, 2.6, 0.5).box(14).up('lift');
  t.hole(9, 12).enemy('jetter', 20, 3).gold(15).finish();
  ROUTES['4-6'] = t.route; return t.done();
}

function l7() {
  const t = new Tower(META(7, 'FALLING CARGO', 'tower', 0.72, 110), 12);
  t.tip('cargo', 13).drop(20).drop(26, 3.4, 0.5).up('steps');
  t.enemy('elite', 15).gold(20).drop(24, 3.2).up('spring');
  t.hole(9, 13).hole(17, 21).drop(15, 3).enemy('drone', 25, 5).box(24).up('lift');
  t.enemy('stalker', 14).enemy('launcher', 26).gold(20).up('steps');
  t.beacon().drop(14, 3).drop(18, 3, 0.33).drop(22, 3, 0.66).enemy('sniper', 28).up('slabs');
  t.live(9, 14, 2.7).bar(16, 2.7, 0.5).live(18, 23, 2.7).enemy('jetter', 27, 3).up('spring');
  t.shut(27, 24, 4, 3).enemy('shield', 15).drop(20, 3.2).gold(18).up('steps');
  t.hole(8, 11).hole(16, 19).hole(24, 26).enemy('jetter', 18, 4).box(22).up('lift');
  t.beacon().enemy('elite', 17).enemy('elite', 24).enemy('medic', 21, 4).up('steps');
  t.drop(10, 2.8).bar(14, 2.6).drop(18, 2.8, 0.5).enemy('stalker', 25).gold(16).up('slabs');
  t.live(8, 13, 2.6).enemy('launcher', 25).box(19, 3).drop(22, 3).up('lift');
  t.enemy('stalker', 12).enemy('stalker', 20).gold(16).finish();
  ROUTES['4-7'] = t.route; return t.done();
}

function l8() {
  const t = new Tower(META(8, 'T-MINUS ZERO', 'tower', 0.86, 110), 14);
  t.enemy('elite', 20).enemy('jetter', 26, 3).gold(15).up('steps');
  t.bar(9, 2.6).drop(14, 3).bar(19, 2.6, 0.5).enemy('launcher', 27).box(23).up('spring');
  // The run: the engines below light up. Nothing here slows you for long.
  t.tip('surge', 9).beacon(7).up('steps');
  t.fire(5, 17.5).enemy('guard', 20).up('steps');
  t.hole(12, 14).gold(13, 4).hole(21, 23).up('spring');
  t.enemy('tick', 18).drop(24, 3).up('steps');
  t.bar(16, 2.4).enemy('stalker', 24).up('spring');
  t.hole(14, 17).enemy('guard', 24).gold(19).up('steps');
  t.beacon().live(12, 17, 2.6).enemy('elite', 24).box(20, 3).up('lift');
  t.shut(28, 25, 4, 3).enemy('stalker', 14).enemy('jetter', 21, 4).up('steps');
  t.drop(11, 2.8).hole(14, 17).drop(20, 2.8, 0.5).enemy('launcher', 27).gold(24).up('slabs');
  t.beacon().enemy('elite', 16).enemy('medic', 20, 4).enemy('elite', 24).box(13).up('spring');
  t.bar(9, 2.5).live(11, 16, 2.5, 0.4).bar(18, 2.5, 0.5).enemy('sniper', 28).up('lift');
  t.enemy('stalker', 11).drop(16, 2.8).enemy('jetter', 22, 4).gold(19).finish();
  ROUTES['4-8'] = t.route; return t.done();
}

/** The last hall, then the Gatekeeper in front of the rocket. The checkpoint is right outside its arena. */
function l9() {
  const k = new LevelKit(184, 26, META(9, 'THE GATEKEEPER', 'apron', 1, 180));
  k.fill(0, 0, 3, 25).ground(4, 18, 18).fill(4, 0, 18, 10).spawn(7, 18).deco('light', 7, 11).deco('light', 15, 11).deco('pod', 5, 18);
  k.ground(19, 46, 18).beamV(24, 10, 18, 2.6, 0).foe('elite', 33, 18).foe('stalker', 42, 18).coin(28, 15).prop('crate', 20, 18).deco('floodlight', 38, 18).fill(47, 18, 51, 25, '.').ground(52, 70, 18).zap(55, 59, 18, 2.8).foe('launcher', 67, 18).ledge(62, 15).cell(69, 17);
  k.ground(71, 78, 15).foe('jetter', 80, 10).fill(79, 25, 91, 25, '.').plat(79, 15, 3, 8, 0, 4.6).coin(85, 11).ground(92, 98, 15).ledge(95, 12).ground(99, 106, 18).foe('guard', 103, 18);
  // Corridor, then the arena between two gates
  k.ground(107, 116, 18).fill(107, 0, 116, 12, 'M').deco('light', 109, 13).deco('warn', 114, 18).hint('gate', 108, 18);
  k.ground(117, 148, 18, 'M').fill(117, 0, 148, 5, 'M').coin(121, 14).coin(144, 14).cell(125, 14).cell(132, 14).cell(140, 14).deco('light', 121, 6).deco('light', 133, 6).deco('light', 144, 6);
  for (const x of [124, 141]) k.prop('crate', x, 18).prop('crate', x, 18, 1); for (const x of [122, 129, 136, 143]) k.prop('scrap', x, 18);
  k.d.boss = { kind: 'gate', x0: 117 * 16, x1: 149 * 16, floor: 18 * 16, trigger: 121 * 16 };
  k.ground(149, 183, 18).fill(149, 0, 153, 12, 'M').exit(172, 18).fill(179, 0, 183, 25).deco('light', 151, 13).deco('rocketfoot', 171, 18).coin(160, 14).ledge(160, 15);
  k.check(110, 18);
  return k.done();
}
export const stage4 = [l1(), l2(), l3(), l4(), l5(), l6(), l7(), l8(), l9()];
