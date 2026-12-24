// The sea floor and the reef with everything that lives in it. Quiet colours: the sheet is the star.
import { eyeMarkup } from './art-parts.js';

const wave = (from, to, step, at) => {
  let d = '';
  for (let a = from, i = 0; a < to; a += step, i++) d += at(a, step, i);
  return d;
};

export const sand = kit => {
  const ripple = (x, y, w) => `<path d="M${x} ${y}q${w * 0.25}-22 ${w * 0.5} 0t${w * 0.5} 0"/>`;
  const ripples = [];
  for (let y = -1380, i = 0; y < 2600; y += 118, i++) for (let x = -1500 + (i % 3) * 170; x < 2700; x += 470) ripples.push(ripple(x + ((i * 97) % 110), y, 210 + ((i * 53) % 90)));
  const grains = [[60, 90], [340, 40], [700, 130], [90, 700], [420, 560], [760, 770], [250, 330], [610, 380], [-160, 260], [-240, 620], [180, -90], [520, 905]];
  return `<rect x="-1500" y="-1500" width="4200" height="4200" fill="#EAE2BF"/>
    <g fill="none" stroke="#F3EDD3" stroke-width="12" stroke-linecap="round">${ripples.join('')}</g>
    <g fill="#D3C79B">${grains.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${4 + (i % 3)}"/><circle cx="${x + 16}" cy="${y + 9}" r="3"/>`).join('')}</g>
    <g transform="translate(-185 700) rotate(-20)">${shellPebble(kit.color.berry)}</g><g transform="translate(-345 545) rotate(30)">${shellPebble(kit.color.tangerine)}</g>
    <g transform="translate(250 -110) rotate(12)">${shellPebble(kit.color.tangerine)}</g>`;
};
const shellPebble = c => `<g opacity=".55"><path d="M-34 14C-40-18-18-36 0-36C18-36 40-18 34 14Q0 30-34 14Z" fill="${c.light}"/>
  <path d="M-20 14L-9-28M0 17V-30M20 14L9-28" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>`;

// The reef's outline, with a hole for the picture frame. In landscape it stands on the right, in portrait below.
const EDGE_L = `M842-1500${wave(-1500, 2700, 140, (a, s, i) => `Q${i % 2 ? 806 : 858} ${a + s / 2} ${i % 2 ? 842 : 828} ${a + s}`)}`;
const EDGE_P = `M-1500 836${wave(-1500, 2700, 140, (a, s, i) => `Q${a + s / 2} ${i % 2 ? 806 : 856} ${a + s} ${i % 2 ? 836 : 826}`)}`;

export const reef = (kit, { portrait, frame }) => {
  const { berry, grape, stone } = kit.color;
  const body = kit.mix(kit.mix(berry.shade, grape.base, 0.6), stone.light, 0.52);
  const dark = kit.mix(body, grape.shade, 0.28), pale = kit.mix(body, '#ffffff', 0.22);
  const edge = portrait ? `${EDGE_P}V2700H-1500Z` : `${EDGE_L}H2700V-1500Z`;
  const { x, y } = frame;
  const [dx, dy] = portrait ? [0, 16] : [14, 0]; // the lighter layer lies a little further in
  const hole = (ox = 0, oy = 0) => `M${x - 60 - ox} ${y - 60 - oy}v120h120v-120Z`;
  const bumps = portrait
    ? [[60, 900, 70], [250, 1010, 46], [780, 1060, 60], [330, 880, 34], [30, 1230, 90], [480, 1240, 70], [820, 880, 80], [-140, 1000, 120], [980, 1120, 130]]
    : [[900, 270, 50], [1160, 380, 60], [880, 510, 34], [1010, 770, 60], [1190, 700, 70], [990, 300, 26], [1010, 40, 40], [1300, 120, 110], [1330, 560, 130], [890, 860, 90]];
  return `<path d="${edge}" fill="#2B2350" opacity=".16" transform="translate(${portrait ? '0 -14' : '-14 6'})"/>
    <path fill-rule="evenodd" d="${edge}${hole()}" fill="${dark}"/>
    <path fill-rule="evenodd" d="${edge}${hole(dx, dy)}" fill="${body}" transform="translate(${dx} ${dy})"/>
    ${bumps.map(([bx, by, r], i) => `<path d="${kit.art.blob(r, 7, i + 2)}" transform="translate(${bx} ${by})" fill="${dark}" opacity=".55"/><path d="${kit.art.blob(r * 0.82, 7, i + 2)}" transform="translate(${bx - r * 0.1} ${by - r * 0.12})" fill="${pale}" opacity=".5"/>`).join('')}`;
};

// --- things that grow there; drawn standing on 0,0 ---
export const weed = (kit, seed = 0) => {
  const c = kit.color.leaf;
  const blade = (x, h, lean, fill) => `<path d="M${x - 11} 0C${x - 26 + lean} ${-h * 0.35} ${x + 18 + lean} ${-h * 0.6} ${x + lean} ${-h}C${x + 34 + lean} ${-h * 0.62} ${x - 2 + lean} ${-h * 0.34} ${x + 12} 0Z" fill="${fill}"/>`;
  return seed % 2
    ? blade(-22, 84, -14, kit.mix(c.shade, '#C6CCDD', 0.2)) + blade(20, 100, 12, kit.mix(c.base, '#C6CCDD', 0.25)) + blade(0, 128, -4, kit.mix(c.light, '#C6CCDD', 0.15))
    : blade(20, 88, 16, kit.mix(c.shade, '#C6CCDD', 0.2)) + blade(-16, 116, -10, kit.mix(c.base, '#C6CCDD', 0.2));
};

export const coral = kit => {
  const c = kit.color.coral;
  const fan = 'M0 0V-34M0-20C-6-52-34-50-44-78M-26-55C-22-74-28-88-22-100M0-28C2-62 4-84 2-116M2-66C18-78 24-92 24-108M4-20C14-46 38-48 50-76M32-52C34-66 48-74 60-98';
  return `<path d="${fan}" fill="none" stroke="${kit.mix(c.base, '#9466a8', 0.35)}" stroke-width="19" stroke-linecap="round" stroke-linejoin="round" transform="translate(3 3)"/>
    <path d="${fan}" fill="none" stroke="${kit.mix(c.light, '#d8b4d8', 0.3)}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`;
};

