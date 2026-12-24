import type { Path as P } from './path-kit.ts';
import { LevelKit } from './level-kit.ts';
import { Path } from './path-kit.ts';
/*
 * Stage 2 leaves the caves for open sky. Again every level adds something new:
 *  1 toxic pools, drones                 6 magnets
 *  2 quicksand, leapers                  7 torchers, and crushers in the scrap press
 *  3 wind                                8 the sandstorm
 *  4 swinging hooks, walking bombs       9 carriers, and everything at once
 *  5 rolling tires, shield-bots         10 the Magnet King
 */
const level = (n: number, name: string, theme: string, tension: number, par: number, y = 21, plants = ['cactus', 'bones', 'tuft']) => new Path({ id: `2-${n}`, stage: 2, level: n, name, theme, tension, par }, y, plants);
/** Wind over columns a to b, from the sky to the ground, with a windsock that shows it. */
const blow = (p: P, a: number, b: number, sock: number, v: number, period = 0, on = 0, phase = 0, storm = false) => p.wind(a, b, 0, 31, v, period, on, phase, storm).deco('sock', sock, p.y, v);

function l1() {
  const p = level(1, 'OPEN SKY', 'dune', 0.1, 90); p.start(); p.sky();
  let s = p.floor(16); p.foe('patroller', s + 9, p.y).hint('pool', s + 12, p.y); p.pool(3); s = p.floor(13); p.foe('hopper', s + 8, p.y).deco('drum', s + 2, p.y); s = p.pool(5); p.coin(s + 2, p.y - 4); p.floor(6);
  s = p.pool(14); p.plank(s + 2, s + 4, p.y - 2).plank(s + 9, s + 11, p.y - 3); s = p.floor(26); p.hint('drone', s + 3, p.y).foe('drone', s + 13, p.y - 5).prop('crate', s + 7, p.y).prop('crate', s + 7, p.y, 1).secret(s + 19, p.y).deco('wreck', s + 23, p.y);
  p.up(3); s = p.floor(9); p.foe('patroller', s + 6, p.y); p.gap(4); s = p.floor(8); p.coin(s - 2, p.y - 4); p.down(3); p.rest();
  // Ferry over the waste
  s = p.pool(19, 2); p.plat(s, p.y - 1, 4, 14, 0, 6).foe('drone', s + 10, p.y - 6); s = p.floor(18); p.foe('guard', s + 12, p.y).prop('barrel', s + 5, p.y).prop('barrel', s + 6, p.y); p.up(3); s = p.floor(7); p.up(3); s = p.floor(14); p.nook(s + 5).foe('hopper', s + 10, p.y); p.gap(4); p.down(2); s = p.floor(12); p.foe('drone', s + 7, p.y - 5); p.down(4);
  s = p.pool(9); p.plank(s + 3, s + 5, p.y - 2).coin(s + 4, p.y - 5); p.floor(5); p.rest();
  // The middle stretch mixes what the level has shown so far
  s = p.floor(24); p.foe('patroller', s + 15, p.y).foe('drone', s + 18, p.y - 5).deco('drum', s + 21, p.y).deco('drum', s + 22, p.y); p.pool(5); p.floor(5); p.pool(5); p.floor(5); p.pool(5); p.up(2); s = p.floor(16); p.foe('turret', s + 13, p.y - 1).foe('hopper', s + 7, p.y); s = p.lift(5); p.coin(s + 8, p.y - 3); s = p.floor(12); p.foe('patroller', s + 8, p.y); p.gap(5); p.down(4); s = p.floor(20); p.nook(s + 9, 2).foe('drone', s + 12, p.y - 5).foe('patroller', s + 16, p.y); p.down(2); p.rest();
  s = p.pool(16, 2); p.crumble(s + 1, p.y - 2).crumble(s + 6, p.y - 2).crumble(s + 11, p.y - 2).coin(s + 7, p.y - 6); s = p.floor(26); p.foe('hopper', s + 7, p.y).foe('drone', s + 14, p.y - 5).foe('guard', s + 21, p.y); p.pool(5); p.floor(5); p.finish();
  return p.done();
}

