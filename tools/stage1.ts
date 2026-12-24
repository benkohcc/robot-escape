import { LevelKit } from './level-kit.ts';
import { Path } from './path-kit.ts';
/*
 * Stage 1 adds something new in every level, then mixes it with what came before:
 *  1 patrollers, pits, one ride          6 guards, spinning chains, wheels
 *  2 hoppers, spikes, lifts, springs     7 moles, crushers
 *  3 turrets, steam, moving floors       8 rammers, the cave-in
 *  4 bats, spiders, crumbling slabs      9 splitters, and everything at once
 *  5 mortars, stalactites, fuel         10 The Digger
 * Enemies also react faster in later levels (World.heat).
 */

function l1() {
  const p = new Path({ id: '1-1', stage: 1, level: 1, name: 'FIRST LIGHT', theme: 'moss', tension: 0.05, par: 85 }, 18);
  let s = p.start(); p.hint('move', s + 8, p.y);
  s = p.floor(9); p.hint('jump', s + 4, p.y); p.up(2); s = p.floor(6); p.coin(s + 2, p.y - 3); p.down(2); s = p.floor(7); p.hint('pit', s + 3, p.y); p.gap(3); p.floor(11); p.gap(4); p.up(1).floor(6); p.down(1);
  // Shooting: crates first, then robots on open ground
  s = p.floor(18); p.hint('shoot', s + 5, p.y).prop('crate', s + 12, p.y).prop('crate', s + 12, p.y, 1).prop('crate', s + 13, p.y).prop('barrel', s + 15, p.y);
  s = p.floor(38); p.hint('secret', s + 5, p.y).secret(s + 6, p.y); p.foe('patroller', s + 10, p.y).deco('pipe', s + 16, p.y).plank(s + 20, s + 25, p.y - 3).foe('patroller', s + 24, p.y - 3).coin(s + 22, p.y - 6).prop('crate', s + 28, p.y).prop('scrap', s + 30, p.y);
  s = p.rest(); p.hint('check', s + 4, p.y); p.hint('ride', s + 8, p.y); s = p.ride(17, 6.5); p.coin(s + 9, p.y - 5);
  p.floor(9); p.up(3).floor(6); p.up(3); s = p.floor(12); p.nook(s + 4).foe('patroller', s + 8, p.y); p.down(3).floor(5); p.down(3); s = p.floor(22); p.foe('patroller', s + 12, p.y).prop('crate', s + 6, p.y).prop('crate', s + 7, p.y).prop('crate', s + 6, p.y, 1).deco('gear', s + 18, p.y);
  p.gap(4); p.floor(5); p.gap(4); p.up(2).floor(6); p.gap(4); p.down(1);
  p.rest();
  // The middle stretch mixes what the level has shown so far
  s = p.floor(16); p.foe('patroller', s + 11, p.y).prop('barrel', s + 5, p.y).prop('barrel', s + 6, p.y); p.gap(3); p.up(2).floor(5); p.gap(3); p.up(2); s = p.floor(14); p.foe('patroller', s + 9, p.y).deco('gear', s + 4, p.y); p.gap(3); p.down(2).floor(5); p.down(2);
  s = p.floor(26); p.plank(s + 4, s + 8, p.y - 3).plank(s + 11, s + 15, p.y - 5).coin(s + 13, p.y - 8).ledge(s + 19, p.y - 8).foe('patroller', s + 13, p.y).foe('patroller', s + 21, p.y).prop('crate', s + 17, p.y).prop('crate', s + 17, p.y, 1); s = p.ride(15, 6); p.floor(7); p.gap(5); p.floor(6);
  p.rest(); s = p.floor(30); p.foe('patroller', s + 10, p.y).foe('patroller', s + 22, p.y).plank(s + 12, s + 16, p.y - 3).plank(s + 18, s + 21, p.y - 6).coin(s + 19, p.y - 8).prop('barrel', s + 15, p.y); s = p.ride(13, 5); p.finish();
  return p.done();
}

