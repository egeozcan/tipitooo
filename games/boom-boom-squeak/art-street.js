// The town at night. Everything here is dusk-coloured on purpose: only pyjamas, things and lit
// windows are bright, so a child sees at once what can be touched.
import { ID, url } from './art-parts.js';

const dusk = ({ color, mix }, name, k = 0.66) => {
  const c = color[name], ink = color.ink.light;
  return { base: mix(c.base, ink, k), shade: mix(c.shade, color.ink.base, 0.5), light: mix(c.light, ink, k * 0.85) };
};
export const WALLS = ['coral', 'lagoon', 'sun', 'leaf'];

const doorPath = (w, h, r = w / 2) => `M${-w / 2} 0V${-h + r}A${w / 2} ${r} 0 0 1 ${w / 2} ${-h + r}V0Z`;
export const DOORS = { small: { w: 110, h: 210 }, wide: { w: 160, h: 222 }, double: { w: 230, h: 284 } };
export const BIG_DOOR = `${ID}-big-door`;

export const skyDefs = ({ color, mix }) => `
  <linearGradient id="${ID}-sky" x2="0" y2="1"><stop stop-color="${color.ink.light}"/><stop offset=".3" stop-color="${mix(color.ink.light, color.grape.base, 0.7)}"/><stop offset=".62" stop-color="${mix(color.berry.light, color.grape.light, 0.4)}"/></linearGradient>
  <linearGradient id="${ID}-water" x2="1"><stop stop-color="${color.ocean.light}"/><stop offset="1" stop-color="${color.lagoon.light}"/></linearGradient>
  <linearGradient id="${ID}-beam" x2="0" y2="1"><stop stop-color="${color.sun.light}" stop-opacity=".75"/><stop offset="1" stop-color="${color.sun.light}" stop-opacity="0"/></linearGradient>
  <radialGradient id="${ID}-glow"><stop stop-color="#fff" stop-opacity=".75"/><stop offset=".55" stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <clipPath id="${BIG_DOOR}"><path d="${doorPath(DOORS.double.w, DOORS.double.h)}"/></clipPath>`;

// Drawn round 0,0 at the horizon, so it can slide up and down with the street.
export const sky = ({ color, art }, y) => {
  const stars = [[-420, 330, 9], [-160, 470, 7], [70, 400, 10], [250, 560, 7], [420, 370, 8], [500, 640, 9], [760, 600, 6], [930, 330, 8], [1180, 480, 10], [1420, 380, 8], [330, 760, 9], [640, 860, 8], [120, 900, 7], [880, 800, 8]];
  return `<rect x="-1500" y="${y - 1100}" width="4200" height="1500" fill="url(#${ID}-sky)"/><rect x="-1500" y="-1600" width="4200" height="${Math.max(0, y + 501)}" fill="${color.ink.light}"/><rect x="-1500" y="${y}" width="4200" height="2700" fill="${color.ink.light}"/>
    <g fill="${color.sun.light}" opacity=".75">${stars.map(([x, up, r]) => `<path d="${art.starPath(r, 0.42, 4)}" transform="translate(${x} ${y - up})"/>`).join('')}</g>`;
};

export const moon = ({ color }) => `
  <circle class="halo" r="122" fill="${color.sun.light}" opacity=".16"/><circle r="96" fill="${color.sun.light}" opacity=".2"/>
  <circle r="75" fill="${color.sun.base}" opacity=".85"/><circle cx="-4" cy="-4" r="71" fill="${color.sun.light}"/>
  <path d="M-62-22C-54-50-28-66-2-66C-28-52-44-34-52-4C-58-6-64-12-62-22Z" fill="#fff" opacity=".6"/>
  <circle cx="24" cy="-26" r="13" fill="${color.sun.base}" opacity=".55"/><circle cx="-14" cy="24" r="17" fill="${color.sun.base}" opacity=".45"/><circle cx="36" cy="26" r="8" fill="${color.sun.base}" opacity=".5"/>`;

