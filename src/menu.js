import { art, color, mix } from './kit/art.js';
import { sfx, note } from './kit/audio.js';
import { speak } from './kit/speech.js';
import { store } from './store.js';
import { icon } from './shell.js';
import { lastPress } from './press.js';
import { UI, gameInfo } from './i18n.js';

const c = color;

// Edges are drawn 2880 wide and cropped from the middle, so nothing stretches on any screen.
const edge = (h, body) => `<svg class="edge" viewBox="-1440 0 2880 ${h}" preserveAspectRatio="xMidYMax slice" style="height:${h}px" aria-hidden="true">${body}</svg>`;
const along = (step, fn) => {
  let out = '';
  for (let x = -1440, i = 0; x <= 1440 + step; x += step, i++) out += fn(x, i);
  return out;
};
const wob = (i, k = 1) => Math.sin(i * 12.9898 * k) * 0.5 + Math.sin(i * 4.1 * k) * 0.5; // steady pseudo-random -1..1

const pine = (x, y, w, h, f) => `<path d="M${x - w / 2} ${y}Q${x - w * 0.2} ${y - h * 0.3} ${x - w * 0.3} ${y - h * 0.34}Q${x - w * 0.1} ${y - h * 0.62} ${x - w * 0.16} ${y - h * 0.64}Q${x} ${y - h * 0.86} ${x} ${y - h}Q${x} ${y - h * 0.86} ${x + w * 0.16} ${y - h * 0.64}Q${x + w * 0.1} ${y - h * 0.62} ${x + w * 0.3} ${y - h * 0.34}Q${x + w * 0.2} ${y - h * 0.3} ${x + w / 2} ${y}Z" fill="${f}"/>`;

const house = (x, y, w, h, wall, roof, i) => {
  const win = (wx, wy) => `<rect x="${wx}" y="${wy}" width="22" height="26" rx="5" fill="${(i + wx) % 3 ? c.sun.light : mix(wall, c.ink.base, 0.35)}"/>`;
  const top = i % 3 === 0
    ? `<path d="M${x - 8} ${y - h}L${x + w / 2} ${y - h - 54}L${x + w + 8} ${y - h}Z" fill="${roof}"/>`
    : i % 3 === 1
      ? `<path d="M${x} ${y - h}q${w / 2}-60 ${w} 0Z" fill="${roof}"/>`
      : `<path d="M${x - 6} ${y - h}V${y - h - 20}h20v10h${(w - 52) / 2 + 2}v-10h20v10h${(w - 52) / 2 + 2}v-10h18v20Z" fill="${roof}"/>`;
  return `<path d="M${x + w * 0.7} ${y - h - 62}h20v50h-20z" fill="${mix(roof, c.ink.base, 0.2)}"/>${top}<rect x="${x}" y="${y - h - 1}" width="${w}" height="${h + 4}" fill="${wall}"/><rect x="${x + w * 0.78}" y="${y - h}" width="${w * 0.22}" height="${h + 4}" fill="${c.ink.base}" opacity=".1"/>${win(x + 18, y - h + 22)}${win(x + w - 46, y - h + 22)}${h > 110 ? win(x + 18, y - h + 66) + win(x + w - 46, y - h + 66) : ''}`;
};

const barn = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-78 0V-70L-52-112 0-138 52-112 78-70V0Z" fill="${c.coral.base}"/><path d="M40-118 52-112 78-70V0H40Z" fill="${c.coral.shade}"/><path d="M-90-64-60-116 0-148 60-116 90-64 76-58 50-104 0-130-50-104-76-58Z" fill="#fff"/><path d="M-30 0V-58H30V0Z" fill="${c.coral.shade}"/><path d="M-30 0V-58H30V0ZM-30-58 30 0M30-58-30 0" fill="none" stroke="#fff" stroke-width="7"/><circle cy="-92" r="14" fill="${c.ink.light}"/></g>`;

