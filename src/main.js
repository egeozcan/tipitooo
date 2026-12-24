import { GAMES } from './registry.js';
import { openGame } from './shell.js';
import { renderMenu } from './menu.js';
import { unlock, setMuted as muteAudio } from './kit/audio.js';
import { setMuted as muteVoice, speak } from './kit/speech.js';
import { store } from './store.js';

const params = new URLSearchParams(location.search);
const speed = Number(params.get('speed')) || 1;
// Blinking repaints every frame, which only costs time in sped-up test runs.
document.documentElement.classList.toggle('fast', speed > 1);
const seed = params.has('seed') ? Number(params.get('seed')) : undefined;

const app = document.getElementById('app');
const withIcon = g => ({ ...g, icon: new URL(`../games/${g.id}/icon.svg`, import.meta.url).href });
const games = GAMES.map(withIcon);

export function setMuted(v) {
  store.muted = v;
  muteAudio(v);
  muteVoice(v);
}
setMuted(store.muted);

for (const type of ['pointerup', 'touchend', 'click', 'keydown']) {
  addEventListener(type, unlock, { capture: true, passive: true });
}

const menu = renderMenu(app, games, {
  setMuted,
  open(game) {
    // Spoken inside the tap itself: iOS only grants speech from a direct touch.
    speak(game.say, { onEnd() {} });
    location.hash = `#/play/${game.id}`;
  },
});

let close = null;
let current = null;

function route() {
  const id = /^#\/play\/([\w-]+)/.exec(location.hash)?.[1];
  // ?dev opens games that are not in the menu yet, such as games/_template.
  const game = games.find(g => g.id === id) || (id && params.has('dev') ? withIcon({ id, title: id, say: id }) : null);
  if (game && game.id === current?.id) return;
  close?.();
  close = null;
  current = game || null;
  document.body.classList.toggle('playing', !!game);
  menu.root.inert = !!game;
  if (!game) {
    menu.refresh();
    return;
  }
  close = openGame(app, game, { speed, seed, onExit: () => { location.hash = '#/'; } });
}
addEventListener('hashchange', route);
route();

// Long presses and pinches are almost always an accident here.
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('gesturestart', e => e.preventDefault());
