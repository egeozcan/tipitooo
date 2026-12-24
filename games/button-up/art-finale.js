// The finale: the whole street seen from further away, the clothes rail, and what is left of the Mayor.
import { color, mix, at, line, oval, roundRect } from './art-base.js';
import { hedge, engine, bucket, windowFrame, windowCurtains, windowSill, pigBun, ticket, lettuce } from './art-street.js';
import { head, giraffeNeck, mayorScarf, mayorGlasses, bugle } from './art-people.js';

const GOODS = { bear: pigBun, badger: ticket, giraffe: lettuce };

// A house around a window: `eave` and `ground` are heights, the roof sits on the eave.
function smallHouse({ x, w, eave, ground, wall, roof }) {
  const dark = mix(wall, color.stone.shade, 0.24);
  return `<rect x="${x - w / 2}" y="${eave}" width="${w}" height="${ground - eave}" fill="${wall}"/><rect x="${x + w / 2 - 18}" y="${eave}" width="18" height="${ground - eave}" fill="${dark}"/>
    <path d="M${x - w / 2 - 16} ${eave + 8}L${x - w * 0.2} ${eave - w * 0.5}H${x + w * 0.2}L${x + w / 2 + 16} ${eave + 8}Z" fill="${roof}"/><path d="M${x + w * 0.05} ${eave - w * 0.5}H${x + w * 0.2}L${x + w / 2 + 16} ${eave + 8}H${x + w * 0.3}Z" fill="${mix(roof, color.ink.base, 0.18)}"/>
    <path d="${roundRect(x - 34, ground - 106, 68, 112, 30)}" fill="${mix(roof, wall, 0.25)}"/>${oval(x + 18, ground - 50, 5, 5, color.sun.base)}`;
}

// Three little shops in the wall. Their doors stay calm and shut behind the clothes, until everybody is up.
const ARCH = 'M-92 0V-160C-92-222 92-222 92-160V0Z';
const SHOPS = [
  () => [[-44, -62], [44, -62], [0, -106]].map(([x, y]) => at(x, y, pigBun(), 'scale(.8)')).join(''),
  () => at(0, -14, engine(), 'scale(.62)'),
  () => at(-42, -44, bucket(0), 'scale(.8)') + at(42, -44, bucket(2), 'scale(.8)'),
];
function arch(i, wall, open) {
  const door = mix(wall, color.stone.shade, 0.22), slat = mix(wall, '#ffffff', 0.3);
  const slats = Array.from({ length: 6 }, (_, k) => `<rect x="-100" y="${-216 + k * 36}" width="200" height="8" fill="${slat}"/>`).join('');
  return at(145 + i * 255, 0, `<path d="${ARCH}" fill="${mix(wall, '#ffffff', 0.55)}" transform="translate(0 6) scale(1.13 1.09)"/><clipPath id="button-up-arch-${i}"><path d="${ARCH}"/></clipPath>
    <g clip-path="url(#button-up-arch-${i})"><path d="${ARCH}" fill="${['#7A4A5E', '#3F4C86', '#3E6E66'][i]}"/>${SHOPS[i]()}${open ? '' : `<g class="door"><rect x="-100" y="-224" width="200" height="230" fill="${door}"/>${slats}</g>`}</g>`);
}

// Portrait: the wall under the pavement, with bunting for the great day.
export function quay(y, open) {
  const wall = mix(color.sand.light, color.lagoon.light, 0.4), dark = mix(wall, color.stone.shade, 0.16);
  const bricks = [[-150, 60], [40, 190], [250, 70], [470, 200], [700, 60], [880, 170], [-330, 180], [1050, 70]].map(([x, dy]) => roundRect(x, y + dy, 84, 30, 9) + roundRect(x + 92, y + dy, 52, 30, 9) + roundRect(x + 34, y + dy + 38, 84, 30, 9)).join('');
  const flags = [color.coral, color.sun, color.lagoon, color.berry, color.lime];
  const bunting = Array.from({ length: 5 }, (_, b) => at(-600 + b * 400, y + 26, line('M0 0Q200 96 400 0', dark, 6) + [0.1, 0.26, 0.42, 0.58, 0.74, 0.9].map((k, i) => at(k * 400, 192 * k * (1 - k), `<path d="M-24-3H24L0 50Z" fill="${mix(flags[(i + b) % 5].base, '#ffffff', 0.35)}"/>`, `rotate(${(0.5 - k) * 30})`)).join(''))).join('');
  return `<rect x="-1500" y="${y}" width="4200" height="2200" fill="${wall}"/><rect x="-1500" y="${y}" width="4200" height="12" fill="${mix(wall, color.ink.base, 0.22)}"/><path d="${bricks}" fill="${dark}" opacity=".5"/>${at(0, y + 335, [0, 1, 2].map(i => arch(i, wall, open)).join(''))}${bunting}${hedge(y + 330)}`;
}

const pale = c => mix(c, '#ffffff', 0.45);