const LANDS = [
  {
    id: 'sky', name: 'The sky', say: 'Up in the sky!', sound: 'whoosh', top: '',
    dock: `<g transform="translate(0 6)">${art.cloud(84)}</g><circle cx="26" cy="-22" r="16" fill="${c.sun.base}"/>`, ring: '#6EC5F5',
  },
  {
    id: 'forest', name: 'The forest', say: 'Into the forest!', sound: 'rustle', ring: '#2C9563',
    dock: art.tree({ w: 62, h: 84, color: c.leaf }),
    top: edge(230,
      along(70, (x, i) => pine(x + wob(i) * 20, 232, 92, 170 + wob(i, 2) * 40, '#8FD0C0')) +
      along(104, (x, i) => `<path d="${art.leafy(74 + wob(i, 3) * 14, 9)}" transform="translate(${x} ${168 + wob(i) * 16})" fill="#55B287"/>`) +
      `<rect x="-1440" y="188" width="2880" height="60" fill="#55B287"/>` +
      along(150, (x, i) => pine(x + 40 + wob(i, 5) * 40, 232, 120, 130 + wob(i, 7) * 26, '#3BA271')) +
      along(120, (x, i) => `<path d="${art.leafy(80, 9)}" transform="translate(${x + 30} ${222 + wob(i, 2) * 10})" fill="#2C9563"/>`)),
  },
  {
    id: 'farm', name: 'The farm', say: 'Down on the farm!', sound: 'pop', ring: '#F2B53C',
    dock: `<g transform="translate(0 36) scale(.5)">${barn(0, 0)}</g>`,
    top: edge(240,
      `<path d="M-1440 130Q-1080 40-720 120T0 104T720 116T1440 90V240H-1440Z" fill="#8CCB6B"/>` +
      along(480, (x, i) => (i % 2 ? barn(x + 130, 132) : `<g transform="translate(${x + 100} 78) scale(.62)">${art.tree({ w: 130, h: 170, color: c.leaf })}</g><g transform="translate(${x + 170} 90) scale(.44)">${art.tree({ w: 130, h: 170, color: c.leaf })}</g>`)) +
      `<path d="M-1440 176Q-1150 108-760 168T60 158T800 168T1440 140V240H-1440Z" fill="#FBD978"/>` +
      along(46, (x, i) => `<path d="M${x} ${196 + wob(i) * 8}q6-28 2-44m0 0q-10-4-10-14q10 2 10 14q1-12 12-15q0 11-12 15" fill="none" stroke="#EDA92E" stroke-width="6" stroke-linecap="round"/>`) +
      `<path d="M-1440 214Q-1100 178-700 208T100 200T860 206T1440 190V240H-1440Z" fill="#FFCB55"/>`),
  },
  {
    id: 'town', name: 'The town', say: 'Into town!', sound: 'ding', ring: '#8A68D8',
    dock: `<g transform="translate(-34 38) scale(.72)">${house(0, 0, 94, 66, '#FFE3B8', c.coral.base, 0)}</g>`,
    top: edge(270,
      along(118, (x, i) => house(x, 272, 96, 150 + wob(i, 3) * 46, '#CDB6F2', '#B79CEB', i)) +
      along(136, (x, i) => house(x + 20, 272, 112, 84 + wob(i, 5) * 34, [c.coral.light, '#FFD9A0', '#A9DDE8', '#F7B6CF'][i % 4], [c.coral.base, c.tangerine.base, c.lagoon.shade, c.berry.base][i % 4], i + 1)) +
      `<rect x="-1440" y="252" width="2880" height="20" fill="#8A68D8"/>`),
  },
  {
    id: 'sea', name: 'The sea', say: 'Splash! The sea!', sound: 'splash', ring: '#1E86CF',
    dock: `<path d="M-40 4C-22-30 22-30 34-2L52-20V26L34 8C22 34-22 34-40 4Z" fill="${c.tangerine.base}"/><path d="M-4-22C10-8 10 14-4 28C6 28 20 24 28 14C34 6 34-4 26-12C18-20 8-23-4-22Z" fill="${c.tangerine.shade}"/><circle cx="-20" cy="-2" r="6" fill="${c.ink.base}"/>`,
    top: edge(280, `<g transform="translate(0 50)">` +
      `<path d="M-1440 96Q-1100 30-700 84T100 70T840 88T1440 52V230H-1440Z" fill="#F9DFAE"/><path d="M-1440 124Q-1080 66-660 112T160 100T880 118T1440 88V230H-1440Z" fill="#F3CC8B"/>` +
      along(620, (x, i) => `<g transform="translate(${x + 200} 104)"><path d="M-4-96 6-96 14 14 4 14Z" fill="#fff"/><path d="M-82-66C-70-128 70-134 84-76C56-86 28-82 2-72C-24-82-54-80-82-66Z" fill="${[c.coral.base, c.sun.base, c.lagoon.base][i % 3]}"/><path d="M-30-76C-24-104-10-116 0-116C14-114 24-104 30-80C20-80 10-76 2-72C-8-76-18-78-30-76Z" fill="#fff"/></g><g transform="translate(${x + 420} 112)"><path d="M-34 0A34 32 0 0 1 34 0Z" fill="${c.berry.base}"/><path d="M0-32V0M-18-27-8 0M18-27 8 0" stroke="${c.berry.light}" stroke-width="5"/></g>`) +
      along(240, x => `<path d="M${x} 168q60-34 120 0t120 0V232H${x}Z" fill="#A9E8EC"/>`) +
      along(240, x => `<path d="M${x - 60} 190q60-30 120 0t120 0V232H${x - 60}Z" fill="#5CCBD8"/>`) +
      along(240, x => `<path d="M${x} 212q60-26 120 0t120 0V232H${x}Z" fill="#2FB2CB"/>`) + '</g>'),
  },
];