function l2() {
  const p = new Path({ id: '1-2', stage: 1, level: 2, name: 'ROOTWORKS', theme: 'moss', tension: 0.12, par: 80 }, 20);
  p.start(); let s = p.floor(18); p.foe('hopper', s + 13, p.y).hint('hopper', s + 5, p.y); p.gap(4); p.floor(5);
  s = p.floor(12); p.spikes(s + 4, s + 6, p.y - 1).hint('spikes', s, p.y); s = p.floor(16); p.spikes(s + 2, s + 12, p.y - 1).plank(s + 3, s + 5, p.y - 3).plank(s + 8, s + 10, p.y - 4).coin(s + 9, p.y - 7);
  // Up a lift, over the roots
  p.floor(4); p.clear = 13; s = p.lift(6); p.hint('lift', s - 2, p.y + 6); s = p.floor(20); p.nook(s + 7, 2); p.foe('hopper', s + 9, p.y).foe('patroller', s + 16, p.y); p.gap(4); p.up(1); s = p.floor(7); p.gap(4); p.coin(s + 9, p.y - 3); p.down(2);
  p.rest(); s = p.floor(8); p.hint('spring', s + 2, p.y).spring(s + 6, p.y); p.up(6); s = p.floor(12); p.foe('hopper', s + 8, p.y); p.down(3); p.floor(5); p.down(3);
  p.clear = 15; s = p.floor(18); p.spring(s + 3, p.y).spikes(s + 5, s + 10, p.y - 1); s = p.floor(18); p.spring(s + 4, p.y).plank(s + 6, s + 11, p.y - 7).foe('hopper', s + 10, p.y - 7).foe('patroller', s + 13, p.y).cell(s + 8, p.y - 9).ledge(s + 14, p.y - 9);
  p.clear = 12; s = p.gap(17); p.plat(s + 1, p.y, 3, 0, -4, 4.4, 0).plat(s + 7, p.y - 3, 3, 0, 4, 4.4, 0).plat(s + 13, p.y, 3, 0, -4, 4.4, 0).coin(s + 8, p.y - 6);
  p.rest();
  // The middle stretch mixes what the level has shown so far
  p.clear = 13; s = p.floor(20); p.foe('hopper', s + 9, p.y).spikes(s + 13, s + 15, p.y - 1).foe('hopper', s + 18, p.y); p.lift(5, 4.2); s = p.floor(9); p.gap(4); p.spikes(s + 5, s + 5, p.y - 1); p.up(1); s = p.floor(6); p.gap(4); s = p.floor(16); p.foe('patroller', s + 6, p.y).foe('hopper', s + 12, p.y); p.down(3); p.floor(5); p.down(3);
  p.clear = 15; s = p.floor(22); p.spring(s + 3, p.y).spikes(s + 5, s + 14, p.y - 1).plank(s + 6, s + 8, p.y - 7).plank(s + 11, s + 13, p.y - 5).coin(s + 7, p.y - 9).foe('patroller', s + 19, p.y); p.clear = 12; p.ride(14, 5);
  p.rest(); s = p.floor(26); p.foe('hopper', s + 8, p.y).foe('hopper', s + 13, p.y).spikes(s + 17, s + 19, p.y - 1).foe('patroller', s + 24, p.y).nook(s + 22).prop('crate', s + 5, p.y).prop('crate', s + 5, p.y, 1); p.up(3).floor(6); p.up(3); s = p.floor(12); p.foe('hopper', s + 8, p.y); s = p.ride(13, 4.8); p.coin(s + 7, p.y - 4); p.down(2); p.floor(6); p.finish();
  return p.done();
}

function l3() {
  const p = new Path({ id: '1-3', stage: 1, level: 3, name: 'THE OLD PUMPS', theme: 'fungus', tension: 0.2, par: 95 }, 20);
  p.start(); p.floor(6); p.hall(); p.clear = 10; let s = p.floor(28); p.hint('turret', s + 4, p.y).prop('crate', s + 8, p.y).prop('crate', s + 9, p.y).prop('crate', s + 8, p.y, 1).fill(s + 16, p.y - 2, s + 17, p.y - 1, 'M').foe('turret', s + 16, p.y - 3).deco('fan', s + 12, p.y - 8).deco('panel', s + 21, p.y - 7).deco('pipe', s + 24, p.y);
  s = p.floor(24); p.hint('vent', s, p.y).vent(s + 6, p.y, 4, 2.6, 0).vent(s + 12, p.y, 4, 2.6, 0.5).vent(s + 18, p.y, 4, 2.6, 0).coin(s + 12, p.y - 3);
  p.gap(4); s = p.floor(18); p.vent(s + 5, p.y, 5, 2.8, 0.3).vent(s + 6, p.y, 5, 2.8, 0.3).vent(s + 12, p.y, 5, 2.8, 0.8).vent(s + 13, p.y, 5, 2.8, 0.8).foe('patroller', s + 16, p.y);
  p.cave(); p.clear = 11; p.up(3); s = p.floor(10); p.nook(s + 4).foe('hopper', s + 6, p.y); p.up(3).floor(8); p.down(3); p.floor(5); p.down(3); p.rest();
  // Moving floors: one against you, one that hurries you along
  p.hall(); s = p.floor(22); p.hint('belt', s, p.y).belt(s + 3, s + 18, p.y, -62).foe('patroller', s + 20, p.y).deco('fan', s + 10, p.y - 8); s = p.floor(24); p.belt(s + 2, s + 12, p.y, 70).spikes(s + 14, s + 16, p.y - 1).coin(s + 15, p.y - 5).belt(s + 18, s + 23, p.y, 70);
  p.gap(5); s = p.floor(20); p.belt(s, s + 9, p.y, -62).foe('turret', s + 14, p.y - 3).fill(s + 14, p.y - 2, s + 14, p.y - 1, 'M').cell(s + 18, p.y - 1);
  // Steam gates
  p.clear = 7; s = p.floor(26); p.shower(s + 6, 2.8, 0).shower(s + 12, 2.8, 0.5).shower(s + 18, 2.8, 0).prop('barrel', s + 9, p.y).deco('panel', s + 23, p.y - 5); p.clear = 11;
  p.cave(); p.rest();
  // The middle stretch mixes what the level has shown so far
  p.hall(); p.clear = 10; s = p.floor(30); p.belt(s + 3, s + 24, p.y, -45).vent(s + 8, p.y, 4, 2.8, 0).vent(s + 14, p.y, 4, 2.8, 0.5).vent(s + 20, p.y, 4, 2.8, 0).foe('patroller', s + 27, p.y); p.gap(4); s = p.floor(16); p.nook(s + 7, 2).foe('hopper', s + 8, p.y).foe('turret', s + 14, p.y - 1); p.up(3); s = p.floor(8); p.vent(s + 4, p.y, 4, 2.6, 0.4); p.up(3); s = p.floor(10); p.coin(s + 5, p.y - 4); p.gap(4); p.down(3); s = p.floor(12); p.belt(s + 1, s + 10, p.y, 70); p.gap(5); p.down(3); s = p.floor(12); p.foe('patroller', s + 8, p.y); p.cave(); p.clear = 11;
  p.rest(); s = p.ride(13, 5.6, 5); p.coin(s + 7, p.y - 4); s = p.floor(16); p.nook(s + 7, 2).foe('hopper', s + 11, p.y); p.up(3); p.floor(6); p.hall(); p.up(2); s = p.floor(26); p.belt(s + 3, s + 20, p.y, -50).vent(s + 8, p.y, 4, 2.8, 0).vent(s + 15, p.y, 4, 2.8, 0.5).coin(s + 12, p.y - 3).foe('patroller', s + 24, p.y); p.gap(4); p.down(3); p.floor(5); p.finish();
  return p.done();
}