function l2() {
  const p = level(2, 'SINKING SANDS', 'dune', 0.18, 95, 21, ['bones', 'tuft', 'ribs']); p.start(); p.sky();
  let s = p.floor(14); p.hint('sand', s + 9, p.y); p.sinkhole(5); s = p.floor(12); p.foe('hopper', s + 8, p.y); s = p.sinkhole(9); p.coin(s + 4, p.y - 4); s = p.floor(12); p.foe('drone', s + 6, p.y - 5);
  p.hint('leaper', s + 9, p.y); s = p.sinkhole(6); p.foe('leaper', s + 3, p.y); s = p.floor(22); p.secret(s + 6, p.y).foe('patroller', s + 11, p.y).foe('hopper', s + 17, p.y); p.up(3); p.floor(7); p.gap(4); p.up(1); s = p.floor(8); p.foe('turret', s + 6, p.y - 1); p.down(4); p.rest();
  s = p.pool(8); p.foe('leaper', s + 1, p.y).foe('leaper', s + 6, p.y).plank(s + 3, s + 4, p.y - 2); s = p.floor(8); s = p.sinkhole(14); p.plank(s + 6, s + 7, p.y - 2).foe('leaper', s + 10, p.y).coin(s + 7, p.y - 5); s = p.floor(18); p.foe('guard', s + 9, p.y).foe('mortar', s + 15, p.y).prop('crate', s + 4, p.y);
  p.up(3); s = p.floor(12); p.nook(s + 5).foe('drone', s + 9, p.y - 5); s = p.ride(17, 5.6); p.foe('drone', s + 9, p.y - 6); p.down(3); p.floor(6); p.rest();
  // The middle stretch mixes what the level has shown so far
  s = p.sinkhole(7); p.floor(4); s = p.sinkhole(7); p.foe('leaper', s + 3, p.y); s = p.floor(18); p.foe('hopper', s + 6, p.y).foe('patroller', s + 13, p.y).coin(s + 9, p.y - 4); s = p.pool(12, 2); p.crumble(s + 1, p.y - 1).crumble(s + 7, p.y - 2).foe('leaper', s + 5, p.y); p.up(2); s = p.floor(14); p.foe('mortar', s + 11, p.y).nook(s + 7, 2); s = p.lift(5, 4.4); s = p.floor(10); p.foe('drone', s + 6, p.y - 5); p.gap(5); p.down(3); s = p.floor(9); p.coin(s + 4, p.y - 3); p.down(4); p.floor(5); p.rest();
  s = p.sinkhole(16); p.plank(s + 5, s + 6, p.y - 2).plank(s + 11, s + 12, p.y - 3).foe('leaper', s + 3, p.y).foe('leaper', s + 9, p.y).foe('drone', s + 9, p.y - 8); s = p.floor(24); p.foe('guard', s + 8, p.y).foe('hopper', s + 14, p.y).foe('hopper', s + 19, p.y); s = p.pool(6); p.foe('leaper', s + 3, p.y).coin(s + 3, p.y - 4); p.floor(6); p.finish();
  return p.done();
}