// One long jagged row, a third as fast as the street.
export const farRoofs = ({ color, mix }) => {
  const heights = [120, 170, 90, 150, 200, 110, 160, 130, 210, 100, 180, 140];
  let d = 'M-900 400', x = -900;
  for (let i = 0; x < 4300; i++) {
    const h = heights[i % heights.length], w = 130 + (i * 37) % 90;
    d += i % 3 === 0 ? `V${-h}L${x + w / 2} ${-h - 66}L${x + w} ${-h}` : i % 3 === 1 ? `V${-h}H${x + w * 0.2}V${-h - 26}H${x + w * 0.36}V${-h}H${x + w}` : `V${-h + 20}Q${x + w / 2} ${-h - 70} ${x + w} ${-h + 20}`;
    x += w;
  }
  const lit = Array.from({ length: 24 }, (_, i) => `<rect x="${-840 + i * 211}" y="${-60 - (i * 53) % 70}" width="15" height="21" rx="5"/>`).join('');
  return `<path d="${d}V400Z" fill="${mix(color.grape.base, color.ink.light, 0.55)}"/><g fill="${color.sun.light}" opacity=".45">${lit}</g>`;
};

// --- houses ---------------------------------------------------------------------------------

const SIGNS = {
  loaf: c => `<path d="M-20 12C-24-2-22-14-10-15C-2-18 4-18 11-15C22-14 24-2 20 12Q0 17-20 12Z" fill="${c.cocoa.light}"/><path d="M-10-9l4 11M1-10l4 11M11-9l3 10" stroke="${c.sand.light}" stroke-width="4" stroke-linecap="round"/>`,
  boot: c => `<path d="M-13-19H4V-2C10 2 20 2 20 12V16H-13Z" fill="${c.berry.shade}"/><path d="M-15-21H6V-13H-15Z" fill="${c.berry.light}"/><path d="M-14 13H21V19H-14Z" fill="${c.cocoa.shade}"/>`,
  clock: c => `<circle r="20" fill="${c.ocean.base}"/><circle r="14" fill="#fff"/><path d="M0-9V0L7 4" stroke="${c.ink.base}" stroke-width="4" stroke-linecap="round" fill="none"/>`,
  scissors: c => `<path d="M-14-18L8 6M14-18L-8 6" stroke="${c.stone.shade}" stroke-width="6" stroke-linecap="round"/><circle cx="-11" cy="11" r="6" fill="none" stroke="${c.tangerine.base}" stroke-width="5"/><circle cx="11" cy="11" r="6" fill="none" stroke="${c.tangerine.base}" stroke-width="5"/>`,
};
export const SIGN_NAMES = Object.keys(SIGNS);

const ROOFS = {
  gable: (w, y) => [`M${-w / 2 - 22} ${y + 8}L${-w * 0.08} ${y - 96}Q0 ${y - 106} ${w * 0.08} ${y - 96}L${w / 2 + 22} ${y + 8}Z`, `M${w * 0.02} ${y - 102}Q${w * 0.06} ${y - 102} ${w * 0.08} ${y - 96}L${w / 2 + 22} ${y + 8}H${w * 0.2}Z`],
  barrel: (w, y) => [`M${-w / 2 - 16} ${y + 8}C${-w / 2 - 6} ${y - 98} ${w / 2 + 6} ${y - 98} ${w / 2 + 16} ${y + 8}Z`, `M${w * 0.1} ${y - 70}C${w * 0.4} ${y - 62} ${w / 2 + 10} ${y - 40} ${w / 2 + 16} ${y + 8}H${w * 0.24}C${w * 0.26} ${y - 26} ${w * 0.2} ${y - 52} ${w * 0.1} ${y - 70}Z`],
  steps: (w, y) => [`M${-w / 2 - 10} ${y + 8}V${y - 18}H${-w * 0.32}V${y - 48}H${-w * 0.15}V${y - 80}H${w * 0.15}V${y - 48}H${w * 0.32}V${y - 18}H${w / 2 + 10}V${y + 8}Z`, `M${w * 0.06} ${y - 80}H${w * 0.15}V${y - 48}H${w * 0.32}V${y - 18}H${w / 2 + 10}V${y + 8}H${w * 0.22}Z`],
  hat: (w, y) => [`M${-w / 2 - 24} ${y + 8}C${-w * 0.2} ${y - 6} ${-w * 0.16} ${y - 70} ${w * 0.05} ${y - 112}C${w * 0.12} ${y - 60} ${w * 0.26} ${y - 8} ${w / 2 + 24} ${y + 8}Z`, `M${w * 0.05} ${y - 112}C${w * 0.12} ${y - 60} ${w * 0.26} ${y - 8} ${w / 2 + 24} ${y + 8}H${w * 0.2}C${w * 0.12} ${y - 20} ${w * 0.07} ${y - 60} ${w * 0.05} ${y - 112}Z`],
};
export const ROOF_NAMES = Object.keys(ROOFS);