function l4() {
  const p = new Path({ id: '1-4', stage: 1, level: 4, name: 'SPORE HOLLOW', theme: 'fungus', tension: 0.28, par: 85 }, 20, ['shroom', 'shroom', 'fern']);
  p.clear = 12; p.start(); let s = p.floor(24); p.hint('bat', s + 5, p.y).foe('bat', s + 14, p.y - 8); s = p.slabs(3); p.hint('crumble', s - 3, p.y).coin(s + 8, p.y - 4); s = p.floor(16); p.nook(s + 5).foe('hopper', s + 10, p.y).foe('bat', s + 13, p.y - 8);
  p.clear = 9; s = p.floor(26); p.hint('spider', s + 2, p.y).spider(s + 9).spider(s + 15).foe('patroller', s + 22, p.y); p.clear = 12; p.slabs(4, 1); s = p.floor(10); p.foe('bat', s + 6, p.y - 8); p.down(3); p.rest();
  s = p.ride(17, 5.8); p.foe('bat', s + 9, p.y - 9).coin(s + 9, p.y - 4); s = p.floor(20); p.spikes(s + 6, s + 8, p.y - 1).spikes(s + 13, s + 15, p.y - 1).foe('hopper', s + 11, p.y);
  p.clear = 14; s = p.floor(20); p.spring(s + 5, p.y).plank(s + 7, s + 12, p.y - 6).coin(s + 10, p.y - 9).foe('turret', s + 17, p.y - 1).cell(s + 9, p.y - 7).ledge(s + 15, p.y - 9); p.clear = 12; s = p.slabs(5); p.foe('bat', s + 13, p.y - 9); p.rest();
  // The middle stretch mixes what the level has shown so far
  p.clear = 9; s = p.floor(24); p.spider(s + 6).foe('hopper', s + 12, p.y).spider(s + 18); p.clear = 12; s = p.slabs(3, 1); p.foe('bat', s + 9, p.y - 7); s = p.floor(14); p.foe('turret', s + 11, p.y - 1).spikes(s + 5, s + 6, p.y - 1); s = p.ride(15, 5.2); p.foe('bat', s + 8, p.y - 8).coin(s + 8, p.y - 4); p.down(2); s = p.floor(20); p.nook(s + 7, 2).foe('hopper', s + 8, p.y).foe('patroller', s + 15, p.y).foe('bat', s + 12, p.y - 8); s = p.slabs(2);
  p.rest();
  p.clear = 9; s = p.floor(28); p.spider(s + 6).spikes(s + 9, s + 10, p.y - 1).spider(s + 14).spikes(s + 17, s + 18, p.y - 1).spider(s + 22); p.clear = 12; s = p.lift(6); s = p.floor(18); p.foe('bat', s + 8, p.y - 8).foe('patroller', s + 13, p.y).coin(s + 10, p.y - 4); s = p.slabs(3, -1); p.floor(5); p.finish();
  return p.done();
}

