/**
 * Measures how forgiving each level is. It follows the recorded solution, and every 0.4 seconds it lets clumsy players take over
 * for 1.5 seconds: the same presses, but each one early or late by up to a fifth of a second. Counting how often they are hurt or
 * fall gives a danger score that can be compared between levels. It is a yardstick, not a prediction of how often a person fails.
 * Usage: npx tsx tools/difficulty.ts 2-5 [-v]
 */
import { readFileSync } from 'node:fs';
import { World } from '../src/sim/world.ts';
import { BASE_LOADOUT, type LevelData } from '../src/sim/types.ts';
import { rng } from '../src/art/px.ts';
const id = process.argv[2], show = process.argv.includes('-v'), url = (p: string) => new URL(p, import.meta.url);
const level = JSON.parse(readFileSync(url(`../src/levels/${id}.json`), 'utf8')) as LevelData, run = JSON.parse(readFileSync(url(`../tests/runs/${id}.json`), 'utf8')) as { chunk: number; inputs: number[] };
const steps = run.inputs.flatMap(a => Array(run.chunk).fill(a) as number[]), main = new World(level, { ...BASE_LOADOUT }, [], false, true), test = new World(level, { ...BASE_LOADOUT }, [], false, true);
const r = rng(7), gauss = () => (r() + r() + r() - 1.5) / 1.5, CREW = 10, LOOK = 180, spots: Record<string, number> = {}; let hurt = 0, fell = 0, tries = 0, lost = 0, was = 5;
for (let i = 0; i < steps.length && main.s.status === 'play'; i++) {
  if (i % 48 === 0) {
    const from = main.snapshot();
    for (let c = 0; c < CREW; c++) {
      test.restore(from); test.s.p.hp = 5; const shift = [1, 2, 4].map(() => Math.round(gauss() * 24)); let hit = 0;
      for (let k = 0; k < LOOK && test.s.status === 'play'; k++) {
        if (k % 60 === 59) for (let b = 0; b < 3; b++) shift[b] = Math.round(gauss() * 24);
        let a = 8; for (let b = 0; b < 3; b++) a |= (steps[Math.max(i, Math.min(steps.length - 1, i + k - shift[b]))] ?? 0) & (1 << b);
        const hp = test.s.p.hp; test.step(a); if (test.s.p.hp < hp) hit += hp - test.s.p.hp;
      }
      tries++; if (test.s.status === 'dead') { fell++; hit = 0; } hurt += hit;
      if (hit || test.s.status === 'dead') { const at = level.climb ? `y${Math.floor(from.p.y / 256) * 16}` : `x${Math.floor(from.p.x / 256) * 16}`; spots[at] = (spots[at] ?? 0) + (test.s.status === 'dead' ? 2 : hit); }
    }
  }
  main.step(steps[i]); if (main.s.p.hp < was) lost += was - main.s.p.hp; was = main.s.p.hp;
}
const secs = main.time, top = Object.entries(spots).sort((a, b) => b[1] - a[1]).slice(0, show ? 12 : 3).map(([k, v]) => `${k}:${v}`).join(' ');
console.log([id.padEnd(5), `score ${((hurt + 2 * fell) / tries * 100).toFixed(0).padStart(3)}`, `hits ${(hurt / tries * 100).toFixed(0).padStart(3)}`, `falls ${(fell / tries * 100).toFixed(0).padStart(3)}`, `time ${secs.toFixed(0).padStart(3)}`, `target ${level.par} (${(level.par / secs).toFixed(2)}x)`, `robots ${level.enemies.length}`, `cells ${level.cells.length}`, `lost ${lost}`, `worst ${top}`].join('  '));