function l3() {
  const p = level(3, 'WHISTLING RIDGE', 'dune', 0.26, 95, 21, ['tuft', 'cactus', 'ribs']); p.start(); p.sky();
  // First wind at your back, then in your face
  let s = p.floor(12); p.hint('wind', s + 5, p.y); let a = s + 9; p.gap(5); p.floor(8); p.gap(6); s = p.floor(9); p.coin(s - 3, p.y - 4); blow(p, a, s + 5, a + 1, 60);
  p.up(3); s = p.floor(14); p.foe('patroller', s + 9, p.y); a = s + 6; p.gap(3); s = p.floor(8); p.gap(3); p.up(2); s = p.floor(9); p.foe('drone', s + 5, p.y - 5); blow(p, a, s + 6, a + 2, -58); p.gap(4); p.down(2); s = p.floor(18); p.nook(s + 6).foe('hopper', s + 11, p.y); p.down(3); p.rest();
  // Gusts: too far to jump without one
  s = p.floor(10); p.hint('gust', s + 3, p.y); a = s + 5; p.gap(8); s = p.floor(9); p.gap(8); s = p.floor(12); p.coin(s - 4, p.y - 5); blow(p, a, s + 1, a + 1, 78, 4.4, 2.3); p.foe('turret', s + 10, p.y - 1);
  s = p.sinkhole(9); blow(p, s - 4, s + 11, s - 3, -52, 4, 2, 0.3); s = p.floor(20); p.foe('guard', s + 9, p.y).foe('mortar', s + 16, p.y); p.up(3); s = p.floor(8); s = p.ride(16, 5.4); blow(p, s, s + 15, s - 2, 40, 3.6, 1.6); p.coin(s + 8, p.y - 4); p.down(3); p.floor(5); p.rest();
  // The middle stretch mixes what the level has shown so far
  s = p.floor(18); p.foe('drone', s + 8, p.y - 5).foe('hopper', s + 13, p.y); s = p.pool(8); p.plank(s + 3, s + 4, p.y - 2).foe('leaper', s + 6, p.y); blow(p, s - 3, s + 9, s - 3, -46); s = p.floor(12); p.foe('patroller', s + 8, p.y); p.lift(6, 4.6); s = p.floor(12); p.nook(s + 6); a = s + 8; p.gap(8); s = p.floor(9); p.foe('drone', s + 5, p.y - 5); blow(p, a, s + 1, a + 1, 78, 4.2, 2.3); p.gap(4); p.down(3); s = p.floor(10); p.foe('turret', s + 8, p.y - 1).coin(s + 4, p.y - 4); p.down(3); p.floor(6); p.rest();
  s = p.floor(8); a = s + 4; p.sinkhole(7); s = p.floor(6); p.pool(7); s = p.floor(10); p.foe('hopper', s + 6, p.y); blow(p, a, s + 3, a + 1, 55, 5, 3); s = p.floor(24); p.nook(s + 8, 2).foe('guard', s + 10, p.y).foe('drone', s + 16, p.y - 5).foe('patroller', s + 20, p.y); s = p.slabs(3); p.coin(s + 8, p.y - 4); blow(p, s, s + 16, s - 2, 35, 3.6, 1.8); p.floor(6); p.finish();
  return p.done();
}

function l4() {
  const p = level(4, 'HOOK CANYON', 'toxic', 0.34, 95, 21, ['drum', 'tuft', 'bones']); p.start(); p.sky();
  let s = p.floor(12); p.hint('hook', s + 8, p.y); s = p.gap(15); p.swing(s + 6, p.y, 3, 4.4, 9, 4.2).coin(s + 7, p.y - 4); s = p.floor(26); p.hint('tick', s + 3, p.y).foe('tick', s + 15, p.y).foe('tick', s + 23, p.y).prop('crate', s + 9, p.y).prop('crate', s + 10, p.y).prop('crate', s + 9, p.y, 1); s = p.pool(8); p.plank(s + 3, s + 4, p.y - 2);
  s = p.floor(20); p.nook(s + 7, 2).foe('tick', s + 12, p.y).foe('drone', s + 14, p.y - 5); p.up(3); s = p.floor(7); s = p.gap(15); p.swing(s + 6, p.y, 3, 4.4, 10, 4.4, 0.25).foe('bat', s + 8, p.y - 8); p.floor(6); p.down(3); p.rest();
  s = p.gap(28); p.swing(s + 5, p.y, 3, 4, 9, 4.2).swing(s + 14, p.y - 1, 3, 4, 9, 4.2, 0.5).swing(s + 22, p.y, 3, 3.6, 9, 4.2).coin(s + 14, p.y - 5).ledge(s + 25, p.y - 6); s = p.floor(22); p.foe('guard', s + 10, p.y).foe('tick', s + 17, p.y).foe('mortar', s + 20, p.y).prop('fuel', s + 13, p.y); p.up(2); s = p.floor(9); p.sinkhole(6); s = p.floor(12); p.foe('drone', s + 6, p.y - 5).foe('tick', s + 10, p.y); p.down(2); p.floor(4); p.rest();
  // The middle stretch mixes what the level has shown so far
  s = p.pool(16, 2); p.swing(s + 6.5, p.y - 1, 3, 4.6, 9, 4).foe('leaper', s + 4, p.y).foe('leaper', s + 12, p.y); s = p.floor(16); p.foe('tick', s + 9, p.y).foe('tick', s + 13, p.y).coin(s + 7, p.y - 4); p.lift(5, 4.4); s = p.floor(14); p.foe('patroller', s + 6, p.y).foe('hopper', s + 11, p.y); s = p.gap(15); p.swing(s + 6, p.y, 3, 4.4, 9, 4, 0.25); blow(p, s - 2, s + 16, s - 3, 34, 3.6, 1.8); s = p.floor(10); p.coin(s + 4, p.y - 3); p.down(3); p.floor(5); p.down(2); s = p.floor(14); p.foe('mortar', s + 11, p.y).foe('drone', s + 7, p.y - 5); p.rest();
  s = p.slabs(2); s = p.gap(15); p.swing(s + 6, p.y, 3, 4.4, 9, 3.9).foe('drone', s + 8, p.y - 7); s = p.floor(28); p.nook(s + 16).foe('tick', s + 9, p.y).foe('guard', s + 14, p.y).foe('tick', s + 21, p.y).foe('hopper', s + 25, p.y); s = p.gap(15); p.swing(s + 6, p.y, 3, 4.4, 9, 3.8, 0.5).coin(s + 7, p.y - 4); p.floor(6); p.finish();
  return p.done();
}

