// The snow chicks. The origin is between the feet; each one is known by its winter gear.
import { clipDefs, clipped, paper } from './art-base.js';

const OUTLINES = {
  'chick-ball': 'M0-72C20-72 35-57 35-36C35-15 21-3 0-3C-21-3-35-15-35-36C-35-57-20-72 0-72Z',
  'chick-hat': 'M-29-56C-30-82-14-96 1-96C17-96 31-82 29-56C10-64-10-64-29-56Z',
  'chick-boot': 'M-9-22H9L9-6C18-6 23-1 22 7H-10Z',
  'bubble-in': 'M-44 26C-62 26-64 2-46-2C-48-24-22-36-8-24C4-42 40-38 42-16C62-16 66 26 42 26Z',
};
export const chickDefs = clipDefs(OUTLINES);

export const GEAR = ['hat', 'scarf', 'muffs', 'wellies', 'sledge'];

const foot = (x, { color }) => `<path d="M${x - 9} 1C${x - 9}-3 ${x - 5}-5 ${x - 2}-5L${x - 2}-10H${x + 3}V-5C${x + 7}-5 ${x + 11}-2 ${x + 11} 1Z" fill="${color.tangerine.base}"/>`;
const boot = (x, { color }) => `<g transform="translate(${x} -5)">${paper(OUTLINES, 'chick-boot', color.leaf, { dx: 4, dy: 3 })}<path d="M-11 4H23V8H-11Z" fill="${color.leaf.shade}"/><path d="M-12-25H12V-17H-12Z" fill="${color.leaf.light}"/></g>`;

export const sledgeSvg = ({ color }, w = 84) => {
  const h = w / 2;
  return `<g class="sledge" pointer-events="none">
    <path d="M${-h + 4} -13L${-h + 10} 0M${h * 0.35} -13L${h * 0.4} 0" stroke="${color.cocoa.shade}" stroke-width="6" stroke-linecap="round"/>
    <path d="M${-h} 1H${h * 0.62}C${h * 0.95} 1 ${h * 1.12} -10 ${h * 1.02} -24" fill="none" stroke="${color.cocoa.shade}" stroke-width="6.5" stroke-linecap="round"/>
    <path d="M${-h + 2} -20H${h * 0.86}C${h * 0.94} -20 ${h * 0.94} -11 ${h * 0.86} -11H${-h + 2}C${-h - 5} -11 ${-h - 5} -20 ${-h + 2} -20Z" fill="${color.cocoa.base}"/>
    <path d="M${-h + 4} -18H${h * 0.8}" stroke="${color.cocoa.light}" stroke-width="3" stroke-linecap="round"/>
  </g>`;
};

const BACK_GEAR = {
  scarf: ({ color }) => `<g transform="translate(-24 -20)"><g class="flutter"><path d="M4-8C-14-16-28-2-44-8C-54-12-62-8-68-2L-62 14C-50 8-42 14-30 12C-16 10-8 4 6 8Z" fill="${color.lagoon.shade}"/><path d="M-56-9L-51 9M-40-7L-36 13" stroke="${color.lagoon.light}" stroke-width="5"/></g></g>`,
};
const FRONT_GEAR = {
  hat: kit => {
    const { color } = kit;
    return `<g class="bobble"><circle cx="2" cy="-101" r="13" fill="${color.snow.shade}"/><circle cy="-103" r="11.5" fill="#fff"/></g>
      ${paper(OUTLINES, 'chick-hat', color.coral, { dx: 7, dy: 5 })}
      ${clipped('chick-hat', `<path d="M-32-76C-10-86 12-86 34-76" fill="none" stroke="#fff" stroke-width="6"/>`)}
      <path d="M-30-64C-12-73 12-73 30-64C36-61 35-50 28-52C10-60-10-60-28-52C-35-50-36-61-30-64Z" fill="#fff"/>
      <path d="M8-70C16-69 24-67 30-64C36-61 35-50 28-52C21-55 14-57 7-58Z" fill="${color.snow.shade}"/>`;
  },
  scarf: ({ color }) => `<path d="M-33-26C-14-14 14-14 33-26C37-24 37-12 31-9C12 2-12 2-31-9C-37-12-37-24-33-26Z" fill="${color.lagoon.base}"/>
    <path d="M12-17C20-18 27-21 33-26C37-24 37-12 31-9C25-5 18-3 11-1Z" fill="${color.lagoon.shade}"/>
    <path d="M-22-20L-19-5M-4-16L-4 0" stroke="${color.lagoon.light}" stroke-width="5"/>`,
  muffs: ({ color }) => `<path d="M-35-44C-36-88 36-88 35-44" fill="none" stroke="${color.berry.shade}" stroke-width="7" stroke-linecap="round"/>
    ${[-37, 37].map(x => `<circle cx="${x}" cy="-40" r="17" fill="${color.berry.shade}"/><circle cx="${x - 1.5}" cy="-41.5" r="14.5" fill="${color.berry.base}"/><circle cx="${x - 6}" cy="-47" r="5" fill="${color.berry.light}"/>`).join('')}`,
  sledge: ({ color }) => `<g class="bobble"><path d="M0-68C-4-80-16-82-20-74C-20-66-8-64 0-68C6-80 18-84 22-76C22-66 8-64 0-68Z" fill="${color.grape.base}"/><circle cy="-70" r="5.5" fill="${color.grape.shade}"/></g>`,
};

