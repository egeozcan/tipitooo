// The clearing at the end of the day: pale trees, mossy ground, a log to sit on.
// It is drawn in two lights: everything with class "dusk" fades in as the evening comes.
import { ID, stroke } from './drawing.js';

// A repeatable scatter, so the forest looks the same after every turn of the screen.
const jitter = i => Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;

const eveningTop = ({ color, mix }) => mix(mix(color.grape.base, color.berry.light, 0.35), '#ffffff', 0.12);

export const forestDefs = ({ color, mix }) => `
  <linearGradient id="${ID}-sky" x2="0" y2="1"><stop stop-color="${mix(color.sun.light, '#ffffff', 0.45)}"/><stop offset="1" stop-color="${mix(color.tangerine.light, color.sand.light, 0.5)}"/></linearGradient>
  <linearGradient id="${ID}-evening" x2="0" y2="1"><stop offset=".25" stop-color="${eveningTop({ color, mix })}"/><stop offset=".68" stop-color="${mix(color.berry.light, color.coral.light, 0.5)}"/><stop offset="1" stop-color="${mix(color.sun.light, color.tangerine.light, 0.5)}"/></linearGradient>
  <radialGradient id="${ID}-halo"><stop stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <radialGradient id="${ID}-spark"><stop stop-color="${color.sun.light}"/><stop offset=".3" stop-color="${color.sun.light}" stop-opacity=".55"/><stop offset="1" stop-color="${color.sun.light}" stop-opacity="0"/></radialGradient>`;

function treeRow({ art }, { horizon, step, trunk, crown, high, tone, seed }) {
  let out = '';
  const n = Math.ceil(4000 / step);
  for (let i = 0; i < n; i++) {
    const a = jitter(i + seed), b = jitter(i * 3 + seed + 7);
    const x = Math.round(-1450 + (i + a * 0.6) * step);
    const top = Math.round(horizon - high * (0.75 + 0.5 * b));
    const r = crown * (0.85 + 0.35 * a);
    out += `<path d="M${x - trunk / 2} ${horizon + 40}L${x - trunk * 0.36} ${top}H${x + trunk * 0.36}L${x + trunk / 2} ${horizon + 40}Z" fill="${tone.trunk}"/>` +
      `<g transform="translate(${x} ${top})"><path d="${art.leafy(r, 9)}" fill="${tone.shade}"/><path d="${art.leafy(r * 0.88, 9)}" fill="${tone.base}" transform="translate(${-r * 0.08} ${-r * 0.09})"/></g>`;
  }
  return out;
}

function mossPatches(ink, horizon, ground) {
  const spots = [[-420, 0.42, 190], [90, 0.86, 170], [420, 0.22, 120], [760, 0.98, 210], [1130, 0.4, 150], [1560, 0.7, 220]];
  return spots.map(([x, k, r]) => `<ellipse cx="${x}" cy="${horizon + ground * k}" rx="${r}" ry="${r * 0.2}" fill="${ink}" opacity=".08"/>`).join('');
}

const tuft = (x, y, fill, s = 1) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M-24 0C-22-14-28-24-34-30C-20-26-14-16-11-6C-10-22-6-34 0-42C6-34 8-20 9-6C13-16 20-24 32-28C26-20 22-12 22 0Z" fill="${fill}"/>`;