function l5() {
  const p = level(5, 'TIRE FIELDS', 'toxic', 0.42, 95, 21, ['tirepile', 'drum', 'tuft']); p.start(); p.sky();
  let s = p.floor(38); p.hint('tire', s + 4, p.y).tires(s + 10, s + 35, p.y, -88, 2.9).prop('barrel', s + 6, p.y).coin(s + 20, p.y - 4).foe('drone', s + 26, p.y - 5); p.up(3); s = p.floor(8); p.gap(4); s = p.floor(30); p.hint('shield', s + 3, p.y).foe('shield', s + 13, p.y).nook(s + 20).foe('tick', s + 26, p.y); p.down(3); p.floor(5); p.rest();
  // Bouncing tires: run under them, or jump between them
  s = p.floor(34); p.tires(s + 4, s + 32, p.y, -96, 2.5, 0, 3).foe('hopper', s + 14, p.y).foe('patroller', s + 24, p.y).coin(s + 18, p.y - 2); s = p.pool(9); p.plank(s + 3, s + 5, p.y - 2).foe('leaper', s + 7, p.y); s = p.floor(22); p.foe('shield', s + 9, p.y).foe('mortar', s + 18, p.y); s = p.gap(15); p.swing(s + 6, p.y, 3, 4.4, 9, 4); s = p.floor(8); p.rest();
  // The middle stretch mixes what the level has shown so far
  s = p.floor(30); p.tires(s + 3, s + 28, p.y, -100, 2.7).plank(s + 7, s + 10, p.y - 3).plank(s + 14, s + 17, p.y - 3).plank(s + 20, s + 23, p.y - 5).coin(s + 22, p.y - 7).ledge(s + 13, p.y - 6).foe('drone', s + 18, p.y - 7); p.up(3); s = p.floor(8); s = p.sinkhole(9); p.foe('leaper', s + 5, p.y); s = p.floor(18); p.foe('shield', s + 8, p.y).foe('tick', s + 14, p.y); p.lift(4, 4.2); s = p.floor(26); p.tires(s + 1, s + 24, p.y, 92, 2.6).foe('guard', s + 18, p.y).coin(s + 13, p.y - 4); p.down(3); p.floor(5); p.down(4); p.floor(4); p.rest();
  s = p.floor(32); p.foe('shield', s + 14, p.y).foe('shield', s + 23, p.y).foe('drone', s + 21, p.y - 5).prop('crate', s + 28, p.y); p.pool(6); s = p.floor(36); p.tires(s + 4, s + 33, p.y, -108, 3.1).tires(s + 4, s + 33, p.y, -84, 4.3, 0.5, 3.2).nook(s + 16, 2).foe('tick', s + 20, p.y).coin(s + 27, p.y - 3); p.floor(6); p.finish();
  return p.done();
}

