// Bernard, a penguin with a postal cap, a very big bag and one long stripy sock.
// Body units: 0,0 is the middle of his body, his body ends at 85, his feet stand at 85 + leg.
import { cut, group, line } from './shapes.js';
import { souvenirArt } from './souvenir-art.js';

const BODY = 'M0-88C38-88 60-54 69-8C79 48 48 87 0 87C-48 87-79 48-69-8C-60-54-38-88 0-88Z';
const FRONT = 'M0-54C9-74 49-75 53-41C55-23 48-14 51 6C57 44 36 75 0 75C-36 75-57 44-51 6C-48-14-55-23-53-41C-49-75-9-74 0-54Z';
const FLIPPER = 'M-3-12C10-14 19-2 21 18C24 44 16 66 3 74C-4 78-10 72-10 62C-10 44-18 30-17 10C-16-4-12-10-3-12Z';
const FOOT = 'M-22 6C-24-6-10-14 0-14C10-14 25-7 24 5C23 13 12 15 8 9C6 15-5 16-8 9C-12 15-21 13-22 6Z';
const CROWN = 'M-43 2C-58-26-46-50-4-52C40-54 58-30 45 3C20 12-20 12-43 2Z';
const VISOR = 'M-41 0C-20 9 22 9 43 1C50 10 38 21 18 24C-4 27-34 22-42 11C-44 7-44 3-41 0Z';
const SACK = 'M-78-58C-50-76 40-76 66-56C88-30 98 30 88 66C82 92 50 96 4 96C-44 96-82 92-90 64C-100 26-100-34-78-58Z';
const FLAP = 'M-84-58C-56-80 44-80 72-56C84-34 84-6 74 8C40 24-50 24-86 6C-96-12-96-36-84-58Z';

const wing = ({ color, mix }, side) => group(`b-wing-${side}`, `
  ${cut('wing', FLIPPER, mix(color.ink.base, color.ink.light, 0.32), `
    <path d="M21 10C28 50 14 84-14 80C4 66 12 44 8 12Z" fill="${color.ink.base}"/>
    <path d="M-14 26C-20 6-12-10 0-12C-8 0-10 14-8 30Z" fill="${color.ink.light}"/>`)}`);

const foot = ({ color }, cls) => group(cls, cut('foot', FOOT, color.tangerine.base, `
  <path d="M24-4C28 14 4 22-20 16C2 12 16 6 14-10Z" fill="${color.tangerine.shade}"/>
  <path d="M-20 0C-18-8-8-11 0-11" stroke="${color.tangerine.light}" stroke-width="5" fill="none" stroke-linecap="round"/>`));

const envelope = ({ color, mix }, paper, seal) => `
  <rect x="-34" y="-24" width="68" height="48" rx="6" fill="${paper}"/>
  <path d="M34 0V18Q34 24 28 24H-28Q-34 24-34 20Z" fill="${mix(paper, color.sand.shade, 0.35)}"/>
  <path d="M-31-22L0 4L31-22" fill="none" stroke="${mix(paper, color.cocoa.light, 0.55)}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="0" cy="4" r="8" fill="${seal}"/>`;

const bag = kit => {
  const { color, mix } = kit;
  return group('b-bag', `
    <g transform="translate(-48 -78) rotate(-16)">${envelope(kit, color.lagoon.light, color.coral.base)}</g>
    <g transform="translate(40 -80) rotate(18)">${envelope(kit, color.berry.light, color.sun.base)}</g>
    <g transform="translate(-4 -88) rotate(3)">${envelope(kit, color.sand.light, color.berry.base)}</g>
    ${cut('sack', SACK, color.cocoa.base, `
      <path d="M96-40C100 60 80 110-60 100C20 92 66 60 62-60Z" fill="${color.cocoa.shade}"/>
      <path d="M-96-30C-96 20-88 56-80 72L-66 66C-76 30-78-10-76-44Z" fill="${color.cocoa.light}" opacity=".55"/>`)}
    ${cut('flap', FLAP, color.sand.base, `
      <path d="M84-40C90 30 20 40-80 14C10 16 52-4 58-66Z" fill="${color.sand.shade}"/>
      <path d="M-84-40C-60-66 0-72 40-66C0-62-50-54-74-24Z" fill="${color.sand.light}"/>`)}
    <path d="M-22 2H10V26Q10 32 4 32H-16Q-22 32-22 26Z" fill="${mix(color.cocoa.shade, color.ink.base, 0.2)}"/>
    <rect x="-14" y="10" width="16" height="13" rx="3" fill="${color.sun.base}"/>`);
};

