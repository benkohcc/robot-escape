import type { AudioCore } from './engine.ts';
import { rng } from '../art/px.ts';
const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);
export interface Mood { stage: number; level: number; tension: number; boss?: boolean; calm?: boolean }

/**
 * The ambient score, composed live. Each level number seeds its own key, chords and motif, and raises the
 * tension. During play, danger (nearby enemies, low health) fades in a heartbeat and a shaking high string.
 */
export class Music {
  mood: Mood | null = null; danger = 0;
  private bus: GainNode; private next = 0; private step = 0; private timer: ReturnType<typeof setInterval> | undefined;
  private drone: { stop(t: number): void } | null = null; private strings: GainNode | null = null;
  private r = rng(1); private root = 38; private motif: number[] = []; private chords: number[][] = []; private bass: number[] = []; private sm = 0;
  constructor(private a: AudioCore) { this.bus = a.ctx.createGain(); this.bus.connect(a.music); }

  start(m: Mood) {
    if (this.mood && this.mood.stage === m.stage && this.mood.level === m.level && this.mood.boss === m.boss && this.mood.calm === m.calm) return;
    const t = this.a.now; this.drone?.stop(t);
    const old = this.bus; old.gain.setTargetAtTime(0, t, 0.5); setTimeout(() => old.disconnect(), 3500);
    this.bus = this.a.ctx.createGain(); this.bus.gain.value = 0.0001; this.bus.gain.setTargetAtTime(1, t, m.boss ? 0.2 : 0.9); this.bus.connect(this.a.music);
    this.mood = m; this.danger = this.sm = 0; this.step = 0; this.next = t + 0.12;
    const r = this.r = rng(m.level * 97 + (m.boss ? 5 : 0) + (m.calm ? 9 : 0) + (m.stage - 1) * 1013), dry = m.stage === 2, ice = m.stage === 3, site = m.stage === 4, end = m.stage === 5;
    this.root = end ? [38, 38, 41, 41][m.level] ?? 41 : 36 + (site ? [0, 4, 2, 5, 1] : ice ? [3, 1, 6, 2, 0] : dry ? [4, 2, 5, 1, 3] : [2, 0, 5, 3, 1])[m.level % 5];
    // Phrygian darkens towards Locrian as the stage goes on; the title keeps a gentler minor
    // The desert leans on a raised third, which sounds hot and wrong at once
    // The ice keeps one note too close to home, so nothing ever settles
    // The launch site walks in whole steps, like a siren that never lands
    const scale = end ? (m.level < 3 ? [0, 2, 3, 7, 8] : [0, 2, 4, 7, 9]) : site && !m.calm ? (m.tension < 0.5 ? [0, 2, 3, 6, 8, 11] : [0, 1, 3, 6, 7, 11]) : ice && !m.calm ? (m.tension < 0.5 ? [0, 2, 3, 7, 8, 11] : [0, 1, 3, 6, 8, 11]) : dry && !m.calm ? (m.tension < 0.5 ? [0, 1, 4, 5, 7, 8, 10] : [0, 1, 4, 5, 6, 8, 11]) : m.calm ? [0, 2, 3, 7, 10] : m.tension < 0.4 ? [0, 1, 3, 7, 8, 10] : [0, 1, 3, 6, 7, 10];
    const deg = (i: number) => scale[((i % scale.length) + scale.length) % scale.length] + 12 * Math.floor(i / scale.length);
    let k = 2 + Math.floor(r() * 3); this.motif = Array.from({ length: 6 }, () => { const n = deg(k); k += Math.floor(r() * 5) - 2; k = Math.max(0, Math.min(9, k)); return n; });
    const move = [0, scale[1], 0, -2, scale[2], -4];
    this.chords = Array.from({ length: 4 }, (_, i) => { const b = i === 0 ? 0 : move[Math.floor(r() * move.length)]; const c = [b, b + 7, b + (r() < 0.5 ? 3 : 5) + 12]; if (r() < m.tension + 0.15) c.push(b + 13); if (m.tension > 0.35) c.push(b + 18); return c; });
    this.bass = Array.from({ length: 16 }, (_, i) => i % 4 === 0 ? 0 : r() < 0.25 + m.tension * 0.4 ? [0, 0, 12, 1, -2][Math.floor(r() * 5)] : -99);
    this.makeDrone(m);
    if (!this.timer) this.timer = setInterval(() => this.pump(), 60);
  }
  stop() { clearInterval(this.timer); this.timer = undefined; this.drone?.stop(this.a.now); this.drone = null; this.bus.gain.setTargetAtTime(0, this.a.now, 0.3); this.mood = null; }
  /** Quieter and muffled while the shop is open. */
  duck(on: boolean) { this.bus.gain.setTargetAtTime(on ? 0.4 : 1, this.a.now, 0.15); }

