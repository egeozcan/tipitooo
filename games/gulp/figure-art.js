// The five neighbours, each drawn around the middle of the head. Only the parts that move carry
// a class. The data next to each drawing tells neighbour.js where arms, eyes and mouth belong.
import { cut, group, line, blot } from './shapes.js';

const head = inner => group('n-head', inner);
const EYES = '<g class="n-eyes"></g><g class="n-mouth"></g>';
const arms = '<g class="n-arm-l"></g><g class="n-arm-r"></g>';

// --- the cat: vain, sleepy, never out of his curlers ---
const curler = ({ color }, x, y, rot, cls = '') => `<g class="${cls}" transform="translate(${x} ${y}) rotate(${rot})">
  <rect x="-12" y="-15" width="24" height="30" rx="9" fill="${color.berry.base}"/>
  <path d="M-12-6H12M-12 6H12" stroke="${color.berry.light}" stroke-width="5"/>
  <path d="M4-15H3Q12-15 12-6V6Q12 15 3 15H4Z" fill="${color.berry.shade}" opacity=".55"/></g>`;

const cat = {
  wave: [78, -66],
  shoulders: [[-36, 62], [36, 62]], rest: [[14, 76], [-14, 78]], bend: 16,
  arm: { width: 27, sleeve: 'grape', hand: 'tangerine', r: 15 },
  eyes: { x: 0, y: -4, gap: 48, r: 11 }, mouth: { x: 0, y: 21, w: 17 },
  art: kit => {
    const { color, art } = kit;
    return `${cut('cat-body', 'M-62 104C-66 58-40 34 0 34C40 34 66 58 62 104Z', color.grape.base, `
        <path d="M70 40V110H-20C20 100 44 80 40 34Z" fill="${color.grape.shade}"/>
        <path d="M-30 34L0 88L30 34C44 40 44 50 36 60L0 104L-36 60C-44 50-44 40-30 34Z" fill="${color.berry.light}"/>`)}
      ${head(`
        <path d="M-50-12L-54-58C-54-64-48-66-43-62L-14-34ZM50-12L54-58C54-64 48-66 43-62L14-34Z" fill="${color.tangerine.shade}"/>
        <path d="M-44-24L-46-50L-24-34ZM44-24L46-50L24-34Z" fill="${color.berry.light}"/>
        ${cut('cat-head', 'M0-42C36-42 52-24 54 0L64 10L53 14L60 26L48 26C36 42 18 46 0 46C-18 46-36 42-48 26L-60 26L-53 14L-64 10L-54 0C-52-24-36-42 0-42Z', color.tangerine.base, `
          <path d="M70-20C70 40 30 64-24 44C24 38 42 14 34-46Z" fill="${color.tangerine.shade}"/>
          <path d="M-50-2C-48-26-30-37-10-39C-28-28-38-16-40 2Z" fill="${color.tangerine.light}"/>`)}
        ${blot(0, 20, 25, 17, color.sand.light)}
        <path d="M-7 9H7C8 14 3 17 0 17C-3 17-8 14-7 9Z" fill="${color.coral.base}"/>
        ${line('M-32 16L-58 12M-32 23L-56 26M32 16L58 12M32 23L56 26', color.sand.light, 3)}
        ${EYES}
        ${curler(kit, -38, -36, -46)}${curler(kit, -20, -47, -20)}${curler(kit, 20, -47, 20)}${curler(kit, 38, -36, 46)}
        ${curler(kit, 0, -51, 0, 'n-prop')}`)}${arms}`;
  },
};

// --- the mouse: tiny, brave, and proud of her slipper ---
const mouse = {
  scale: 0.5,
  wave: [88, -34],
  shoulders: [[-24, 42], [24, 42]], rest: [[-32, 66], [32, 66]], bend: 8,
  arm: { width: 14, sleeve: 'stone', hand: 'berry', r: 9, tone: 'light' },
  eyes: { x: 0, y: 6, gap: 32, r: 9.5 }, mouth: { x: 0, y: 28, w: 14 },
  art: kit => {
    const { color, mix } = kit;
    return `<g class="n-lower">${line('M20 70C60 76 58 40 74 46', color.berry.light, 7)}
      ${blot(-13, 78, 12, 7, color.berry.light)}${blot(13, 78, 12, 7, color.berry.light)}
      ${cut('mouse-body', 'M0 26C22 26 32 50 32 78H-32C-32 50-22 26 0 26Z', color.sun.base, `<path d="M40 30V90H-6C14 80 20 50 14 26Z" fill="${color.sun.shade}"/>`)}</g>
      ${head(`
        ${cut('mouse-ears', 'M-38-34C-20-34-10-20-12-4C-14 12-28 20-42 18C-60 16-70 2-68-12C-66-26-54-34-38-34ZM38-34C20-34 10-20 12-4C14 12 28 20 42 18C60 16 70 2 68-12C66-26 54-34 38-34Z', color.stone.base, `
          ${blot(-42, -6, 17, 17, color.berry.light)}${blot(42, -6, 17, 17, color.berry.light)}`)}
        ${cut('mouse-head', 'M0-28C28-28 38-8 35 10C32 32 16 42 0 42C-16 42-32 32-35 10C-38-8-28-28 0-28Z', color.stone.light, `
          <path d="M44-10C44 36 12 54-14 42C14 34 26 8 18-30Z" fill="${color.stone.base}"/>`)}
        ${blot(0, 21, 7, 5.5, color.berry.base)}${line('M-14 22L-34 18M-14 27L-32 32M14 22L34 18M14 27L32 32', color.stone.shade, 2.2)}
        ${EYES}
        <g class="n-prop" transform="translate(0 -26)"><g transform="rotate(-7) scale(1.05)">${slipper(color, mix)}</g></g>`)}${arms}`;
  },
};