const toadstool = (x, y, s, cap, stem) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M-8 0C-5-12-6-20-7-26H7C6-20 5-12 8 0Z" fill="${stem}"/><path d="M-26-24C-24-46 24-46 26-24C14-18-14-18-26-24Z" fill="${cap}"/>
  <g fill="#fff" opacity=".7"><circle cx="-10" cy="-32" r="4"/><circle cx="6" cy="-36" r="3"/><circle cx="14" cy="-28" r="3"/></g></g>`;

// An upright phone shows a wide strip of grass below the game.
const FRONT_TUFTS = [[70, 690, 1.6], [205, 760, 2.1], [420, 715, 1.5], [610, 775, 2.2], [745, 700, 1.7], [330, 830, 2], [30, 850, 2.4], [560, 880, 2], [800, 860, 2.4]];

// The same clearing in two lights.
function palettes({ color, mix }) {
  const haze = mix(color.sun.light, color.sand.light, 0.6);
  const day = w => ({ base: mix(color.leaf.light, haze, w), shade: mix(mix(color.leaf.base, color.tangerine.light, 0.3), haze, w + 0.1), trunk: mix(color.cocoa.light, haze, w + 0.06) });
  const moss = mix(color.lime.light, color.sand.light, 0.55);
  const dusk = mix(color.lagoon.base, color.grape.light, 0.5);
  const plum = mix(color.grape.light, color.berry.light, 0.35);
  return {
    day: {
      far: day(0.74), near: day(0.52), hedge: mix(color.leaf.light, moss, 0.68),
      moss, grass: mix(color.lime.base, color.sand.light, 0.55), blade: mix(color.lime.base, color.sand.light, 0.4), pool: 0.22, cap: color.coral.light, stem: color.sand.light,
    },
    evening: {
      far: { base: mix(plum, color.sand.light, 0.2), shade: mix(plum, color.grape.base, 0.22), trunk: mix(plum, color.grape.shade, 0.18) },
      near: { base: mix(mix(dusk, plum, 0.45), color.sand.light, 0.14), shade: mix(mix(dusk, plum, 0.3), color.grape.base, 0.2), trunk: mix(plum, color.grape.shade, 0.34) },
      hedge: mix(dusk, moss, 0.2), moss: mix(moss, dusk, 0.42), grass: mix(moss, dusk, 0.62), blade: mix(moss, dusk, 0.8), pool: 0.26, cap: mix(color.coral.light, plum, 0.4), stem: mix(color.sand.light, plum, 0.3),
    },
  };
}

function clearing(kit, horizon, tone) {
  const k = horizon / 440;
  const depth = 400;
  const wave = (y, a) => `M-1500 ${y}C-900 ${y - a} -300 ${y + a} 300 ${y - a * 0.4}S1300 ${y + a * 0.5} 1800 ${y - a * 0.4}S2500 ${y} 2700 ${y}V2700H-1500Z`;
  const tufts = [[-560, 90], [-170, 150], [1290, 120], [1420, 300], [-90, 330], [1650, 180], ...(k > 1 ? FRONT_TUFTS : [])];
  return `${treeRow(kit, { horizon, step: 125, trunk: 20, crown: 78 * k, high: 200 * k, tone: tone.far, seed: 3 })}
    ${treeRow(kit, { horizon, step: 215, trunk: 34, crown: 108 * k, high: 270 * k, tone: tone.near, seed: 11 })}
    <path d="${wave(horizon - 34, 22)}" fill="${tone.hedge}"/>
    <path d="${wave(horizon, 10)}" fill="${tone.moss}"/>
    <ellipse cx="620" cy="${horizon + depth * 0.5}" rx="720" ry="${depth * 0.42}" fill="#fff" opacity="${tone.pool}"/>
    ${mossPatches(kit.color.leaf.shade, horizon, depth)}
    <path d="${wave(horizon + (k > 1 ? 590 : 372), 14)}" fill="${tone.grass}" opacity=".7"/>
    ${tufts.map(([x, y, s = 1]) => tuft(x, horizon + y, tone.blade, s)).join('')}
    ${[[-300, 210, 1.1], [1370, 250, 1], [1332, 262, 0.7]].map(([x, y, s]) => toadstool(x, horizon + y, s, tone.cap, tone.stem)).join('')}`;
}

export function forest(kit, horizon) {
  const { color, mix } = kit;
  const { day, evening } = palettes(kit);
  return `<rect x="-1500" y="-1500" width="4200" height="${horizon + 1600}" fill="url(#${ID}-sky)"/>
    <g class="dusk"><rect x="-1500" y="-1500" width="4200" height="1700" fill="${eveningTop(kit)}"/><rect x="-1500" y="${horizon - 900}" width="4200" height="960" fill="url(#${ID}-evening)"/></g>
    <g class="sun"><circle r="230" fill="url(#${ID}-halo)"/><circle r="62" fill="${color.sun.base}"/><circle r="56" cx="-3" cy="-4" fill="${mix(color.sun.base, color.sun.light, 0.7)}"/></g>
    ${clearing(kit, horizon, day)}
    <g class="dusk">${clearing(kit, horizon, evening)}</g>`;
}

// A big near trunk, only half on the screen. Its roots stand on y 0, its crown hangs in from the top.
export function nearTrunk({ color, mix, art }, { height, flip }) {
  const bark = mix(color.cocoa.base, color.sand.shade, 0.38);
  const shade = mix(color.cocoa.shade, color.sand.shade, 0.3);
  const pale = mix(color.cocoa.light, color.sand.base, 0.35);
  const green = { base: mix(color.leaf.base, color.sand.shade, 0.42), shade: mix(color.leaf.shade, color.sand.shade, 0.34), light: mix(color.leaf.light, color.sand.base, 0.4) };
  const clump = (x, y, r) => `<g transform="translate(${x} ${y})"><path d="${art.leafy(r, 9)}" fill="${green.shade}"/><path d="${art.leafy(r * 0.9, 9)}" fill="${green.base}" transform="translate(${-r * 0.06} ${-r * 0.07})"/><path d="${art.leafy(r * 0.4, 6)}" fill="${green.light}" opacity=".6" transform="translate(${-r * 0.32} ${-r * 0.3})"/></g>`;
  const s = flip ? -1 : 1;
  return `<g transform="scale(${s} 1)"><path d="M-160 40C-110 10-96-40-92-120L-84 ${-height}H70L84-120C88-40 106 6 170 34C120 52-110 58-160 40Z" fill="${bark}"/>
    <path d="${flip ? `M-160 40C-110 10-96-40-92-120L-84 ${-height}H-40L-46-120C-50-30-70 20-160 40Z` : `M170 34C106 6 88-40 84-120L70 ${-height}H30L40-120C46-30 70 24 170 34Z`}" fill="${shade}"/>
    ${stroke('M-30-130C-34-190-24-230-30-300M8-200C4-260 14-330 6-400M-40-420C-36-480-44-520-38-580', 9, shade, ' opacity=".5"')}
    <ellipse cx="0" cy="-250" rx="20" ry="28" fill="${shade}"/><ellipse cx="-3" cy="-252" rx="12" ry="19" fill="${mix(shade, color.ink.base, 0.4)}"/>
    ${stroke('M-60-20C-62-60-58-90-60-130', 10, pale, ' opacity=".6"')}
    </g><g>${clump(s * -60, -height + 40, 130)}${clump(s * 110, -height + 6, 104)}${clump(s * 215, -height - 34, 82)}</g>`;
}

// Lies along y 0, cut end to the left.
export function log({ color, mix, art }, length) {
  const h = length / 2;
  const bark = mix(color.cocoa.light, color.sand.shade, 0.25);
  const shade = mix(color.cocoa.base, bark, 0.45);
  const wood = color.sand;
  return `<ellipse cx="6" cy="34" rx="${h + 14}" ry="13" fill="${color.ink.base}" opacity=".14"/>
    <path d="M${-h + 4}-33H${h - 26}C${h + 6}-32 ${h + 8} 32 ${h - 26} 33H${-h + 4}Z" fill="${bark}"/>
    <path d="M${-h + 4} 12C${-h * 0.4} 20 ${h * 0.5} 8 ${h - 4} 10C${h - 6} 24 ${h - 14} 33 ${h - 26} 33H${-h + 4}Z" fill="${shade}"/>
    <path d="M${-h + 30}-24H${h * 0.1}M${h * 0.3}-22H${h - 60}" stroke="${mix(bark, color.sand.light, 0.5)}" stroke-width="7" stroke-linecap="round" opacity=".7"/>
    ${stroke(`M${-h * 0.62} 4h70M${-h * 0.2}-4h54M${h * 0.3} 2h88M${h * 0.68}-6h40`, 5, shade)}
    <path d="M${h * 0.42}-34C${h * 0.46}-46 ${h * 0.52}-40 ${h * 0.56}-44C${h * 0.62}-50 ${h * 0.68}-40 ${h * 0.72}-42C${h * 0.8}-44 ${h * 0.84}-36 ${h * 0.86}-32C${h * 0.8}-20 ${h * 0.76}-26 ${h * 0.7}-18C${h * 0.64}-12 ${h * 0.6}-24 ${h * 0.54}-20C${h * 0.48}-16 ${h * 0.44}-24 ${h * 0.42}-34Z" fill="${mix(color.leaf.base, color.lime.light, 0.35)}"/>
    <ellipse cx="${-h + 4}" cy="0" rx="19" ry="33" fill="${wood.shade}"/><ellipse cx="${-h + 2}" cy="-1" rx="16" ry="29" fill="${wood.base}"/>
    <g fill="none" stroke="${wood.shade}" stroke-width="3"><ellipse cx="${-h + 2}" cy="-1" rx="10.5" ry="19"/><ellipse cx="${-h + 2}" cy="-1" rx="5" ry="9"/></g>`;
}

export const LEAVES = ({ color }) => [color.tangerine, color.sun, color.coral, color.lime].map(tone =>
  `<path d="M0-20C16-14 20 6 0 22C-20 6-16-14 0-20Z" fill="${tone.base}"/><path d="M0-20C16-14 20 6 0 22Z" fill="${tone.shade}"/><path d="M0-12V30" stroke="${tone.shade}" stroke-width="3" stroke-linecap="round"/>`);