const decor = {
  sky: `
    <svg class="deco sun" data-sfx="ding" viewBox="-110 -110 220 220"><g class="spin" fill="${c.sun.light}">${Array.from({ length: 12 }, (_, i) => `<path d="M-9-74 0-104 9-74Z" transform="rotate(${i * 30})"/>`).join('')}</g><circle r="66" fill="${c.sun.shade}"/><circle r="62" cx="-3" cy="-3" fill="${c.sun.base}"/>${art.eyes(0, -4, 44, 8)}${art.cheeks(0, 14, 74, 11)}${art.smile(0, 12, 28)}</svg>
    <svg class="deco cloud c1" data-sfx="squeak" viewBox="-115 -75 230 130">${art.cloud(200)}</svg>
    <svg class="deco cloud c2" data-sfx="squeak" viewBox="-115 -75 230 130">${art.cloud(200)}${art.eyes(0, 0, 40, 7, { happy: true })}${art.smile(0, 10, 18)}</svg>
    <svg class="deco balloon" data-sfx="slide" viewBox="-80 -110 160 240"><path d="M0-104C52-104 76-66 76-30C76 14 34 40 22 66H-22C-34 40-76 14-76-30C-76-66-52-104 0-104Z" fill="${c.coral.base}"/><path d="M0-104C24-104 34-66 34-30C34 14 16 40 10 66H-10C-16 40-34 14-34-30C-34-66-24-104 0-104Z" fill="${c.sun.light}"/><path d="M44-86C62-72 76-52 76-30C76 14 34 40 22 66H10C26 30 60 10 56-34C55-56 52-74 44-86Z" fill="${c.coral.shade}"/><path d="M-20 66-15 88M20 66 15 88" stroke="${c.cocoa.base}" stroke-width="4"/><path d="M-20 86H20L15 118Q14 122 10 122H-10Q-14 122-15 118Z" fill="${c.cocoa.light}"/><path d="M-20 86H20L18 98H-18Z" fill="${c.cocoa.base}"/></svg>`,
  forest: `
    <svg class="deco br shroom" data-sfx="boing" viewBox="-90 -110 190 130"><path d="M-22 14C-14-20-16-34-18-46H20C18-34 18-18 26 14Z" fill="${c.sand.light}"/><path d="M4 14C8-20 8-34 6-46H20C18-34 18-18 26 14Z" fill="${c.sand.base}"/><path d="M-76-40C-70-120 72-122 78-40C78-30-76-30-76-40Z" fill="${c.coral.base}"/><path d="M34-94C62-82 76-62 78-40C78-34 40-32 10-32C36-48 44-70 34-94Z" fill="${c.coral.shade}"/><circle cx="-30" cy="-62" r="12" fill="#fff"/><circle cx="8" cy="-84" r="10" fill="#fff"/><circle cx="44" cy="-56" r="11" fill="#fff"/>${art.eyes(2, -18, 20, 4.5)}</svg>
    ${[14, 32, 61, 83, 48].map((x, i) => `<i class="firefly" style="left:${x}%;top:${[22, 64, 40, 74, 88][i]}%;animation-delay:${-i * 1.3}s"></i>`).join('')}`,
  farm: `
    <svg class="deco bl sunflower" data-sfx="pluck" viewBox="-90 -190 180 210"><path d="M0 20C-6-40 6-70 0-110" stroke="${c.leaf.base}" stroke-width="12" fill="none"/><path d="M0-30C-20-66-60-60-70-40C-50-18-20-16 0-30Z" fill="${c.leaf.base}"/><path d="M2-10C22-46 60-40 70-22C52 2 22 4 2-10Z" fill="${c.leaf.shade}"/><g transform="translate(0 -118)">${Array.from({ length: 12 }, (_, i) => `<ellipse rx="15" ry="30" cy="-42" transform="rotate(${i * 30})" fill="${i % 2 ? c.tangerine.base : c.tangerine.light}"/>`).join('')}<circle r="36" fill="${c.cocoa.base}"/>${art.eyes(0, -2, 28, 6)}${art.smile(0, 10, 18, { stroke: '#fff' })}</g></svg>`,
  town: `
    <svg class="deco br lamp" data-sfx="ding" viewBox="-50 -230 100 250"><circle cy="-186" r="46" fill="${c.sun.light}" opacity=".28"/><path d="M-6 20-4-150H4L6 20Z" fill="${c.ink.base}"/><path d="M-16 20H16L10 2H-10Z" fill="${c.ink.base}"/><path d="M-22-208H22L15-154H-15Z" fill="${c.sun.light}"/><path d="M4-208H22L15-154H4Z" fill="${c.sun.base}"/><path d="M-28-206Q0-240 28-206Z" fill="${c.ink.base}"/></svg>`,
  sea: `
    ${[8, 24, 51, 72, 91].map((x, i) => `<i class="bubble" style="left:${x}%;width:${[18, 30, 14, 24, 34][i]}px;animation-delay:${-i * 2.4}s"></i>`).join('')}
    <svg class="floor" viewBox="-1440 0 2880 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      ${along(230, (x, i) => `<path class="weed" d="M${x + 60} 190q-30-40 0-80t0-${70 + (i % 3) * 14}" fill="none" stroke="${i % 2 ? '#1C8E8C' : '#24A38A'}" stroke-width="20" stroke-linecap="round"/><path d="M${x + 150} 190v-60m0 24q-34 0-34-40m34 24q34-4 32-46" fill="none" stroke="${i % 2 ? c.coral.base : c.berry.base}" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>`)}
      <path d="M-1440 164Q-1100 130-720 160T0 156T720 162T1440 146V210H-1440Z" fill="#E9C98C"/><path d="M-1440 184Q-1000 160-600 184T300 180T1440 176V210H-1440Z" fill="#F5D69E"/>
    </svg>`,
};

