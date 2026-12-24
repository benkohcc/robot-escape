import type { Path as P } from './path-kit.ts';
import { LevelKit } from './level-kit.ts';
import { Path } from './path-kit.ts';
/*
 * Stage 3 is a city under ice. Snow grips, blue ice does not. Every level adds something new:
 *  1 slippery ice, skaters                    6 bridges that melt and freeze
 *  2 thin ice, freezing water, sleepers       7 prisms that send shots back
 *  3 snipers, walls of ice                    8 the avalanche
 *  4 frost jets, cryo-bots                    9 the blizzard, which pushes on ice
 *  5 pendulums, snowball pitchers            10 the Frost Warden
 */
const level = (n: number, name: string, theme: string, tension: number, par: number, y = 21, plants = ['snowpile', 'deadtree', 'iceshard']) => new Path({ id: `3-${n}`, stage: 3, level: n, name, theme, tension, par }, y, plants);
const blow = (p: P, a: number, b: number, sock: number, v: number, period = 0, on = 0, phase = 0) => p.wind(a, b, 0, 31, v, period, on, phase, true).deco('sock', sock, p.y, v);

function l1() {
  const p = level(1, 'SLIPPERY STREETS', 'frost', 0.12, 90); p.start(); p.sky();
  let s = p.floor(10); p.hint('ice', s + 5, p.y).deco('lamppost', s + 2, p.y); p.ice(12); p.floor(5); p.ice(8); s = p.gap(4); p.coin(s + 1, p.y - 4); p.floor(6);
  s = p.ice(24); p.hint('skater', s + 1, p.y).foe('skater', s + 17, p.y); s = p.floor(12); p.secret(s + 4, p.y).prop('crate', s + 7, p.y).prop('crate', s + 7, p.y, 1).deco('frozencar', s + 10, p.y); p.up(3); p.floor(5); p.gap(4); s = p.ice(9); p.coin(s + 4, p.y - 3); p.gap(4); s = p.floor(12); p.foe('hopper', s + 8, p.y); p.down(3); p.rest();
  // Ice between spikes: brake early
  s = p.floor(5); s = p.ice(22); p.spikes(s + 8, s + 9, p.y - 1).spikes(s + 16, s + 17, p.y - 1); s = p.floor(20); p.foe('patroller', s + 7, p.y).nook(s + 11).foe('guard', s + 16, p.y); s = p.ride(16, 5.5); p.coin(s + 8, p.y - 4); s = p.ice(20); p.foe('skater', s + 14, p.y); for (let i = 0; i < 3; i++) { p.up(1); p.ice(4); } s = p.floor(8); p.foe('turret', s + 6, p.y - 1); p.down(3); p.rest();
  // The middle stretch mixes what the level has shown so far
  s = p.floor(8); s = p.ice(7); p.gap(4); p.ice(7); s = p.gap(5); p.coin(s + 2, p.y - 4); p.ice(7); s = p.floor(18); p.foe('mortar', s + 14, p.y).foe('hopper', s + 8, p.y).deco('busstop', s + 4, p.y); s = p.ice(26); p.foe('skater', s + 10, p.y).foe('skater', s + 20, p.y); p.lift(5, 4.5); s = p.floor(12); p.nook(s + 6).foe('drone', s + 9, p.y - 5); p.gap(5); p.down(3); s = p.ice(8); p.down(3); p.floor(5); p.rest();
  s = p.floor(6); s = p.ice(30); p.foe('guard', s + 12, p.y).foe('skater', s + 22, p.y).spikes(s + 16, s + 16, p.y - 1).coin(s + 18, p.y - 4); p.gap(5); s = p.floor(8); s = p.slabs(3); s = p.ice(12); p.foe('hopper', s + 8, p.y); p.floor(4); p.finish();
  return p.done();
}