const cap = (kit, slot) => {
  const { color } = kit;
  return group('b-cap', `
    ${cut('crown', CROWN, color.coral.base, `
      <path d="M58-40C64 10 30 20-30 12C14 2 34-20 24-58Z" fill="${color.coral.shade}"/>
      <path d="M-46-14C-50-34-30-47-4-47C-22-40-36-30-38-12Z" fill="${color.coral.light}"/>`)}
    <path d="M-45-6C-20 4 22 4 47-5L45 5C22 13-20 13-43 4Z" fill="${color.ink.base}"/>
    ${cut('visor', VISOR, color.ink.base, `<path d="M-38 6C-20 14 6 16 26 12" stroke="${color.ink.light}" stroke-width="5" fill="none" stroke-linecap="round"/>`)}
    <g transform="translate(0 -25)"><rect x="-19" y="-13" width="38" height="26" rx="5" fill="${color.snow.base}"/>
      <path d="M19 0V9Q19 13 15 13H-14Z" fill="${color.snow.shade}"/>
      <path d="M-15-10L0 3L15-10" fill="none" stroke="${color.coral.base}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>
    <g transform="translate(38 -22) rotate(24)">${slot('feather')}</g>
    <g transform="translate(-2 -56) rotate(-7)">${slot('lilypad')}</g>
    <g transform="translate(-2 -44) rotate(-9)">${slot('pants')}</g>`);
};

const beak = ({ color }) => group('b-beak', `
  <path class="b-jaw" d="M-13-2C-12 12-6 18 0 18C6 18 12 12 13-2Z" fill="${color.tangerine.shade}"/>
  <path class="b-mouth" d="M-10-1C-8 8-4 12 0 12C4 12 8 8 10-1Z" fill="${color.coral.shade}"/>
  <path d="M-19-1C-14-12-6-16 0-16C6-16 14-12 19-1C14 6 6 7 0 7C-6 7-14 6-19-1Z" fill="${color.tangerine.base}"/>
  <path d="M-12-4C-9-10-4-12 1-12" fill="none" stroke="${color.tangerine.light}" stroke-width="4.5" stroke-linecap="round"/>`);

const goggles = ({ color }) => group('b-goggles', `
  <path d="M-74-50C-40-58 40-58 74-50L73-36C40-44-40-44-73-36Z" fill="${color.cocoa.shade}"/>
  ${[-25, 25].map(x => `<circle cx="${x}" cy="-44" r="27" fill="${color.cocoa.base}"/><circle cx="${x}" cy="-44" r="21" fill="${color.lagoon.light}"/>
    <path d="M${x - 15}-46A16 16 0 0 1 ${x + 2}-60" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/>`).join('')}
  <rect x="-5" y="-49" width="10" height="9" rx="4" fill="${color.sun.base}"/>`, '');

const spiral = (x, color) => line(`M${x} 0C${x + 5}-4 ${x + 8} 5 ${x} 7C${x - 10} 8 ${x - 11}-8 ${x}-10C${x + 14}-11 ${x + 15} 9 ${x + 3} 13`, color.ink.base, 3.6);

const squeezed = ({ color }) => line('M-34-7L-18 1L-34 9M34-7L18 1L34 9', color.ink.base, 5.5);

// Every look his eyes can have. Drawn around the middle between the eyes.
export function eyesArt(kit, mood, look) {
  const { art, color } = kit;
  const plain = (opts = {}) => art.eyes(0, 0, 48, 11, { look, ...opts });
  switch (mood) {
    case 'oh': return art.eyes(0, 0, 50, 17, { white: true, look }) + [-25, 25].map(x => `<circle cx="${x}" cy="0" r="17" fill="none" stroke="${color.stone.light}" stroke-width="3"/>`).join('');
    case 'shut': return squeezed(kit);
    case 'one': return line('M-34-7L-18 1L-34 9', color.ink.base, 5.5) + art.eyes(24, 0, 0, 13, { look });
    case 'dizzy': return spiral(-24, color) + spiral(24, color);
    case 'bliss': return plain({ happy: true });
    case 'wide': return art.eyes(0, 0, 48, 14.5, { look });
    default: return plain();
  }
}

