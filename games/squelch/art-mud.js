// The Mud: a puddle that is a face. Markup only; mud.js moves it.
import { color as C } from './house.js';
import { INK, MUD, at, f1 } from './shapes.js';

export function puddle(rx, ry) {
  const p = (k, dy) => `M${-rx * k} ${dy}C${-rx * k} ${-ry * k + dy} ${-rx * 0.55 * k} ${-ry * 1.12 * k + dy} ${-rx * 0.1 * k} ${-ry * k + dy}C${rx * 0.4 * k} ${-ry * 1.2 * k + dy} ${rx * k} ${-ry * 0.95 * k + dy} ${rx * k} ${dy}C${rx * 1.02 * k} ${ry * 0.8 * k + dy} ${rx * 0.6 * k} ${ry * 1.1 * k + dy} ${rx * 0.15 * k} ${ry * k + dy}C${-rx * 0.3 * k} ${ry * 1.22 * k + dy} ${-rx * 1.03 * k} ${ry * 0.95 * k + dy} ${-rx * k} ${dy}Z`;
  return `<path d="${p(1.045, 10)}" fill="${C.leaf.shade}" opacity=".4"/><path d="${p(1, 0)}" fill="${MUD.shade}"/>` +
    `<path d="${p(0.985, -6)}" transform="translate(-6 -2)" fill="${MUD.base}"/>` +
    `<path d="M${-rx * 0.33} ${-ry * 0.82}Q${-rx * 0.1} ${-ry * 0.9} ${rx * 0.12} ${-ry * 0.86}" fill="none" stroke="${MUD.light}" stroke-width="10" stroke-linecap="round" opacity=".8"/>` +
    `<path d="M${rx * 0.52} ${ry * 0.62}Q${rx * 0.74} ${ry * 0.5} ${rx * 0.84} ${ry * 0.12}" fill="none" stroke="${MUD.light}" stroke-width="10" stroke-linecap="round" opacity=".7"/>` +
    `<ellipse cx="${-rx * 0.38}" cy="${-ry * 0.72}" rx="9" ry="6" fill="${MUD.hi}"/>`;
}

// One eye with the cheek below it; side -1 is the left one. r is the radius of the bubble.
export function mudEye(r, side) {
  const inward = -side;
  const dome = `<path d="M${-r * 1.45} ${r * 0.95}C${-r * 1.05} ${r * 0.7} ${-r * 1.3} ${-r * 1.12} 0 ${-r * 1.12}C${r * 1.3} ${-r * 1.12} ${r * 1.05} ${r * 0.7} ${r * 1.45} ${r * 0.95}Z" fill="${MUD.base}"/>`;
  const id = `squelch-eye${side}`;
  const wedge = `M${-inward * r * 0.5} ${-r * 0.4}Q${inward * r * 0.1} ${-r * 0.34} ${inward * r * 0.44} ${r * 0.03}Q${inward * r * 0.1} ${r * 0.38} ${-inward * r * 0.5} ${r * 0.42}`;
  return `<g class="ball">${dome}<clipPath id="${id}"><circle r="${r * 0.8}"/></clipPath><g clip-path="url(#${id})"><circle r="${r * 0.8}" fill="#fff"/>` +
    `<g class="pupil"><circle r="${r * 0.5}" fill="${INK}"/><circle cx="${-r * 0.16}" cy="${-r * 0.18}" r="${r * 0.17}" fill="#fff"/><circle cx="${r * 0.16}" cy="${r * 0.16}" r="${r * 0.08}" fill="#fff"/></g>` +
    `<path class="lid" d="M${-r * 1.1} ${-r * 3}H${r * 1.1}V${-r * 0.8}Q0 ${-r * 0.62} ${-r * 1.1} ${-r * 0.8}Z" fill="${MUD.light}"/>` +
    `<ellipse class="under" cy="${r * 1.18}" rx="${r * 1.1}" ry="${r * 0.62}" fill="${MUD.light}"/></g></g>` +
    `<g class="shut">${dome}<path d="M${-r * 0.6} ${r * 0.18}Q0 ${-r * 0.78} ${r * 0.6} ${r * 0.18}" stroke="${INK}" stroke-width="${r * 0.2}" fill="none" stroke-linecap="round"/></g>` +
    `<g class="squeeze">${dome}<path d="${wedge}" stroke="${INK}" stroke-width="${r * 0.18}" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>` +
    `<ellipse class="cheek" cx="${-side * r * 0.14}" cy="${r * 1.02}" rx="${r * 0.74}" ry="${r * 0.32}" fill="${C.coral.light}" opacity=".62"/>` +
    `<path d="M${-r * 0.74} ${-r * 0.55}Q${-r * 0.42} ${-r * 0.98} ${-r * 0.02} ${-r * 0.99}" stroke="${MUD.hi}" stroke-width="${r * 0.12}" fill="none" stroke-linecap="round" opacity=".9"/>`;
}

export const lily = () => `<ellipse cy="8" rx="58" ry="17" fill="${C.leaf.shade}"/><ellipse cx="-2" cy="4" rx="55" ry="15" fill="${C.leaf.base}"/>` +
  [-60, 60, -32, 32, 0].map(a => `<path transform="rotate(${a})" d="M0 4C-22-14-16-46 0-60C16-46 22-14 0 4Z" fill="${Math.abs(a) > 50 ? C.berry.light : Math.abs(a) > 20 ? '#FBC0DA' : '#fff'}"/>`).join('') +
  `<circle cy="-8" r="9" fill="${C.sun.base}"/>`;