function l2() {
  const p = level(2, 'THIN ICE', 'frost', 0.2, 95); p.start(); p.sky();
  let s = p.floor(12); p.hint('thin', s + 8, p.y); s = p.thin(3); p.coin(s + 7, p.y - 3); s = p.floor(26); p.hint('sleeper', s + 4, p.y).foe('sleeper', s + 13, p.y).foe('sleeper', s + 20, p.y).deco('busstop', s + 9, p.y).prop('crate', s + 23, p.y); s = p.water(5); s = p.floor(6); s = p.thin(4); s = p.floor(18); p.nook(s + 5).foe('patroller', s + 9, p.y).foe('sleeper', s + 14, p.y); p.up(3); p.floor(5); p.rest();
  // Icicles under the overhangs
  p.roofed(9); s = p.floor(6); s = p.ice(28); p.hint('icicle', s, p.y).drop(s + 8).drop(s + 9).drop(s + 16).drop(s + 21).drop(s + 22).coin(s + 18, p.y - 2).foe('skater', s + 24, p.y); s = p.water(9); p.plank(s + 3, s + 5, p.y - 2).drop(s + 4); s = p.floor(22); p.foe('sleeper', s + 6, p.y).foe('hopper', s + 12, p.y).drop(s + 15).foe('sleeper', s + 19, p.y).secret(s + 9, p.y); p.sky(); p.up(2); p.floor(4); s = p.thin(4, 1); p.foe('drone', s + 14, p.y - 5); s = p.floor(8); p.down(3); p.floor(4); p.down(2); p.rest();
  // The middle stretch mixes what the level has shown so far
  s = p.floor(8); s = p.thin(2); s = p.ice(8); s = p.thin(2); s = p.ice(20); p.foe('skater', s + 13, p.y).coin(s + 6, p.y - 4); s = p.gap(5); s = p.floor(20); p.foe('sleeper', s + 5, p.y).foe('sleeper', s + 9, p.y).foe('guard', s + 16, p.y); p.lift(5, 4.4); s = p.floor(12); p.nook(s + 6, 1).foe('mortar', s + 10, p.y); s = p.gap(6); p.down(3); s = p.ice(9); p.down(3); p.floor(5); p.rest();
  s = p.floor(8); s = p.thin(5); p.foe('drone', s + 14, p.y - 7).coin(s + 17, p.y - 3); p.roofed(9); s = p.floor(28); p.drop(s + 6).foe('sleeper', s + 9, p.y).drop(s + 13).drop(s + 14).foe('guard', s + 18, p.y).foe('sleeper', s + 24, p.y); p.sky(); s = p.ice(10); s = p.water(7); p.plank(s + 3, s + 3, p.y - 2).coin(s + 3, p.y - 4); p.floor(6); p.finish();
  return p.done();
}

function l3() {
  const p = level(3, 'SNIPER AVENUE', 'frost', 0.28, 95, 21, ['snowpile', 'iceshard', 'lamppost']); p.start(); p.sky();
  let s = p.floor(18); p.hint('wall', s + 8, p.y).wall(s + 14); s = p.floor(34); p.hint('sniper', s + 1, p.y).plank(s + 24, s + 26, p.y - 3).foe('sniper', s + 25, p.y - 3).prop('crate', s + 10, p.y).prop('crate', s + 10, p.y, 1).coin(s + 18, p.y - 3).deco('frozencar', s + 15, p.y); s = p.ice(12); p.foe('skater', s + 8, p.y); p.gap(4); s = p.floor(14); p.nook(s + 6).foe('hopper', s + 10, p.y); p.up(3); p.floor(5); p.rest();
  // Walls as cover
  s = p.floor(40); p.wall(s + 9).foe('sleeper', s + 14, p.y).wall(s + 19).foe('sniper', s + 34, p.y).plank(s + 25, s + 27, p.y - 3).coin(s + 26, p.y - 5); s = p.thin(3); s = p.floor(20); p.foe('patroller', s + 8, p.y).foe('sniper', s + 17, p.y); p.up(3); s = p.floor(6); s = p.ride(15, 5.2); p.down(3); p.floor(5); p.rest();
  // The middle stretch mixes what the level has shown so far
  s = p.floor(8); s = p.ice(24); p.wall(s + 10).foe('skater', s + 17, p.y); s = p.gap(5); p.coin(s + 2, p.y - 4); s = p.floor(30); p.foe('sleeper', s + 6, p.y).nook(s + 13, 2).wall(s + 18).foe('guard', s + 23, p.y).foe('mortar', s + 27, p.y); s = p.lift(6, 4.6); s = p.floor(22); p.foe('drone', s + 9, p.y - 5).foe('sniper', s + 18, p.y).coin(s + 12, p.y - 3); p.gap(5); p.down(3); s = p.floor(8); p.down(3); p.floor(4); p.rest();
  s = p.floor(8); s = p.thin(3); s = p.floor(30); p.wall(s + 5).foe('sniper', s + 22, p.y).ledge(s + 11, p.y - 3).foe('hopper', s + 14, p.y).wall(s + 26); s = p.water(6); s = p.ice(24); p.foe('skater', s + 8, p.y).foe('skater', s + 17, p.y).coin(s + 12, p.y - 4); p.gap(5); s = p.floor(8); p.finish();
  return p.done();
}

