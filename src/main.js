import './kit/compat.js';
import './press.js';
import { GAMES } from './registry.js';
import { openGame } from './shell.js';
import { renderMenu } from './menu.js';
import { unlock, setMuted as muteAudio } from './kit/audio.js';
import { setMuted as muteVoice, setLang as setVoiceLang, speak, preloadLines } from './kit/speech.js';
import { store } from './store.js';
import { UI, gameInfo } from './i18n.js';

const params = new URLSearchParams(location.search);
const speed = Number(params.get('speed')) || 1;
// Test pages save work wherever a child would notice, so that many of them can run side by side.
const dev = params.has('dev');
document.documentElement.classList.toggle('lean', dev);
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

function syncDocumentLang() {
  document.documentElement.lang = store.lang;
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.content = UI[store.lang].pageDesc;
}

export function setLang(lang) {
  store.lang = lang;
  setVoiceLang(store.lang);
  syncDocumentLang();
  menu?.applyLang();
}
setVoiceLang(store.lang);
syncDocumentLang();

let warmed = false;
for (const type of ['pointerup', 'touchend', 'click', 'keydown']) {
  addEventListener(type, () => {
    unlock();
    if (!warmed) {
      warmed = true;
      setTimeout(() => {
        const u = UI[store.lang];
        preloadLines([u.tipiSay, u.langGreeting, ...Object.values(u.lands).map(l => l.say)], store.lang);
      }, 600);
    }
  }, { capture: true, passive: true });
}

const menu = renderMenu(app, games, {
  setMuted,
  setLang,
  open(game) {
    if (opening || current) return; // two tiles under one hand
    opening = true;
    // Spoken inside the tap itself: iOS only grants speech from a direct touch.
    speak(gameInfo(game, store.lang).say, { onEnd() {} });
    fromMenu = true;
    location.hash = `#/play/${game.id}`;
  },
});

let close = null;
let current = null;
let fromMenu = false; // is the menu the page before this one?
let leaving = false;
let opening = false;

// Goes back rather than on, so that the browser's back button doesn't replay every game of the afternoon.
function leave() {
  if (leaving) return;
  leaving = true;
  if (!fromMenu || parent !== window) return location.replace('#/'); // inside another page, its history isn't ours
  history.back();
  setTimeout(() => { if (leaving) location.replace('#/'); }, 600);
}
addEventListener('keydown', e => { if (e.key === 'Escape' && current) leave(); });

function route() {
  const id = /^#\/play\/([\w-]+)/.exec(location.hash)?.[1];
  // ?dev opens games that are not in the menu yet, such as games/_template.
  const game = games.find(g => g.id === id) || (id && dev ? withIcon({ id, title: id, say: id }) : null);
  if (game && game.id === current?.id) return;
  const left = current;
  close?.();
  close = null;
  leaving = false;
  opening = false;
  current = game || null;
  document.body.classList.toggle('playing', !!game);
  menu.root.inert = !!game;
  if (!game) {
    if (id) history.replaceState(null, '', '#/'); // an old link to a game that is gone
    fromMenu = false;
    menu.refresh(left?.id);
    return;
  }
  menu.closeInfo();
  close = openGame(app, game, { speed, seed, test: { lean: dev, manual: dev && params.get('clock') === 'manual', frame: Number(params.get('frame')) || 33 }, onExit: leave });
}
addEventListener('hashchange', route);
route();

// Long presses and pinches are almost always an accident here.
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('gesturestart', e => e.preventDefault());