  private makeDrone(m: Mood) {
    const c = this.a.ctx, t = this.a.now, g = c.createGain(), f = c.createBiquadFilter(), lfo = c.createOscillator(), lg = c.createGain(), osc: OscillatorNode[] = [];
    f.type = 'lowpass'; f.Q.value = 3; f.frequency.value = 260 + m.tension * 240; lfo.frequency.value = 0.07 + m.tension * 0.09; lg.gain.value = 140; lfo.connect(lg).connect(f.frequency); lfo.start(t);
    const sat = c.createGain(); sat.gain.value = 0.5;
    for (const [n, d, v] of [[0, -6, 1], [0, 7, 1], [7, 3, 0.5], [12, -4, 0.55], ...(m.tension > 0.4 ? [[13, 0, 0.16 + m.tension * 0.14]] : [])]) { const o = c.createOscillator(), og = c.createGain(); o.type = 'sawtooth'; o.frequency.value = hz(this.root + n); o.detune.value = d; og.gain.value = v; o.connect(og).connect(f); o.start(t); osc.push(o); }
    f.connect(g); g.gain.value = 0.0001; g.gain.setTargetAtTime(m.boss ? 0.05 : 0.085, t, 1.2); g.connect(this.bus); const w = c.createGain(); w.gain.value = 0.3; g.connect(w).connect(this.a.wet);
    // Shaking high strings, silent until danger rises
    const s = c.createGain(), hp = c.createBiquadFilter(), tr = c.createOscillator(), tg = c.createGain(), sg = c.createGain(); hp.type = 'bandpass'; hp.frequency.value = 1500; hp.Q.value = 0.7; s.gain.value = 0; sg.gain.value = 0.5; tr.frequency.value = 8.5; tg.gain.value = 0.4; tr.connect(tg).connect(sg.gain); tr.start(t);
    for (const n of [36, 37, 42]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(this.root + n); o.connect(hp); o.start(t); osc.push(o); }
    hp.connect(sg).connect(s).connect(this.bus); const sw = c.createGain(); sw.gain.value = 0.5; s.connect(sw).connect(this.a.wet); this.strings = s;
    this.drone = { stop: (at: number) => { g.gain.cancelScheduledValues(at); g.gain.setTargetAtTime(0, at, 0.5); s.gain.setTargetAtTime(0, at, 0.3); for (const o of [...osc, lfo, tr]) o.stop(at + 3); } };
  }

