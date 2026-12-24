// Hats, boots and silly extras. Hats have their brim at 0,0; boots stand on 0,0.
import { art, color, mix, paper, at, mirror, line, oval, roundRect, detail } from './art-base.js';

const warmSnow = () => ({ base: '#FFFFFF', shade: '#CFDAF0', light: '#FFFFFF' });

export const daisy = (r = 37) => {
  const petals = Array.from({ length: 9 }, (_, i) => `<ellipse cy="${-r * 0.64}" rx="${r * 0.23}" ry="${r * 0.36}" transform="rotate(${i * 40})"/>`).join('');
  return `<g fill="${color.snow.shade}" transform="translate(${r * 0.05} ${r * 0.08})">${petals}</g><g fill="#fff">${petals}</g>` +
    oval(0, 0, r * 0.36, r * 0.36, color.sun.shade) + oval(-r * 0.05, -r * 0.06, r * 0.28, r * 0.28, color.sun.base);
};

const HATS = {
  baker: () => paper('M-70 2C-72-18-74-30-78-38C-116-46-112-98-70-96C-58-130-14-134 2-112C22-134 66-126 72-94C112-98 114-46 78-38C74-28 72-16 70 2C30 14-30 14-70 2Z', warmSnow(), { depth: 11 }) +
    `<path d="M-74-32C-28-18 30-18 75-32C73-20 71-10 70 2C30 14-30 14-70 2C-71-12-72-22-74-32Z" fill="${color.lagoon.light}"/><path d="M36-23C52-26 64-28 75-32C73-20 71-10 70 2C58 6 46 8 34 9Z" fill="${color.lagoon.base}" opacity=".5"/>` +
    line('M-34-44C-40-58-38-72-30-82M14-42C10-58 12-74 20-88M48-46C52-56 58-64 66-68', color.snow.shade, 6),
  driver: () => paper('M-84-20C-116-46-110-92-58-100C-20-108 24-108 62-100C112-90 116-46 84-20C40-8-40-8-84-20Z', color.ocean, { depth: 11 }) +
    `<path d="M-86-32C-40-18 40-18 86-32L84-2C40 10-40 10-84-2Z" fill="${color.ocean.shade}"/>` +
    line('M-83-10C-40 2 40 2 83-10', color.sun.base, 7) +
    `<path d="M-74 0C-60-14 60-14 74 0C70 22 34 30 0 30C-34 30-70 22-74 0Z" fill="${color.ink.base}"/><path d="M-60 2C-44-8 4-10 26-8C0 0-30 6-52 14C-58 10-60 6-60 2Z" fill="${color.ink.light}"/>` +
    at(0, -52, oval(2, 3, 30, 30, color.sun.shade) + oval(0, 0, 28, 28, color.sun.base) + `<g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"><circle r="15"/><path d="M0-15V15M-13-7L13 7M-13 7L13-7"/></g>`),
  straw: ({ daisies }) => {
    const spots = daisies === 1 ? [[0, -12]] : [[-78, -2], [0, -14], [78, -2]];
    return paper('M-124-4C-122-32-60-40 0-40C60-40 122-32 124-4C124 20 58 30 0 30C-58 30-124 20-124-4Z', { ...color.sand, base: '#F3C977', shade: '#D9A24C', light: '#FFE6AE' }, { depth: 8 }) +
      paper('M-68-16C-70-74-46-108 0-108C46-108 70-74 68-16C30-4-30-4-68-16Z', { base: '#F7D48A', shade: '#DDA953', light: '#FFEDC0' }, { depth: 10 }) +
      line('M-52-62C-20-54 20-54 52-62M-44-84C-16-76 16-76 44-84', '#E2B562', 4) +
      `<path d="M-68-40C-30-28 30-28 68-40L68-14C30-2-30-2-68-14Z" fill="${color.berry.base}"/><path d="M30-32C44-34 56-36 68-40L68-14C56-10 44-8 30-7Z" fill="${color.berry.shade}"/>` +
      spots.map(([x, y]) => detail(x, y, daisy())).join('');
  },
  band: ({ top }) => {
    const plume = top === 'feather'
      ? detail(8, -88, `<path d="M-6 6C-14-26 2-62 40-72C76-80 108-64 118-38C104-44 96-42 90-34C80-42 68-40 62-30C52-36 40-32 36-20C24-24 12-14 6 8Z" fill="${color.lagoon.base}"/>
          <path d="M-2 4C-6-24 10-54 42-62C68-68 90-60 104-48C80-58 44-54 26-36C12-24 6-10 4 6Z" fill="${color.lagoon.light}"/>${line('M0 6C4-22 28-50 72-56', color.lagoon.shade, 4)}`)
      : detail(0, -112, `<path d="${art.leafy(38, 11)}" fill="${color.lagoon.shade}"/><path d="${art.leafy(33, 11)}" fill="${color.lagoon.base}" transform="translate(-3 -4)"/><path d="${art.leafy(15, 7)}" fill="${color.lagoon.light}" transform="translate(-11 -13)"/>`);
    return plume + paper('M-72 0C-74-30-80-62-86-84C-40-100 40-100 86-84C80-62 74-30 72 0C30 12-30 12-72 0Z', color.coral, { depth: 11 }) +
      `<path d="M-87-88C-40-104 40-104 87-88L83-72C40-86-40-86-83-72Z" fill="${color.sun.base}"/>` +
      line('M-74-60Q-37-18 0-22Q37-18 74-60', color.sun.base, 8) + line('M-76-64Q-37-38 0-42Q37-38 76-64', color.sun.shade, 6) +
      `<path d="M-74-2C-60-14 60-14 74-2C68 20 34 28 0 28C-34 28-68 20-74-2Z" fill="${color.ink.base}"/><path d="M-60 0C-44-9 4-11 26-9C0-2-30 4-52 12C-58 8-60 4-60 0Z" fill="${color.ink.light}"/>`;
  },
  mayor: () => paper('M-52-4C-50-50-52-100-58-138C-30-150 30-150 58-138C52-100 50-50 52-4Z', { base: '#3A3068', shade: '#241C48', light: '#6A5FA0' }, { depth: 10 }) +
    `<path d="M-53-36C-24-26 24-26 53-36L53-10C24 0-24 0-53-10Z" fill="${color.sun.base}"/><path d="M22-30C34-31 44-33 53-36L53-10C44-7 34-5 22-4Z" fill="${color.sun.shade}"/>` +
    paper('M-77-2C-76-16-40-14 0-14C40-14 76-16 77-2C76 12 40 14 0 14C-40 14-76 12-77-2Z', { base: '#3A3068', shade: '#241C48', light: '#6A5FA0' }, { depth: 5 }),
  saucepan: () => line('M58-46C92-54 122-60 142-64', color.ink.light, 17) + line('M62-50C92-57 118-62 134-65', color.stone.shade, 5) +
    paper('M-78 0L-70-84C-30-100 30-100 70-84L78 0C40 14-40 14-78 0Z', color.stone, { depth: 11 }) +
    `<path d="M-84-6C-40 10 40 10 84-6C88 2 86 8 80 11C40 24-40 24-80 11C-86 8-88 2-84-6Z" fill="${color.stone.shade}"/><path d="M-80-2C-40 12 20 12 40 8C10 18-40 18-78 6C-82 4-82 0-80-2Z" fill="${color.stone.light}"/>` +
    line('M-50-74C-54-54-56-36-57-20', '#fff', 8, 'opacity=".6"'),
  // The mask sits over the eyes, so its middle is at 0,0.
  snorkel: () => line('M96 26C118 20 112-30 112-104', color.coral.shade, 22) + line('M94 24C112 18 108-30 108-102', color.coral.base, 14) +
    line('M110-92V-104', color.sun.base, 22, 'stroke-linecap="butt"') +
    line('M-92-2C-104-10-112-16-118-22M92-2C104-10 112-16 118-22', color.ink.light, 14) +
    `<path d="M-96-18C-94-46-60-50 0-50C60-50 94-46 96-18C98 22 74 40 46 40C24 40 20 16 0 16C-20 16-24 40-46 40C-74 40-98 22-96-18Z" fill="${color.lagoon.shade}"/>
     <path d="M-82-18C-80-36-54-38 0-38C54-38 80-36 82-18C84 12 66 28 48 28C32 28 24 4 0 4C-24 4-32 28-48 28C-66 28-84 12-82-18Z" fill="${mix(color.lagoon.light, '#ffffff', 0.5)}" opacity=".72"/>
     <path d="M-64-28L-34-28L-58 16C-72 8-74-14-64-28ZM-22-28L-12-28L-40 20L-48 20Z" fill="#fff" opacity=".75"/>`,
};