function l6() {
  const p = level(6, 'THE BIG PULL', 'scrap', 0.5, 100, 22, ['scrapheap', 'tirepile', 'drum']); p.start(); p.sky();
  let s = p.floor(12); p.hint('magnet', s + 8, p.y).prop('crate', s + 9, p.y).prop('scrap', s + 10, p.y); s = p.hoist(6); p.prop('barrel', s + 4, p.y + 6); s = p.floor(12); p.coin(s + 3, p.y - 3).foe('shield', s + 9, p.y); p.down(3); p.floor(5); p.down(3);
  // Hang on under the rail and run across the waste
  s = p.floor(13); p.hint('rail', s + 8, p.y); s = p.pool(16, 2); p.magnet(s - 2, p.y - 7, 20, 6, 5.2, 3.7).coin(s + 8, p.y - 5); s = p.floor(20); p.foe('patroller', s + 9, p.y).foe('drone', s + 14, p.y - 5).secret(s + 7, p.y); p.rest();
  // Magnets with spikes beside them
  s = p.floor(26); p.hint('trap', s + 2, p.y).magnet(s + 7, p.y - 7, 3, 6, 3.2, 1.4).fangs(s + 7, s + 9, p.y - 6).magnet(s + 14, p.y - 7, 3, 6, 3.4, 1.1, 0.5).fangs(s + 14, s + 16, p.y - 6).foe('tick', s + 23, p.y).coin(s + 15, p.y - 2); s = p.gap(15); p.swing(s + 6, p.y, 3, 4.4, 9, 4); s = p.floor(18); p.foe('guard', s + 8, p.y).foe('mortar', s + 15, p.y).prop('fuel', s + 11, p.y); p.hoist(7, 3.4); s = p.floor(18); p.nook(s + 8).foe('drone', s + 11, p.y - 5).foe('tick', s + 15, p.y); p.gap(5); p.down(3); p.floor(6); p.down(4); p.rest();
  // The middle stretch mixes what the level has shown so far
  s = p.floor(28); p.tires(s + 3, s + 26, p.y, -96, 2.8).magnet(s + 11, p.y - 8, 6, 7, 3.6, 1.8).foe('hopper', s + 21, p.y); s = p.pool(20, 2); p.magnet(s - 1, p.y - 7, 9, 6, 4, 2.2).crumble(s + 8, p.y - 1).magnet(s + 11, p.y - 7, 9, 6, 4, 2.2, 0.5).foe('leaper', s + 14, p.y).coin(s + 9, p.y - 4); s = p.floor(20); p.foe('shield', s + 10, p.y).foe('drone', s + 14, p.y - 5); p.hoist(6, 3.4, 0.4); s = p.floor(10); p.foe('turret', s + 8, p.y - 1); p.down(3); p.floor(5); p.down(3); p.rest();
  s = p.floor(23); p.foe('tick', s + 14, p.y).foe('tick', s + 19, p.y); s = p.sinkhole(18); p.magnet(s + 1, p.y - 7, 16, 6, 4.8, 3.3).foe('leaper', s + 5, p.y).foe('leaper', s + 13, p.y); s = p.floor(28); p.nook(s + 9, 2).magnet(s + 17, p.y - 7, 3, 6, 3, 1.4).fangs(s + 17, s + 19, p.y - 6).foe('guard', s + 13, p.y).foe('shield', s + 23, p.y).coin(s + 14, p.y - 4); p.finish();
  return p.done();
}