export const polyp = kit => {
  const c = kit.color.sun;
  const arms = Array.from({ length: 9 }, (_, i) => { const a = Math.PI + (i / 8) * Math.PI; return `M0-22L${(Math.cos(a) * 40).toFixed(1)} ${(-24 + Math.sin(a) * 34).toFixed(1)}`; }).join('');
  return `<g class="arms"><path d="${arms}" stroke="${kit.mix(c.light, '#e8c8d8', 0.35)}" stroke-width="11" stroke-linecap="round"/></g>
    <path d="M-26 4C-30-16-22-32 0-32C22-32 30-16 26 4Q0 12-26 4Z" fill="${kit.mix(c.shade, '#b58ab8', 0.4)}"/><ellipse cy="-25" rx="18" ry="8" fill="${kit.mix(c.base, '#d8a8b8', 0.35)}"/>`;
};

// --- Pinch's front door, 200 x 210, middle at 0,0 ---
export const door = kit => {
  const { cocoa, sun, leaf, stone } = kit.color;
  const stones = Array.from({ length: 9 }, (_, i) => {
    const a = Math.PI + (i / 8) * Math.PI;
    return `<path d="${kit.art.blob(19, 6, i)}" transform="translate(${(Math.cos(a) * 88).toFixed(1)} ${(-8 + Math.sin(a) * 88).toFixed(1)})" fill="${i % 2 ? stone.light : kit.mix(stone.light, stone.base, 0.45)}"/>`;
  }).join('');
  return `${stones}<path d="M-92 92V-6H-68V92ZM92 92V-6H68V92Z" fill="${kit.mix(stone.light, stone.base, 0.3)}"/>
    <path d="M-72 92V-10A72 72 0 0 1 72-10V92Z" fill="#2B2350"/>
    <g class="home-light" opacity=".9"><circle cy="2" r="40" fill="${sun.shade}" opacity=".35"/></g>
    <g class="leaf"><path d="M-68 92V-10A68 68 0 0 1 68-10V92Z" fill="${cocoa.shade}"/><path d="M-68 92V-10A68 68 0 0 1 56-48V92Z" fill="${cocoa.base}"/>
      <path d="M-58 88V-10A58 58 0 0 1-34-52V88Z" fill="${cocoa.light}" opacity=".55"/><path d="M-22-66V88M16-68V88" stroke="${cocoa.shade}" stroke-width="5" opacity=".7"/>
      <circle cy="-16" r="37" fill="${sun.shade}"/><circle cx="-2" cy="-18" r="35" fill="${sun.base}"/><circle cy="-16" r="27" fill="#1B1538"/>
      <g class="peep" clip-path="url(#flat-flop-window)">${eyeMarkup('left', -12, -14, 10)}${eyeMarkup('right', 12, -14, 10)}</g>
      <path d="M-20-26Q-12-38 2-39" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".6"/>
      <circle cx="46" cy="36" r="9" fill="${sun.shade}"/><circle cx="44" cy="34" r="8" fill="${sun.light}"/><path class="keyhole" d="M46 54a5 5 0 1 1 1 0l3 12h-8Z" fill="#1B1538"/></g>
    <path d="M-84 90H84L98 112Q0 120-98 112Z" fill="${leaf.shade}"/><path d="M-80 88H80L92 106Q0 113-92 106Z" fill="${kit.mix(leaf.base, stone.light, 0.2)}"/>
    <path d="M-62 98H62" stroke="${leaf.light}" stroke-width="5" stroke-dasharray="13 11" stroke-linecap="round"/>`;
};
export const windowClip = '<clipPath id="flat-flop-window"><circle cy="-16" r="27"/></clipPath>';

