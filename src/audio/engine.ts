/** Shared Web Audio setup: one limiter, a music bus and an effects bus, and a cave-like reverb. */
export class AudioCore {
  ctx: BaseAudioContext; out: GainNode; music: GainNode; sfx: GainNode; wet: GainNode; noise: AudioBuffer;
  constructor(ctx?: BaseAudioContext) {
    this.ctx = ctx ?? new AudioContext({ latencyHint: 'interactive' });
    const c = this.ctx, lim = c.createDynamicsCompressor();
    lim.threshold.value = -10; lim.knee.value = 8; lim.ratio.value = 8; lim.attack.value = 0.003; lim.release.value = 0.18;
    this.out = c.createGain(); this.out.gain.value = 0.9; this.out.connect(lim).connect(c.destination);
    this.music = c.createGain(); this.sfx = c.createGain(); this.wet = c.createGain();
    this.music.connect(this.out); this.sfx.connect(this.out);
    const rev = c.createConvolver(), n = Math.floor(c.sampleRate * 2.6), ir = c.createBuffer(2, n, c.sampleRate);
    for (const ch of [0, 1]) { const d = ir.getChannelData(ch); let lp = 0; for (let i = 0; i < n; i++) { const t = i / n; lp += ((Math.random() * 2 - 1) - lp) * (0.5 - t * 0.38); d[i] = lp * (1 - t) ** 2.6; } }
    rev.buffer = ir; this.wet.connect(rev); const rg = c.createGain(); rg.gain.value = 0.75; rev.connect(rg).connect(this.out);
    this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  get now() { return this.ctx.currentTime; }
  resume() { if (this.ctx instanceof AudioContext && this.ctx.state !== 'running') void this.ctx.resume(); }
  volumes(music: number, sfx: number) { this.music.gain.setTargetAtTime(music, this.now, 0.05); this.sfx.gain.setTargetAtTime(sfx, this.now, 0.05); }

  /** One enveloped oscillator note. */
  tone(o: { t: number; f: number; to?: number; len: number; type?: OscillatorType; vol: number; a?: number; cut?: number; cutTo?: number; q?: number; bus: AudioNode; send?: number; pan?: number; detune?: number }) {
    const c = this.ctx, osc = c.createOscillator(), g = c.createGain(); osc.type = o.type ?? 'square'; osc.frequency.setValueAtTime(o.f, o.t); osc.detune.value = o.detune ?? 0;
    if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(1, o.to), o.t + o.len);
    const a = o.a ?? 0.004; g.gain.setValueAtTime(0.0001, o.t); g.gain.exponentialRampToValueAtTime(o.vol, o.t + a); g.gain.exponentialRampToValueAtTime(0.0001, o.t + Math.max(a + 0.01, o.len));
    let n: AudioNode = osc;
    if (o.cut) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(o.cut, o.t); if (o.cutTo) f.frequency.exponentialRampToValueAtTime(o.cutTo, o.t + o.len); f.Q.value = o.q ?? 1; n.connect(f); n = f; }
    n.connect(g); this.route(g, o.bus, o.send, o.pan); osc.start(o.t); osc.stop(o.t + o.len + 0.05);
  }
  /** One enveloped, filtered noise burst. */
  hiss(o: { t: number; len: number; vol: number; f: number; to?: number; type?: BiquadFilterType; q?: number; a?: number; bus: AudioNode; send?: number; pan?: number }) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true;
    f.type = o.type ?? 'bandpass'; f.frequency.setValueAtTime(o.f, o.t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, o.t + o.len); f.Q.value = o.q ?? 1;
    const a = o.a ?? 0.002; g.gain.setValueAtTime(0.0001, o.t); g.gain.exponentialRampToValueAtTime(o.vol, o.t + a); g.gain.exponentialRampToValueAtTime(0.0001, o.t + Math.max(a + 0.01, o.len));
    s.connect(f).connect(g); this.route(g, o.bus, o.send, o.pan); s.start(o.t, Math.random()); s.stop(o.t + o.len + 0.05);
  }
  private route(g: AudioNode, bus: AudioNode, send = 0, pan = 0) {
    let n = g; if (pan) { const p = this.ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); n = p; }
    n.connect(bus);
    // The reverb follows the bus volume, so muting music also mutes its echo
    if (send) { const s = this.ctx.createGain(); s.gain.value = send * (bus as GainNode).gain.value; n.connect(s).connect(this.wet); }
  }
}