// Origin on the pavement's back edge, middle of the door.
export function house(kit, { wall, roof, sign, door = 'small', tall = 0, flip = 1 }) {
  const { color, mix } = kit;
  const c = dusk(kit, wall), r = dusk(kit, { coral: 'grape', lagoon: 'berry', sun: 'ocean', leaf: 'cocoa' }[wall], 0.42);
  const w = door === 'double' ? 400 : 292;
  const top = -352 - tall - (door === 'double' ? 62 : 0);
  const d = DOORS[door];
  const [roofD, roofShade] = ROOFS[roof](w, top);
  const trim = mix(c.light, color.snow.base, 0.25);
  return `
    <path d="M${flip * w * 0.24} ${top - 20}V${top - 118}L${flip * w * 0.24 + 40} ${top - 126}V${top}Z" fill="${r.shade}"/><path d="M${flip * w * 0.24 - 7} ${top - 112}L${flip * w * 0.24 + 46} ${top - 124}V${top - 138}L${flip * w * 0.24 - 7} ${top - 126}Z" fill="${c.light}"/>
    <path d="M${-w / 2} 34V${top}H${w / 2}V34Z" fill="${c.base}"/>
    <path d="M${w * 0.3} ${top}H${w / 2}V34H${w * 0.36}C${w * 0.42} ${top * 0.4} ${w * 0.38} ${top * 0.7} ${w * 0.3} ${top}Z" fill="${c.shade}" opacity=".45"/>
    <path d="M${-w / 2} 34V${top}H${-w / 2 + 20}Q${-w / 2 + 10} ${top * 0.4} ${-w / 2 + 14} 34Z" fill="${c.light}" opacity=".55"/>
    <path d="M${-w / 2} ${top + 20}H${w / 2}V${top}H${-w / 2}Z" fill="${c.shade}" opacity=".5"/>
    <path d="${roofD}" fill="${r.base}"/><path d="${roofShade}" fill="${r.shade}" opacity=".6"/>
    <path d="${doorPath(d.w + 26, d.h + 14)}" fill="${trim}"/>
    <path class="inside" d="${doorPath(d.w, d.h)}" fill="${color.sun.light}"/>
    <path d="${doorPath(d.w * 0.7, d.h * 0.82)}" fill="${color.tangerine.light}" opacity=".55"/>
    ${door === 'double' ? '' : signBoard(kit, sign, flip)}`;
}

const signBoard = ({ color }, name, flip) => `<g transform="translate(${flip * 113} -176)"><path d="M0-42V-26" stroke="${color.ink.base}" stroke-width="5"/><path d="M${-flip * 22}-43H${flip * 20}" stroke="${color.ink.base}" stroke-width="6" stroke-linecap="round"/><circle r="31" fill="${color.sand.shade}"/><circle cx="-1" cy="-2" r="28" fill="${color.sand.light}"/>${SIGNS[name](color)}</g>`;

// A door leaf hinged on its left edge; the house shrinks it sideways to open it.
export function doorLeaf({ color, mix }, { door, wall, half = 0 }) {
  const d = DOORS[door];
  const c = color[{ coral: 'lagoon', lagoon: 'coral', sun: 'berry', leaf: 'ocean' }[wall]];
  const paint = mix(c.base, color.ink.light, 0.5), dark = mix(c.shade, color.ink.base, 0.35), lite = mix(c.light, color.ink.light, 0.4);
  if (half) {
    const w = d.w / 2;
    // The right half is the left one mirrored, so both hang from their outer edge.
    return `<path d="M0 0V${-d.h + w}A${w} ${w} 0 0 1 ${w} ${-d.h}V0Z" fill="${paint}"/><path d="M${w * 0.18}-26V${-d.h + w}A${w * 0.8} ${w * 0.8} 0 0 1 ${w * 0.84} ${-d.h + 24}V-26Z" fill="none" stroke="${dark}" stroke-width="7"/><circle cx="${w - 16}" cy="-112" r="9" fill="${color.sun.base}"/>`;
  }
  return `<g transform="translate(${d.w / 2} 0)"><path d="${doorPath(d.w, d.h)}" fill="${paint}"/><path d="M${d.w * 0.2} 0V${-d.h + 14}Q${d.w * 0.5} ${-d.h * 0.86} ${d.w / 2} ${-d.h + d.w / 2}V0Z" fill="${dark}" opacity=".45"/>
    <path d="M${-d.w * 0.32}-22V-92H${d.w * 0.32}V-22Z" fill="${dark}" opacity=".5"/><circle cy="${-d.h * 0.66}" r="${d.w * 0.19}" fill="${lite}"/><path d="M0 ${-d.h * 0.66 - d.w * 0.19}V${-d.h * 0.66 + d.w * 0.19}M${-d.w * 0.19} ${-d.h * 0.66}H${d.w * 0.19}" stroke="${dark}" stroke-width="5"/><circle cx="${d.w * 0.34}" cy="-104" r="8" fill="${color.sun.base}"/></g>`;
}