function l4() {
  const p = level(4, 'THE DEEP FREEZE', 'glacier', 0.36, 95, 21, ['iceshard', 'snowpile', 'frozenbot']); p.start(); p.cave();
  let s = p.floor(22); p.hint('jet', s + 6, p.y).jet(s + 11, p.y, 5, 2.8, 0).jet(s + 17, p.y, 5, 2.8, 0.5); s = p.floor(24); p.hint('cryo', s + 2, p.y).foe('cryo', s + 15, p.y).coin(s + 9, p.y - 3).prop('barrel', s + 7, p.y); s = p.water(6); s = p.floor(16); p.nook(s + 6).foe('cryo', s + 11, p.y); p.up(3); p.floor(5); p.gap(4); s = p.floor(8); p.foe('bat', s + 5, p.y - 7); p.down(3); p.rest();
  s = p.floor(6); s = p.ice(28); p.frost(s + 6, 3, 0).frost(s + 13, 3, 0.5).frost(s + 20, 3, 0).coin(s + 16, p.y - 2).foe('skater', s + 24, p.y); s = p.thin(4); p.drop(s + 7).drop(s + 17); s = p.floor(26); p.foe('sleeper', s + 6, p.y).foe('cryo', s + 13, p.y).jet(s + 17, p.y, 5, 2.6).foe('guard', s + 23, p.y); s = p.lift(5, 4.4); s = p.floor(10); p.foe('sniper', s + 8, p.y); p.down(3); p.floor(4); p.down(2); p.rest();
  // The middle stretch mixes what the level has shown so far
  p.hall(); s = p.floor(36); p.jet(s + 9, p.y, 6, 2.6, 0).jet(s + 10, p.y, 6, 2.6, 0).wall(s + 16).jet(s + 21, p.y, 6, 2.6, 0.4).foe('cryo', s + 27, p.y).foe('mortar', s + 33, p.y).coin(s + 24, p.y - 3).deco('fan', s + 13, p.y - 9).deco('panel', s + 30, p.y - 7); p.cave(); s = p.water(16, 2); p.plat(s + 1, p.y - 1, 3, 10, 0, 5).frost(s + 8, 3, 0.2, 1); s = p.floor(18); p.nook(s + 7, 2).foe('sleeper', s + 10, p.y).foe('cryo', s + 14, p.y); p.spider(s + 12); p.up(3); p.floor(6); p.gap(5); s = p.ice(9); p.coin(s + 1, p.y - 4); p.down(3); p.rest();
  s = p.floor(6); s = p.ice(20); p.jet(s + 8, p.y, 5, 2.5, 0).foe('skater', s + 14, p.y).jet(s + 17, p.y, 5, 2.5, 0.5); s = p.gap(5); s = p.floor(30); p.foe('cryo', s + 8, p.y).drop(s + 11).drop(s + 12).secret(s + 13, p.y).foe('sleeper', s + 17, p.y).foe('cryo', s + 24, p.y).frost(s + 20, 2.8); s = p.thin(3); p.coin(s + 7, p.y - 3); p.floor(5); p.finish();
  return p.done();
}