  /** Plans notes slightly ahead of time, so timing stays steady even if a frame is slow. */
  pump(until = this.a.now + 0.25) {
    const m = this.mood; if (!m) return;
    if (this.next < this.a.now - 0.5) this.next = this.a.now + 0.05;
    while (this.next < until) {
      this.sm += (this.danger - this.sm) * 0.12;
      this.strings?.gain.setTargetAtTime(this.sm * 0.03 * (m.boss ? 0.5 : 1), this.next, 0.2);
      const beat = 60 / (m.boss ? 138 : m.calm ? 56 : 62 + m.tension * 44) / 4;
      m.stage === 5 ? this.endStep(this.next, this.step, beat, m) : m.boss ? this.bossStep(this.next, this.step, beat) : m.stage === 4 && !m.calm ? this.siteStep(this.next, this.step, beat, m) : m.stage === 3 && !m.calm ? this.iceStep(this.next, this.step, beat, m) : m.stage === 2 && !m.calm ? this.desertStep(this.next, this.step, beat, m) : this.caveStep(this.next, this.step, beat, m);
      this.next += beat; this.step++;
    }
  }
  private pad(t: number, notes: number[], len: number, vol: number, cut: number) { notes.forEach((n, i) => { for (const d of [-7, 6]) this.a.tone({ t, f: hz(this.root + 12 + n), len, a: len * 0.4, type: 'sawtooth', detune: d, vol: vol / notes.length, cut, bus: this.bus, send: 0.5, pan: (i % 2 ? 1 : -1) * 0.4 }); }); }
  private kick(t: number, vol: number) { this.a.tone({ t, f: 128, to: 44, len: 0.2, type: 'sine', vol, bus: this.bus }); this.a.tone({ t, f: 260, to: 90, len: 0.05, type: 'triangle', vol: vol * 0.4, bus: this.bus }); }