// A checked slipper with a bobble on its nose. The mouse wears it as a hat.
export const slipper = (color, mix) => `
  ${cut('slipper', 'M-42 8C-46-8-34-20-16-20C-2-20 6-12 20-8C38-4 46 0 44 10C42 17-38 18-42 8Z', color.coral.base, `
    <path d="M-30-30V24M-12-30V24M6-30V24M24-30V24" stroke="${mix(color.coral.base, color.sun.light, 0.7)}" stroke-width="5"/>
    <path d="M-50-8H50M-50 6H50" stroke="${color.coral.shade}" stroke-width="4" opacity=".75"/>`)}
  <path d="M-44 8Q0 16 46 9C47 17 40 18 0 18C-36 18-45 16-44 8Z" fill="${color.sand.base}"/>
  <circle cx="24" cy="-9" r="9" fill="${color.sun.base}"/><circle cx="21" cy="-12" r="3.5" fill="${color.sun.light}"/>`;

// --- the frog: cannot stop bouncing, does not want to ---
const frog = {
  wave: [92, -62],
  shoulders: [[-46, 14], [46, 14]], rest: [[-70, -10], [70, -10]], bend: 12,
  arm: { width: 17, sleeve: 'leaf', hand: 'leaf', r: 12 },
  eyes: { x: 0, y: -36, gap: 58, r: 16, white: true }, mouth: { x: 0, y: -4, w: 46 },
  art: kit => {
    const { color } = kit;
    return `<g class="n-legs">${line('M-24 48C-40 62-38 72-30 84M24 48C40 62 38 72 30 84', color.leaf.shade, 15)}
        ${[-1, 1].map(s => `<path transform="translate(${s * 32} 86) scale(${s} 1)" d="M-12-4C-4-10 6-10 14-6C26-2 28 8 18 8C12 14 4 12 2 9C-4 13-12 10-12 4Z" fill="${color.leaf.base}"/>`).join('')}</g>
      ${head(`
        ${blot(-30, -34, 23, 23, color.leaf.base)}${blot(30, -34, 23, 23, color.leaf.shade)}
        ${cut('frog-body', 'M0-34C40-34 58-14 57 12C56 42 34 60 0 60C-34 60-56 42-57 12C-58-14-40-34 0-34Z', color.leaf.base, `
          <path d="M66-20C66 50 20 80-30 58C24 50 46 14 36-40Z" fill="${color.leaf.shade}"/>
          <path d="M-52 6C-52-14-36-26-16-28C-30-18-40-8-42 8Z" fill="${color.leaf.light}"/>
          ${blot(0, 50, 36, 26, color.lime.light)}`)}
        ${EYES}
        <g class="n-prop" transform="translate(0 38)">${rubberRing(kit)}</g>`)}${arms}`;
  },
};

const rubberRing = ({ color }) => cut('ring', 'M-68 0C-68-12-50-14-44-8C-20 4 20 4 44-8C50-14 68-12 68 0C68 20 36 30 0 30C-36 30-68 20-68 0Z', color.coral.base, `
  <path d="M-52-16L-40 28L-20 34L-30-6ZM-8-4L-10 34H12L10-4ZM52-16L40 28L20 34L30-6Z" fill="${color.snow.base}"/>
  <path d="M76-14C80 20 40 40-20 32C30 26 54 14 56-12Z" fill="${color.coral.shade}" opacity=".45"/>
  <path d="M-60 2C-58 10-46 16-36 18" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".7"/>`);