// --- the picture frame: opening 120 x 120, hanging on a nail 86 above its middle ---
export const frame = kit => {
  const { sun, tangerine, ink } = kit.color;
  return `<path d="M-40-70L0-104L40-70" fill="none" stroke="${ink.light}" stroke-width="5" stroke-linejoin="round"/><circle cy="-104" r="8" fill="${ink.base}"/><circle cx="-2" cy="-106" r="3" fill="#fff"/>
    <path fill-rule="evenodd" d="M-76-76Q0-84 76-76Q84 0 76 76Q0 84-76 76Q-84 0-76-76ZM-60-60V60H60V-60Z" fill="${tangerine.shade}"/>
    <path fill-rule="evenodd" d="M-78-78Q0-86 74-78Q80 0 72 72Q0 80-78 74Q-86 0-78-78ZM-60-60V60H60V-60Z" fill="${sun.shade}"/>
    <path d="M-72-72Q0-79 66-73M-72-72Q-79 0-73 66" fill="none" stroke="${sun.light}" stroke-width="6" stroke-linecap="round"/>`;
};

// --- the three clams who keep the paint in their mouths, 170 x 140 ---
const LID = 'M-80 6C-94-30-72-56-54-60C-46-78-26-84-14-78C-4-90 14-90 22-78C38-82 54-74 58-58C76-52 92-28 80 6Q0 26-80 6Z';
const BOWL = 'M-80-2Q0 20 80-2C92 26 62 56 0 58C-62 56-92 26-80-2Z';
export const clam = (kit, colors) => {
  const { a, b } = colors;
  const deep = kit.mix(a, '#2B2350', 0.24), pale = kit.mix(a, '#ffffff', 0.4);
  return `<ellipse cx="4" cy="56" rx="84" ry="15" fill="#2B2350" opacity=".16"/>
    <g class="lid-back"><path class="mouth-dark" d="M-74 4Q-60-52 0-54Q60-52 74 4Q0 30-74 4Z" fill="#1B1538"/></g>
    <g class="gaze">${eyeMarkup('left', -22, -18, 13)}${eyeMarkup('right', 22, -18, 13)}</g>
    <g class="tongue"><path d="M-40 4Q0-14 40 4Q46 34 0 36Q-46 34-40 4Z" fill="${kit.color.coral.base}"/><g class="pearl" transform="translate(0 -2)"><circle r="21" fill="${deep}"/><circle cx="-2" cy="-2" r="19" fill="${a}"/><g class="pearl-mark"></g><circle cx="-7" cy="-9" r="5" fill="#fff" opacity=".85"/></g></g>
    <path d="${BOWL}" fill="${deep}"/><path d="M-80-2Q0 20 80-2C80 22 44 42-6 42C-50 42-84 22-80-2Z" fill="${a}"/>
    <path d="M-52 14Q-44 30-24 38M-18 20Q-16 34-6 41M18 20Q18 32 16 40M52 14Q46 28 34 36" stroke="${deep}" stroke-width="5" stroke-linecap="round" fill="none" opacity=".6"/>
    <g class="lid"><path d="${LID}" fill="${deep}"/><g clip-path="url(#flat-flop-lid)"><path d="${LID}" fill="${a}" transform="translate(-5 -7)"/><g class="lid-marks" fill="${b}"></g>
      <path d="M-66-14C-70-36-58-50-46-54" stroke="${pale}" stroke-width="9" stroke-linecap="round" fill="none"/></g>
      <g class="asleep" fill="none" stroke="#2B2350" stroke-width="6" stroke-linecap="round"><path d="M-36-14Q-24-2-12-14M12-14Q24-2 36-14"/></g></g>`;
};
export const lidClip = `<clipPath id="flat-flop-lid"><path d="${LID}"/></clipPath>`;