export function renderMenu(host, games, { open, setMuted, setLang }) {
  const root = document.createElement('main');
  root.className = 'menu';
  root.innerHTML = `
    <div class="scroller">
      ${LANDS.map(land => `
        <section class="land ${land.id}" id="land-${land.id}" aria-label="${land.name}">
          ${land.top}
          <div class="ground">
            ${decor[land.id]}
            ${land.id === 'sky' ? `<div class="corner">
              <button class="round mute" aria-label="Sound"></button>
              <button class="adults">Grown-ups</button>
              <button class="lang" aria-label="Language"><span data-l="tr">TR</span><span data-l="en">EN</span></button>
            </div>
            <header>
              <button class="logo-tipi" aria-label="Tipi the toucan"><svg viewBox="-130 -160 300 290">${art.tipi({ pose: 'toot' })}</svg></button>
              <h1 aria-label="Tipitooo"><span aria-hidden="true">Tipit<b>o</b><b>o</b><b>o</b></span></h1>
            </header>` : ''}
            <div class="tiles n${games.filter(g => g.land === land.id).length}">
              ${games.filter(g => g.land === land.id).map(g => `
                <button class="tile" data-id="${g.id}">
                  <span class="pic"><img src="${g.icon}" alt="" width="240" height="240" draggable="false"></span>
                  <span class="name">${g.title}</span>
                  <svg class="got" viewBox="-52 -52 104 104" aria-hidden="true">${art.star(34)}${art.eyes(-2, -2, 20, 4.5, { happy: true })}</svg>
                </button>`).join('')}
            </div>
          </div>
        </section>`).join('')}
    </div>
    <nav class="dock" aria-label="Lands">
      ${LANDS.map(l => `<button data-land="${l.id}" aria-label="${l.name}" style="--ring:${l.ring}"><svg viewBox="-56 -56 112 112">${l.dock}</svg></button>`).join('')}
    </nav>
    <dialog class="info" aria-labelledby="info-title">
      <div class="top"><h2 id="info-title">For grown-ups</h2><button class="close" autofocus>Close</button></div>
      <p class="info-p1"></p>
      <p class="info-p2"></p>
      <p class="info-langs"><button class="lang-opt" data-l="tr">Türkçe</button><button class="lang-opt" data-l="en">English</button></p>
      <table><thead><tr><th class="col-game">Game</th><th class="col-skill">What it practises</th></tr></thead>
      <tbody class="info-rows"></tbody></table>
      <p><button class="clear"></button></p>
    </dialog>`;
  host.append(root);

  const $ = sel => root.querySelector(sel);
  const scroller = $('.scroller');
  const mute = $('.mute');
  const info = $('.info');
  const langBtn = $('.lang');
  const say = text => speak(text, { onEnd() {} });

  const showMute = () => {
    mute.innerHTML = store.muted ? icon.mute : icon.voice;
    mute.setAttribute('aria-pressed', store.muted);
  };
  showMute();
  mute.addEventListener('click', () => {
    setMuted(!store.muted);
    showMute();
    if (!store.muted) sfx('ding');
  });

  // iPadOS 15.0-15.3 has no <dialog>; there it is a plain panel.
  const closeInfo = () => (info.close ? info.open && info.close() : info.removeAttribute('open'));
  const clear = $('.clear');
  let sure = 0, askedAt = 0;
  const askClear = armed => {
    clearTimeout(sure);
    sure = armed ? setTimeout(askClear, 6000) : 0;
    askedAt = performance.now();
    const u = UI[store.lang];
    clear.textContent = armed ? u.clearConfirm : u.clearStickers;
    clear.classList.toggle('sure', !!armed);
  };

  function applyLang() {
    const lang = store.lang;
    const u = UI[lang];
    mute.setAttribute('aria-label', u.sound);
    $('.adults').textContent = u.grownUps;
    $('.logo-tipi').setAttribute('aria-label', u.tipi);
    $('.dock').setAttribute('aria-label', u.landsNav);
    langBtn.setAttribute('aria-label', u.langLabel);
    langBtn.querySelectorAll('span').forEach(s => s.classList.toggle('on', s.dataset.l === lang));
    info.querySelectorAll('.lang-opt').forEach(b => {
      b.classList.toggle('active', b.dataset.l === lang);
      b.setAttribute('aria-pressed', b.dataset.l === lang);
    });
    for (const l of LANDS) {
      const text = u.lands[l.id].name;
      $(`#land-${l.id}`).setAttribute('aria-label', text);
      $(`.dock [data-land="${l.id}"]`).setAttribute('aria-label', text);
    }
    for (const tile of root.querySelectorAll('.tile')) {
      const g = gameInfo(games.find(x => x.id === tile.dataset.id), lang);
      tile.querySelector('.name').textContent = g.title;
    }
    $('#info-title').textContent = u.infoTitle;
    $('.info .close').textContent = u.close;
    $('.info-p1').textContent = u.infoP1(games.length);
    $('.info-p2').textContent = u.infoP2;
    $('.col-game').textContent = u.colGame;
    $('.col-skill').textContent = u.colSkill;
    $('.info-rows').innerHTML = games.map(g => {
      const loc = gameInfo(g, lang);
      return `<tr><td>${loc.title}</td><td>${loc.skill}</td></tr>`;
    }).join('');
    askClear(!!sure);
    refresh();
  }

  const pickLang = next => {
    if (next === store.lang) return;
    setLang(next);
    sfx('tap');
    say(UI[store.lang].langGreeting);
  };
  langBtn.addEventListener('click', () => pickLang(store.lang === 'tr' ? 'en' : 'tr'));
  info.querySelectorAll('.lang-opt').forEach(b => b.addEventListener('click', () => pickLang(b.dataset.l)));

  askClear();
  $('.adults').addEventListener('click', () => {
    askClear();
    if (info.showModal) info.showModal(); else info.setAttribute('open', '');
    info.scrollTop = 0;
  });
  $('.close').addEventListener('click', closeInfo);
  clear.addEventListener('click', () => {
    if (!sure) return askClear(true);
    // A double tap, a second finger or drumming on it is not a yes: that takes a pause first.
    const t = performance.now(), pause = t - askedAt;
    askedAt = t;
    if (pause < 1000) return;
    store.clearWins();
    refresh();
    closeInfo();
  });
  info.addEventListener('click', e => {
    const b = info.getBoundingClientRect();
    const outside = e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom;
    if (e.target === info && outside) closeInfo();
  });

  const reply = el => el.animate([
    { transform: 'scale(1)' }, { transform: 'scale(1.12, .9)' }, { transform: 'scale(.95, 1.06)' }, { transform: 'scale(1)' },
  ], { duration: 380, easing: 'ease-out', composite: 'accumulate' });

  $('.logo-tipi').addEventListener('click', e => {
    reply(e.currentTarget);
    sfx('toot');
    say(UI[store.lang].tipiSay);
    root.querySelectorAll('h1 b').forEach((b, i) => b.animate(
      [{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 320, delay: 120 + i * 170, easing: 'ease-out' }));
  });

  scroller.addEventListener('click', e => {
    const deco = e.target.closest('.deco');
    if (deco) {
      sfx(deco.dataset.sfx);
      reply(deco);
      return;
    }
    const tile = e.target.closest('.tile');
    if (!tile) return;
    sfx('pop');
    if (calm && e.timeStamp < calm.until && Math.hypot(e.clientX - calm.x, e.clientY - calm.y) < 60) {
      calm.until = Math.max(calm.until, performance.now() + 400); // still tapping
      reply(tile);
      return;
    }
    note('G5', { delay: 90, ms: 200 });
    open(games.find(g => g.id === tile.dataset.id));
  });

  const buttons = [...root.querySelectorAll('.dock button')];
  buttons.forEach((b, i) => b.addEventListener('click', () => {
    sfx(LANDS[i].sound);
    say(UI[store.lang].lands[LANDS[i].id].say);
    const land = $(`#land-${LANDS[i].id}`);
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    scroller.scrollTo({ top: i ? land.offsetTop + Math.min(120, land.offsetHeight / 6) : 0, behavior: calm ? 'auto' : 'smooth' });
  }));
  const lands = LANDS.map(l => $(`#land-${l.id}`));
  let place = { land: 0, part: 0 }; // what is in the middle of the screen
  let height = 0;
  const mark = () => {
    if (scroller.clientHeight !== height) return; // the screen is turning
    const mid = scroller.scrollTop + height * 0.5;
    const land = Math.max(0, lands.findLastIndex(el => el.offsetTop <= mid));
    place = { land, part: scroller.scrollTop < 20 ? null : (mid - lands[land].offsetTop) / lands[land].offsetHeight };
    buttons.forEach((b, i) => b.classList.toggle('here', i === land));
  };
  scroller.addEventListener('scroll', mark, { passive: true });
  // Keeps the same games in view when the screen turns.
  new ResizeObserver(() => {
    if (height && place.part !== null) {
      const el = lands[place.land];
      scroller.scrollTop = el.offsetTop + el.offsetHeight * place.part - scroller.clientHeight * 0.5;
    }
    height = scroller.clientHeight;
    mark();
  }).observe(scroller);

  // Coming back from a game: `from` is the game that was left.
  let calm = null;
  function refresh(from) {
    // The second half of a double tap on Home would otherwise start whichever game is underneath.
    const t = performance.now();
    calm = from ? { ...lastPress, until: t + 700 } : null;
    if (from) root.querySelector(`.tile[data-id="${from}"]`)?.focus({ preventScroll: true });
    const u = UI[store.lang];
    for (const tile of root.querySelectorAll('.tile')) {
      const wins = store.wins(tile.dataset.id);
      tile.classList.toggle('won-it', wins > 0);
      const name = tile.querySelector('.name').textContent;
      tile.setAttribute('aria-label', wins ? u.played(name) : name);
    }
  }
  applyLang();
  return { root, refresh, closeInfo, applyLang };
}