const FLOWERS = () => [['#fff', C.sun.base], [C.sun.base, C.tangerine.base], ['#F9A8CB', '#fff'], ['#fff', C.berry.base]];
// A ring of n petals as one path: there are many flowers, and each element costs an old tablet something.
function ring(n, r, rx, ry, fill, from = 0) {
  const petals = Array.from({ length: n }, (_, q) => {
    const deg = from + (q * 360) / n, a = (deg * Math.PI) / 180, on = d => `${f1(Math.sin(a) * d)} ${f1(-Math.cos(a) * d)}`;
    const arc = to => `A${rx} ${ry} ${f1(deg)} 0 1 ${on(to)}`;
    return `M${on(r - ry)}${arc(r + ry)}${arc(r - ry)}Z`;
  });
  return `<path d="${petals.join('')}" fill="${fill}"/>`;
}
// A hasty hand gets a small daisy. A slow one gets a big round flower with a face, and those can sing.
export function bloom(i, singer) {
  const [petal, middle] = FLOWERS()[i % 4];
  if (!singer) return `${ring(5, 14, 8, 11, petal)}<circle r="8.5" fill="${middle}"/>`;
  return ring(8, 28, 11, 15, ['#F9A8CB', C.coral.light, C.berry.base, C.sun.base][i % 4], 22.5) + ring(8, 22, 10, 14, petal);
}
// The face goes on top of all petals, so that no neighbour covers it. It stays upright while the petals turn.
export const flowerFace = () => `<circle r="19" fill="${C.sun.shade}"/><circle cx="-1.5" cy="-1.5" r="17.5" fill="${C.sun.light}"/><circle cx="-7" cy="-4" r="3.4" fill="${INK}"/><circle cx="7" cy="-4" r="3.4" fill="${INK}"/>` +
  `<path class="hush" d="M-6.5 4Q0 11 6.5 4" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse class="song" cy="7" rx="5.5" ry="6.5" fill="${C.coral.shade}" stroke="${INK}" stroke-width="2.5"/>`;
export const bud = () => `<path d="M-20 14Q-24-6-7-8Q0-22 7-8Q24-6 20 14Q0 26-20 14Z" fill="${C.leaf.base}"/><path d="M4-10Q24-6 20 14Q14 20 4 21Z" fill="${C.leaf.shade}"/>` +
  '<path d="M-13-2Q-12-30 0-36Q12-30 13-2Q0 10-13-2Z" fill="#F9A8CB"/><path d="M2-34Q12-28 13-2Q8 4 2 4Z" fill="#E5478A" opacity=".55"/>';

// A mitt: round, one bump for a thumb, no fingers. It points right; the arm ends at 0,0.
const PALM = 'M-36-14C-30-40 2-48 30-42C58-36 66-4 54 20C42 42-8 46-30 28C-40 18-40 2-36-14Z';
const THUMB = 'M2-30C-2-58 14-72 30-66C46-60 44-38 32-22Z';
export const mitt = () => `<g transform="translate(3 8)" fill="${MUD.shade}"><path d="${THUMB}"/><path d="${PALM}"/></g><path d="${THUMB}" fill="${MUD.limb}"/><path d="${PALM}" fill="${MUD.limb}"/>` +
  `<path d="M6-24Q20-14 34-20" stroke="${MUD.shade}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".45"/><path d="M42-18Q50-6 47 8" stroke="${MUD.hi}" stroke-width="8" fill="none" stroke-linecap="round"/>`;

// A bare foot, sole towards us, toes up; the ankle is at 0,0. The big toe is on the left.
export const TOES = [[-46, -160, 25], [-8, -172, 18], [22, -168, 16], [47, -156, 14], [67, -138, 12]];
export const mudFoot = () => `<path d="M-34 90V-30H36V90Z" fill="${MUD.shade}"/><path d="M-34 90V-30H18V90Z" fill="${MUD.limb}"/>` +
  `<path d="M-52-20C-60-70-66-120-46-140C-10-160 40-156 60-136C74-110 60-60 52-18C40 14-40 14-52-20Z" fill="${MUD.shade}"/>` +
  `<path d="M-52-20C-60-70-66-120-46-140C-14-156 30-152 48-134C60-110 50-60 40-20C26 8-40 12-52-20Z" fill="${MUD.limb}"/>` +
  TOES.map(([x, y, q]) => at(x, y, `<g class="toe"><circle cx="2" cy="3" r="${q}" fill="${MUD.shade}"/><circle r="${q - 1}" fill="${MUD.limb}"/><circle cx="${-q * 0.2}" cy="${-q * 0.25}" r="${q * 0.45}" fill="${MUD.lip}"/></g>`)).join('') +
  `<ellipse cx="-4" cy="-108" rx="34" ry="24" fill="${MUD.lip}" opacity=".6"/><ellipse cx="-6" cy="-24" rx="26" ry="20" fill="${MUD.lip}" opacity=".6"/>`;

export const drop = r => `<circle r="${r}" fill="${MUD.base}"/><circle cx="${-r * 0.3}" cy="${-r * 0.35}" r="${r * 0.28}" fill="${MUD.hi}"/>`;