function l5() {
  const p = new Path({ id: '1-5', stage: 1, level: 5, name: 'HANGING TEETH', theme: 'crystal', tension: 0.36, par: 85 }, 21, ['crystal']);
  p.clear = 10; p.start(); let s = p.floor(26); p.hint('teeth', s + 3, p.y).drop(s + 9).drop(s + 15).drop(s + 18); p.gap(4); s = p.floor(26); p.hint('mortar', s + 2, p.y).foe('mortar', s + 20, p.y).fill(s + 10, p.y - 2, s + 11, p.y - 1).coin(s + 10, p.y - 5);
  p.up(3); s = p.floor(12); p.drop(s + 4).drop(s + 7).drop(s + 10); p.up(2); s = p.floor(16); p.nook(s + 4).foe('mortar', s + 12, p.y).foe('bat', s + 6, p.y - 7); p.down(3); s = p.slabs(3); p.drop(s + 7).coin(s + 12, p.y - 4); p.rest();
  // Fuel store
  p.hall(); s = p.floor(34); p.hint('fuel', s + 2, p.y).prop('fuel', s + 9, p.y).prop('fuel', s + 10, p.y).foe('patroller', s + 12, p.y).prop('crate', s + 15, p.y).prop('crate', s + 15, p.y, 1).prop('fuel', s + 20, p.y).foe('hopper', s + 22, p.y).foe('patroller', s + 28, p.y).prop('fuel', s + 26, p.y).plank(s + 17, s + 20, p.y - 3).coin(s + 19, p.y - 5).ledge(s + 24, p.y - 6).deco('engine', s + 24, p.y).cell(s + 32, p.y - 1);
  p.cave(); p.gap(4); s = p.floor(18); p.foe('mortar', s + 14, p.y).spikes(s + 6, s + 8, p.y - 1).drop(s + 11); s = p.ride(16, 5.4); p.drop(s + 6).drop(s + 11).foe('turret', s + 17, p.y - 1); p.floor(6); p.rest();
  // The middle stretch mixes what the level has shown so far
  s = p.floor(26); p.drop(s + 6).foe('mortar', s + 21, p.y).drop(s + 12).fill(s + 15, p.y - 2, s + 16, p.y - 1).foe('bat', s + 10, p.y - 7); p.up(3); s = p.floor(8); p.drop(s + 4); p.gap(4); s = p.floor(18); p.foe('hopper', s + 7, p.y).foe('turret', s + 15, p.y - 1).drop(s + 11); s = p.slabs(4); p.drop(s + 8).drop(s + 13).coin(s + 13, p.y - 4); p.down(3); s = p.floor(18); p.foe('mortar', s + 14, p.y).spikes(s + 6, s + 7, p.y - 1);
  p.rest();
  s = p.floor(30); p.drop(s + 5).drop(s + 8).foe('hopper', s + 12, p.y).drop(s + 14).foe('mortar', s + 25, p.y).drop(s + 20); p.clear = 13; p.lift(6); s = p.floor(20); p.nook(s + 12, 2).foe('mortar', s + 15, p.y).foe('bat', s + 8, p.y - 9).fill(s + 6, p.y - 2, s + 6, p.y - 1); s = p.slabs(3, -1); p.drop(s + 8); p.floor(5); p.coin(s + 13, p.y - 4); p.finish();
  return p.done();
}