  private caveStep(t: number, i: number, b: number, m: Mood) {
    const r = this.r, x = m.tension, bar = i >> 4, s = i & 15, ch = this.chords[(bar >> 1) % 4];
    if (i % 32 === 0) this.pad(t, ch, b * 34, 0.16, 700 + x * 700);
    // Drips, with a second fainter drop as the echo
    if (r() < 0.05 + 0.02 * (1 - x)) { const f = hz(this.root + 48 + [0, 3, 7, 10, 12][Math.floor(r() * 5)]), pan = r() * 1.6 - 0.8; this.a.tone({ t, f: f * 0.7, to: f, len: 0.09, type: 'sine', vol: 0.05, bus: this.bus, send: 0.9, pan }); this.a.tone({ t: t + b * 3, f: f * 0.7, to: f, len: 0.08, type: 'sine', vol: 0.02, bus: this.bus, send: 0.9, pan: -pan }); }
    // Motif: sparse at first, then more often and with a clashing shadow
    if (bar % (x > 0.45 ? 2 : 4) >= (x > 0.45 ? 1 : 2) && s % 3 === 0 && s / 3 < this.motif.length) { const n = this.root + 36 + this.motif[(s / 3 + bar) % 6]; if (r() < 0.8) { this.a.tone({ t, f: hz(n), len: b * 5, vol: 0.026, cut: 2300, bus: this.bus, send: 0.7, pan: 0.25 }); this.a.tone({ t: t + b * 3, f: hz(n), len: b * 4, vol: 0.011, cut: 1500, bus: this.bus, send: 0.7, pan: -0.45 }); if (x > 0.4 && r() < 0.4) this.a.tone({ t, f: hz(n + 1), len: b * 4, type: 'triangle', vol: 0.02, bus: this.bus, send: 0.8 }); } }
    // Pulse: enters by the second quarter of the stage
    if (!m.calm && (x > 0.2 || bar > 7)) { const n = this.bass[s]; if (n > -90) this.a.tone({ t, f: hz(this.root + n + (ch[0] ?? 0)), len: b * 1.6, type: 'sawtooth', vol: 0.05 + x * 0.05, cut: 500 + x * 700, cutTo: 160, q: 4, bus: this.bus }); if (x > 0.35 && s % 4 === 2) this.a.hiss({ t, len: 0.03, vol: 0.02 + x * 0.015, f: 6500, type: 'highpass', bus: this.bus, pan: s % 8 ? 0.3 : -0.3 }); }
    // Far-off metal
    if (s === 0 && r() < 0.22 + x * 0.25) { const f = 180 + r() * 260, pan = r() * 1.6 - 0.8, at = t + r() * b * 8; for (const [k, v] of [[1, 0.04], [2.76, 0.026], [5.4, 0.012]]) this.a.tone({ t: at, f: f * k, len: 1.6 / k + 0.3, type: 'sine', vol: v, bus: this.bus, send: 1, pan }); this.a.hiss({ t: at, len: 0.12, vol: 0.03, f: 1800, q: 3, bus: this.bus, send: 0.9, pan }); }
    // Heartbeat under danger
    if (!m.calm && this.sm > 0.08 && (s % 8 === 0 || s % 8 === 2)) this.kick(t, (s % 8 ? 0.2 : 0.3) * this.sm);
  }
  /** The desert: wind that never rests, a plucked wire, loose metal and a limping drum. */
  private desertStep(t: number, i: number, b: number, m: Mood) {
    const r = this.r, x = m.tension, bar = i >> 4, s = i & 15, ch = this.chords[(bar >> 1) % 4], root = this.root;
    if (i % 32 === 0) { this.pad(t, [ch[0], ch[1], ch[0] + 13, ...(x > 0.45 ? [ch[0] + 18] : [])], b * 33, 0.11, 520 + x * 600); }
    // Two winds, one low and one whistling, swell at different times
    if (i % 24 === 0) this.a.hiss({ t, len: b * 30, a: b * 13, vol: 0.05 + x * 0.035, f: 320 + r() * 260, to: 700 + r() * 500, q: 1.6, bus: this.bus, pan: r() * 1.2 - 0.6 });
    if (i % 40 === 12) this.a.hiss({ t, len: b * 22, a: b * 10, vol: 0.02 + x * 0.016, f: 1500 + r() * 500, to: 2300 + r() * 900, q: 14, bus: this.bus, send: 0.5, pan: r() * 1.6 - 0.8 });
    // A plucked wire plays the motif and bends out of tune
    if (bar % 4 >= (x > 0.4 ? 1 : 2) && [0, 3, 6, 10, 12, 14].includes(s) && r() < 0.62 + x * 0.25) { const n = root + 24 + this.motif[(i * 5 + bar) % 6], f = hz(n); this.a.tone({ t, f, to: f * (r() < 0.3 ? 0.965 : 1.003), len: b * 4.5, type: 'sawtooth', vol: 0.05, cut: 2600, cutTo: 420, q: 5, bus: this.bus, send: 0.45, pan: -0.25 }); this.a.tone({ t: t + b * 3, f, len: b * 3, type: 'triangle', vol: 0.014, bus: this.bus, send: 0.8, pan: 0.5 }); }
    // Limping drum, 3+3+2
    if (x > 0.15 || bar > 7) { const hit = [0, 6, 12].includes(s); if (hit) this.a.tone({ t, f: s ? 96 : 78, to: 48, len: 0.26, type: 'sine', vol: 0.16 + x * 0.1, bus: this.bus, send: 0.15 }); if (x > 0.3 && [3, 9, 14].includes(s)) this.a.hiss({ t, len: 0.045, vol: 0.03 + x * 0.025, f: 3200, q: 2, bus: this.bus, pan: s === 9 ? 0.4 : -0.4 }); const n = this.bass[s]; if (x > 0.35 && n > -90 && !hit) this.a.tone({ t, f: hz(root + n), len: b * 1.4, type: 'sawtooth', vol: 0.04 + x * 0.04, cut: 480 + x * 600, cutTo: 150, q: 5, bus: this.bus }); }
    // Rusty sheet metal: groans, and now and then a loose panel bangs
    if (s === 4 && r() < 0.16 + x * 0.22) { const f = 150 + r() * 130, pan = r() * 1.6 - 0.8, up = r() < 0.5; for (const [k, v] of [[1, 0.03], [1.51, 0.022], [2.63, 0.012]]) this.a.tone({ t, f: f * k, to: f * k * (up ? 1.22 : 0.8), len: b * 7, a: b * 2.5, type: 'sawtooth', vol: v, cut: 1300, q: 7, bus: this.bus, send: 0.9, pan }); }
    if (s === 11 && r() < 0.1 + x * 0.15) for (const k of [0, 1, 2]) this.a.hiss({ t: t + k * b * 0.7, len: 0.09, vol: 0.05 / (k + 1), f: 900 + r() * 500, q: 5, bus: this.bus, send: 0.9, pan: 0.6 });
    if (this.sm > 0.08 && (s % 8 === 0 || s % 8 === 2)) this.kick(t, (s % 8 ? 0.2 : 0.3) * this.sm);
  }
  /** One struck piece of glass: a pure note under partials that don't quite fit it. */
  private glass(t: number, f: number, vol: number, pan: number, len = 1.8) { for (const [k, v, l] of [[1, 1, 1], [2.756, 0.42, 0.55], [5.404, 0.18, 0.28], [8.93, 0.07, 0.15]]) this.a.tone({ t, f: f * k, len: len * l, type: 'sine', vol: vol * v, bus: this.bus, send: 0.8, pan }); }
  /** The ice: struck glass, bowed rims that beat against each other, ticks like cooling metal and a lake that groans. */
  private iceStep(t: number, i: number, b: number, m: Mood) {
    const r = this.r, x = m.tension, bar = i >> 4, s = i & 15, ch = this.chords[(bar >> 1) % 4], root = this.root;
    if (i % 32 === 0) {
      this.pad(t, [ch[0], ch[1], ...(x > 0.45 ? [ch[0] + 11] : [])], b * 33, 0.075, 420 + x * 420);
      // A wet finger on two glasses, tuned a hair apart
      for (const [n, d, pan] of [[36, 0, -0.5], [36, 9 + x * 14, 0.5], [43 + (x > 0.5 ? 1 : 0), 4, 0]]) this.a.tone({ t: t + b * 4, f: hz(root + n + ch[0]), detune: d, len: b * 26, a: b * 11, type: 'sine', vol: 0.02 + x * 0.008, bus: this.bus, send: 0.7, pan });
    }
    // The motif in glass, with a fainter answer a fifth of a bar later
    if (bar % 4 >= (x > 0.4 ? 1 : 2) && [0, 5, 7, 10, 13].includes(s) && r() < 0.58 + x * 0.25) { const f = hz(root + 48 + this.motif[(i * 3 + bar) % 6]), pan = s % 2 ? 0.45 : -0.45; this.glass(t, f, 0.034, pan); this.glass(t + b * 3, f * (x > 0.55 ? 1.0595 : 1), 0.012, -pan, 1.2); }
    // Brittle ticks, in bunches
    if (r() < 0.05 + x * 0.06) { const n = 2 + Math.floor(r() * 4), pan = r() * 1.6 - 0.8, f = 4200 + r() * 3800; for (let k = 0; k < n; k++) this.a.hiss({ t: t + k * b * (0.18 + r() * 0.2), len: 0.014, vol: 0.05, f: f * (1 - k * 0.06), q: 6, bus: this.bus, send: 0.35, pan }); }
    // A slow heavy pulse in fives, so it never lines up with the bar
    if (x > 0.15 || bar > 7) { if (i % 10 === 0) this.a.tone({ t, f: 74, to: 41, len: 0.42, type: 'sine', vol: 0.15 + x * 0.1, bus: this.bus, send: 0.2 }); if (x > 0.3 && i % 5 === 3) this.a.hiss({ t, len: 0.03, vol: 0.022 + x * 0.02, f: 8200, type: 'highpass', bus: this.bus, pan: i % 2 ? 0.35 : -0.35 }); const n = this.bass[s]; if (x > 0.4 && n > -90) this.a.tone({ t, f: hz(root + n + ch[0]), len: b * 1.5, type: 'triangle', vol: 0.05 + x * 0.05, cut: 700, bus: this.bus }); }
    // Far below, the ice sheet moves
    if (s === 6 && r() < 0.14 + x * 0.2) { const f = 118 + r() * 60, pan = r() * 1.4 - 0.7; for (const [k, v] of [[1, 0.055], [1.49, 0.03], [2.24, 0.014]]) this.a.tone({ t, f: f * k * 1.7, to: f * k * 0.6, len: b * 9, a: b * 0.5, type: 'sine', vol: v, bus: this.bus, send: 1, pan }); this.a.hiss({ t, len: 0.05, vol: 0.06, f: 2400, q: 1.4, bus: this.bus, send: 0.9, pan }); }
    // Thin wind
    if (i % 48 === 20) this.a.hiss({ t, len: b * 26, a: b * 12, vol: 0.014 + x * 0.012, f: 2400 + r() * 700, to: 3200 + r() * 900, q: 9, bus: this.bus, send: 0.4, pan: r() * 1.4 - 0.7 });
    if (this.sm > 0.08 && (s % 8 === 0 || s % 8 === 2)) this.kick(t, (s % 8 ? 0.2 : 0.3) * this.sm);
  }
  /** Two falling tones from a speaker a long way off. */
  private klaxon(t: number, b: number, vol: number) { for (const [k, f] of [[0, 466], [4, 349], [8, 466], [12, 349]]) { this.a.tone({ t: t + k * b, f, to: f * 0.98, len: b * 3.6, a: 0.03, vol, cut: 1100, q: 2, bus: this.bus, send: 1, pan: 0.55 }); this.a.tone({ t: t + (k + 1.5) * b, f, len: b * 3, a: 0.05, vol: vol * 0.3, cut: 700, bus: this.bus, send: 1, pan: -0.6 }); } }
  /** The launch site: an engine turning over underground, alarms, clipped voices on a radio and a clock. */
  private siteStep(t: number, i: number, b: number, m: Mood) {
    const r = this.r, x = m.tension, bar = i >> 4, s = i & 15, ch = this.chords[(bar >> 1) % 4], root = this.root;
    if (i % 32 === 0) this.pad(t, [ch[0], ch[1], ...(x > 0.3 ? [ch[0] + 14] : []), ...(x > 0.6 ? [ch[0] + 18] : [])], b * 33, 0.1, 460 + x * 700);
    // The engine: a throb whose tone opens and closes over eight bars
    const wide = 0.5 + 0.5 * Math.sin(i / 128 * Math.PI * 2); if (s % 2 === 0) this.a.tone({ t, f: hz(root - 12 + (s === 14 && bar % 2 ? 1 : 0)), len: b * 1.7, type: 'sawtooth', vol: (s % 4 ? 0.075 : 0.13) + x * 0.05, cut: 170 + wide * (260 + x * 620), cutTo: 110, q: 5, bus: this.bus });
    if (x > 0.25 || bar > 7) { if (s % 8 === 0) this.a.tone({ t, f: 84, to: 40, len: 0.32, type: 'sine', vol: 0.15 + x * 0.12, bus: this.bus, send: 0.15 }); if (s % 4 === 2) this.a.hiss({ t, len: 0.035, vol: 0.018 + x * 0.022, f: 5200, q: 2, bus: this.bus, pan: s % 8 === 2 ? -0.35 : 0.35 }); }
    if (s === 0 && bar % (x > 0.6 ? 4 : 8) === (x > 0.6 ? 2 : 5)) this.klaxon(t, b, 0.016 + x * 0.014);
    // The motif, on something between a horn and a warning light
    if (bar % 4 >= (x > 0.4 ? 1 : 2) && [0, 6, 10].includes(s) && r() < 0.6 + x * 0.25) { const f = hz(root + 24 + this.motif[(i * 3 + bar) % 6]); this.a.tone({ t, f, len: b * 5.5, a: b * 0.6, type: 'sawtooth', vol: 0.045, cut: 900 + x * 900, q: 3, bus: this.bus, send: 0.6, pan: -0.3 }); this.a.tone({ t: t + b * 3, f: f * 2, len: b * 2, type: 'triangle', vol: 0.012, bus: this.bus, send: 0.9, pan: 0.5 }); }
    if (s === 9 && r() < 0.16 + x * 0.12) { const pan = r() * 1.6 - 0.8; for (let k = 0, at = t; k < 7; k++) { const len = 0.03 + r() * 0.09; this.a.hiss({ t: at, len, vol: 0.045, f: 1500 + r() * 900, q: 5, bus: this.bus, send: 0.4, pan }); at += len + 0.02 + r() * 0.05; } this.a.tone({ t: t + 0.95, f: 1950, len: 0.07, type: 'sine', vol: 0.02, bus: this.bus, send: 0.5, pan }); }
    // Late in the stage a clock joins in, twice as fast at the very end
    if (x > 0.5 && s % (x > 0.8 ? 2 : 4) === 0) this.a.tone({ t, f: s % 8 ? 1568 : 2093, len: 0.03, vol: 0.016 + x * 0.01, cut: 4200, bus: this.bus, send: 0.2, pan: 0.2 });
    if (this.sm > 0.08 && (s % 8 === 0 || s % 8 === 2)) this.kick(t, (s % 8 ? 0.2 : 0.3) * this.sm);
  }
  /** The ending. 1: the countdown. 2: alone in the dark. 3: home, and the first chord in the whole game that rests. */
  private endStep(t: number, i: number, b: number, m: Mood) {
    const r = this.r, bar = i >> 4, s = i & 15, root = this.root;
    if (m.level === 1) { if (i % 32 === 0) this.pad(t, [0, 7, 13, 18], b * 34, 0.13, 900); if (s % 2 === 0) this.a.tone({ t, f: hz(root - 12), len: b * 1.7, type: 'sawtooth', vol: 0.12, cut: 220 + Math.min(900, i * 14), cutTo: 120, q: 5, bus: this.bus }); if (s % 4 === 0) this.kick(t, 0.2); if (s === 0 && bar % 2 === 1) this.klaxon(t, b, 0.022); return; }
    if (m.level === 2) {
      if (i % 48 === 0) this.pad(t, [[0, 7, 14], [-4, 3, 15], [-2, 5, 13]][(i / 48) % 3], b * 50, 0.085, 520);
      if ([0, 7, 22, 31].includes(i % 48) && r() < 0.85) this.glass(t, hz(root + 48 + [0, 3, 7, 14, 8][Math.floor(r() * 5)]), 0.026, r() * 1.4 - 0.7, 2.4); if (i % 48 === 40) this.a.tone({ t, f: hz(root + 36), to: hz(root + 35), len: b * 9, a: b * 3, type: 'sine', vol: 0.02, bus: this.bus, send: 1 }); return;
    }
    const CH = [[0, 7, 14, 16], [5, 12, 16, 21], [9, 16, 19, 24], [7, 14, 17, 23]], c = CH[[0, 1, 0, 3, 2, 1, 3, 0][bar % 8]];
    if (s === 0) { this.pad(t, c, b * 18, 0.17, 1500); this.a.tone({ t, f: hz(root + c[0] - (c[0] > 6 ? 12 : 0)), len: b * 15, a: 0.05, type: 'triangle', vol: 0.12, bus: this.bus }); }
    if (s % 2 === 0) { const n = c[[0, 1, 2, 3, 2, 1, 3, 2][s / 2]] + 24, f = hz(root + n); this.a.tone({ t, f, len: b * 5, type: 'triangle', vol: s % 4 ? 0.028 : 0.042, bus: this.bus, send: 0.6, pan: s % 4 ? 0.3 : -0.3 }); }
    // A small tune, once the chords have settled
    if (bar >= 2) { const tune: Record<number, number> = [{ 0: 28, 6: 31, 8: 33 }, { 0: 31, 8: 28 }, { 0: 28, 6: 26, 8: 24 }, { 0: 26, 10: 23 }][bar % 4] as Record<number, number>; const n = tune[s]; if (n !== undefined) { this.a.tone({ t, f: hz(root + n), len: b * 7, a: 0.02, vol: 0.03, cut: 2200, bus: this.bus, send: 0.6 }); this.a.tone({ t, f: hz(root + n + 12), len: b * 5, type: 'sine', vol: 0.022, bus: this.bus, send: 0.8 }); } }
  }
  private bossStep(t: number, i: number, b: number) {
    const s = i & 15, bar = i >> 4, r = this.r, lift = bar % 8 >= 4, root = this.root + [0, 0, 1, -2][(bar >> 1) % 4];
    if (s % 4 === 0 || (lift && s === 14)) this.kick(t, 0.34);
    if (s % 8 === 4) { this.a.hiss({ t, len: 0.16, vol: 0.13, f: 1700, q: 0.7, bus: this.bus, send: 0.2 }); this.a.tone({ t, f: 210, to: 120, len: 0.09, type: 'triangle', vol: 0.12, bus: this.bus }); }
    this.a.hiss({ t, len: s % 4 === 2 ? 0.07 : 0.025, vol: s % 2 ? 0.018 : 0.034, f: 7500, type: 'highpass', bus: this.bus, pan: s % 4 ? 0.25 : -0.25 });
    const king = this.mood?.stage === 2, ice = this.mood?.stage === 3, last = this.mood?.stage === 4, pat = last ? [0, 0, 12, 0, 0, 1, 0, 12, 0, 0, 13, 0, 6, 7, 6, 1] : ice ? [0, 0, 12, 0, 0, 11, 0, 12, 0, 0, 8, 0, 6, 0, 11, 1] : king ? [0, 12, 0, 0, 13, 0, 0, 12, 0, 0, 4, 0, 1, 1, 0, 6] : [0, 0, 12, 0, 1, 0, 12, 0, 0, 0, 12, 3, 1, 0, 6, 1];
    // Against the Magnet King, an anvil rings on the off-beats
    // The Gatekeeper gets both of those by turns, over an alarm and a clock
    if (last) { if (bar % 4 === 1 && [3, 6, 11, 14].includes(s)) for (const [k, v] of [[1, 0.03], [2.76, 0.02]]) this.a.tone({ t, f: (s % 2 ? 392 : 523) * k, len: 0.2 / k + 0.05, type: 'sine', vol: v, bus: this.bus, send: 0.3, pan: 0.4 }); if (bar % 4 === 2 && s % 3 === 2) this.glass(t, hz(root + 48 + [12, 11, 7, 6, 1][(s + bar) % 5]), 0.024, -0.4, 0.7); if (s === 0 && bar % 4 === 3) this.klaxon(t, b, 0.03); if (s % 2 === 0) this.a.tone({ t, f: s % 8 ? 1568 : 2093, len: 0.025, vol: 0.02, cut: 4500, bus: this.bus, pan: 0.2 }); }
    if (king && [3, 6, 11, 14].includes(s)) for (const [k, v] of [[1, 0.03], [2.76, 0.02], [5.4, 0.008]]) this.a.tone({ t, f: (s % 2 ? 392 : 523) * k, len: 0.22 / k + 0.05, type: 'sine', vol: v, bus: this.bus, send: 0.3, pan: s % 2 ? 0.45 : -0.45 });
    // Against the Frost Warden, glass runs down in broken chords
    if (ice && (s % 3 === 2 || (lift && s % 3 === 0))) this.glass(t, hz(root + 48 + [12, 11, 8, 6, 3, 1][(s + bar) % 6]), 0.026, s % 2 ? 0.5 : -0.5, 0.7);
    this.a.tone({ t, f: hz(root + pat[s]), len: b * 1.3, type: 'sawtooth', vol: 0.13, cut: 420 + 900 * (0.5 + 0.5 * Math.sin(i * 0.05)), cutTo: 180, q: 5, bus: this.bus });
    if (s === 0 && bar % 2 === 0) this.pad(t, [0, 7, 13, 18].map(n => n + root - this.root), b * 30, 0.17, 1500);
    if (lift && s % 2 === 0) this.a.tone({ t, f: hz(root + 36 + this.motif[(s / 2 + bar) % 6]), len: b * 1.8, vol: 0.036, cut: 3200, bus: this.bus, send: 0.35, pan: s % 4 ? 0.35 : -0.35 });
    if (s === 12 && r() < 0.6) this.a.tone({ t, f: hz(root + 25), to: hz(root + 24), len: b * 5, type: 'sawtooth', vol: 0.05, cut: 2000, bus: this.bus, send: 0.5 });
  }
}