const eyes = ({ art }) => `<g class="eyes">${art.eyes(0, -45, 28, 6)}</g><g class="happy" display="none">${art.eyes(0, -44, 28, 6.5, { happy: true })}</g>`;
const beak = ({ color }) => `<g transform="translate(0 -33)"><path class="beakLow" d="M-7 0C-4 7 4 7 7 0Z" fill="${color.tangerine.shade}"/><path d="M-9 1C-5-7 5-7 9 1C4 4-4 4-9 1Z" fill="${color.tangerine.base}"/></g>`;
const wing = (name, x, { color }) => `<g class="${name}" transform="translate(${x} -38)"><path d="M-7-3C-6-10 6-10 8-3C12 8 9 22 1 28C-6 22-10 8-7-3Z" fill="${color.sun.shade}"/><path d="M-6-3C-5-9 3-9 4-3C6 7 4 16 0 22C-6 16-8 6-6-3Z" fill="${color.sun.base}"/></g>`;

export const chickSvg = (kit, gear) => {
  const { color, art } = kit;
  return `<g class="chick" pointer-events="none">
    ${(BACK_GEAR[gear] || (() => ''))(kit)}
    <g class="feet">${gear === 'wellies' ? boot(-15, kit) + boot(12, kit) : foot(-12, kit) + foot(12, kit)}</g>
    <g class="ball"${gear === 'wellies' ? ' transform="translate(0 -14)"' : ''}><g class="body">
      ${gear === 'hat' || gear === 'sledge' ? '' : `<path d="M-2-70C-10-78-8-88 0-90C-1-84 2-82 4-84C6-78 6-74 3-69Z" fill="${color.sun.shade}"/>`}
      ${paper(OUTLINES, 'chick-ball', color.sun, { dx: 8, dy: 7 })}
      ${wing('wingL', -31, kit)}
      <g class="face">${art.cheeks(0, -34, 46, 6.5)}${eyes(kit)}${beak(kit)}</g>
      ${(FRONT_GEAR[gear] || (() => ''))(kit)}
      ${wing('wingR', 31, kit)}
    </g></g>
  </g>`;
};

const FLAKE = 'M0-9V9M-7.8-4.5L7.8 4.5M-7.8 4.5L7.8-4.5';
const flake = (x, y, s, { color }) => `<path transform="translate(${x} ${y}) scale(${s})" d="${FLAKE}" stroke="${color.ocean.light}" stroke-width="4.6" stroke-linecap="round" fill="none"/>`;

// What the chicks dream of. The two small dots lead down to the dreamer.
export const bubbleSvg = kit => {
  const { color, mix } = kit;
  return `<g pointer-events="none">
    <g class="trail" fill="#fff"><circle cx="8" cy="52" r="8"/><circle cx="16" cy="69" r="5"/></g>
    <g class="dream">
      <path d="M-46 36C-74 36-76 2-56-6C-58-34-26-48-8-36C8-54 50-48 52-22C76-20 78 36 46 36Z" fill="${mix(color.stone.light, color.snow.base, 0.35)}" transform="translate(2 4)"/>
      <path d="M-46 36C-74 36-76 2-56-6C-58-34-26-48-8-36C8-54 50-48 52-22C76-20 78 36 46 36Z" fill="#fff"/>
      ${clipped('bubble-in', `<rect x="-70" y="-50" width="140" height="80" fill="${mix(color.ocean.light, color.snow.base, 0.45)}"/>
        <path d="M-74 30C-58 14-42 2-24-1C0-4 20 6 36 15C48 21 60 24 74 26V40H-74Z" fill="#fff"/>
        <g transform="translate(2 1) rotate(18) scale(.46)">${sledgeSvg(kit)}</g>
        <g class="flakes">${flake(-36, -10, 0.95, kit)}${flake(2, -27, 1, kit)}${flake(36, -10, 0.95, kit)}</g>`)}
    </g></g>`;
};