function l6() {
  const p = new Path({ id: '1-6', stage: 1, level: 6, name: 'CLOCKWORK DEEP', theme: 'crystal', tension: 0.44, par: 85 }, 20, ['crystal', 'gear']);
  p.clear = 12; p.start(); p.floor(4); p.hall(); let s = p.floor(28); p.hint('chain', s + 3, p.y).chain(s + 11, p.y - 5, 4, 3.6).chain(s + 21, p.y - 5, 4, -3.6, 0.5).coin(s + 16, p.y - 2);
  s = p.floor(22); p.nook(s + 11, 2).hint('guard', s + 2, p.y).foe('guard', s + 14, p.y).prop('crate', s + 6, p.y).prop('crate', s + 7, p.y).prop('crate', s + 6, p.y, 1).deco('fan', s + 10, p.y - 9); p.cave(); s = p.wheel(5); p.hint('wheel', s - 2, p.y); p.floor(6); s = p.wheel(4.6, 0.5); p.coin(s + 6, p.y - 5); s = p.floor(12); p.foe('hopper', s + 8, p.y); p.rest();
  p.hall(); s = p.floor(30); p.chain(s + 7, p.y - 4, 3, 2.8).chain(s + 15, p.y - 7, 5, 4, 0, 2).vent(s + 22, p.y, 5, 2.6, 0).foe('turret', s + 28, p.y - 1); p.gap(5); s = p.floor(18); p.belt(s + 2, s + 13, p.y, 60).chain(s + 9, p.y - 5, 4, 3.4, 0.3).foe('guard', s + 16, p.y);
  p.cave(); p.clear = 14; s = p.floor(12); p.spring(s + 9, p.y); p.up(6); s = p.floor(16); p.nook(s + 7).foe('guard', s + 11, p.y).cell(s + 3, p.y - 1); p.clear = 12; s = p.gap(18); p.plat(s + 3, p.y, 3, 3, 3, 5, 0, 'circle').plat(s + 12, p.y, 3, 3, 3, -5, 0.5, 'circle').foe('bat', s + 9, p.y - 9).coin(s + 9, p.y - 3); p.rest();
  // The middle stretch mixes what the level has shown so far
  s = p.floor(20); p.nook(s + 7, 2).foe('guard', s + 15, p.y).foe('bat', s + 9, p.y - 8); s = p.slabs(3); p.chain(s + 8, p.y - 6, 4, 3.4); s = p.floor(16); p.foe('mortar', s + 12, p.y).drop(s + 6); s = p.wheel(4.4); p.hall(); s = p.floor(28); p.chain(s + 6, p.y - 4, 3, 2.6).belt(s + 9, s + 20, p.y, -50).chain(s + 15, p.y - 5, 4, -3.2, 0.4).coin(s + 15, p.y - 2).foe('guard', s + 25, p.y); p.cave(); p.gap(5);
  p.rest();
  s = p.floor(26); p.foe('guard', s + 15, p.y).foe('mortar', s + 22, p.y).drop(s + 6).drop(s + 11); p.hall(); s = p.floor(28); p.chain(s + 5, p.y - 4, 3, 2.6).chain(s + 12, p.y - 4, 3, -2.6, 0.25).chain(s + 19, p.y - 4, 3, 2.6, 0.5).spikes(s + 8, s + 9, p.y - 1).coin(s + 15, p.y - 2).foe('guard', s + 25, p.y); p.cave(); s = p.ride(15, 5); p.chain(s + 8, p.y - 6, 3, 3); p.floor(5); p.finish();
  return p.done();
}

