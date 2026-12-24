// The street: sky, roofs, houses, shops and what they sell, the dream cloud and the bubbles.
import { art, color, mix, paper, at, mirror, line, oval, roundRect, uid } from './art-base.js';
import { giraffeNeck, head, alarmClock, bugle } from './art-people.js';

const BLEED = 'x="-1500" y="-1500" width="4200" height="4200"';

// --- sky: one gradient per round and one for the finale, crossfaded ---
const SKIES = () => [
  [color.grape.light, color.berry.light], [color.berry.light, color.tangerine.light], [color.tangerine.light, color.sand.light],
  [mix(color.sand.base, color.sun.light, 0.5), color.lagoon.light], [color.ocean.light, color.sand.light],
];
export const skyDefs = () => SKIES().map(([a, b], i) => `<linearGradient id="button-up-sky${i}" x1="0" x2="0" y1="0.33" y2="0.55"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join('');
export const skyColor = step => mix(...SKIES()[step], 0.5);

// Houses in a row, standing on y = 0. Translucent, so they take on the colour of the sky behind them.
const ROW = [[150, 210, 'gable'], [110, 280, 'tower'], [190, 180, 'hip'], [130, 250, 'gable'], [90, 330, 'spire'], [170, 200, 'hip'], [140, 260, 'gable'], [120, 190, 'step']];
const ROOFS = {
  gable: (x, w, h) => `M${x - 10} ${-h}L${x + w / 2} ${-h - w * 0.55}L${x + w + 10} ${-h}Z`,
  hip: (x, w, h) => `M${x - 12} ${-h}L${x + w * 0.2} ${-h - 70}H${x + w * 0.8}L${x + w + 12} ${-h}ZM${x + w * 0.62} ${-h - 60}V${-h - 105}H${x + w * 0.76}V${-h - 60}Z`,
  tower: (x, w, h) => `M${x - 8} ${-h}Q${x + w / 2} ${-h - 110} ${x + w + 8} ${-h}Z`,
  spire: (x, w, h) => `M${x - 8} ${-h}L${x + w / 2} ${-h - 150}L${x + w + 8} ${-h}Z`,
  step: (x, w, h) => `M${x} ${-h}V${-h - 26}H${x + w * 0.2}V${-h - 52}H${x + w * 0.38}V${-h - 78}H${x + w * 0.62}V${-h - 52}H${x + w * 0.8}V${-h - 26}H${x + w}V${-h}Z`,
};
function roofRow({ scale, fill, opacity, lit }) {
  let x = -1500 / scale;
  let d = '', windows = '';
  for (let i = 0; x < 3400 / scale; i++) {
    const [w, h, roof] = ROW[(i * 3) % ROW.length];
    d += `M${x} 40V${-h}H${x + w}V40Z${ROOFS[roof](x, w, h)}`;
    if (i % 2) windows += `<path d="M${x + w * 0.3} ${-h + 40}h22v30h-22zM${x + w * 0.6} ${-h + 40}h22v30h-22z"/>`;
    x += w - 1;
  }
  return `<g transform="scale(${scale})"><path d="${d}" fill="${fill}" opacity="${opacity}"/><g fill="${lit}" opacity="${opacity}">${windows}</g></g>`;
}

export const backdrop = () => [0, 1, 2, 3, 4].map(i => `<rect class="sky" ${BLEED} fill="url(#button-up-sky${i})" opacity="${i ? 0 : 1}"/>`).join('') +
  `<g class="sun">${oval(0, 0, 150, 150, '#fff', 'opacity=".25"')}${oval(0, 0, 105, 105, color.sun.light)}${oval(-6, -8, 90, 90, '#FFF0B8')}</g>` +
  `<g class="far">${roofRow({ scale: 1.15, fill: color.grape.base, opacity: 0.2, lit: color.sun.light })}</g>` +
  `<g class="near">${roofRow({ scale: 0.95, fill: color.grape.shade, opacity: 0.3, lit: color.sun.light })}</g>`;

// The pavement starts at y = 0 (the heads of the cobbles), feet stand a little below it.
const PERIOD = 700;
export const STREET_PERIOD = PERIOD;
const COBBLES = [[40, 26, 44], [170, 46, 36], [300, 24, 50], [450, 48, 40], [590, 28, 46]];
export function pavement({ depth }) {
  const stones = Array.from({ length: 7 }, (_, i) => COBBLES.map(([x, y, r]) => `<path d="M${x + i * PERIOD - r} ${y}Q${x + i * PERIOD} ${y - 12} ${x + i * PERIOD + r} ${y}Q${x + i * PERIOD} ${y + 14} ${x + i * PERIOD - r} ${y}Z"/>`).join('')).join('');
  return `<rect x="-1500" y="0" width="4200" height="4200" fill="${mix(color.stone.light, color.sand.light, 0.35)}"/>
    <rect x="-1500" y="0" width="4200" height="7" fill="${mix(color.stone.light, '#ffffff', 0.55)}"/>
    <g class="cobbles"><g fill="${mix(color.stone.light, color.stone.base, 0.32)}" transform="translate(-1500 0)">${stones}</g></g>
    <rect x="-1500" y="${depth}" width="4200" height="22" fill="${mix(color.stone.base, color.stone.light, 0.5)}"/><rect x="-1500" y="${depth}" width="4200" height="6" fill="${mix(color.stone.light, '#ffffff', 0.4)}"/>
    <rect x="-1500" y="${depth + 22}" width="4200" height="4000" fill="${mix(color.stone.shade, color.ink.light, 0.35)}"/>`;
}

// --- the shopkeeper's house ---
const WALLS = () => ({
  baker: mix(color.sand.light, color.stone.light, 0.42), driver: mix(color.ocean.light, color.stone.light, 0.72),
  florist: mix(color.lime.light, color.stone.light, 0.6), band: mix(color.coral.light, color.sand.light, 0.68),
});
const BRICKS = [[60, 330], [330, 260], [700, -40], [150, 560], [360, 470], [250, -90], [820, 90], [980, 420], [1060, -60], [1150, 260], [900, 640]];

// From x = 0 to the right. `ground` is where the wall meets the pavement.
export function house({ kind, ground, width = 1300 }) {
  const wall = WALLS()[kind];
  const dark = mix(wall, color.stone.shade, 0.22);
  const brick = (x, y) => `<path d="${roundRect(x, y, 58, 24, 7)}${roundRect(x + 64, y, 40, 24, 7)}${roundRect(x + 26, y + 30, 58, 24, 7)}"/>`;
  return `<rect x="0" y="-1500" width="${width}" height="${1500 + ground}" fill="${wall}"/><g fill="${dark}" opacity=".45">${BRICKS.filter(([, y]) => y < ground - 130).map(([x, y]) => brick(x, y)).join('')}</g>
    <rect x="0" y="${ground - 58}" width="${width}" height="58" fill="${dark}"/><rect x="0" y="${ground - 58}" width="${width}" height="7" fill="${mix(wall, '#ffffff', 0.4)}"/>
    <rect x="0" y="-1500" width="16" height="${1500 + ground}" fill="${mix(wall, '#ffffff', 0.45)}"/><rect x="${width - 26}" y="-1500" width="26" height="${1500 + ground}" fill="${dark}"/>`;
}

// A clipped hedge with daisies, for the foot of tall screens.
export function hedge(y) {
  const leaf = mix(color.leaf.base, color.sand.light, 0.3), light = mix(color.leaf.light, color.sand.light, 0.3), dark = mix(color.leaf.shade, color.sand.light, 0.25);
  const step = 118, xs = Array.from({ length: 15 }, (_, i) => -430 + i * step);
  const top = xs.map((x, i) => `Q${x + step * 0.1} ${y - 34 - (i % 3) * 7} ${x + step / 2} ${y - 36 - (i % 2) * 9}T${x + step} ${y}`).join('');
  const bloom = (x, dy, i) => at(x, y + dy, Array.from({ length: 6 }, (_, p) => `<ellipse cy="-11" rx="7" ry="9" fill="${i % 3 ? '#fff' : mix(color.berry.light, '#ffffff', 0.45)}" transform="rotate(${p * 60})"/>`).join('') + oval(0, 0, 7, 7, color.sun.base));
  const tuft = (x, dy) => `M${x - 20} ${y + dy}Q${x} ${y + dy - 22} ${x + 20} ${y + dy}`;
  return `<path d="M-430 ${y}${top}V${y + 1400}H-430Z" fill="${leaf}"/>` +
    line(xs.map((x, i) => tuft(x + 40, 34 + (i % 3) * 46)).join(''), light, 7) + line(xs.map((x, i) => tuft(x + 92, 70 + (i % 2) * 70)).join(''), dark, 7) +
    xs.map((x, i) => bloom(x + 62, 8 + ((i * 53) % 110), i) + (i % 2 ? bloom(x + 14, 150 + ((i * 37) % 90), i + 1) : '')).join('');
}

// Portrait: the shop is built into the terrace under the pavement.
export const terrace = ({ kind }) => {
  const wall = WALLS()[kind];
  return `<rect x="-420" y="0" width="1640" height="2200" fill="${mix(wall, color.stone.shade, 0.16)}"/><rect x="-420" y="0" width="1640" height="12" fill="${mix(wall, color.ink.base, 0.28)}"/>${hedge(410)}`;
};

export const lantern = lit => line('M-44 34V-24C-44-52 0-56 0-32M-44-2C-30-4-22-16-20-30', color.ink.light, 9) + `<path d="${roundRect(-54, 14, 20, 44, 8)}" fill="${color.ink.base}"/>` +
  `<g class="lamp"><g transform="translate(0 -32)">${lit ? oval(0, 46, 66, 66, color.sun.light, 'opacity=".32"') : ''}<path d="M-24 22L-17 72H17L24 22Z" fill="${lit ? '#FFF1B0' : '#CBD6E6'}"/><path d="M4 22H24L17 72H6Z" fill="${lit ? color.sun.base : '#AEBBD0'}"/>
  <path d="M-32 24C-20 4 20 4 32 24ZM-20 72H20L15 82H-15ZM-6 0H6V12H-6Z" fill="${color.ink.light}"/><path d="M4 9C16 10 26 15 32 24H8Z" fill="${color.ink.base}"/></g></g>`;

// The sleeper's window, 140 x 140 around 0,0.
const SHUTTER = () => ({ base: '#C98B5C', shade: '#A56B41', light: '#E2AE84' });
export function windowFrame() {
  const wood = SHUTTER();
  const leaf = `<path d="M-116-46H-72V66H-116Z" fill="${wood.base}"/><path d="M-116-46H-72V-38H-116Z" fill="${wood.light}"/><path d="M-108-30H-80V4H-108ZM-108 16H-80V56H-108Z" fill="${wood.shade}"/>`;
  return `${mirror(leaf)}<path d="M-78 72V-12C-78-60-44-82 0-82C44-82 78-60 78-12V72Z" fill="${color.snow.base}"/><path d="M50-66C68-54 78-38 78-12V72H58V-12C58-34 52-50 50-66Z" fill="${color.snow.shade}"/><path d="M-62 72V-10C-62-48-36-66 0-66C36-66 62-48 62-10V72Z" fill="#4A4080"/>`;
}
export const windowCurtains = () => mirror(`<path d="M-62 72V-10C-62-48-36-66 0-66C-14-44-34-22-52 0C-46 18-48 50-44 72Z" fill="${color.lagoon.base}"/><path d="M-62 2C-56 6-50 4-50-2L-46 4C-50 12-56 14-62 12Z" fill="${color.sun.base}"/>${line('M-52-8C-46-26-34-42-22-52', color.lagoon.light, 5)}`);
export const windowSill = () => `<path d="${roundRect(-90, 66, 180, 20, 8)}" fill="${color.snow.shade}"/><path d="${roundRect(-90, 66, 180, 10, 5)}" fill="#fff"/>`;
const pillow = () => paper('M-60 30C-66 14-54 6-40 12C-20 4 20 4 40 12C54 6 66 14 60 30C68 50 62 68 50 66C20 72-20 72-50 66C-62 68-68 50-60 30Z', { base: '#FFFFFF', shade: '#C9D5EC', light: '#fff' }, { depth: 7 });

// Everybody has their own way of oversleeping.
export function sleeper(kind) {
  if (kind === 'giraffe') return at(-4, 8, `<g transform="translate(0 -36)">${giraffeNeck()}</g>${at(0, 40, head('giraffe', false), 'scale(.86)')}`);
  const lying = { bear: 'rotate(-16) scale(.94)', badger: 'rotate(10) scale(.92)', rooster: 'rotate(-10) scale(.86)' }[kind];
  const extra = { badger: at(16, -44, alarmClock(), 'rotate(16) scale(.8)'), rooster: at(30, 54, bugle(), 'rotate(-14) scale(.8)') }[kind] || '';
  return `${pillow()}${at(0, 14, head(kind, false), lying)}${extra}`;
}

export const bubble = r => oval(0, 0, r, r, color.lagoon.light, 'opacity=".28"') + `<circle r="${r - 3}" fill="none" stroke="#fff" stroke-width="6" opacity=".85"/><path d="M${-r * 0.72} ${-r * 0.18}C${-r * 0.66} ${-r * 0.52} ${-r * 0.42} ${-r * 0.72} ${-r * 0.14} ${-r * 0.76}" fill="none" stroke="#fff" stroke-width="${r * 0.1}" stroke-linecap="round"/><circle cx="${r * 0.5}" cy="${r * 0.56}" r="${r * 0.07}" fill="#fff" opacity=".9"/>`;

// --- shops ---
const STRIPES = () => ({ baker: [color.tangerine, '#fff'], driver: [color.ocean, '#fff'], florist: [color.berry, '#fff'], band: [color.coral, color.sun.light] });
export function awning({ w, h, kind }) {
  const [c, other] = STRIPES()[kind];
  const n = Math.round(w / 104) * 2 + 1, sw = w / n;
  const stripe = (i, fill) => `<path d="M${-w / 2 + i * sw + (i / n - 0.5) * -26} 0H${-w / 2 + (i + 1) * sw + ((i + 1) / n - 0.5) * -26}L${-w / 2 + (i + 1) * sw} ${h}A${sw / 2} ${sw * 0.42} 0 0 1 ${-w / 2 + i * sw} ${h}Z" fill="${fill}"/>`;
  return `<path d="M${-w / 2 + 14} ${h}H${w / 2 - 14}V${h + 40}Q0 ${h + 52} ${-w / 2 + 14} ${h + 40}Z" fill="${color.ink.base}" opacity=".13"/>` +
    Array.from({ length: n }, (_, i) => stripe(i, i % 2 ? other : c.base)).join('') +
    `<path d="M${-w / 2 + 13} 0H${w / 2 - 13}V11H${-w / 2 + 11}Z" fill="${mix(c.shade, color.ink.base, 0.15)}"/>`;
}

const SIGNS = {
  baker: () => at(0, 4, pigBun(), 'scale(.62)'),
  driver: () => `<g fill="none" stroke="${color.ocean.base}" stroke-width="7"><circle r="23"/><path d="M0-23V23M-23 0H23M-16-16L16 16M-16 16L16-16" stroke-width="5"/></g>${oval(0, 0, 7, 7, color.sun.shade)}`,
  florist: () => oval(0, 0, 32, 32, color.leaf.base) + Array.from({ length: 8 }, (_, i) => `<ellipse cy="-17" rx="7" ry="11" fill="#fff" transform="rotate(${i * 45})"/>`).join('') + oval(0, 0, 9, 9, color.sun.base),
  band: () => at(0, 2, drum(), 'scale(.44)'),
};
export const sign = kind => oval(1, 4, 45, 45, color.cocoa.base) + oval(0, 0, 45, 45, color.cocoa.light) + oval(0, 0, 38, 38, color.sand.light) + SIGNS[kind]();

export function shutter({ w, h, pegs }) {
  const slat = h / 9, base = mix(color.stone.light, color.sand.light, 0.25);
  return Array.from({ length: 10 }, (_, i) => { const y = h - (i + 1) * slat; return `<rect x="${-w / 2}" y="${y}" width="${w}" height="${slat + 1}" fill="${base}"/><rect x="${-w / 2}" y="${y}" width="${w}" height="${slat * 0.16}" fill="${mix(base, '#ffffff', 0.5)}"/><rect x="${-w / 2}" y="${y + slat * 0.84}" width="${w}" height="${slat * 0.17}" fill="${mix(base, color.stone.shade, 0.35)}"/>`; }).join('') +
    `<rect x="${-w / 2}" y="${h - 12}" width="${w}" height="12" fill="${color.stone.shade}"/>` +
    pegs.map(p => at(p.x, p.y, oval(1, 3, 11, 11, color.cocoa.shade) + oval(0, 0, 11, 11, color.cocoa.base) + oval(-3, -3, 4, 4, color.cocoa.light))).join('');
}

// What is behind the shutter: `floor` is the ground, `counter` the height of the counter top.
export function interior({ w, floor, counter, kind }) {
  const wood = color.cocoa;
  const wall = { baker: '#7A4A5E', driver: '#3F4C86', florist: '#3E6E66', band: '#7B2D4E' }[kind];
  const desk = `<rect x="${-w / 2}" y="${counter}" width="${w}" height="${floor - counter}" fill="${wood.base}"/><rect x="${-w / 2}" y="${counter - 12}" width="${w}" height="20" fill="${wood.light}"/><rect x="${-w / 2}" y="${counter + 8}" width="${w}" height="12" fill="${wood.shade}"/>` +
    [-0.3, 0, 0.3].map(k => `<path d="${roundRect(k * w - w * 0.12, counter + 36, w * 0.24, Math.max(40, floor - counter - 64), 10)}" fill="${wood.shade}" opacity=".5"/>`).join('');
  const back = `<rect x="${-w / 2}" y="0" width="${w}" height="${floor}" fill="${wall}"/><path d="M${-w / 2} 0H${w / 2}V${counter * 0.4}Q0 ${counter * 0.52} ${-w / 2} ${counter * 0.4}Z" fill="#fff" opacity=".07"/>`;
  return back + INSIDE[kind]({ w, floor, counter, desk });
}
const INSIDE = {
  baker: ({ w, counter, desk }) => {
    const shelf = y => `<rect x="${-w * 0.42}" y="${y}" width="${w * 0.84}" height="12" fill="${color.cocoa.light}"/>` + [-0.28, -0.09, 0.1, 0.29].map(k => at(k * w, y - 22, loaf(), 'scale(.8)')).join('');
    return (counter > 300 ? shelf(counter * 0.42) + shelf(counter * 0.68) : '') + desk;
  },
  driver: ({ w, floor, counter, desk }) => at(w > 500 ? -w * 0.18 : 0, counter > 300 ? counter - 24 : floor - 30, engine(), `scale(${counter > 300 ? 1 : 0.86})`) + (counter > 300 ? desk : `<g transform="translate(${w * 0.36} 0)"><rect x="-90" y="${counter}" width="${w * 0.14 + 90}" height="${floor - counter}" fill="${color.cocoa.base}"/><rect x="-96" y="${counter - 12}" width="${w * 0.14 + 96}" height="20" fill="${color.cocoa.light}"/></g>`),
  florist: ({ w, counter, desk }) => desk + [-0.34, -0.02, 0.3].map((k, i) => at(k * w, counter - 12, bucket(i), `scale(${w > 500 ? 1.15 : 0.86})`)).join(''),
  band: ({ w, floor }) => {
    const swag = (x, sw) => `<path d="M${x} 0H${x + sw}C${x + sw} 60 ${x + sw * 0.7} 74 ${x + sw / 2} 74C${x + sw * 0.3} 74 ${x} 60 ${x} 0Z" fill="${color.berry.base}"/>` + line(`M${x + 6} 34Q${x + sw / 2} 92 ${x + sw - 6} 34`, color.sun.base, 7);
    return `<path d="M${-w / 2} 0H${-w * 0.3}C${-w * 0.34} ${floor * 0.4} ${-w * 0.4} ${floor * 0.7} ${-w * 0.42} ${floor}H${-w / 2}ZM${w / 2} 0H${w * 0.3}C${w * 0.34} ${floor * 0.4} ${w * 0.4} ${floor * 0.7} ${w * 0.42} ${floor}H${w / 2}Z" fill="${color.berry.shade}"/>` +
      [0, 1, 2, 3].map(i => swag(-w / 2 + (i * w) / 4, w / 4)).join('') + `<rect x="${-w / 2}" y="${floor - 26}" width="${w}" height="26" fill="${color.cocoa.light}"/><rect x="${-w / 2}" y="${floor - 26}" width="${w}" height="8" fill="${color.sand.base}"/>`;
  },
};

const loaf = () => paper('M-34 22C-40-6-22-18 0-18C22-18 40-6 34 22Z', { base: '#E2A45E', shade: '#BF7E3B', light: '#F6CB90' }, { depth: 5 }) + line('M-14-8L-20 4M2-10L-4 2M18-8L12 4', '#BF7E3B', 5);
export const engine = () => mirror(`<rect x="-92" y="-30" width="34" height="30" rx="8" fill="${color.ink.light}"/>`) + `<rect x="-24" y="-262" width="48" height="60" fill="${color.ink.light}"/><path d="M-38-280H38L30-250H-30Z" fill="${color.coral.base}"/>` +
  `<rect x="-100" y="-60" width="200" height="34" rx="8" fill="${color.coral.base}"/><rect x="-100" y="-40" width="200" height="14" rx="7" fill="${color.coral.shade}"/>` +
  paper('M-88-134C-88-184-48-222 0-222C48-222 88-184 88-134C88-84 48-48 0-48C-48-48-88-84-88-134Z', color.lagoon, { depth: 12 }) + oval(0, -135, 62, 62, color.lagoon.shade) + oval(-3, -138, 56, 56, color.lagoon.base) +
  mirror(oval(-46, -178, 6, 6, color.lagoon.light) + oval(-70, -134, 6, 6, color.lagoon.light) + oval(-46, -88, 6, 6, color.lagoon.light)) + oval(0, -138, 30, 30, color.sun.shade) + oval(0, -138, 25, 25, '#FFF3C4');
const carrot = () => `<path d="M-4-30L-12-52M2-30L2-56M8-30L16-50" stroke="${color.leaf.base}" stroke-width="7" stroke-linecap="round"/>` + paper('M-14-26C-8-34 12-34 17-26C18-6 10 18 2 34C-6 18-16-6-14-26Z', color.tangerine, { depth: 5 });
// Full to the brim, from the back to the front: with every bunch sold, one lettuce, one carrot and one daisy go.
const STEMS = [
  [[4, -116], [-22, -98], [25, -96], [-23, -72], [22, -74]].map(([x, y]) => () => at(x, y, lettuce(), 'scale(.62)')),
  [[2, -100, 2], [-19, -92, -12], [23, -90, 13], [-29, -76, -24], [6, -78, 5]].map(([x, y, turn]) => () => at(x, y, carrot(), `rotate(${turn})`)),
  [[3, -120], [-23, -106], [27, -100], [-27, -78], [6, -82]].map(([x, y]) => () => at(x, y, flower(), 'scale(1.1)')),
];
export const bucket = i => at(0, 0, `<g class="wares">${STEMS[i].map(draw => `<g class="ware">${draw()}</g>`).join('')}</g>` + paper('M-44-58H44L34 0H-34Z', color.stone, { depth: 7 }) + `<path d="M-48-64H48V-52H-48Z" fill="${color.stone.light}"/>`);
const flower = () => line('M0 0V34', color.leaf.shade, 6) + Array.from({ length: 7 }, (_, i) => `<ellipse cy="-13" rx="7" ry="10" fill="#fff" transform="rotate(${i * 51.4})"/>`).join('') + oval(0, 0, 8, 8, color.sun.base);

// --- goods ---
const BUN = { base: '#EDB26B', shade: '#C98442', light: '#FBD9A2' };
export const pigBun = () => mirror(`<path d="M-26-16C-44-38-68-20-56 2C-46 14-26 6-20-4Z" fill="${BUN.shade}"/><path d="M-32-13C-44-26-57-14-50-3C-43 5-30 1-27-6Z" fill="${BUN.light}"/>`) + `<path d="M-13-24L-14-42L-4-31L2-46L7-30L18-38L13-22Z" fill="${BUN.shade}" stroke="${BUN.shade}" stroke-width="4" stroke-linejoin="round"/>` +
  paper('M-46 8C-46-18-26-28 0-28C26-28 46-18 46 8C46 24 30 30 0 30C-30 30-46 24-46 8Z', BUN, { depth: 7 }) + line('M-20-10Q0-20 20-10M-16 4Q0-4 16 4', BUN.shade, 5);
export const ticket = () => { const d = 'M-46-26H46V-9A9 9 0 0 0 46 9V26H-46V9A9 9 0 0 0-46-9Z'; return paper(d, color.sun, { depth: 5 }) + line('M22-18V18', '#fff', 5, 'stroke-dasharray="2 9"') + at(-12, 0, art.star(13, color.tangerine.base, color.tangerine.shade)); };
export const lettuce = () => at(0, 0, `<path d="M0 34C-16 36-24 24-26 14C-48 16-56-6-42-16C-52-34-28-50-16-40C-8-58 18-54 20-40C38-48 54-28 42-16C56-4 46 18 26 14C24 26 14 36 0 34Z" fill="${color.leaf.base}"/><path d="M0 28C-10 26-16 12-18 2C-36 4-40-10-28-16C-32-28-16-36-8-28C-2-42 14-38 14-28C28-34 36-20 28-12C36-2 26 6 14 2C14 14 8 28 0 28Z" fill="${color.lime.base}"/><path d="M-2 22C-6 6-6-8-2-22" stroke="${color.lime.light}" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M-18 26H18L10 44H-10Z" fill="${color.berry.base}"/>`);
// A bunch of lettuce, carrot and one daisy, with up to two bites missing.
export function bunch(bites = 0) {
  const all = at(-40, -22, carrot(), 'rotate(-38)') + at(38, -44, flower(), 'rotate(24) scale(1.25)') + lettuce();
  if (!bites) return all;
  const id = uid();
  const holes = [[-26, -34], [34, -10]].slice(0, bites).map(([x, y]) => oval(x, y, 17, 15, '#000') + oval(x + 14, y + 10, 13, 12, '#000')).join('');
  return `<mask id="${id}"><rect x="-120" y="-120" width="240" height="240" fill="#fff"/>${holes}</mask><g mask="url(#${id})">${all}</g>`;
}
export const tuba = () => line('M6 40C-34 46-50 26-46 0V-20C-46-40-14-40-14-20V12C-14 28 22 28 22 10V-40', color.sun.shade, 17) + line('M4 38C-34 44-50 24-48-2V-22C-46-40-16-40-16-22V10C-16 26 20 26 20 8V-40', color.sun.base, 11) +
  `<path d="M-8-62C4-54 14-46 14-34H30C30-46 42-54 54-62C40-78 6-78-8-62Z" fill="${color.sun.base}"/><path d="M-8-62C6-74 40-74 54-62C40-54 6-54-8-62Z" fill="${color.sun.shade}"/>` + line('M-32-2H-4M-32 10H-4', color.sun.light, 6);
export const drum = () => paper('M-46-18V26C-30 44 30 44 46 26V-18Z', color.coral, { depth: 7 }) + line('M-44-8L-24 34L-2-4L20 36L44-8', '#fff', 5) + `<path d="M-50-20C-50-36 50-36 50-20C50-4-50-4-50-20Z" fill="${color.sun.shade}"/><path d="M-46-23C-46-35 46-35 46-23C46-12-46-12-46-23Z" fill="#fff"/>`;

// --- the dream ---
export const dreamCloud = () => {
  const d = 'M-150 116C-204 112-210 36-168 14C-204-30-174-104-112-100C-96-160-14-176 22-138C66-174 140-152 140-92C190-88 206-18 172 16C206 60 176 122 126 118C96 160 24 164-2 138C-40 164-116 158-150 116Z';
  return `<g transform="translate(6 8) scale(1.05 1.27)"><path d="${d}" fill="#C9D9F2" transform="translate(5 9)"/><path d="${d}" fill="#fff"/><path d="${d}" fill="${mix(color.lagoon.light, '#ffffff', 0.62)}" transform="scale(.885)"/></g>`;
};
