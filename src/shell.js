import { createKit } from './kit/index.js';
import { art, color } from './kit/art.js';
import { sfx, note } from './kit/audio.js';
import { store } from './store.js';
import { UI, gameInfo } from './i18n.js';

export const icon = {
  home: '<svg viewBox="0 0 64 64"><path d="M8 34 32 11l24 23" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 32v20a4 4 0 0 0 4 4h8V43a5 5 0 0 1 10 0v13h8a4 4 0 0 0 4-4V32L32 16Z" fill="currentColor"/></svg>',
  voice: '<svg viewBox="0 0 64 64"><path d="M8 25a4 4 0 0 1 4-4h9l13-11c2-2 5 0 5 3v38c0 3-3 5-5 3L21 43h-9a4 4 0 0 1-4-4Z" fill="currentColor"/><path d="M46 23c5 5 5 13 0 18M52 15c10 9 10 25 0 34" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/></svg>',
  mute: '<svg viewBox="0 0 64 64"><path d="M8 25a4 4 0 0 1 4-4h9l13-11c2-2 5 0 5 3v38c0 3-3 5-5 3L21 43h-9a4 4 0 0 1-4-4Z" fill="currentColor"/><path d="m47 25 12 14M59 25 47 39" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/></svg>',
  again: '<svg viewBox="0 0 64 64"><path d="M51 32a19 19 0 1 1-6-14" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"/><path d="M53 5v20a2 2 0 0 1-2 2H32Z" fill="currentColor"/></svg>',
};

// The button that repeats the task is Tipi himself; the speaker picture only ever means sound on or off.
const tipiFace = () => `<svg class="face" viewBox="-86 -152 250 250">${art.tipi()}</svg>${store.muted ? `<i class="hush">${icon.mute}</i>` : ''}`;

const wiggle = el => el.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-9deg)' }, { transform: 'rotate(8deg)' }, { transform: 'rotate(0)' }], { duration: 420, easing: 'ease-out' });

const homeButton = () => `<button class="round home" aria-label="${UI[store.lang].home}">${icon.home}</button>`;
const SLOW = 10e3; // ms before a game that won't load offers another try

// A game is a few dozen small files that import each other. Asking for all of them at once saves the waiting in between.
function preload({ id, files = [] }) {
  for (const file of files) {
    const href = new URL(`../games/${id}/${file}`, import.meta.url).href;
    if (document.head.querySelector(`link[href="${href}"]`)) continue;
    document.head.append(Object.assign(document.createElement('link'), { rel: 'modulepreload', href }));
  }
}

const badge = src => {
  const d = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return `<circle cx="${(100 + Math.cos(a) * 82).toFixed(1)}" cy="${(100 + Math.sin(a) * 82).toFixed(1)}" r="18"/>`;
  }).join('');
  return `<svg class="badge" viewBox="0 0 200 200"><g fill="${color.sun.base}">${d}<circle cx="100" cy="100" r="84"/></g>
    <circle cx="100" cy="100" r="78" fill="#fff"/><clipPath id="badge-clip"><circle cx="100" cy="100" r="70"/></clipPath>
    <image href="${src}" x="24" y="24" width="152" height="152" clip-path="url(#badge-clip)"/></svg>`;
};