/** The first machine you break into: a climb, a crumbling run and an engine hall, now with moles and crushers. */
function l7() {
  const k = new LevelKit(494, 34, { id: '1-7', stage: 1, level: 7, name: 'THE BURIED ENGINE', theme: 'crystal', tension: 0.54, par: 120 });
  k.fill(0, 0, 3, 33).ground(4, 18, 24).roof(4, 18, 16, 1).spawn(7, 24).deco('lamp', 6, 17).deco('lamp', 14, 17).deco('crystal', 11, 24).deco('crystal', 17, 24);
  // Spike beds under fire
  k.ground(19, 62, 24).roof(19, 62, 13, 2).spikes(24, 29, 23).plank(26, 27, 21).foe('hopper', 37, 24).fill(40, 22, 41, 33).foe('turret', 40, 21).spikes(42, 48, 23).plank(44, 46, 20);
  k.foe('guard', 59, 24).prop('crate', 32, 24).prop('crate', 33, 24).prop('barrel', 55, 24).deco('lamp', 32, 13).deco('lamp', 51, 13).deco('crystal', 38, 24).deco('crystal', 61, 24);
  // Two rides with an island between them
  k.roof(63, 108, 12, 2).plat(63, 23, 3, 8, 0, 5.2, 0).ground(75, 81, 22).foe('hopper', 79, 22).plat(83, 21, 3, 0, -4, 4.4, 0.2).plat(88, 18, 3, 9, 0, 5.6, 0.5).coin(94, 14).ground(101, 110, 20).deco('crystal', 77, 22).deco('lamp', 78, 12).deco('lamp', 95, 12).deco('crystal', 104, 20);
  // Shaft: climb the outside of the engine
  k.ground(111, 142, 24, 'M').ground(109, 112, 20).fill(133, 9, 142, 33, 'M').fill(111, 0, 142, 2, 'M').fill(107, 0, 110, 11, '#');
  k.plank(114, 117, 21).plank(120, 123, 18).fill(125, 16, 126, 16, 'M').plat(128, 20, 3, 0, -5, 4.6, 0).plank(121, 124, 13).plank(115, 118, 10).fill(111, 13, 112, 14, 'M').foe('turret', 111, 12, 1);
  k.coin(116, 6).plat(120, 9, 3, 9, 0, 5.4, 0).cell(126, 15).deco('fan', 118, 15).deco('fan', 129, 12).deco('light', 122, 3).deco('light', 130, 3).deco('panel', 115, 22).foe('patroller', 130, 24).prop('crate', 124, 24).prop('crate', 125, 24).prop('crate', 124, 24, 1);
  k.ground(143, 158, 9, 'M').fill(143, 0, 158, 1, 'M').foe('patroller', 158, 9).deco('light', 148, 2).deco('panel', 147, 5);
  // Crumbling run beneath hanging spikes
  k.roof(159, 196, 3, 1).crumble(160, 10).crumble(165, 11).crumble(170, 12).ground(174, 178, 13).crumble(180, 14).crumble(185, 14).crumble(190, 15);
  for (const [a, b, y] of [[166, 168, 6], [181, 183, 9], [186, 188, 9]] as const) k.fill(a, 0, b, y - 1).fangs(a, b, y);
  k.coin(187, 11).foe('hopper', 177, 13, -1).deco('crystal', 175, 13).deco('lamp', 176, 3);
  // Engine hall: crates, fuel and three guards
  k.ground(195, 250, 18, 'M').fill(197, 0, 250, 7, 'M').foe('patroller', 208, 18).foe('guard', 219, 18).plank(212, 216, 15).foe('patroller', 214, 15).foe('turret', 236, 14).fill(236, 15, 236, 17, 'M').cell(231, 17);
  for (const x of [204, 205, 223, 224, 225]) k.prop('crate', x, 18); k.prop('crate', 204, 18, 1).prop('crate', 224, 18, 1).prop('fuel', 210, 18).prop('fuel', 221, 18).prop('fuel', 222, 18).prop('barrel', 228, 18).prop('scrap', 229, 18).prop('scrap', 230, 18);
  k.deco('engine', 217, 18).deco('fan', 203, 12).deco('fan', 231, 12).deco('light', 206, 8).deco('light', 218, 8).deco('light', 230, 8).deco('light', 243, 8).deco('panel', 240, 13);
  k.ground(237, 250, 18, 'M');
  // Wheels
  k.roof(251, 286, 6, 2).plat(257, 17, 3, 3, 3, 5, 0, 'circle').plat(266, 17, 3, 3, 3, 5, 0.5, 'circle').ground(272, 276, 18).foe('turret', 276, 17, -1).coin(262, 11).plat(281, 16, 3, 0, 3, 4, 0).deco('lamp', 262, 6).deco('lamp', 276, 6);
  // Broken stairs down, hoppers in pairs
  k.ground(286, 296, 17).ground(297, 304, 20).ground(305, 314, 23).spikes(311, 314, 22).ground(315, 332, 23).roof(287, 332, 10, 3).foe('hopper', 294, 17).foe('hopper', 302, 20).foe('hopper', 324, 23).plank(311, 313, 20).cell(307, 22).prop('crate', 318, 23).prop('barrel', 319, 23);
  k.deco('crystal', 289, 17).deco('crystal', 299, 20).deco('crystal', 320, 23).deco('crystal', 331, 23).deco('lamp', 300, 9).deco('lamp', 318, 9);
  // Last crossing, under fire
  k.roof(333, 362, 12, 2).plat(334, 22, 3, 7, 0, 4.6, 0).crumble(346, 21).fill(351, 21, 352, 33).foe('turret', 351, 20, -1).crumble(354, 20).crumble(359, 20).coin(355, 16).deco('lamp', 347, 12);
  k.ground(363, 379, 22).roof(363, 379, 12, 2).foe('patroller', 374, 22).deco('lamp', 371, 12).deco('crystal', 378, 22);
  // The spine: up through crossfire, then along the rim
  k.roof(380, 446, 5, 2).plat(381, 21, 3, 0, -7, 5.2, 0).ground(386, 393, 14).fill(393, 13, 393, 13).foe('turret', 393, 12, -1).deco('crystal', 388, 14).plat(395, 14, 3, 8, 0, 5.2, 0).ground(408, 416, 15).foe('hopper', 414, 15).cell(410, 14).deco('lamp', 390, 5).deco('lamp', 401, 5).deco('lamp', 413, 4);
  k.crumble(418, 15).crumble(423, 14).crumble(428, 13).fangs(424, 426, 7).ground(433, 446, 13).foe('patroller', 438, 13).foe('guard', 443, 13).prop('barrel', 440, 13).deco('lamp', 438, 4).deco('crystal', 435, 13);
  k.ground(447, 469, 19).spikes(453, 456, 18).foe('hopper', 467, 19).roof(447, 469, 8, 2).deco('lamp', 458, 7).deco('crystal', 449, 19);
  // Way out
  k.ground(470, 493, 19).roof(470, 493, 11, 1).exit(481, 19).fill(488, 0, 493, 33).deco('lamp', 473, 11).deco('lamp', 478, 11).deco('lamp', 484, 11).deco('crystal', 476, 19).deco('crystal', 486, 19);
  // Secret boxes, one in each third
  k.plank(50, 52, 21).ledge(56, 18).ledge(220, 12).plank(460, 462, 16).ledge(466, 13);
  // New in this level, plus checkpoints
  k.check(105, 20).check(247, 18).check(365, 22);
  k.hint('mole', 23, 24).foe('mole', 34, 24).foe('mole', 288, 17).foe('mole', 456 + 4, 19).hint('crusher', 146, 9).stamp(149, 2, 9, 2, 3, 0).stamp(155, 2, 9, 2, 3, 0.5).stamp(200, 8, 18, 2, 3, 0).stamp(227, 8, 18, 2, 3, 0.4).stamp(241, 8, 18, 2, 2.8, 0);
  k.foe('bat', 92, 13).foe('mortar', 330, 23).foe('bat', 402, 7).chain(281, 9, 3, 3.2);
  return k.done();
}