// --- the badger: sits in the middle of the jam and could not be happier ---
const badger = {
  wave: [80, -56],
  shoulders: [[-34, 44], [34, 44]], rest: [[-26, 72], [26, 72]], bend: 10,
  arm: { width: 20, sleeve: 'ink', hand: 'ink', r: 12, tone: 'light' },
  eyes: { x: 0, y: -4, gap: 44, r: 9.5, white: true }, mouth: { x: 0, y: 30, w: 20 },
  art: kit => {
    const { color } = kit;
    return `${blot(-28, 94, 17, 10, color.ink.base)}${blot(28, 94, 17, 10, color.ink.base)}
      ${cut('badger-body', 'M0 30C34 30 46 58 44 92C30 102-30 102-44 92C-46 58-34 30 0 30Z', color.stone.shade, `<path d="M56 30V110H-10C20 96 30 60 20 26Z" fill="${color.ink.light}"/>`)}
      ${cut('badger-bib', 'M-26 36C-10 44 10 44 26 36C32 60 26 84 0 86C-26 84-32 60-26 36Z', color.snow.base, `
        <path d="M34 30C40 80 10 96-14 86C12 78 20 56 16 34Z" fill="${color.snow.shade}"/>
        <path d="M-18 44C-10 40 2 40 6 48C14 46 16 56 8 58C10 68 0 68-2 62C-10 66-12 56-8 54C-18 56-24 48-18 44Z" fill="${color.coral.base}"/>${blot(12, 72, 5, 4, color.coral.base)}`)}
      ${head(`
        ${blot(-38, -30, 14, 14, color.ink.base)}${blot(38, -30, 14, 14, color.ink.base)}${blot(-38, -29, 7, 7, color.stone.light)}${blot(38, -29, 7, 7, color.stone.light)}
        ${cut('badger-head', 'M0-44C32-44 50-20 46 4C42 28 22 44 0 44C-22 44-42 28-46 4C-50-20-32-44 0-44Z', color.snow.base, `
          <path d="M-40-52C-8-46-10-8-15 18C-18 28-30 32-36 22C-46 4-52-34-40-52ZM40-52C8-46 10-8 15 18C18 28 30 32 36 22C46 4 52-34 40-52Z" fill="${color.ink.base}"/>
          <path d="M-40-20C-42-34-34-42-24-42C-32-34-34-26-34-16Z" fill="${color.ink.light}"/>
          <path d="M54 0C48 44 10 56-12 44C16 38 36 18 38-6Z" fill="${color.snow.shade}" opacity=".85"/>`)}
        <path d="M-24 26C-24 14-10 12 0 14C10 12 24 14 24 26C28 38 14 44 0 44C-14 44-28 38-24 26Z" fill="${color.coral.base}"/>
        <path d="M-18 32C-20 24-12 20-4 20" stroke="${color.coral.light}" stroke-width="4" stroke-linecap="round" fill="none"/>
        ${blot(0, 16, 12, 9, color.ink.base)}${blot(-4, 13, 4, 2.6, color.ink.light)}
        ${EYES}`)}${arms}`;
  },
};

// --- the hippo: sings in the bath, dislikes company ---
const hippo = {
  wave: [84, -40],
  shoulders: [[-46, 48], [46, 48]], rest: [[-60, 66], [58, 62]], bend: 12,
  arm: { width: 24, sleeve: 'grape', hand: 'grape', r: 15, tone: 'light' },
  eyes: { x: 0, y: -22, gap: 46, r: 9.5 }, mouth: { x: 0, y: 32, w: 30 },
  art: kit => {
    const { color, mix } = kit;
    const skin = color.grape.light, dim = mix(color.grape.light, color.grape.base, 0.5);
    return `${cut('hippo-body', 'M0 28C44 28 64 54 66 96H-66C-64 54-44 28 0 28Z', skin, `<path d="M76 40V110H-10C30 96 44 66 34 26Z" fill="${dim}"/>`)}
      ${head(`
        <g class="n-prop"><path d="M-46-32C-56-66-26-84 0-84C26-84 56-66 46-32Z" fill="${color.lagoon.light}"/>
          <path d="M46-32C56-66 26-84 10-83C32-66 28-44 22-32Z" fill="${color.lagoon.base}" opacity=".5"/>
          ${[[-26, -52], [-4, -68], [18, -54], [34, -46], [-8, -46]].map(([x, y]) => blot(x, y, 5.5, 5.5, '#fff')).join('')}
          <path d="M-50-31q8 9 17 0q8 9 17 0q8 9 17 0q8 9 17 0q8 9 17 0q8 9 16 0" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></g>
        <g class="n-hairs" display="none">${line('M-10-36C-14-50-20-54-26-54M0-38V-58M10-36C14-50 20-54 26-52', color.grape.shade, 4)}</g>
        ${blot(-48, -28, 11, 12, dim)}${blot(48, -28, 11, 12, dim)}${blot(-48, -27, 5.5, 6, color.berry.light)}${blot(48, -27, 5.5, 6, color.berry.light)}
        ${cut('hippo-head', 'M0-38C26-38 42-26 42-8C64 0 68 22 60 36C52 52 26 56 0 56C-26 56-52 52-60 36C-68 22-64 0-42-8C-42-26-26-38 0-38Z', skin, `
          <path d="M80-10C80 50 30 80-34 54C20 50 50 20 34-44Z" fill="${dim}"/>
          <path d="M-54 20C-56 8-46 0-32 0C-40 6-44 12-44 22Z" fill="${mix(skin, '#ffffff', 0.45)}"/>`)}
        ${blot(-20, 10, 6, 7.5, color.grape.shade)}${blot(20, 10, 6, 7.5, color.grape.shade)}
        ${EYES}`)}${arms}`;
  },
};

export const FIGURES = { cat, mouse, frog, badger, hippo };
