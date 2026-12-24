// Maureen the cow, who is quite sure she is a goose. She faces right, origin at the middle of her barrel.
import { group, paper, snowOf, stroke } from './art-base.js';

const BARREL = 'M-86 -4C-86 -36 -54 -46 -14 -44C28 -44 52 -28 52 4C52 38 22 50 -18 50C-58 50 -86 32 -86 -4Z';
const LEAF = 'M10 4C20 -6 30 -16 27 -30C40 -40 38 -58 26 -64C28 -80 14 -92 2 -88C-8 -102 -28 -100 -34 -88C-50 -92 -62 -78 -56 -66C-70 -58 -70 -40 -58 -34C-60 -18 -46 -8 -34 -12C-26 2 -4 12 10 4Z';

export const WINGS = ['cabbage', 'towel', 'paper'];

// The wing stands up from the shoulder at 0,0. Three home-made kinds, all equally hopeless.
const wing = (kit, kind, far) => {
  const { color, mix } = kit;
  const dim = c => (far ? mix(c, color.ink.light, 0.18) : c);
  if (kind === 'cabbage') {
    const c = { base: dim(color.lime.base), shade: dim(color.lime.shade) };
    return paper(LEAF, c, { by: [-5, -7], inside: `
      <path d="M-46 -62C-44 -78 -28 -86 -12 -84C-28 -74 -36 -62 -36 -44Z" fill="${dim(color.lime.light)}" opacity=".7"/>
      ${stroke('M2 -2C-8 -26 -14 -50 -16 -78M-6 -26C-16 -34 -28 -38 -42 -40M-9 -36C2 -44 10 -52 14 -64M-13 -56C-22 -62 -30 -66 -40 -68', dim(mix(color.lime.light, '#ffffff', 0.35)), 5)}` });
  }
  const sheet = 'M14 2C22 -30 20 -62 12 -94C-10 -100 -36 -94 -58 -82C-62 -56 -52 -28 -34 -4C-18 8 2 10 14 2Z';
  if (kind === 'towel') {
    return paper(sheet, { base: dim('#ffffff'), shade: dim(snowOf(kit).shade) }, { by: [-5, -7], inside:
      stroke('M-58 -66C-34 -78 -8 -82 20 -78M-52 -40C-30 -52 -6 -56 22 -52M-42 -16C-24 -28 0 -32 22 -28', dim(color.coral.base), 9) +
      stroke('M-36 -96C-34 -60 -26 -28 -12 6M-6 -100C-8 -64 -4 -30 6 6', dim(color.coral.light), 5, 'opacity=".8"') });
  }
  return paper(sheet, { base: dim(color.sand.light), shade: dim(color.sand.shade) }, { by: [-5, -7], inside: `
    <path d="M-46 -76L-14 -86L-10 -54L-40 -46Z" fill="${dim(color.stone.light)}"/><circle cx="-34" cy="-70" r="5" fill="${dim(color.sun.base)}"/>
    <path d="M-42 -50L-28 -64L-22 -58L-16 -66L-10 -54L-40 -46Z" fill="${dim(color.stone.shade)}"/>
    ${stroke('M-2 -86L8 -88M0 -76L10 -78M2 -66L12 -68M3 -56L12 -58M-34 -34L10 -46M-30 -24L10 -34M-24 -14L10 -22', dim(color.stone.base), 4)}` });
};

const leg = (kit, x, y, cls, far) => {
  const { color, mix } = kit;
  const c = far ? mix(snowOf(kit).shade, color.stone.base, 0.25) : '#ffffff';
  const s = far ? mix(snowOf(kit).shade, color.stone.base, 0.45) : snowOf(kit).shade;
  return `<g transform="translate(${x} ${y})"><g class="leg ${cls}">
    <path d="M-12 -8C-13 8 -12 20 -11 30L11 30C12 18 13 6 12 -8Z" fill="${s}"/><path d="M-12 -8C-13 8 -12 20 -11 30L3 30C5 18 6 6 6 -8Z" fill="${c}"/>
    <path d="M-12 27L12 27C15 34 15 41 13 42L-13 42C-15 41 -15 33 -12 27Z" fill="${color.ink.light}"/><path d="M-12 27L4 27C6 34 5 39 4 42L-13 42C-15 41 -15 33 -12 27Z" fill="${mix(color.ink.light, color.stone.base, 0.35)}"/></g></g>`;
};