function l8() {
  const p = new Path({ id: '1-8', stage: 1, level: 8, name: 'CAVE-IN', theme: 'ember', tension: 0.66, par: 80 }, 20, ['fern', 'gear']);
  p.clear = 11; p.start(); let s = p.floor(30); p.hint('rammer', s + 3, p.y).foe('rammer', s + 14, p.y).fill(s + 24, p.y - 2, s + 25, p.y - 1).coin(s + 24, p.y - 5); p.gap(4); s = p.floor(18); p.nook(s + 9, 2).foe('bat', s + 6, p.y - 8).foe('rammer', s + 13, p.y); p.up(3); s = p.floor(7); p.foe('turret', s + 5, p.y - 1); p.down(3); p.rest();
  // Run
  s = p.floor(20); const go = s + 3; p.hint('cavein', s - 1, p.y).spikes(s + 13, s + 14, p.y - 1); p.up(2); s = p.floor(9); p.coin(s + 4, p.y - 3); p.gap(3); p.floor(10); p.down(2); s = p.floor(12); p.prop('crate', s + 5, p.y).prop('barrel', s + 7, p.y).spikes(s + 9, s + 10, p.y - 1); p.gap(4); p.floor(7); p.up(3); p.floor(7); p.gap(4); s = p.floor(12); p.cavein(go, go - 15, s + 5, 98);
  p.rest(); p.hall(); s = p.floor(28); p.crush(s + 6, 2, 3, 0).crush(s + 12, 2, 3, 0.5).foe('guard', s + 19, p.y).foe('mole', s + 24, p.y).cell(s + 9, p.y - 1).deco('fan', s + 16, p.y - 8); p.cave(); s = p.slabs(4); p.foe('bat', s + 9, p.y - 8).coin(s + 14, p.y - 4); s = p.floor(28); p.nook(s + 6).foe('rammer', s + 9, p.y).foe('mortar', s + 23, p.y).spikes(s + 14, s + 15, p.y - 1).drop(s + 18); p.rest();
  // The middle stretch mixes what the level has shown so far
  s = p.floor(18); p.foe('mole', s + 9, p.y).foe('bat', s + 13, p.y - 8); p.hall(); s = p.floor(30); p.crush(s + 5, 2, 2.8, 0).chain(s + 12, p.y - 4, 3, 2.6).crush(s + 18, 2, 2.8, 0.5).foe('rammer', s + 25, p.y); p.cave(); s = p.slabs(3, 1); p.foe('bat', s + 9, p.y - 8); s = p.floor(20); p.foe('guard', s + 8, p.y).foe('turret', s + 17, p.y - 1).drop(s + 12).coin(s + 12, p.y - 4); p.down(3); s = p.floor(16); p.foe('rammer', s + 11, p.y);
  s = p.wheel(4.6); p.coin(s + 6, p.y - 5); s = p.floor(14); p.nook(s + 7, 2).foe('rammer', s + 10, p.y); p.finish();
  return p.done();
}

