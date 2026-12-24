import test from 'node:test';
import assert from 'node:assert/strict';
import { clean, ENDING, ITEMS, LEVELS, PLAYABLE, Save } from '../src/save.ts';
const five = [true, true, true, true, true];
test('progress from the 3-level demo carries over to the matching levels', () => {
  const d = clean({ v: 1, coins: { '1-1': five, '1-10': [true, false, true, false, false], '1-20': [false, true, false, false, false] }, owned: ['rapid1', 'moss'], skin: 'moss', best: { '1-1': { time: 50 }, '1-10': { time: 90 } }, open: 2, set: { music: 3, sfx: 4, shake: false } })!;
  assert.deepEqual(d.coins['1-1'], five); assert.equal(d.coins['1-7'].filter(Boolean).length, 2); assert.equal(d.coins['1-10'].filter(Boolean).length, 1);
  assert.equal(d.open, 7); assert.deepEqual(d.owned, ['rapid1', 'moss']); assert.equal(d.skin, 'moss'); assert.equal(d.set.music, 3); assert.deepEqual(d.best, {});
});
test('a new save loads back unchanged, and nonsense is refused', () => {
  const d = clean({ v: 2, coins: { '1-10': five }, owned: ['hover'], skin: 'scrap', best: { '1-10': { time: 60, clean: true, fast: false } }, open: 9 })!;
  assert.deepEqual(clean(JSON.parse(JSON.stringify(d))), d); for (const x of [null, 5, {}, { v: 9 }]) assert.equal(clean(x), null);
});
test('beating the Stage 1 boss opens Stage 2, also for players who beat it before Stage 2 existed', () => {
  const d = clean({ v: 2, best: { '1-10': { time: 60 } }, open: 9 })!; assert.equal(LEVELS[d.open], '2-1'); assert.equal(clean({ v: 2, best: {}, open: 9 })!.open, 9);
  const s = new Save(); s.finish('1-10', 80, false, 90); assert.equal(LEVELS[s.d.open], '2-1'); s.finish('2-10', 80, false, 90); assert.equal(LEVELS[s.d.open], '3-1'); s.finish('3-10', 80, false, 90); assert.equal(LEVELS[s.d.open], '4-1');
  assert.equal(LEVELS[clean({ v: 2, best: { '2-10': { time: 60 } }, open: 19 })!.open], '3-1');
  assert.equal(LEVELS[clean({ v: 2, best: { '3-10': { time: 60 } }, open: 29 })!.open], '4-1');
});
test('beating the final boss opens the ending, which has nothing to collect', () => {
  const s = new Save(); s.finish('4-9', 150, false, 180); assert.equal(LEVELS[s.d.open], ENDING); assert.equal(PLAYABLE.length, 39); assert.ok(!PLAYABLE.includes(ENDING)); assert.equal(LEVELS.at(-1), ENDING);
});
test('second-tier upgrades need the first', () => { const s = new Save(); s.d.coins = { '1-1': [...five], '1-2': [...five], '1-3': [...five] }; assert.equal(s.buy('hp2'), false); assert.ok(s.buy('hp1')); assert.ok(s.buy('hp2')); assert.equal(s.loadout().health, 2); });
test('everything in the shop works, and the coins in the game are enough to buy it all', () => {
  assert.ok(ITEMS.every(i => i.live)); const all = ITEMS.filter(i => i.group !== 'SECRET').reduce((n, i) => n + i.price, 0); assert.ok(all <= PLAYABLE.length * 5 && all > PLAYABLE.length * 5 - 10, `${all}`);
});