export function bernardArt(kit) {
  const { art, color, mix } = kit;
  const s = souvenirArt(kit);
  const slot = name => `<g class="b-souvenir b-${name}" display="none">${s[name]}</g>`;
  return `<g class="b-root">
    <path d="M-44 60C-66 66-88 80-92 90C-78 94-52 92-36 82Z" fill="${color.ink.shade}"/>
    <g transform="translate(-88 84)">${slot('strawberry')}</g>
    <g class="b-back" transform="translate(-72 4)">${bag(kit)}</g>
    <path class="b-leg-l" fill="none" stroke="${color.tangerine.shade}" stroke-width="17" stroke-linecap="round"/>
    ${foot(kit, 'b-foot-l')}
    <path class="b-leg-r" fill="none" stroke="${color.tangerine.shade}" stroke-width="17" stroke-linecap="round"/>
    ${cut('body', BODY, color.ink.base, `
      <path d="M84-30C96 60 40 110-40 92C24 82 56 40 42-60Z" fill="${color.ink.shade}"/>
      <path d="M-66 6C-62-46-40-78-6-82C-28-66-46-34-50 10Z" fill="${color.ink.light}" opacity=".75"/>
      <g class="b-front">${cut('front', FRONT, color.snow.base, `
        <path d="M62-20C70 60 30 96-40 72C16 68 42 40 38-10C38-40 44-50 60-60Z" fill="${color.snow.shade}"/>`)}
        <g class="b-gulp" display="none"><ellipse class="b-gulp-blob" cx="0" cy="0" rx="26" ry="22"/></g>
      </g>`)}
    <path d="M-62-4C-30 14 24 40 60 40" fill="none" stroke="${color.cocoa.base}" stroke-width="11" stroke-linecap="round"/>
    <path d="M-61-8C-28 10 26 36 60 36" fill="none" stroke="${color.cocoa.light}" stroke-width="4" stroke-linecap="round" opacity=".8"/>
    <g transform="translate(34 38)">${slot('daisy')}</g>
    <g transform="translate(0 4)">${slot('wreath')}</g>
    <g class="b-face">
      ${art.cheeks(0, -18, 84, 11)}
      <g class="b-goggles-slot" display="none">${goggles(kit)}</g>
      <g class="b-eyes" transform="translate(0 -43)"></g>
      <g transform="translate(0 -4)">${slot('beard')}</g>
      <g class="b-cheeks">${[-1, 1].map(side => `<g class="b-puff" data-side="${side}"><circle r="27" fill="${side < 0 ? color.snow.base : color.snow.shade}"/><path d="M-10 25A27 27 0 0 0 26-8A34 34 0 0 1-10 25Z" fill="${mix(color.snow.shade, color.stone.light, 0.6)}"/><circle cx="${side * 5}" cy="2" r="14" fill="${color.coral.base}" opacity=".42"/><path d="M-17-8Q-13-18-3-19" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></g>`).join('')}</g>
      <g class="b-beak-at">${beak(kit)}<g transform="translate(0 8)">${slot('moustache')}</g></g>
    </g>
    <path class="b-sock" fill="none" stroke="${color.lime.base}" stroke-width="31" stroke-linecap="butt"/>
    <path class="b-sock-stripes" fill="none" stroke="${color.berry.base}" stroke-width="31" stroke-dasharray="11 11"/>
    <path class="b-sock-shade" fill="none" stroke="${color.ink.base}" opacity=".16" stroke-width="10" transform="translate(10.5 0)"/>
    <rect class="b-cuff" x="-19" y="-7" width="38" height="14" rx="7" fill="${mix(color.berry.base, color.berry.light, 0.35)}"/>
    ${foot(kit, 'b-foot-r')}
    <g class="b-bow" display="none">${line('M0 0C-34-44-78-22-66 8C-56 30-22 16 0 0', color.tangerine.base, 17)}${line('M0 0C-14 16-26 34-40 46', color.tangerine.shade, 15)}
      ${line('M0 0C34-44 78-22 66 8C56 30 22 16 0 0', color.lime.base, 21)}<path d="M0 0C34-44 78-22 66 8C56 30 22 16 0 0" fill="none" stroke="${color.berry.base}" stroke-width="21" stroke-dasharray="11 11"/><circle r="15" fill="${color.tangerine.shade}"/></g>
    <g class="b-hook">${slot('showercap')}</g>
    ${wing(kit, 'l')}${wing(kit, 'r')}
    <g transform="translate(56 -36)">${slot('ant')}</g>
    <g class="b-cap-at">${cap(kit, slot)}</g>
  </g>`;
}