function l5() {
  const p = level(5, 'PENDULUM HALL', 'glacier', 0.44, 100, 21, ['iceshard', 'frozenbot', 'snowpile']); p.start(); p.hall();
  let s = p.floor(30); p.hint('pend', s + 5, p.y).bob(s + 12, 2.8, 3.2).bob(s + 22, 2.8, 3.2, 0.5).coin(s + 17, p.y - 2).deco('fan', s + 17, p.y - 9); p.cave(); s = p.floor(28); p.hint('pitcher', s + 2, p.y).foe('pitcher', s + 18, p.y).prop('crate', s + 9, p.y).drop(s + 22); s = p.gap(5); s = p.floor(14); p.nook(s + 6).foe('sleeper', s + 10, p.y); p.up(3); s = p.floor(5); p.rest();
  // Pendulums over water, and stairs that snowballs come down
  s = p.floor(6); s = p.water(20, 2); p.crumble(s + 1, p.y, 4, true).crumble(s + 8, p.y, 4, true).crumble(s + 15, p.y, 4, true).bob(s + 6, 2, 3).bob(s + 13, 2, 3, 0.5).coin(s + 10, p.y - 3); s = p.floor(12); for (let i = 0; i < 3; i++) { p.up(2); p.floor(6); } s = p.floor(12); p.foe('pitcher', s + 7, p.y).foe('bat', s + 4, p.y - 7); s = p.ice(18); p.bob(s + 6, 2.8, 2.9).foe('skater', s + 14, p.y); p.gap(4); s = p.floor(12); p.foe('cryo', s + 8, p.y); p.down(3); p.floor(4); p.down(3); p.rest();
  // The middle stretch mixes what the level has shown so far
  p.hall(); s = p.floor(38); p.bob(s + 10, 2.8, 2.8).jet(s + 16, p.y, 6, 2.8, 0.3).bob(s + 22, 2.8, 2.8, 0.5).foe('guard', s + 28, p.y).foe('pitcher', s + 34, p.y).coin(s + 19, p.y - 3).deco('panel', s + 13, p.y - 7).deco('fan', s + 30, p.y - 9); s = p.ride(17, 5.4); p.bob(s + 8, 2.4, 3); p.cave(); s = p.floor(22); p.nook(s + 8, 2).foe('sleeper', s + 11, p.y).foe('sniper', s + 19, p.y); s = p.lift(5, 4.4); s = p.ice(12); p.foe('hopper', s + 9, p.y); p.gap(5); p.down(3); s = p.floor(7); p.coin(s + 3, p.y - 3); p.down(3); p.rest();
  s = p.floor(28); p.wall(s + 9).foe('pitcher', s + 17, p.y).foe('cryo', s + 24, p.y); s = p.thin(3); p.hall(); s = p.floor(36); p.bob(s + 6, 2.8, 2.7).bob(s + 14, 2.8, 2.7, 0.33).bob(s + 22, 2.8, 2.7, 0.66).secret(s + 18, p.y).foe('guard', s + 28, p.y).foe('pitcher', s + 33, p.y).coin(s + 18, p.y - 4); p.finish();
  return p.done();
}

function l6() {
  const p = level(6, 'FREEZE AND THAW', 'glacier', 0.52, 100, 21, ['iceshard', 'frozenbot', 'snowpile']); p.start(); p.cave();
  let s = p.floor(12); p.hint('thaw', s + 7, p.y); s = p.gap(6); p.thaw(s, p.y, 6, 4, 2.6); s = p.floor(8); s = p.bridges(3); p.coin(s + 8, p.y - 3); s = p.floor(28); p.foe('pitcher', s + 15, p.y).foe('sleeper', s + 9, p.y).secret(s + 20, p.y).foe('cryo', s + 24, p.y); s = p.bridges(2); p.up(2); s = p.floor(6); p.up(1); p.floor(4); p.rest();
  // Stairs of melting ice
  s = p.floor(8); s = p.gap(17); p.thaw(s + 1, p.y - 1, 4, 4.4, 2.8, 0.5).thaw(s + 6, p.y - 3, 4, 4.4, 2.8, 0.3).thaw(s + 11, p.y - 5, 5, 4.4, 2.8, 0.1); p.up(5); s = p.floor(20); p.foe('skater', s + 9, p.y).foe('bat', s + 13, p.y - 6).coin(s + 5, p.y - 3); p.down(3); p.ice(6); s = p.floor(14); p.nook(s + 6).foe('guard', s + 10, p.y); p.gap(4); p.down(2); p.floor(5); p.rest();
  // The middle stretch mixes what the level has shown so far
  p.hall(); s = p.floor(30); p.bob(s + 10, 2.8, 2.8).foe('pitcher', s + 24, p.y).jet(s + 17, p.y, 6, 2.7, 0.2).deco('fan', s + 14, p.y - 9); p.cave(); s = p.water(26, 2); for (let i = 0; i < 5; i++) p.thaw(s + 1 + i * 5, p.y - 1, 4, 3.8, 2.3, ((5 - i) * 0.75 / 3.8) % 1); p.coin(s + 13, p.y - 5).drop(s + 18); s = p.floor(26); p.foe('sleeper', s + 6, p.y).foe('sleeper', s + 10, p.y).wall(s + 14).foe('sniper', s + 23, p.y); s = p.lift(6, 4.5); s = p.floor(12); p.nook(s + 6).foe('cryo', s + 9, p.y); s = p.gap(6); p.thaw(s, p.y, 6, 3.6, 2.2); p.floor(5); p.down(3); s = p.ice(7); p.down(3); p.rest();
  s = p.floor(8); s = p.bridges(4, 3.8, 2.3); p.foe('bat', s + 14, p.y - 8).coin(s + 13, p.y - 3); s = p.floor(28); p.foe('cryo', s + 7, p.y).foe('pitcher', s + 15, p.y).foe('guard', s + 23, p.y).drop(s + 11); s = p.gap(15); p.thaw(s, p.y, 4, 3.6, 2.3, 0.4).crumble(s + 6, p.y, 3, true).thaw(s + 11, p.y, 4, 3.6, 2.3, 0); s = p.ice(20); p.foe('skater', s + 9, p.y).coin(s + 5, p.y - 4).bob(s + 14, 2.6, 2.8); p.floor(4); p.finish();
  return p.done();
}