function l7() {
  const p = level(7, 'SCRAP PRESS', 'scrap', 0.6, 100, 21, ['scrapheap', 'tirepile', 'gear']); p.start(); p.sky();
  let s = p.floor(26); p.hint('torcher', s + 3, p.y).foe('torcher', s + 13, p.y).prop('crate', s + 18, p.y).prop('crate', s + 19, p.y).prop('crate', s + 18, p.y, 1).foe('tick', s + 23, p.y); p.gap(4);
  // Into the press: moving floors under crushers
  p.roofed(9).hall(); s = p.floor(32); p.belt(s + 3, s + 14, p.y, 58).crush(s + 7, 2, 2.8, 0).crush(s + 13, 2, 2.8, 0.5).foe('torcher', s + 20, p.y).belt(s + 23, s + 30, p.y, -52).crush(s + 26, 2, 2.6, 0.2).coin(s + 10, p.y - 2).deco('fan', s + 18, p.y - 8); s = p.pool(6); s = p.floor(12); p.nook(s + 6).foe('guard', s + 9, p.y).deco('panel', s + 3, p.y - 6); p.sky(); p.clear = 11; p.rest();
  s = p.floor(8); p.hoist(6, 3.4); s = p.floor(16); p.foe('shield', s + 7, p.y).foe('drone', s + 12, p.y - 5); s = p.gap(26); p.swing(s + 5, p.y, 3, 4, 9, 4).swing(s + 16, p.y, 3, 4, 9, 4, 0.5).coin(s + 12, p.y - 4).foe('drone', s + 14, p.y - 8); s = p.floor(20); p.foe('torcher', s + 8, p.y).foe('mortar', s + 16, p.y).prop('fuel', s + 11, p.y).prop('fuel', s + 12, p.y); p.down(3); p.floor(5); p.down(3); p.rest();
  // The middle stretch mixes what the level has shown so far
  p.roofed(9).hall(); s = p.floor(38); p.crush(s + 6, 2, 3, 0).vent(s + 11, p.y, 5, 3, 0.4).crush(s + 16, 2, 3, 0.5).foe('torcher', s + 21, p.y).belt(s + 24, s + 35, p.y, 60).crush(s + 27, 2, 2.6, 0.1).crush(s + 32, 2, 2.6, 0.55).coin(s + 30, p.y - 2).deco('fan', s + 18, p.y - 8); p.sky(); p.clear = 11; s = p.pool(9); p.plank(s + 3, s + 5, p.y - 2).foe('leaper', s + 7, p.y); s = p.floor(30); p.tires(s + 2, s + 28, p.y, -98, 2.6).foe('shield', s + 13, p.y).nook(s + 20, 2).foe('tick', s + 24, p.y); s = p.slabs(3, 1); s = p.floor(12); p.foe('torcher', s + 7, p.y).coin(s + 9, p.y - 4); p.down(3); p.rest();
  s = p.floor(8); s = p.pool(18, 2); p.magnet(s - 2, p.y - 7, 21, 6, 5.2, 3.7).foe('leaper', s + 6, p.y).foe('leaper', s + 13, p.y); p.roofed(9).hall(); s = p.floor(34); p.foe('torcher', s + 9, p.y).crush(s + 14, 2, 2.5, 0).foe('shield', s + 19, p.y).crush(s + 25, 2, 2.5, 0.5).foe('guard', s + 30, p.y).secret(s + 17, p.y).coin(s + 26, p.y - 2); p.finish();
  return p.done();
}