export function farStreet({ windows, rooster, ground, portrait }) {
  const walls = [mix(color.sand.light, color.tangerine.light, 0.25), pale(color.ocean.light), pale(color.lime.light)];
  const roofs = [mix(color.tangerine.base, color.sand.base, 0.4), mix(color.ocean.base, color.sand.light, 0.45), mix(color.berry.light, color.sand.light, 0.25)];
  const houses = windows.map((p, i) => smallHouse({ x: p.x, w: portrait ? (i === 2 ? 240 : 122) : 144, eave: p.y - 82, ground, wall: walls[i], roof: roofs[i] }));
  const { x, y } = rooster, tower = mix(color.coral.light, color.sand.light, 0.62), dark = mix(tower, color.stone.shade, 0.26);
  const clock = `<rect x="${x - 92}" y="${y - 84}" width="184" height="${ground - y + 84}" fill="${tower}"/><rect x="${x + 68}" y="${y - 84}" width="24" height="${ground - y + 84}" fill="${dark}"/>
    <path d="M${x - 112} ${y - 80}C${x - 60} ${y - 108} ${x - 26} ${y - 150} ${x} ${y - 218}C${x + 26} ${y - 150} ${x + 60} ${y - 108} ${x + 112} ${y - 80}Z" fill="${mix(color.coral.base, color.sand.light, 0.25)}"/><path d="M${x} ${y - 218}C${x + 26} ${y - 150} ${x + 60} ${y - 108} ${x + 112} ${y - 80}H${x + 46}C${x + 30} ${y - 116} ${x + 12} ${y - 160} ${x} ${y - 218}Z" fill="${mix(color.coral.shade, color.sand.light, 0.2)}"/>
    ${at(x - 4, y + 138, oval(0, 0, 44, 44, dark) + oval(-2, -3, 40, 40, '#fff') + line('M-2-26V-2L14 8', color.ink.light, 7))}`;
  const more = [-330, -180, portrait ? 980 : 1060, portrait ? 1150 : 1240, 1430].map((hx, i) => smallHouse({ x: hx, w: 170, eave: ground - 250 - (i % 3) * 50, ground, wall: walls[i % 3], roof: roofs[(i + 1) % 3] })).join('');
  return `${more}${clock}${portrait ? houses.slice(2).join('') + houses.slice(0, 2).join('') : houses.join('')}`;
}

// A keeper at the window, waving what the pigs sold in their name.
export function waver(who) {
  const goods = GOODS[who] ? at(48, 26, GOODS[who](), 'rotate(14) scale(.72)') : '';
  const body = who === 'giraffe' ? at(-4, -20, giraffeNeck()) + at(-4, 6, head(who, true), 'scale(.84)') : at(-6, 12, head(who, true), 'scale(.92)');
  return `${windowFrame()}${windowCurtains()}<g class="waver">${body}${goods}</g>${windowSill()}`;
}
export const roosterWindow = mood => windowFrame() + windowCurtains() + (mood === 'gone' ? '' : `<g class="waver">${at(0, 12, head('rooster', mood === 'asleep' ? false : mood === 'wow' ? 'wow' : true), mood === 'asleep' ? 'rotate(-10) scale(.86)' : 'scale(.9)')}</g>`) +
  (mood === 'asleep' ? at(30, 54, bugle(), 'rotate(-14) scale(.8)') : '') + windowSill();

const knob = p => at(p.x, p.y - 62, oval(1, 3, 12, 12, color.cocoa.shade) + oval(0, 0, 12, 12, color.cocoa.base) + oval(-3, -4, 4, 4, color.cocoa.light));
const wheel = (x, y) => at(x, y, oval(0, 0, 17, 17, color.ink.base) + oval(-1, -2, 9, 9, color.stone.light));

// The clothes rail on wheels: boards with four pegs, and an arm for the big coat.
export function rail({ pegs, coat, portrait }) {
  const { light, base, shade } = color.cocoa;
  const plank = (x, y, w, h) => `<path d="${roundRect(x, y, w, h, 16)}" fill="${light}"/><path d="${roundRect(x + w * 0.62, y, w * 0.38, h, 16)}" fill="${mix(light, base, 0.45)}"/>`;
  if (portrait) {
    return line('M60 884H740', shade, 20) + line('M60 880H740', base, 14) + plank(120, 872, 50, 300) + plank(630, 872, 50, 300) + `<path d="${roundRect(70, 1168, 660, 20, 10)}" fill="${base}"/>` +
      [110, 690].map(x => wheel(x, 1192)).join('') + pegs.map(knob).join('') + oval(coat.x, 880, 10, 10, color.sun.base);
  }
  return `<path d="${roundRect(850, 742, 330, 20, 10)}" fill="${base}"/>${[884, 1146].map(x => wheel(x, 768)).join('')}` + line('M1100 748V120', shade, 18) + line('M1097 748V120', base, 12) + plank(892, 76, 56, 670) +
    line('M900 104H1150', shade, 20) + line('M900 100H1150', base, 14) + pegs.map(knob).join('') + oval(1150, 101, 13, 13, color.sun.base);
}

// Hat, scarf, glasses and an empty coat, in a heap.
export const heap = () => `<path d="M-84 2C-92-24-62-46-40-40C-28-64 20-66 38-44C66-52 94-26 86 2Z" fill="#148C98"/><path d="M10 2C30-6 38-24 38-44C66-52 94-26 86 2Z" fill="#0C6B78"/><path d="M-70-8C-58-24-44-28-32-26" fill="none" stroke="#4DB9C2" stroke-width="7" stroke-linecap="round"/>` +
  at(8, 92, mayorScarf(), 'rotate(-8) scale(.9)') + at(-34, 98, mayorGlasses(), 'rotate(-14) scale(.8)');