function l7() {
  const p = level(7, 'HALL OF MIRRORS', 'glacier', 0.6, 100, 21, ['iceshard', 'frozenbot', 'snowpile']); p.start(); p.hall();
  let s = p.floor(34); p.hint('prism', s + 6, p.y).foe('prism', s + 19, p.y - 3).coin(s + 13, p.y - 3).deco('panel', s + 10, p.y - 7).deco('fan', s + 26, p.y - 9).foe('patroller', s + 29, p.y); p.cave(); s = p.water(6); s = p.ice(18); p.foe('prism', s + 12, p.y - 4); s = p.floor(12); p.nook(s + 5).foe('pitcher', s + 9, p.y); p.up(3); p.floor(5); p.rest();
  s = p.floor(8); s = p.bridges(3, 3.8, 2.4); p.foe('prism', s + 12, p.y - 6); s = p.floor(28); p.wall(s + 6).foe('prism', s + 14, p.y - 3).foe('cryo', s + 20, p.y).foe('sleeper', s + 25, p.y).coin(s + 11, p.y - 3); s = p.gap(5); p.hall(); s = p.floor(28); p.bob(s + 7, 2.8, 2.7).bob(s + 15, 2.8, 2.7, 0.5).foe('sniper', s + 25, p.y).secret(s + 20, p.y); p.cave(); p.up(3); p.floor(5); p.gap(4); p.down(3); p.floor(5); p.rest();
  // The middle stretch mixes what the level has shown so far
  s = p.floor(6); s = p.ice(32); p.frost(s + 7, 2.8).frost(s + 13, 2.8, 0.5).foe('skater', s + 19, p.y).foe('prism', s + 25, p.y - 4).coin(s + 10, p.y - 2); s = p.thin(4); p.foe('prism', s + 12, p.y - 6); s = p.floor(24); p.foe('guard', s + 8, p.y).foe('sleeper', s + 12, p.y).wall(s + 16).foe('mortar', s + 21, p.y); s = p.lift(5, 4.3); s = p.floor(16); p.foe('pitcher', s + 9, p.y).foe('prism', s + 13, p.y - 5); p.gap(5); p.down(3); s = p.floor(8); p.coin(s + 3, p.y - 3); p.down(2); p.rest();
  p.hall(); s = p.floor(40); p.bob(s + 10, 2.8, 2.6).foe('prism', s + 17, p.y - 4).jet(s + 21, p.y, 6, 2.6, 0.2).foe('cryo', s + 27, p.y).foe('prism', s + 34, p.y - 3).deco('fan', s + 14, p.y - 9); p.cave(); s = p.water(15, 2); p.thaw(s, p.y - 1, 4, 3.6, 2.2, 0.4).thaw(s + 5, p.y - 1, 4, 3.6, 2.2, 0.2).thaw(s + 10, p.y - 1, 5, 3.6, 2.2, 0); s = p.floor(24); p.nook(s + 9, 2).foe('sniper', s + 20, p.y).foe('sleeper', s + 12, p.y).coin(s + 16, p.y - 3); p.finish();
  return p.done();
}

