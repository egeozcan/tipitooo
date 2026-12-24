// The five things. Origin at the bottom middle; TOP says how high a foot lands on them.
import { foamHeap, ID } from './art-parts.js';

export const TOP = { drum: 86, duck: 86, mattress: 66, washtub: 78, cushion: 58, mat: 6 };
// How much of that height gives way under a foot.
export const GIVE = { drum: 0.16, duck: 0.52, mattress: 0.42, washtub: 0.12, cushion: 0.72, mat: 0 };

const SHADE = '#1B1538';

const ART = {
  drum({ color }) {
    const c = color.coral, y = color.sun;
    return `<g class="squash">
      <path d="M-60-80V-14C-60 4 60 4 60-14V-80Z" fill="${c.base}"/>
      <path d="M22-66V-2C46-4 60-8 60-14V-80Z" fill="${c.shade}"/>
      <path d="M-60-72C-52-66-46-63-38-62V-5C-52-8-60-11-60-14Z" fill="${c.light}" opacity=".7"/>
      <path d="M-60-66L-40-10L-17-57L6-2L28-56L46-7L60-64" fill="none" stroke="${y.light}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M-62-24C-56-6 56-6 62-24V-12C56 6-56 6-62-12Z" fill="${y.base}"/><path d="M20-11C46-13 60-18 62-24V-12C58-4 44 0 20 1Z" fill="${y.shade}"/>
      <path d="M-63-86V-72C-56-52 56-52 63-72V-86Z" fill="${y.base}"/><path d="M20-59C46-61 60-66 63-72V-86H20Z" fill="${y.shade}"/>
      <g class="part"><ellipse cy="-86" rx="63" ry="16" fill="${color.snow.shade}"/><ellipse cx="-3" cy="-88" rx="55" ry="12" fill="#fff"/></g></g>`;
  },

  duck({ color }) {
    const c = color.sun;
    return `<g class="squash">
      <path d="M-58-62C-46-50-32-50-18-54C-2-58 6-46 24-48C48-48 58-34 55-20C51-3 30 0 0 0C-32 0-54-8-58-30C-60-42-60-54-58-62Z" fill="${c.shade}"/>
      <path d="M-58-62C-46-50-32-50-18-54C-2-58 6-46 24-48C44-48 50-36 46-25C40-10 22-8-4-8C-32-8-50-16-55-34C-58-44-59-54-58-62Z" fill="${c.base}"/>
      <path d="M44-74C60-82 74-76 74-68C74-60 58-58 44-60Z" fill="${color.tangerine.base}"/><path d="M46-64C58-64 68-66 74-69C74-60 58-56 45-59Z" fill="${color.tangerine.shade}"/>
      <path d="M-12-76C-14-94 0-106 18-106C38-106 52-94 52-76C52-58 38-46 20-46C2-46-10-58-12-76Z" fill="${c.shade}"/>
      <path d="M-12-76C-14-94 0-106 18-106C36-106 46-94 46-78C46-62 34-52 18-52C2-52-11-60-12-76Z" fill="${c.base}"/>
      <path d="M-5-82C-4-94 6-100 18-100C8-94 0-88-5-82Z" fill="${c.light}"/>
      <path d="M22-80Q30-72 38-80" fill="none" stroke="${color.ink.base}" stroke-width="4.5" stroke-linecap="round"/><ellipse cx="20" cy="-66" rx="7" ry="4.5" fill="${color.coral.base}" opacity=".4"/>
      <g class="part"><path d="M-38-38C-22-46 4-42 16-30C10-14-14-12-26-20C-34-24-38-32-38-38Z" fill="${c.shade}"/><path d="M-38-38C-22-46 2-42 13-31C2-22-18-22-28-26C-34-29-37-34-38-38Z" fill="${c.light}"/></g></g>`;
  },

  mattress({ color, mix }) {
    const s = color.ocean;
    const coil = x => `<path d="M${x - 9}-33L${x + 11}-28L${x - 11}-22L${x + 11}-16L${x - 11}-10L${x + 9}-5" fill="none" stroke="${color.stone.shade}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M${x - 9}-34L${x + 11}-29M${x - 11}-23L${x + 11}-17M${x - 11}-11L${x + 9}-6" stroke="${color.stone.light}" stroke-width="5" stroke-linecap="round"/>`;
    const stripe = x => `<path d="M${x}-55V-31H${x + 10}V-55Z" fill="${s.light}"/>`;
    return `<g class="squash">
      <g class="part">${coil(-48)}${coil(0)}${coil(48)}</g><rect x="-68" y="-8" width="136" height="9" rx="4.5" fill="${color.cocoa.base}"/><rect x="-68" y="-8" width="100" height="5" rx="2.5" fill="${color.cocoa.light}"/>
      <path d="M-71-66C-75-56-75-40-70-32C-40-26 40-26 70-32C75-40 75-56 71-66Z" fill="#fff"/>
      ${[-61, -40, -19, 2, 23, 44].map(stripe).join('')}
      <path d="M34-52H74C74-44 73-37 70-32C60-30 50-29 34-28Z" fill="${SHADE}" opacity=".13"/>
      <path d="M-66-75C-30-82 34-82 66-75C78-72 79-59 68-55C34-49-34-49-68-55C-79-59-77-72-66-75Z" fill="${mix(s.light, '#ffffff', 0.5)}"/>
      <path d="M-64-73C-30-79 28-80 58-75C34-73-20-72-69-61C-73-66-71-72-64-73Z" fill="#fff"/>
      <path d="M-72-62C-50-50 50-50 73-62" fill="none" stroke="${s.base}" stroke-width="4" stroke-linecap="round" opacity=".55"/>
      ${[[-38, -66], [0, -70], [38, -66], [-18, -58], [20, -58]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="2.8" fill="${s.base}"/>`).join('')}</g>`;
  },

  washtub({ color }) {
    const c = color.lagoon;
    const suds = { snow: '#fff', shade: color.snow.shade };
    return `<g class="squash">
      <path d="M-64-62C-86-66-88-40-62-42M64-62C86-66 88-40 62-42" fill="none" stroke="${color.cocoa.light}" stroke-width="9" stroke-linecap="round"/>
      <path d="M-67-76L-54-10C-48 4 48 4 54-10L67-76Z" fill="${c.base}"/>
      <path d="M26-60L22-1C42-2 52-6 54-10L67-76Z" fill="${c.shade}"/>
      <path d="M-67-76L-54-10C-50-6-44-4-38-3L-46-62Z" fill="${c.light}" opacity=".75"/>
      <path d="M-62-52C-40-38 40-38 62-52L60-41C40-28-40-28-60-41Z" fill="${color.sand.light}"/><path d="M24-43C44-44 56-48 62-52L60-41C50-35 38-33 24-32Z" fill="${color.sand.base}"/>
      <ellipse cy="-76" rx="67" ry="15" fill="${c.shade}"/>
      <g class="part"><g transform="translate(0 -66)">${foamHeap(126, 30, 7, suds)}</g><path d="M34-70C46-72 52-64 50-54C49-46 40-46 39-54C38-60 30-62 34-70Z" fill="#fff"/></g>
      <circle cx="-44" cy="-104" r="6" fill="#fff" opacity=".75"/><circle cx="34" cy="-108" r="4.5" fill="#fff" opacity=".65"/></g>`;
  },

  cushion({ color }) {
    const c = color.berry;
    return `<g class="squash">
      <g class="part"><path d="M52-38C62-40 70-44 78-50C88-44 92-22 84-12C74-16 64-20 52-20Z" fill="${c.shade}"/><path d="M52-38C62-40 70-44 78-50C82-46 85-40 86-34C74-32 64-30 53-30Z" fill="${c.base}"/><ellipse cx="82" cy="-31" rx="5.5" ry="19" transform="rotate(-8 82 -31)" fill="${color.ink.base}" opacity=".55"/></g>
      <path d="M-68-30C-68-52-38-66-2-66C36-66 64-50 64-30C64-10 38 0-2 0C-42 0-68-10-68-30Z" fill="${c.shade}"/>
      <path d="M-68-30C-68-52-38-66-2-66C32-66 58-52 58-34C58-16 34-10-4-10C-40-10-68-14-68-30Z" fill="${c.base}"/>
      <path d="M-68-28C-52-14-22-9 0-9C28-9 52-14 64-27" stroke="${c.shade}" stroke-width="4" fill="none"/>
      <path d="M-54-38C-48-52-24-59-2-59C-20-52-34-46-40-34C-44-28-56-30-54-38Z" fill="${c.light}"/></g>`;
  },

  mat({ color }) {
    return `<g class="squash"><path d="M-64-8H56L70 8H-52Z" fill="${color.cocoa.shade}"/><path d="M-64-12H56L70 4H-52Z" fill="${color.cocoa.light}"/><path d="M-56-9H53L61 1H-48Z" fill="none" stroke="${color.sand.base}" stroke-width="3"/>
      <g fill="${color.cocoa.shade}"><ellipse cx="4" cy="-2" rx="8" ry="3"/><circle cx="-8" cy="-5" r="2.3"/><circle cx="0" cy="-7" r="2.3"/><circle cx="8" cy="-7" r="2.3"/><circle cx="15" cy="-5" r="2.3"/></g></g>`;
  },
};

export const thing = (kit, kind) => ART[kind](kit);

// A see-through copy with a white rim: the same thing, but not here yet.
// See-through, but glowing: it has to be found in the dark.
export const ghostThing = (kit, kind) => `<g class="wobble"><ellipse cy="-44" rx="94" ry="72" fill="url(#${ID}-glow)"/><g opacity=".66">${ART[kind](kit)}</g>
  <ellipse cx="0" cy="-2" rx="78" ry="20" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="16 11" stroke-linecap="round" opacity=".9"/></g>`;

export const puddle = ({ color }) => `
  <ellipse rx="75" ry="25" fill="${color.ocean.shade}" opacity=".35" transform="translate(2 3)"/>
  <path d="M-73 0C-74-14-40-24-4-24C22-26 34-22 48-19C68-15 76-6 72 4C68 16 38 24 4 24C-14 24-24 21-40 19C-62 16-73 10-73 0Z" fill="url(#${ID}-water)"/>
  <path d="M-52-5C-42-14-20-17 0-17" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".7"/><ellipse cx="34" cy="8" rx="13" ry="4" fill="${color.sun.light}" opacity=".7"/>
  <g class="ring" fill="none" stroke="#fff" stroke-width="5" opacity="0"><ellipse class="r1" rx="70" ry="23"/><ellipse class="r2" rx="70" ry="23"/></g>`;