const tail = kit => `<g transform="translate(-82 -14)">${group('tail', `${stroke('M4 0C-14 -4 -24 -14 -26 -28', snowOf(kit).shade, 8)}
  <path d="M-26 -22C-38 -26 -42 -40 -34 -52C-30 -46 -26 -46 -22 -52C-14 -42 -16 -28 -26 -22Z" fill="${kit.color.cocoa.base}"/>`)}</g>`;

const barrel = kit => {
  const { color } = kit;
  return paper(BARREL, snowOf(kit), {
    by: [-5, -13],
    inside: `<path d="M-92 -10C-80 -20 -56 -16 -54 2C-52 20 -70 26 -90 22Z" fill="${color.cocoa.base}"/>
      <path d="M-34 -50C-34 -28 -20 -20 -4 -22C12 -24 20 -36 18 -50Z" fill="${color.cocoa.base}"/>
      <path d="M-22 56C-26 38 -10 26 8 30C26 32 34 44 30 56Z" fill="${color.cocoa.shade}"/>`,
  });
};

const HEAD = 'M-34 -30C-26 -46 26 -46 36 -28C44 -12 46 8 40 22C34 38 -22 40 -32 22C-40 6 -42 -14 -34 -30Z';

const ear = (kit, x, y, rot, far) => `<g transform="translate(${x} ${y}) rotate(${rot})">${group(far ? 'ear' : 'ear ear-near', `
  <path d="M4 -8C-10 -20 -34 -18 -40 -6C-36 8 -12 12 4 8Z" fill="${far ? kit.color.cocoa.shade : kit.color.cocoa.base}"/><path d="M0 -4C-10 -12 -26 -12 -31 -5C-26 3 -10 6 0 4Z" fill="${kit.color.coral.light}"/>`)}</g>`;

