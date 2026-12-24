import { ID } from './art-parts.js';

// Hugo owns four pairs of pyjamas and wears the next one on every visit.
const PYJAMAS = {
  stripes: c => ({ w: 40, h: 40, art: `<rect width="40" height="40" fill="${c.sun.light}"/><path d="M8 0H24V40H8Z" fill="${c.tangerine.base}"/>` }),
  stars: (c, art) => ({ w: 62, h: 62, art: `<rect width="62" height="62" fill="${c.ocean.light}"/><g fill="${c.sun.light}"><path d="${art.starPath(12)}" transform="translate(16 18)"/><path d="${art.starPath(12)}" transform="translate(47 49)"/></g>` }),
  checks: c => ({ w: 48, h: 48, art: `<rect width="48" height="48" fill="${c.lime.light}"/><path d="M0 0H24V48H0Z" fill="${c.leaf.base}" opacity=".5"/><path d="M0 0H48V24H0Z" fill="${c.leaf.base}" opacity=".5"/>` }),
  bananas: c => ({ w: 66, h: 60, art: `<rect width="66" height="60" fill="${c.lagoon.light}"/>${[[8, 10], [41, 40]].map(([x, y]) => `<path transform="translate(${x} ${y})" d="M0 0C2 12 14 17 22 8L24 11C18 26-4 20-3 1Z" fill="${c.sun.base}" stroke="${c.sun.base}" stroke-width="3" stroke-linejoin="round"/>`).join('')}` }),
};
export const PYJAMA_NAMES = Object.keys(PYJAMAS);

export function pyjamaPattern({ color, art }, name) {
  const p = PYJAMAS[name](color, art);
  return `<pattern id="${ID}-pyjamas" width="${p.w}" height="${p.h}" patternUnits="userSpaceOnUse">${p.art}</pattern>`;
}