// Seen from the street: his own bed, turned down and glowing.
export const hugosBed = ({ color }) => `<g transform="translate(4 0)"><path d="M-46 0V-46H-38V-34H34V-74Q46-84 48-62V0H40V-12H-38V0Z" fill="${color.cocoa.base}"/><path d="M-38-32C-20-40 6-40 14-34L20-14H-38Z" fill="${color.coral.base}"/><path d="M-14-37H4L8-14H-14Z" fill="${color.lagoon.base}"/><ellipse cx="24" cy="-40" rx="13" ry="9" fill="#fff"/></g>`;

export const giantShadow = ({ color }) => `<g fill="${color.ink.base}" opacity=".88"><circle cx="-70" cy="-214" r="58"/><circle cx="74" cy="-214" r="58"/><path d="M-78-120C-82-196-40-226 2-226C46-226 84-194 80-120C130-90 140-20 140 220H-140C-140-20-128-90-78-120Z"/><path d="M-54-196C-40-276 20-300 66-262C88-244 96-214 92-190L80-192C76-224 60-236 44-232C46-214 46-206 50-194Z"/><circle cx="88" cy="-180" r="19"/></g>`;

// The wedge of light an open door throws over the pavement and the path.
export const doorLight = (w, reach = 118) => `<path d="M${-w / 2} 0H${w / 2}L${w / 2 + 90} ${reach}H${-w / 2 - 34}Z" fill="${url('beam')}"/>`;

// --- windows and who sleeps in them ---------------------------------------------------------

const SLEEPERS = {
  cat: c => `<path d="M-26 34C-28 12-26-6-22-18L-10-8H8L20-18C25-4 28 14 26 34Z" fill="${c.tangerine.base}"/><path d="M6-8H8L20-18C25-4 28 14 26 34H12C18 18 14 2 6-8Z" fill="${c.tangerine.shade}"/><path d="M-13 8q5 5 10 0M5 8q5 5 10 0M-2 15q3 3 6 0" stroke="${c.ink.base}" stroke-width="3.5" stroke-linecap="round" fill="none"/><path d="M-14-9C-12-30 2-34 12-26L26-12Q20-14 16-10Q2-4-14-9Z" fill="${c.grape.base}"/><circle cx="27" cy="-9" r="7" fill="#fff"/>`,
  fish: c => `<path d="M-26 34C-34 6-20-12-14-16H14C22-10 34 8 26 34Z" fill="${c.lagoon.light}"/><path d="M-29 8Q0 0 29 8C30 18 28 28 26 34H-26C-29 26-30 16-29 8Z" fill="${c.ocean.light}"/><path d="M-13 20C-5 8 8 9 13 18L22 11V29L13 22C6 31-6 31-13 20Z" fill="${c.coral.base}"/><path d="M-6 18q3 4 7 0" stroke="${c.ink.base}" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M-17-16H17" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle class="zzz" cx="-8" cy="-26" r="7" fill="#fff" opacity=".85"/>`,
  cactus: c => `<path d="M-15 16H15L11 34H-11Z" fill="${c.tangerine.shade}"/><path d="M-12 17V-10C-12-28 12-28 12-10V17Z" fill="${c.leaf.base}"/><path d="M12 6H20C27 6 26-6 26-10M-12 0H-18C-26 0-25-10-25-14" stroke="${c.leaf.base}" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M4 17V-22C12-20 12-14 12-10V17Z" fill="${c.leaf.shade}"/><path d="M-14-12H14V0Q7 3 0-2Q-7 3-14 0Z" fill="${c.berry.base}"/><path d="M-5 8q5 5 9 0" stroke="${c.ink.base}" stroke-width="3" stroke-linecap="round" fill="none"/>`,
  granny: c => `<path d="M-26 34C-26 16-14 12 0 12C14 12 26 16 26 34Z" fill="${c.ocean.base}"/><circle cx="0" cy="-2" r="17" fill="${c.sand.base}"/><path d="M-18-4C-20-24 20-24 18-4C10-14-8-14-18-4Z" fill="${c.stone.light}"/><circle cy="-23" r="9" fill="${c.stone.light}"/><path d="M-11 0q4 4 8 0M4 0q4 4 8 0M-3 9q4 3 7 0" stroke="${c.ink.base}" stroke-width="3" stroke-linecap="round" fill="none"/>`,
};
export const SLEEPER_NAMES = Object.keys(SLEEPERS);