const horn = ({ color }, x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M-8 4C-10 -10 -4 -20 4 -24C9 -24 8 -18 7 -14C8 -6 9 0 8 4Z" fill="${color.sand.shade}"/><path d="M-8 4C-10 -10 -4 -20 4 -24C2 -14 0 -6 0 4Z" fill="${color.sand.light}"/></g>`;

// A round eye under a heavy lid, with two long lashes on its outer side.
const sleepyEye = ({ color }, x, y, side, lid) => `<g transform="translate(${x} ${y}) scale(${side} 1)">
  <path d="M-12 -2A12 12 0 0 1 12 -2C6 -9 -6 -9 -12 -2Z" fill="${lid}"/>
  ${stroke('M-12 -1C-7 -9 7 -9 12 -1M11 -4L18 -7M7 -7L13 -13', color.ink.base, 3.6)}</g>`;

const eyes = kit => {
  const { art, color, mix } = kit;
  const [x, y] = [-3, -10];
  return `
  ${group('eyes-open', art.eyes(x, y, 34, 10) + sleepyEye(kit, x - 17, y - 2, -1, mix(color.coral.light, '#ffffff', 0.45)) + sleepyEye(kit, x + 17, y - 2, 1, mix(color.cocoa.light, '#ffffff', 0.3)))}
  ${group('eyes-shut', art.eyes(x, y + 2, 34, 10, { happy: true }), 'display="none"')}
  ${group('eyes-innocent', art.eyes(x, y - 2, 34, 12, { white: true, look: [-0.7, -1.2] }), 'display="none"')}`;
};

// The carrot is her beak: tied on, thick end on the nose, green tuft up between the eyes.
const carrot = ({ color }) => group('carrot', `
  ${group('mouth', `<path d="M2 14C12 20 26 20 34 14C34 28 26 36 18 36C10 36 3 28 2 14Z" fill="${color.ink.shade}"/><ellipse cx="18" cy="31" rx="8" ry="5" fill="${color.coral.base}"/>`, 'display="none"')}
  <path d="M4 -9C0 -20 4 -30 11 -34C12 -27 15 -22 14 -12ZM10 -12C11 -26 20 -35 29 -36C27 -28 25 -20 19 -12Z" fill="${color.leaf.base}"/><path d="M14 -11C18 -22 28 -28 37 -26C34 -20 29 -14 22 -9Z" fill="${color.leaf.shade}"/>
  <path d="M-2 0C-2 -14 10 -18 22 -14C42 -10 62 -2 78 6C84 10 82 16 75 16C56 18 34 18 16 16C4 14 -2 10 -2 0Z" fill="${color.tangerine.shade}"/>
  <path d="M-2 -1C-1 -14 10 -18 22 -14C42 -10 62 -2 78 6C60 8 36 8 16 8C4 8 -2 6 -2 -1Z" fill="${color.tangerine.base}"/>
  <path d="M6 -6C10 -12 18 -10 28 -8C36 -6 44 -3 50 0C36 0 18 0 6 -6Z" fill="${color.tangerine.light}"/>
  ${stroke('M34 -6L32 1M50 0L48 6M26 14L28 8', color.tangerine.shade, 3.4)}`);

const head = kit => {
  const { color, mix } = kit;
  const muzzle = { base: color.coral.light, shade: mix(color.coral.light, color.coral.shade, 0.35) };
  return `
    ${ear(kit, 34, -28, 160, true)}${horn(kit, 22, -38, 14)}${horn(kit, -14, -40, -10)}
    ${paper(HEAD, snowOf(kit), { by: [-5, -8], inside: `<path d="M6 -48C2 -30 4 -10 14 2C26 10 46 6 50 -8L46 -48Z" fill="${color.cocoa.base}"/>` })}
    ${ear(kit, -32, -24, 18)}
    ${paper('M-20 22C-20 8 0 4 18 6C38 6 52 12 52 26C52 42 34 48 14 48C-6 48 -20 38 -20 22Z', muzzle, { by: [-4, -7] })}
    ${group('cheeks', `<circle cx="-14" cy="20" r="15" fill="${muzzle.shade}"/><circle cx="-16" cy="18" r="13" fill="${mix(color.coral.light, color.coral.base, 0.25)}"/>`)}
    ${eyes(kit)}
    ${stroke('M30 38C24 42 14 43 6 40', color.coral.shade, 4)}
    ${stroke('M30 12C12 6 -14 4 -37 9', color.sun.shade, 4.5)}
    <g transform="translate(27 19)">${carrot(kit)}</g>`;
};

export const MAUREEN_SHOULDER = { x: -16, y: -30 };
export const MAUREEN_HEAD = { x: 58, y: -34 };

// "wings" is one of WINGS.
export const maureen = (kit, { wings = 'cabbage' } = {}) => `<g class="flip"><g transform="scale(.94) translate(-10 2)">
  ${tail(kit)}
  ${leg(kit, 34, 38, 'leg-b', true)}${leg(kit, -48, 38, 'leg-d', true)}
  ${group('wing-far', wing(kit, wings, true))}
  ${barrel(kit)}
  ${leg(kit, 14, 42, 'leg-a')}${leg(kit, -66, 40, 'leg-c')}
  ${group('head', head(kit), `transform="translate(${MAUREEN_HEAD.x} ${MAUREEN_HEAD.y})"`)}
  ${group('wing-near', wing(kit, wings, false))}</g></g>`;
