import { AudioCore } from './audio/engine.ts';
import { Music, type Mood } from './audio/music.ts';
import { Sfx } from './audio/sfx.ts';
import { Save } from './save.ts';
import { Input } from './ui/input.ts';
import { TouchPad } from './ui/touch.ts';

/** Things every screen shares. */
class App {
  save = new Save(); input = new Input(); pad = new TouchPad(this.input);
  private core: AudioCore | null = null; music: Music | null = null; private fx: Sfx | null = null; private want: Mood | null = null;
  constructor() {
    this.input.onAny = () => this.wake();
    document.addEventListener('visibilitychange', () => { const c = this.core?.ctx; if (c instanceof AudioContext) void (document.hidden ? c.suspend() : c.resume()); });
  }
  /** Browsers only allow sound after a tap or key press. */
  private wake() {
    if (!this.core) { try { this.core = new AudioCore(); this.music = new Music(this.core); this.fx = new Sfx(this.core); this.volumes(); if (this.want) this.music.start(this.want); } catch { return; } }
    this.core.resume();
  }
  volumes() { const s = this.save.d.set; this.core?.volumes((s.music / 10) ** 1.5 * 1.1, (s.sfx / 10) ** 1.5 * 2.2); }
  mood(m: Mood) { this.want = m; this.music?.start(m); }
  sfx(name: string, pan = 0, n = 0) { if (this.save.d.set.sfx) this.fx?.play(name, pan, n); }
  hum(v: number) { this.fx?.setHum(v); }
  /** Notch and home-bar margins, in screen pixels. */
  safe() { const c = getComputedStyle(document.getElementById('probe')!); return { l: parseFloat(c.paddingLeft) || 0, r: parseFloat(c.paddingRight) || 0, t: parseFloat(c.paddingTop) || 0 }; }
}
export const app = new App();