function l9() {
  const p = new Path({ id: '1-9', stage: 1, level: 9, name: 'NO WAY BACK', theme: 'ember', tension: 0.8, par: 95 }, 20, ['fern', 'gear']);
  p.clear = 11; p.start(); let s = p.floor(26); p.hint('splitter', s + 4, p.y).foe('splitter', s + 14, p.y).drop(s + 20).drop(s + 22); s = p.slabs(3, 1); p.foe('bat', s + 9, p.y - 8).coin(s + 8, p.y - 3); s = p.floor(20); p.nook(s + 7, 2).foe('guard', s + 9, p.y).foe('mortar', s + 16, p.y);
  p.hall(); s = p.floor(30); p.chain(s + 6, p.y - 4, 3, 2.6).crush(s + 12, 2, 2.8, 0.2).vent(s + 18, p.y, 5, 2.6, 0).foe('rammer', s + 25, p.y).coin(s + 9, p.y - 2); p.cave(); p.clear = 13; p.lift(5); p.clear = 11; s = p.floor(14); p.nook(s + 6).foe('splitter', s + 9, p.y).cell(s + 2, p.y - 1); p.down(3); p.rest();
  // The longer, faster collapse
  s = p.floor(18); const go = s + 3; p.hint('cavein2', s - 1, p.y).spikes(s + 10, s + 11, p.y - 1).spikes(s + 15, s + 16, p.y - 1); p.gap(4); s = p.floor(10); p.drop(s + 6); p.up(3); s = p.floor(8); p.coin(s + 5, p.y - 3); p.slabs(3); s = p.floor(9); p.spring(s + 7, p.y); p.up(5); p.floor(10); p.gap(4); p.down(3); p.floor(8); p.down(3); s = p.floor(14); p.belt(s + 2, s + 11, p.y, 60); s = p.floor(10); p.cavein(go, go - 15, s + 5, 104);
  p.rest(); p.hall(); s = p.floor(34); p.foe('mole', s + 7, p.y).foe('guard', s + 13, p.y).chain(s + 18, p.y - 5, 4, 3, 0, 2).foe('splitter', s + 25, p.y).crush(s + 30, 2, 2.6, 0).prop('fuel', s + 11, p.y).prop('fuel', s + 12, p.y); p.cave(); s = p.ride(16, 5); p.foe('bat', s + 6, p.y - 8).coin(s + 9, p.y - 4); p.floor(4); p.rest();
  // Everything from the stage in one run
  s = p.floor(20); p.nook(s + 7, 2).foe('splitter', s + 9, p.y).foe('mortar', s + 16, p.y).foe('bat', s + 12, p.y - 8); s = p.slabs(4); p.chain(s + 11, p.y - 6, 4, 3.2).drop(s + 18); p.hall(); s = p.floor(32); p.crush(s + 5, 2, 2.6, 0).vent(s + 10, p.y, 5, 2.6, 0.4).crush(s + 14, 2, 2.6, 0.5).belt(s + 17, s + 26, p.y, -50).foe('guard', s + 29, p.y); p.cave(); s = p.wheel(4.4); p.coin(s + 6, p.y - 5); s = p.floor(18); p.foe('mole', s + 6, p.y).foe('rammer', s + 13, p.y); p.gap(4); p.floor(4);
  p.clear = 9; s = p.floor(26); p.spider(s + 5).foe('rammer', s + 11, p.y).spider(s + 17).spikes(s + 20, s + 21, p.y - 1).foe('turret', s + 25, p.y - 1); p.clear = 11; p.finish();
  return p.done();
}

/** A short warm-up, then The Digger. The checkpoint is right outside its arena. */
function l10() {
  const k = new LevelKit(152, 26, { id: '1-10', stage: 1, level: 10, name: 'THE DIGGER', theme: 'ember', tension: 0.95, par: 70 });
  k.fill(0, 0, 3, 25).ground(4, 20, 18).roof(4, 20, 10, 1).spawn(7, 18).deco('lamp', 6, 11).deco('lamp', 15, 11).deco('gear', 11, 18);
  k.ground(21, 32, 18).roof(21, 75, 6, 2).foe('guard', 29, 18).crumble(34, 17).crumble(39, 16).coin(40, 12).ground(43, 52, 16).foe('rammer', 49, 16).plat(53, 15, 3, 7, 0, 4.8, 0).coin(59, 11);
  k.ground(64, 75, 18).coin(66, 14).cell(70, 17).foe('splitter', 73, 18).prop('crate', 68, 18).deco('lamp', 26, 6).deco('lamp', 47, 6).deco('lamp', 69, 6).deco('drill', 24, 18).deco('gear', 45, 16);
  // Corridor, then the arena: 30 tiles between two gates
  k.ground(76, 87, 18).fill(76, 0, 87, 12).deco('lamp', 80, 13).deco('warn', 85, 18).hint('boss', 79, 18);
  k.ground(88, 117, 18, 'M').fill(88, 0, 117, 4).plank(95, 97, 15).plank(108, 110, 15).coin(96, 11).coin(109, 11).cell(102, 12).plank(101, 104, 13).deco('lamp', 92, 5).deco('lamp', 102, 5).deco('lamp', 113, 5);
  for (const x of [91, 92, 114, 115]) k.prop('crate', x, 18); k.prop('crate', 91, 18, 1).prop('crate', 115, 18, 1).prop('barrel', 99, 18).prop('barrel', 106, 18);
  k.d.boss = { kind: 'digger', x0: 88 * 16, x1: 118 * 16, floor: 18 * 16, trigger: 92 * 16 };
  k.ground(118, 151, 18).fill(118, 0, 124, 12).roof(125, 151, 9, 1).exit(138, 18).fill(146, 0, 151, 25).deco('lamp', 121, 13).deco('lamp', 131, 9).deco('lamp', 142, 9).deco('fern', 128, 18).deco('fern', 134, 18).deco('fern', 143, 18);
  // Secret boxes: two on the way in, one as a reward past the arena
  k.plank(23, 25, 15).ledge(29, 12).ledge(46, 13).ledge(128, 15);
  k.check(81, 18);
  return k.done();
}
export const stage1 = [l1(), l2(), l3(), l4(), l5(), l6(), l7(), l8(), l9(), l10()];