function l8() {
  const p = level(8, 'SANDSTORM', 'storm', 0.72, 100, 21, ['ribs', 'bones', 'tuft']); p.start(); p.sky();
  // The storm never quite stops: long gusts from behind and head-on
  let s = p.floor(14); p.hint('storm', s + 5, p.y); let a = s + 8; p.gap(5); s = p.floor(12); p.foe('tick', s + 8, p.y); p.gap(6); s = p.floor(16); p.foe('patroller', s + 7, p.y).foe('drone', s + 12, p.y - 5).coin(s - 3, p.y - 5); p.gap(7); s = p.floor(9); blow(p, a, s + 2, a + 1, 66, 5, 3.2, 0, true); p.up(3); s = p.floor(20); p.nook(s + 7).foe('torcher', s + 13, p.y); p.down(3); p.rest();
  s = p.floor(9); a = s + 5; p.sinkhole(6); s = p.floor(10); p.foe('hopper', s + 6, p.y); p.gap(4); s = p.floor(14); p.foe('shield', s + 7, p.y).coin(s + 11, p.y - 4); p.pool(5); s = p.floor(9); p.foe('leaper', s - 3, p.y); blow(p, a, s + 4, a + 1, -52, 4.6, 2.6, 0.2, true); s = p.gap(15); p.swing(s + 6, p.y, 3, 4.4, 9, 4); s = p.floor(18); p.foe('guard', s + 8, p.y).foe('mortar', s + 14, p.y); p.up(3); p.floor(6); p.up(2); s = p.floor(9); a = s + 5; p.gap(8); s = p.floor(8); p.gap(8); s = p.floor(8); blow(p, a, s + 1, a + 1, 80, 4.4, 2.5, 0, true); p.coin(s - 4, p.y - 5); p.down(3); p.floor(4); p.down(2); p.rest();
  // The middle stretch mixes what the level has shown so far
  s = p.floor(34); p.tires(s + 4, s + 32, p.y, -100, 2.8).foe('tick', s + 13, p.y).foe('drone', s + 20, p.y - 5); blow(p, s + 2, s + 30, s + 3, -30, 5, 3, 0, true); s = p.pool(16, 2); p.magnet(s - 2, p.y - 7, 19, 6, 5, 3.6).foe('leaper', s + 8, p.y); s = p.floor(18); p.foe('torcher', s + 8, p.y).foe('shield', s + 14, p.y).coin(s + 11, p.y - 4); p.hoist(6, 3.4); s = p.floor(12); p.nook(s + 6); a = s + 8; p.crumble(s + 13, p.y).gap(15); p.crumble(s + 21, p.y); s = p.floor(10); p.foe('drone', s + 6, p.y - 5); blow(p, a, s + 1, a + 1, 60, 4.4, 2.6, 0, true); p.down(3); p.floor(5); p.down(3); p.rest();
  s = p.floor(10); a = s + 5; p.sinkhole(8); s = p.floor(5); p.sinkhole(8); s = p.floor(26); blow(p, a, s + 2, a + 1, 48, 4.2, 2.4, 0, true); p.foe('leaper', s - 4, p.y).nook(s + 10, 2).foe('guard', s + 9, p.y).foe('tick', s + 15, p.y).foe('torcher', s + 21, p.y); s = p.gap(15); p.swing(s + 6, p.y, 3, 4.4, 9, 3.8).coin(s + 7, p.y - 4); blow(p, s - 2, s + 16, s - 2, -30, 4, 2, 0, true); p.floor(6); p.finish();
  return p.done();
}

function l9() {
  const p = level(9, 'EYE OF THE STORM', 'storm', 0.84, 110, 21, ['scrapheap', 'ribs', 'tirepile']); p.start(); p.sky();
  let s = p.floor(34); p.hint('carrier', s + 5, p.y).foe('carrier', s + 17, p.y - 6).foe('patroller', s + 26, p.y).prop('crate', s + 12, p.y).prop('crate', s + 12, p.y, 1).coin(s + 20, p.y - 4); s = p.pool(9); p.plank(s + 3, s + 5, p.y - 2).foe('leaper', s + 1, p.y).foe('leaper', s + 7, p.y); s = p.floor(18); p.nook(s + 6).foe('shield', s + 9, p.y).foe('torcher', s + 14, p.y); p.hoist(7, 3.3); s = p.floor(8); p.down(4); p.floor(5); p.down(3); p.rest();
  // Storm run over sand and gaps
  s = p.floor(9); let a = s + 5; p.gap(8); s = p.floor(8); p.sinkhole(7); s = p.floor(9); p.foe('drone', s + 5, p.y - 5); p.gap(8); s = p.floor(8); p.coin(s - 4, p.y - 5); blow(p, a, s + 2, a + 1, 80, 4.3, 2.5, 0, true); s = p.floor(34); p.tires(s + 4, s + 32, p.y, -106, 2.6, 0.3).tires(s + 4, s + 32, p.y, -90, 4, 0.7, 3.2).foe('tick', s + 18, p.y).foe('guard', s + 26, p.y); p.up(3); s = p.floor(8); s = p.gap(26); p.swing(s + 5, p.y, 3, 4, 9, 3.8).swing(s + 16, p.y, 3, 4, 9, 3.8, 0.5).foe('drone', s + 13, p.y - 8).coin(s + 12, p.y - 4); p.floor(6); p.down(3); p.rest();
  // Everything from the stage in one run
  p.roofed(9).hall(); s = p.floor(34); p.crush(s + 5, 2, 2.5, 0).foe('torcher', s + 11, p.y).belt(s + 15, s + 26, p.y, -54).crush(s + 18, 2, 2.5, 0.3).crush(s + 24, 2, 2.5, 0.75).secret(s + 13, p.y).coin(s + 21, p.y - 2).foe('shield', s + 30, p.y); p.sky(); p.clear = 11; s = p.pool(20, 2); p.magnet(s - 2, p.y - 7, 11, 6, 4.2, 2.6).crumble(s + 9, p.y - 1).magnet(s + 12, p.y - 7, 9, 6, 4, 2.3, 0.5).foe('leaper', s + 5, p.y).foe('leaper', s + 15, p.y); s = p.floor(26); p.foe('carrier', s + 13, p.y - 6).foe('splitter', s + 9, p.y).foe('guard', s + 20, p.y); p.lift(5, 4.2); s = p.floor(12); p.foe('rammer', s + 8, p.y); p.gap(4); p.down(2); s = p.floor(8); p.foe('turret', s + 6, p.y - 1); p.down(3); p.rest();
  s = p.floor(8); a = s + 4; p.sinkhole(8); s = p.floor(8); p.foe('tick', s + 5, p.y); p.pool(6); s = p.floor(8); blow(p, a, s + 2, a + 1, -44, 4.2, 2.2, 0, true); s = p.floor(30); p.foe('shield', s + 7, p.y).foe('torcher', s + 14, p.y).nook(s + 19, 2).foe('carrier', s + 20, p.y - 7); s = p.gap(15); p.swing(s + 6, p.y, 3, 4.4, 9, 4.2).foe('drone', s + 8, p.y - 7).coin(s + 7, p.y - 4); p.floor(5); p.finish();
  return p.done();
}