const pair = (gap, boot) => at(-gap, 0, `<g class="foot">${boot}</g>`, 'scale(-1 1)') + at(gap, 0, `<g class="foot">${boot}</g>`);

const BOOTS = {
  baker: () => pair(16, paper('M4-6C2-34 6-52 18-56C32-60 44-58 50-50C64-46 84-36 90-14C92-4 88 0 80 0H12C6 0 4-2 4-6Z', color.tangerine, { depth: 8 }) +
    `<path d="M10-50C22-62 44-60 50-50C40-42 18-42 10-50Z" fill="${color.cocoa.shade}"/><path d="M4-10H90Q92 0 80 0H12Q4 0 4-10Z" fill="${color.cocoa.base}"/>`),
  driver: () => pair(12, paper('M4-6V-78C16-84 42-84 52-78V-46C70-44 88-34 90-12V-4H4Z', { base: color.ink.light, shade: '#413870', light: '#8C82BC' }, { depth: 8 }) +
    `<path d="M2-12H92V-4Q92 0 86 0H8Q2 0 2-6Z" fill="${color.ink.base}"/><path d="M2-80C16-88 44-88 54-80V-66C42-60 16-60 2-66Z" fill="${color.sun.base}"/>` + line('M46-40L30-34M48-30L32-24', color.sun.light, 5)),
  short: () => pair(7, welly('M4-6V-98C16-104 44-104 54-98V-46C66-44 76-36 78-18V-4H4Z', 78)),
  long: () => pair(7, welly('M4-6V-98C16-104 44-104 54-98V-44C66-40 76-34 92-34C118-46 146-40 148-20C149-10 146-4 138-4H4Z', 148)),
  band: ({ clasp }) => pair(14, paper('M4-6V-80C16-86 42-86 52-80V-46C70-44 82-34 84-14V-4H4Z', color.coral, { depth: 8 }) +
    `<path d="M2-11H86V-4Q86 0 80 0H8Q2 0 2-6Z" fill="${color.ink.base}"/>` + detail(34, -46, clasp === 'bow' ? bow() : buckle())),
  skates: () => pair(18, paper('M4-26V-88C16-94 40-94 50-88V-64C68-60 84-50 86-32V-24H4Z', color.grape, { depth: 8 }) +
    `<path d="M0-30H88V-20Q88-16 82-16H6Q0-16 0-22Z" fill="${color.ink.base}"/><path d="M2-90C16-98 42-98 52-90V-78C40-72 14-72 2-78Z" fill="${color.snow.base}"/>` + line('M44-56L28-50M50-46L34-40', '#fff', 5) +
    [18, 68].map(x => at(x, -10, `<g class="wheel">${oval(0, 0, 17, 17, color.sun.shade)}${oval(-1, -2, 14, 14, color.sun.base)}${oval(0, 0, 5, 5, '#fff')}${oval(8, 0, 3, 3, color.sun.shade)}</g>`)).join('')),
};
const welly = (d, toe) => paper(d, color.leaf, { depth: 9 }) +
  `<path d="M2-14H${toe}V-4Q${toe} 0 ${toe - 6} 0H8Q2 0 2-6Z" fill="${color.leaf.shade}"/><path d="M1-100C16-108 44-108 57-100V-84C44-78 16-78 1-84Z" fill="${color.lime.light}"/>` +
  (toe > 100 ? detail(toe - 26, -18, `<path d="M-22-8C-14-18 14-18 18-2C8-6-10-6-22-8Z" fill="${color.leaf.light}"/>`) : detail(56, -20, `<path d="M-12-10C-4-16 10-14 14-2C6-8-4-8-12-10Z" fill="${color.leaf.light}"/>`));