// Runs one game inside `host` until the child leaves.
export function openGame(host, game, { onExit, speed, seed, test }) {
  const loc = gameInfo(game, store.lang);
  const view = document.createElement('section');
  view.className = 'play';
  view.setAttribute('aria-label', loc.title);
  host.append(view);
  let session = null;
  let closed = false;

  view.innerHTML = `<div class="hud">${homeButton()}</div><div class="loading"><svg viewBox="-172 -150 330 280">${art.tipi({ pose: 'fly' })}</svg></div>`;
  view.querySelector('.home').addEventListener('click', onExit);
  view.querySelector('.loading').addEventListener('click', e => { sfx('toot'); wiggle(e.currentTarget.firstChild); });
  const slow = setTimeout(offerRetry, SLOW);

  function begin(module) {
    session?.destroy();
    view.replaceChildren();
    const root = document.createElement('div');
    root.className = 'stage-root';
    view.append(root);

    const u = UI[store.lang];
    const hud = document.createElement('div');
    hud.className = 'hud';
    hud.innerHTML = `${homeButton()}
      <div class="dots" role="img"></div>
      <button class="round voice" aria-label="${u.repeat}">${tipiFace()}</button>`;
    root.append(hud);
    const dots = hud.querySelector('.dots');

    session = createKit({
      root, id: game.id, speed, seed, test,
      ui: {
        progress(done, total) {
          dots.setAttribute('aria-label', UI[store.lang].progress(done, total));
          dots.innerHTML = Array.from({ length: total }, (_, i) =>
            `<svg viewBox="-50 -50 100 100" class="${i < done ? 'full' : i === done ? 'now' : ''}">${i < done ? art.star(38) : '<circle r="24"/>'}</svg>`).join('');
        },
        won: () => celebrate(module),
      },
    });
    // stage.destroy() clears the root, so the HUD lives and dies with each play.
    hud.querySelector('.home').addEventListener('click', () => { sfx('tap'); onExit(); });
    hud.querySelector('.voice').addEventListener('click', () => { sfx('tap'); session.repeat(); });
    window.__tipi = { game: game.id, probe: session.probe, move: session.move, advance: session.advance, kit: session.kit };
    // Awaiting here would swallow nothing: a game that throws must be loud in the console.
    Promise.resolve(module.default(session.kit)).catch(err => reportError(err));
  }

  function celebrate(module) {
    store.addWin(game.id);
    const { kit } = session;
    const u = UI[store.lang];
    const card = document.createElement('div');
    card.className = 'won';
    card.innerHTML = `<div class="won-tipi"><svg viewBox="-130 -160 300 290">${art.tipi({ pose: 'toot' })}</svg></div>
      ${badge(game.icon)}
      <div class="won-buttons">
        <button class="again" aria-label="${u.playAgain}">${icon.again}</button>
        <button class="done" aria-label="${u.allGames}">${icon.home}</button>
      </div>`;
    view.firstChild.classList.add('finished');
    view.firstChild.append(card);
    sfx('toot');
    ['C5', 'E5', 'G5', 'C6'].forEach((n, i) => note(n, { delay: 750 + i * 110, type: 'bell', vol: 0.35 }));
    // Queued, so the game's last line is heard to the end.
    kit.say(kit.pick(u.winLines), { queue: true });
    card.querySelector('.again').addEventListener('click', () => { sfx('pop'); begin(module); });
    card.querySelector('.done').addEventListener('click', () => { sfx('tap'); onExit(); });
  }

  function offerRetry() {
    const u = UI[store.lang];
    view.innerHTML = `<div class="won"><div class="won-tipi"><svg viewBox="-130 -160 300 290">${art.tipi()}</svg></div>
      <div class="won-buttons"><button class="again" aria-label="${u.tryAgain}">${icon.again}</button><button class="done" aria-label="${u.allGames}">${icon.home}</button></div></div>`;
    view.querySelector('.again').addEventListener('click', e => {
      const button = e.currentTarget;
      sfx('tap');
      wiggle(button);
      // Without a network a reload would end on the browser's error page.
      const stop = new AbortController();
      setTimeout(() => stop.abort(), 5000);
      fetch(new URL('../index.html', import.meta.url), { cache: 'no-store', signal: stop.signal }).then(() => location.reload(), () => { sfx('boing'); wiggle(button); });
    });
    view.querySelector('.done').addEventListener('click', onExit);
  }

  preload(game);
  import(`../games/${game.id}/index.js`).then(module => {
    clearTimeout(slow);
    if (!closed) begin(module);
  }, err => {
    clearTimeout(slow);
    console.error(`Could not load ${game.id}`, err);
    if (!closed) offerRetry();
  });

  return () => {
    closed = true;
    clearTimeout(slow);
    session?.destroy();
    view.remove();
    delete window.__tipi;
  };
}