const PANE = 'M-33 38V-14A33 30 0 0 1 33-14V38Z';
export function windowArt({ color, mix }, { wall, sleeper }) {
  const c = dusk({ color, mix }, wall);
  const frame = mix(c.light, color.snow.base, 0.3);
  return `<path d="M-41 40V-14A41 39 0 0 1 41-14V40Z" fill="${frame}"/>
    <path d="${PANE}" fill="${mix(color.ocean.shade, color.ink.base, 0.45)}"/><path d="M-26-4C-26-22-12-32 0-33L-20 14Z" fill="#fff" opacity=".12"/>
    <path d="M0-44V38M-33-8H33" stroke="${frame}" stroke-width="5"/>
    <g class="lit" opacity="0"><path d="${PANE}" fill="${color.sun.light}"/><g class="who">${SLEEPERS[sleeper](color)}</g></g>
    <path d="M-48 36H48L44 50H-44Z" fill="${frame}"/><path d="M-46 44H46L44 50H-44Z" fill="${c.shade}" opacity=".5"/>`;
}

export const streetLamp = ({ color }) => `<path d="M-5 20V-262H5V20Z" fill="${color.ink.base}"/><path d="M-14 20H14L8-10H-8Z" fill="${color.ink.base}"/><circle cy="-286" r="54" fill="${color.sun.light}" opacity=".18"/><path d="M-20-268L-26-306H26L20-268Z" fill="${color.sun.light}"/><path d="M4-268L6-306H26L20-268Z" fill="${color.sun.base}" opacity=".6"/><path d="M-32-306L-8-328H8L32-306Z" fill="${color.ink.base}"/><path d="M-22-262H22V-270H-22Z" fill="${color.ink.base}"/>`;

// --- ground ---------------------------------------------------------------------------------

export function pavement({ color, mix }, from, to) {
  const c = mix(color.grape.light, color.stone.base, 0.45);
  const dark = mix(c, color.ink.light, 0.35), lite = mix(c, '#ffffff', 0.35);
  const joints = [], shines = [];
  for (let x = from; x < to; x += 150) joints.push(`M${x + 75} -30L${x + 58} 54`);
  for (let x = from + 40; x < to; x += 610) shines.push(`<ellipse cx="${x}" cy="${-14 + (x % 7) * 2}" rx="${46 + (x % 5) * 9}" ry="5"/>`);
  return `<path d="M${from}-32H${to}V72H${from}Z" fill="${c}"/><path d="M${from}-32H${to}V-20H${from}Z" fill="${dark}" opacity=".6"/>
    <path d="${joints.join('')}" stroke="${dark}" stroke-width="4" opacity=".6"/><g fill="#fff" opacity=".3">${shines.join('')}</g>
    <path d="M${from} 52H${to}V72H${from}Z" fill="${lite}"/><path d="M${from} 64H${to}V74H${from}Z" fill="${dark}"/>`;
}

export function road({ color, mix }) {
  const c = mix(color.grape.shade, color.ink.base, 0.45);
  const glow = [[-900, 90], [-420, 120], [-60, 80], [250, 130], [640, 100], [980, 120], [1330, 90], [1800, 120], [2250, 90]];
  return `<rect x="-1500" y="0" width="4200" height="2400" fill="${c}"/><rect x="-1500" y="0" width="4200" height="26" fill="${mix(c, color.ink.shade, 0.55)}"/>
    <g fill="${mix(c, color.grape.light, 0.35)}" opacity=".45">${glow.map(([x, w], i) => `<ellipse cx="${x}" cy="${70 + (i % 3) * 46}" rx="${w}" ry="${11 + (i % 2) * 5}"/>`).join('')}</g>`;
}
