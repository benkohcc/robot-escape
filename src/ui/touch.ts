import { IN } from '../sim/constants.ts';
import type { Input } from './input.ts';
const svg = (d: string) => `<svg viewBox="0 0 12 12"><path d="${d}"/></svg>`;
const ICON = { left: svg('M8 1v10H7V10H6V9H5V8H4V7H3V5H4V4H5V3H6V2H7V1z'), right: svg('M4 1v10h1v-1h1V9h1V8h1V7h1V5H8V4H7V3H6V2H5V1z'), jump: svg('M5 1h2v1h1v1h1v1h1v1h1v2H8v4H4V7H1V5h1V4h1V3h1V2h1z'), fire: svg('M4 2h4v1h1v1h1v4H9v1H8v1H4V9H3V8H2V4h1V3h1zM0 5h1v2H0zM11 5h1v2h-1z'), strike: svg('M4 0h4v7H4zM1 9h2V8h6v1h2v2H9v1H3v-1H1z'), dash: svg('M1 2h2v1h1v1h1v1h1v2H5v1H4v1H3v1H1V9h1V8h1V7h1V5H3V4H2V3H1zM6 2h2v1h1v1h1v1h1v2h-1v1H9v1H8v1H6V9h1V8h1V7h1V5H8V4H7V3H6z') };

/** On-screen controls. The left pad follows a sliding thumb, so there is no need to lift it to turn. */
export class TouchPad {
  private el = document.getElementById('touch')!; private dash: HTMLElement; private strike: HTMLElement;
  constructor(private input: Input) {
    this.el.innerHTML = `<div class="pad"><div class="key">${ICON.left}</div><div class="key">${ICON.right}</div></div><div class="key fire" aria-label="Fire">${ICON.fire}</div><div class="key jump" aria-label="Jump">${ICON.jump}</div><div class="key dash" aria-label="Dash" hidden>${ICON.dash}</div><div class="key strike" aria-label="Orbital strike" hidden>${ICON.strike}</div>`;
    const pad = this.el.querySelector<HTMLElement>('.pad')!, [l, r] = [...pad.children] as HTMLElement[];
    this.dash = this.el.querySelector<HTMLElement>('.dash')!; this.strike = this.el.querySelector<HTMLElement>('.strike')!;
    const steer = (e: TouchEvent) => {
      e.preventDefault(); let bits = 0; const b = pad.getBoundingClientRect();
      for (const t of e.targetTouches) bits = t.clientX < b.left + b.width / 2 ? IN.LEFT : IN.RIGHT;
      input.touch = input.touch & ~(IN.LEFT | IN.RIGHT) | bits; l.classList.toggle('on', bits === IN.LEFT); r.classList.toggle('on', bits === IN.RIGHT);
    };
    for (const k of ['touchstart', 'touchmove', 'touchend', 'touchcancel'] as const) pad.addEventListener(k, steer, { passive: false });
    for (const [c, bit] of [['fire', IN.FIRE], ['jump', IN.JUMP], ['dash', IN.DASH], ['strike', IN.STRIKE]] as const) {
      const b = this.el.querySelector<HTMLElement>('.' + c)!;
      const set = (on: boolean) => (e: TouchEvent) => { e.preventDefault(); if (!on && e.targetTouches.length) return; if (on) { input.touch |= bit; input.press(bit); } else input.touch &= ~bit; b.classList.toggle('on', on); };
      b.addEventListener('touchstart', set(true), { passive: false }); b.addEventListener('touchend', set(false), { passive: false }); b.addEventListener('touchcancel', set(false), { passive: false });
    }
  }
  /** Dims the strike button while it recharges. */
  charge(ready: boolean) { this.strike.classList.toggle('wait', !ready); }
  show(on: boolean, dash: boolean, strike = false) {
    const v = on && this.input.device === 'touch'; this.dash.hidden = !dash; this.dash.style.display = dash ? '' : 'none'; this.strike.hidden = !strike; this.strike.style.display = strike ? '' : 'none';
    if (this.el.hidden === v) { this.el.hidden = !v; this.input.touch = 0; this.el.querySelectorAll('.on').forEach(e => e.classList.remove('on')); }
  }
}