const bow = () => mirror(`<path d="M0 0C-10-22-38-28-40-14C-42 0-42 12-36 18C-26 24-8 14 0 0Z" fill="${color.sun.base}"/><path d="M0 2C-8 14-26 24-36 18C-40 14-41 8-41 2C-30 8-14 8 0 2Z" fill="${color.sun.shade}"/>`) +
  `<path d="M-4 6C-10 18-14 24-20 32H-4L2 12ZM4 6C10 18 14 24 20 32H4L-2 12Z" fill="${color.sun.shade}"/>` + oval(0, 2, 10, 11, color.sun.light);
const buckle = () => `<path fill-rule="evenodd" d="${roundRect(-34, -27, 68, 56, 9)}${roundRect(-19, -13, 38, 28, 4)}" fill="${color.sun.shade}"/><path fill-rule="evenodd" d="${roundRect(-35, -30, 66, 54, 9)}${roundRect(-20, -15, 38, 28, 4)}" fill="${color.sun.base}"/>` +
  line('M-28-2H6', color.sun.light, 10);

// Rides around Pickle's middle: the front half is drawn over him, the back half behind.
export const swimRing = () => {
  const ring = 'M-168-4C-168-46-90-62 0-62C90-62 168-46 168-4C168 44 90 62 0 62C-90 62-168 44-168-4Z';
  const hole = 'M-100-16C-98-34-50-40 0-40C50-40 98-34 100-16C98 2 50 10 0 10C-50 10-98 2-100-16Z';
  const stripes = [[-168, -70, 60], [-52, -70, 104], [110, -70, 70]].map(([x, y, w]) => `<path d="M${x} ${y}h${w}l${x < -60 ? 24 : x > 60 ? -24 : 0} 140h${-w}z" fill="${color.berry.base}"/>`).join('');
  return `<g fill-rule="evenodd">${paper(ring, warmSnow(), { depth: 14, inside: stripes })}<path d="${hole}" fill="${color.berry.shade}" opacity=".55"/></g>` +
    line('M-140-26C-112-46-60-52-20-52', '#fff', 8, 'opacity=".8"');
};
export const swimRingFront = () => {
  const d = 'M-168-4C-150 22-90 26 0 26C90 26 150 22 168-4C168 44 90 62 0 62C-90 62-168 44-168-4Z';
  const stripes = `<path d="M-180-20H-112L-88 80H-180ZM-52-20H52V80H-52ZM112-20H180V80H88Z" fill="${color.berry.base}"/>`;
  return paper(d, warmSnow(), { depth: 12, inside: stripes });
};

export const hat = (kind, options = {}) => HATS[kind](options);
export const boots = (kind, options = {}) => BOOTS[kind](options);