function l8() {
  const p = level(8, 'AVALANCHE', 'white', 0.72, 100, 21); p.start(); p.sky();
  let s = p.floor(28); p.foe('skater', s + 13, p.y).foe('sniper', s + 25, p.y).wall(s + 18); p.gap(5); s = p.ice(20); p.foe('pitcher', s + 15, p.y).coin(s + 8, p.y - 3); s = p.thin(3); s = p.floor(16); p.nook(s + 6).foe('sleeper', s + 9, p.y).foe('cryo', s + 13, p.y); p.up(3); p.floor(5); p.rest();
  // The run: snow comes down behind you. Nothing here slows you for long.
  s = p.floor(9); const from = s; p.hint('avalanche', s + 3, p.y); p.ice(12); p.gap(4); s = p.ice(12); p.spikes(s + 7, s + 7, p.y - 1); p.floor(6); s = p.gap(5); p.coin(s + 2, p.y - 4); p.ice(10); p.up(2); p.floor(8); p.gap(5); p.down(2); s = p.ice(14); p.foe('sleeper', s + 9, p.y); p.gap(5); s = p.floor(8); s = p.slabs(3); p.ice(8); p.down(2); s = p.floor(8); p.cavein(from + 6, from - 9, p.x - 3, 90, true); p.gap(5); p.floor(4); p.up(3); p.rest();
  // The middle stretch mixes what the level has shown so far
  s = p.floor(8); s = p.bridges(3, 3.7, 2.3); p.foe('drone', s + 14, p.y - 7); s = p.floor(26); p.foe('prism', s + 9, p.y - 4).foe('guard', s + 15, p.y).foe('pitcher', s + 22, p.y).secret(s + 12, p.y); s = p.ice(22); p.bob(s + 6, 2.8, 2.7).foe('skater', s + 13, p.y).bob(s + 18, 2.8, 2.7, 0.4).coin(s + 9, p.y - 3); s = p.lift(6, 4.4); s = p.floor(12); p.nook(s + 6).foe('cryo', s + 9, p.y); p.gap(5); p.down(3); s = p.floor(7); p.foe('turret', s + 5, p.y - 1); p.down(3); p.rest();
  s = p.floor(8); s = p.thin(4); p.foe('drone', s + 15, p.y - 6); s = p.floor(28); p.wall(s + 5).foe('sleeper', s + 9, p.y).foe('sleeper', s + 13, p.y).foe('sniper', s + 24, p.y).coin(s + 17, p.y - 3); s = p.gap(6); p.thaw(s, p.y, 6, 3.6, 2.2); s = p.ice(26); p.foe('skater', s + 9, p.y).foe('skater', s + 19, p.y).foe('prism', s + 14, p.y - 5).coin(s + 22, p.y - 3); p.floor(4); p.finish();
  return p.done();
}

function l9() {
  const p = level(9, 'WHITEOUT', 'white', 0.84, 110, 21); p.start(); p.sky();
  // On ice, the blizzard pushes even a robot that stands still
  let s = p.floor(14); p.hint('blizzard', s + 5, p.y); let a = s + 9; p.ice(10); p.gap(6); s = p.ice(12); p.coin(s - 3, p.y - 5).foe('skater', s + 8, p.y); p.gap(7); s = p.floor(9); blow(p, a, s + 2, a + 1, 62, 4.8, 3); s = p.floor(18); p.nook(s + 6).foe('cryo', s + 9, p.y).foe('pitcher', s + 15, p.y); p.up(3); p.floor(5); p.rest();
  s = p.floor(9); a = s + 5; s = p.ice(12); p.spikes(s + 8, s + 8, p.y - 1); p.gap(4); s = p.ice(12); p.foe('sleeper', s + 6, p.y); p.gap(4); s = p.floor(9); blow(p, a, s + 3, a + 1, -44, 4.6, 2.5, 0.2); s = p.floor(20); p.foe('prism', s + 8, p.y - 4).foe('guard', s + 14, p.y).coin(s + 5, p.y - 3); s = p.bridges(4, 3.7, 2.3); p.foe('drone', s + 16, p.y - 7); s = p.floor(26); p.wall(s + 7).foe('sniper', s + 21, p.y).foe('sleeper', s + 13, p.y).coin(s + 16, p.y - 3); p.up(3); p.floor(4); p.down(1); p.gap(4); p.down(2); p.floor(4); p.rest();
  // Everything from the stage in one run
  p.roofed(10).hall(); s = p.floor(38); p.bob(s + 10, 2.8, 2.6).jet(s + 16, p.y, 6, 2.6, 0.3).bob(s + 22, 2.8, 2.6, 0.5).foe('pitcher', s + 28, p.y).foe('cryo', s + 34, p.y).secret(s + 19, p.y).coin(s + 13, p.y - 3).deco('fan', s + 26, p.y - 8); p.sky(); p.clear = 11; s = p.thin(4); p.foe('drone', s + 14, p.y - 6); s = p.ice(30); p.foe('skater', s + 9, p.y).foe('skater', s + 18, p.y).foe('prism', s + 24, p.y - 5); blow(p, s, s + 26, s + 2, 30, 4.4, 2.2); s = p.lift(5, 4.2); s = p.floor(14); p.foe('guard', s + 10, p.y); s = p.gap(6); p.thaw(s, p.y, 6, 3.5, 2.2); s = p.floor(6); p.down(3); p.floor(4); p.down(2); p.rest();
  s = p.floor(9); a = s + 5; p.ice(9); p.gap(8); s = p.ice(9); p.gap(8); s = p.floor(9); blow(p, a, s + 1, a + 1, 80, 4.3, 2.5); s = p.floor(32); p.foe('sleeper', s + 5, p.y).foe('sleeper', s + 9, p.y).wall(s + 14).nook(s + 20, 1).foe('sniper', s + 28, p.y).foe('prism', s + 23, p.y - 4); s = p.ice(22); p.bob(s + 7, 2.8, 2.6).foe('skater', s + 14, p.y).foe('cryo', s + 19, p.y).coin(s + 11, p.y - 3); p.floor(5); p.finish();
  return p.done();
}