/** A last stretch of scrapyard, then the Magnet King. The checkpoint is right outside its arena. */
function l10() {
  const k = new LevelKit(172, 26, { id: '2-10', stage: 2, level: 10, name: 'MAGNET KING', theme: 'storm', tension: 0.95, par: 120 });
  k.fill(0, 0, 3, 25).ground(4, 18, 18).fill(4, 0, 18, 10).spawn(7, 18).deco('lamp', 7, 11).deco('lamp', 15, 11).deco('gear', 11, 18);
  k.ground(19, 36, 18).foe('torcher', 28, 18).deco('scrapheap', 22, 18).prop('crate', 24, 18).ground(37, 48, 18).acid(37, 48, 18, 2).magnet(36, 11, 14, 6, 4.6, 3.1).coin(43, 13).ledge(43, 16);
  k.ground(49, 64, 18).foe('shield', 57, 18).foe('drone', 60, 13).deco('tirepile', 52, 18).deco('wreck', 62, 18).cell(63, 17).ground(65, 72, 15).swing(78, 15, 3, 3.8, 9, 4).coin(79, 11).ground(86, 92, 15).foe('tick', 90, 15).ledge(69, 12).ground(93, 98, 18);
  // Corridor, then the arena: 32 tiles of metal floor between two gates
  k.ground(99, 110, 18).fill(99, 0, 110, 12).deco('lamp', 103, 13).deco('warn', 108, 18).hint('king', 102, 18);
  k.ground(111, 142, 18, 'M').fill(111, 0, 142, 4, 'M').coin(115, 14).coin(138, 14).cell(127, 14).cell(140, 13).plank(113, 116, 16).plank(137, 140, 16).deco('light', 115, 5).deco('light', 127, 5).deco('light', 138, 5);
  for (const x of [119, 120, 133, 134]) k.prop('crate', x, 18); k.prop('crate', 119, 18, 1).prop('crate', 134, 18, 1).prop('barrel', 124, 18).prop('barrel', 130, 18); for (const x of [122, 123, 126, 128, 131, 132]) k.prop('scrap', x, 18);
  k.d.boss = { kind: 'king', x0: 111 * 16, x1: 143 * 16, floor: 18 * 16, trigger: 115 * 16 };
  k.ground(143, 171, 18).fill(143, 0, 148, 12).exit(158, 18).fill(166, 0, 171, 25).deco('lamp', 146, 13).deco('scrapheap', 163, 18).deco('tuft', 154, 18).coin(152, 14).ledge(152, 15);
  k.check(104, 18);
  return k.done();
}
export const stage2 = [l1(), l2(), l3(), l4(), l5(), l6(), l7(), l8(), l9(), l10()];
