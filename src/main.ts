import Phaser from 'phaser';
import './style.css';
import { app } from './app.ts';
import { Boot } from './scenes/boot.ts';
import { Game } from './scenes/game.ts';
import { Hud } from './scenes/hud.ts';
import { Pause, Shop } from './scenes/menus.ts';
import { Ending } from './scenes/ending.ts';
import { Select, Title } from './scenes/title.ts';

/** The picture is always 270 pixels tall; its width follows the shape of the screen. */
const width = () => { const e = document.getElementById('game')!; return Math.round(Math.max(440, Math.min(640, 270 * e.clientWidth / Math.max(1, e.clientHeight))) / 2) * 2; };
const game = new Phaser.Game({
  type: Phaser.WEBGL, parent: 'game', backgroundColor: '#0a0c16', pixelArt: true, banner: false, disableContextMenu: true, audio: { noAudio: true }, input: { activePointers: 4, windowEvents: false },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, width: width(), height: 270 },
  scene: [Boot, Title, Select, Ending, Game, Hud, Shop, Pause],
});
const fit = () => { const w = width(); if (w !== game.scale.width) game.scale.setGameSize(w, 270); };
addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 250));
// Offline play, only where the game has its own address
if (import.meta.env.PROD && 'serviceWorker' in navigator && document.querySelector('link[rel=manifest]')) void navigator.serviceWorker.register('./sw.js').catch(() => {});
if (import.meta.env.DEV) Object.assign(window, { game, app });