/** A last frozen street, then the Frost Warden. The checkpoint is right outside its arena. */
function l10() {
  const k = new LevelKit(176, 26, { id: '3-10', stage: 3, level: 10, name: 'FROST WARDEN', theme: 'white', tension: 0.95, par: 130 });
  k.fill(0, 0, 3, 25).ground(4, 18, 18).fill(4, 0, 18, 10).spawn(7, 18).deco('lamp', 7, 11).deco('lamp', 15, 11).deco('frozenbot', 11, 18);
  k.ground(19, 40, 18).fill(23, 18, 40, 18, 'I').foe('skater', 34, 18).prop('crate', 20, 18).ground(41, 52, 18).cold(41, 52, 18, 2).crumble(42, 18, 3, true).crumble(47, 18, 3, true).coin(48, 14);
  k.ground(53, 74, 18).iceWall(57, 12, 17).foe('cryo', 64, 18).foe('prism', 70, 13).ledge(61, 15).cell(73, 17).ground(75, 82, 15).fill(83, 25, 98, 25, '.').thaw(84, 15, 4, 3.8, 2.4, 0.4).thaw(89, 15, 4, 3.8, 2.4, 0.2).coin(90, 11).ledge(79, 12).ground(94, 100, 15).foe('pitcher', 98, 15).ground(101, 104, 18);
  // Corridor, then the arena: eight panels of floor over freezing water, between two gates
  k.ground(105, 114, 18).fill(105, 0, 114, 12).deco('lamp', 107, 13).deco('warn', 112, 18).hint('warden', 106, 18);
  k.ground(115, 146, 18, 'M').fill(115, 18, 146, 18, 'P').cold(115, 146, 19, 1).fill(115, 0, 146, 5, 'M').coin(119, 14).coin(142, 14).cell(124, 14).cell(137, 14).deco('light', 119, 6).deco('light', 131, 6).deco('light', 142, 6);
  for (const x of [123, 138]) k.prop('crate', x, 18).prop('crate', x, 18, 1); for (const x of [121, 127, 134, 140]) k.prop('scrap', x, 18);
  k.d.boss = { kind: 'warden', x0: 115 * 16, x1: 147 * 16, floor: 18 * 16, trigger: 119 * 16 };
  k.ground(147, 175, 18).fill(147, 0, 152, 12).exit(162, 18).fill(170, 0, 175, 25).deco('lamp', 150, 13).deco('snowpile', 167, 18).deco('deadtree', 158, 18).coin(156, 14).ledge(156, 15);
  k.check(108, 18);
  return k.done();
}
export const stage3 = [l1(), l2(), l3(), l4(), l5(), l6(), l7(), l8(), l9(), l10()];
