import { IN } from '../sim/constants.ts';
export type Menu = 'up' | 'down' | 'left' | 'right' | 'ok' | 'back' | 'shop' | 'pause';
const PLAY: Record<string, number> = { ArrowLeft: IN.LEFT, KeyA: IN.LEFT, ArrowRight: IN.RIGHT, KeyD: IN.RIGHT, Space: IN.JUMP, ArrowUp: IN.JUMP, KeyW: IN.JUMP, KeyX: IN.FIRE, KeyJ: IN.FIRE, KeyC: IN.STRIKE, KeyK: IN.STRIKE, ShiftLeft: IN.DASH, ShiftRight: IN.DASH };
const MENU: Record<string, Menu> = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Enter: 'ok', Space: 'ok', KeyX: 'ok', KeyJ: 'ok', Escape: 'pause', KeyP: 'pause', Tab: 'shop' };
const PAD_PLAY: [number, number][] = [[0, IN.JUMP], [2, IN.FIRE], [1, IN.DASH], [3, IN.STRIKE], [14, IN.LEFT], [15, IN.RIGHT]];
const PAD_MENU: [number, Menu][] = [[12, 'up'], [13, 'down'], [14, 'left'], [15, 'right'], [0, 'ok'], [1, 'back'], [9, 'shop'], [8, 'pause']];

/** Keyboard, gamepad and touch, combined into one set of actions. */
export class Input {
  touch = 0; device: 'keys' | 'touch' | 'pad' = matchMedia('(pointer: coarse)').matches ? 'touch' : 'keys';
  onDevice: () => void = () => {}; onAny: () => void = () => {};
  private keys = new Set<string>(); private latch = 0; private queue: Menu[] = []; private padWas = new Set<number>(); private stick = 0;
  constructor() {
    addEventListener('keydown', e => {
      if (document.querySelector('dialog[open]')) return;
      if (e.code in PLAY || e.code in MENU) { if (!e.metaKey && !e.ctrlKey && !e.altKey) e.preventDefault(); }
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      this.use('keys'); this.onAny(); this.keys.add(e.code); this.latch |= PLAY[e.code] ?? 0; const m = MENU[e.code]; if (m) this.queue.push(m);
    });
    addEventListener('keyup', e => this.keys.delete(e.code));
    addEventListener('blur', () => this.clear());
    addEventListener('pointerdown', e => { if (e.pointerType === 'touch') this.use('touch'); this.onAny(); }, true);
    addEventListener('pointerup', () => this.onAny(), true); // iPhone only allows sound once the finger lifts
  }
  use(d: Input['device']) { if (d !== this.device) { this.device = d; this.onDevice(); } }
  clear() { this.keys.clear(); this.latch = 0; this.queue = []; this.touch = 0; }
  press(bit: number) { this.latch |= bit; }
  take(): Menu | undefined { return this.queue.shift(); }
  flush() { this.queue = []; this.latch = 0; }
  poll() {
    const p = navigator.getGamepads?.().find(g => g?.connected); if (!p) return;
    const on = new Set<number>(); p.buttons.forEach((b, i) => { if (b.pressed) on.add(i); });
    const x = p.axes[0] ?? 0, y = p.axes[1] ?? 0; this.stick = x < -0.35 ? IN.LEFT : x > 0.35 ? IN.RIGHT : 0;
    if (x < -0.6) on.add(14); if (x > 0.6) on.add(15); if (y < -0.6) on.add(12); if (y > 0.6) on.add(13);
    for (const [b, m] of PAD_MENU) if (on.has(b) && !this.padWas.has(b)) { this.queue.push(m); this.use('pad'); this.onAny(); }
    for (const [b, k] of PAD_PLAY) if (on.has(b) && !this.padWas.has(b)) this.latch |= k;
    this.padWas = on;
  }
  /** Current actions. A press shorter than one frame still counts. */
  bits() {
    let n = this.touch | this.latch | this.stick; this.latch = 0;
    for (const k of this.keys) n |= PLAY[k] ?? 0; for (const [b, k] of PAD_PLAY) if (this.padWas.has(b)) n |= k; return n;
  }
}
