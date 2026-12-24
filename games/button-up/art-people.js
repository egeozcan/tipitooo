// The neighbours: sleeping shopkeepers, customers, the Mayor, and whoever is inside the Mayor.
import { art, color, paper, at, mirror, line, oval, softShadow } from './art-base.js';

const eyesOf = (gap, r, awake, y = 0, opts = {}) => art.eyes(0, y, gap, r, awake === 'wow' ? { white: true, ...opts } : awake ? opts : { asleep: true });

// --- shopkeepers: heads about 110 wide, centred ---
const BEAR = { base: '#B9845C', shade: '#93613E', light: '#DBAE87' };
const BADGER = { base: '#F3F5FB', shade: '#C9D1E3', light: '#FFFFFF' };
const GIRAFFE = { base: '#FFCF5E', shade: '#E9A733', light: '#FFE69F' };
const ROOSTER = { base: '#FFF3E0', shade: '#EFD3A8', light: '#FFFFFF' };

const HEADS = {
  bear: awake => mirror(at(-42, -40, paper('M-22 8C-26-20 2-30 16-14C24 0 14 20-4 20C-14 20-20 16-22 8Z', BEAR, { depth: 5 }) + oval(-2, 0, 9, 10, color.coral.light))) +
    paper('M-58 4C-60-34-34-54 0-54C34-54 60-34 58 4C56 38 32 52 0 52C-32 52-56 38-58 4Z', BEAR, { depth: 9 }) +
    `<path d="M-32 22C-32 4-16-4 0-4C16-4 32 4 32 22C32 40 18 46 0 46C-18 46-32 40-32 22Z" fill="#FBE3C4"/><path d="M-12 2C-8-4 8-4 12 2C12 12 4 16 0 16C-4 16-12 12-12 2Z" fill="${color.ink.base}"/>` +
    (awake ? art.smile(0, 22, 26, { open: true }) : `${oval(0, 31, 7, 8, color.ink.shade)}`) + eyesOf(56, 7.5, awake, -10) + art.cheeks(0, 14, 84, 10),
  badger: awake => mirror(at(-42, -34, paper('M-18 8C-24-16-4-28 12-14C20-2 12 16-2 18C-10 18-16 14-18 8Z', { base: '#6B6480', shade: '#4C4663', light: '#9088A8' }, { depth: 5 }))) +
    paper('M-56 0C-56-36-32-52 0-52C32-52 56-36 56 0C56 34 30 52 0 52C-30 52-56 34-56 0Z', BADGER, { depth: 9, inside:
      mirror('<path d="M-12-60C-12-30-10-6-20 16C-28 30-44 32-52 22C-50-14-44-40-34-60Z" fill="#4C4663"/>') }) +
    `<path d="M-13 12C-9 5 9 5 13 12C13 22 5 27 0 27C-5 27-13 22-13 12Z" fill="${color.ink.base}"/>` +
    (awake ? art.smile(0, 33, 22, { open: true }) : line('M-8 36Q0 42 8 36', color.ink.base, 4)) +
    (awake ? art.eyes(0, -4, 54, 10, { white: true }) : at(0, -2, mirror(line('M-36-2Q-27 7-18-2', '#fff', 4)))),
  giraffe: awake => mirror(line('M-14-46V-66', GIRAFFE.shade, 9) + oval(-14, -68, 9, 9, color.cocoa.base) + at(-42, -30, paper('M10 4C-2-16-30-18-38-4C-30 10-6 16 10 4Z', GIRAFFE, { depth: 4 }))) +
    paper('M-42-20C-42-46-24-54 0-54C24-54 42-46 42-20C42-4 36 2 40 22C44 44 24 54 0 54C-24 54-44 44-40 22C-36 2-42-4-42-20Z', GIRAFFE, { depth: 8, inside:
      `<path d="M-10-58H14L8-40L-8-42ZM-46-34L-28-32L-32-14L-46-8ZM46-30L34-26L36-8L46-4Z" fill="#D98A2B"/><path d="M-50 60C-52 20-28 12 0 12C28 12 52 20 50 60Z" fill="#FFF0CF"/>` }) +
    mirror(oval(-13, 26, 5, 6.5, color.cocoa.base)) + line('M-16 40Q0 48 16 40', color.cocoa.shade, 4) +
    (awake ? '' : `<path d="M4 44C2 60 8 68 16 66C24 64 22 52 18 41Z" fill="${color.berry.light}"/>`) + eyesOf(52, 8, awake, -14) + art.cheeks(0, 6, 62, 9),
  rooster: awake => `<path d="M-30-40C-44-52-38-78-20-72C-18-92 8-94 10-74C26-84 42-66 30-44Z" fill="${color.coral.base}"/><path d="M-22-42C-32-52-28-68-16-64C-14-52-12-44-14-38Z" fill="${color.coral.light}"/>` +
    paper('M-52 0C-52-34-30-52 0-52C30-52 52-34 52 0C54 20 62 34 56 52C44 46 40 58 28 52C18 62 8 54 0 56C-10 56-18 62-28 52C-40 58-46 46-56 52C-62 34-54 20-52 0Z', ROOSTER, { depth: 9 }) +
    `<path d="M-6 26C-18 28-20 48-8 50C0 50 2 42 0 34C2 42 6 50 12 48C22 44 18 28 6 26Z" fill="${color.coral.base}"/>` +
    (awake ? `<path d="M-22 6C-10-8 10-8 22 6C14 12-14 12-22 6Z" fill="${color.sun.base}"/><path d="M-18 10C-10 14 10 14 18 10C14 30-14 30-18 10Z" fill="${color.tangerine.shade}"/>`
      : `<path d="M-22 8C-10-8 10-8 22 8C12 24-12 24-22 8Z" fill="${color.sun.base}"/><path d="M-22 8C-10 14 10 14 22 8C12 24-12 24-22 8Z" fill="${color.sun.shade}"/>`) +
    eyesOf(56, 8, awake, -14) + art.cheeks(0, 8, 82, 9),
};
export const head = (kind, awake = false) => HEADS[kind](awake);

export const alarmClock = () => mirror(line('M-14 16L-20 26', color.stone.shade, 6) + oval(-13, -20, 9, 7, color.coral.shade)) + oval(0, 0, 23, 23, color.coral.base) + oval(-1, -1, 17, 17, '#fff') + line('M0-10V0L8 5', color.ink.base, 4);
export const bugle = () => line('M-40 0H20', color.sun.shade, 9) + `<ellipse cx="-14" cy="0" rx="18" ry="13" fill="none" stroke="${color.sun.base}" stroke-width="8"/><path d="M14-6C30-8 38-14 46-22V22C38 14 30 8 14 6Z" fill="${color.sun.base}"/>`;

// The giraffe hangs out of the window, neck and all.
export const giraffeNeck = () => paper('M-34-10C-30-30 30-30 34-10C36 30 34 60 28 96H-28C-34 60-36 30-34-10Z', GIRAFFE, { depth: 9, inside:
  '<path d="M-40 0L-14-4L-18 22L-40 26ZM8 6L30 2L34 28L12 32ZM-28 46L-6 42L-4 66L-26 70ZM14 52L36 50V74L18 78Z" fill="#D98A2B"/>' });

// --- customers: they stand on 0,0 ---
const VELVET = { base: '#6A609C', shade: '#4B4279', light: '#8F86BD' };
export const mole = () => softShadow(66, 13) + mirror(`<path d="M-44 0C-48-14-22-18-14-8C-10 0-18 2-24 2H-36Q-43 2-44 0Z" fill="${color.berry.light}"/>`) +
  paper('M-60-60C-66-130-44-184 0-186C44-184 66-130 60-60C58-20 38-2 0-2C-38-2-58-20-60-60Z', VELVET, { depth: 11 }) +
  `<path d="M-34-44C-34-78-18-92 0-92C18-92 34-78 34-44C34-18 18-8 0-8C-18-8-34-18-34-44Z" fill="${VELVET.light}" opacity=".45"/>` +
  `<path d="M-30-108C-24-126 24-126 30-108C32-92 14-84 0-84C-14-84-32-92-30-108Z" fill="${VELVET.light}"/>` +
  `<g class="mouth">${line('M-10-90Q0-82 10-90', color.ink.base, 5)}</g>` +
  mirror(line('M-26-104L-46-100M-26-98L-44-90', '#fff', 3, 'opacity=".7"')) +
  `<path d="M-13-116C-10-124 10-124 13-116C14-106 5-101 0-101C-5-101-14-106-13-116Z" fill="${color.berry.base}"/>${oval(-4, -117, 4, 3, '#FFD3E2')}` +
  `<g class="glasses">${mirror(line('M-50-142L-62-148', color.sun.shade, 6) + oval(-28, -140, 28, 28, color.sun.shade) + oval(-28, -140, 23, 23, '#DDF7F8'))}<path d="M-6-144Q0-150 6-144" stroke="${color.sun.shade}" stroke-width="6" fill="none"/>
    <g class="eyes">${art.eyes(0, -139, 56, 11)}</g>${mirror('<path d="M-46-146C-44-156-36-161-28-161L-40-134C-44-138-46-142-46-146Z" fill="#fff" opacity=".7"/>')}</g>` +
  mirror(moleHand(-52, -66));
function moleHand(x, y) {
  return at(x, y, `<path d="M-16-14C-26 0-26 18-18 24C-14 28-10 24-8 20C-8 30 4 32 6 22C10 30 20 26 18 16C20-2 14-18 0-20C-8-20-12-18-16-14Z" fill="${color.berry.light}"/><path d="M-8 20C-8 30 4 32 6 22C10 30 20 26 18 16C18 6 16-4 12-12C12 6 2 16-8 20Z" fill="${color.berry.base}" opacity=".5"/>`);
}

const FROG = { base: '#A6D63C', shade: '#7DAE20', light: '#D3EF8C' };
export const frog = () => softShadow(54, 11) +
  mirror(`<path d="M-34-4V-34H-8V-4Q-8 0-12 0H-38Q-50 0-48-8Q-46-14-34-16Z" fill="${color.coral.base}"/><path d="M-36-38H-6V-28H-36Z" fill="${color.coral.light}"/><path d="M-48-6H-8Q-8 0-12 0H-38Q-48 0-48-6Z" fill="${color.coral.shade}"/>`) +
  mirror(paper('M-50-92C-54-112-42-122-30-122C-18-122-10-112-12-96Z', FROG, { depth: 4 })) +
  paper('M-50-66C-52-94-30-106 0-106C30-106 52-94 50-66C48-40 34-28 0-28C-34-28-48-40-50-66Z', FROG, { depth: 8 }) +
  `<path d="M-32-44C-20-36 20-36 32-44C28-32 14-28 0-28C-14-28-28-32-32-44Z" fill="${FROG.light}"/>` +
  `<g class="eyes">${art.eyes(0, -102, 60, 13, { white: true, look: [0.4, 0] })}</g>` + art.cheeks(0, -66, 78, 9) +
  `<g class="mouth">${line('M-30-68C-18-54 18-54 30-68', color.ink.base, 5)}</g>` + mirror(frogArm()) + `<g class="finger"></g>`;
const frogArm = () => line('M-44-52C-56-44-56-32-48-26', FROG.shade, 11) + oval(-47, -25, 9, 8, FROG.base);
// One finger on the lips: our secret.
export const frogFinger = () => line('M44-46C34-36 14-44 4-58', FROG.shade, 11) + line('M4-58L0-76', FROG.base, 11);

export const CROWD_EYES = {
  mole: { open: () => art.eyes(0, -139, 56, 11), happy: () => art.eyes(0, -139, 56, 13, { happy: true }), up: () => art.eyes(0, -139, 56, 12, { look: [0.7, -1] }), wow: () => art.eyes(0, -139, 56, 16) },
  frog: { open: () => art.eyes(0, -102, 60, 13, { white: true, look: [0.4, 0] }), happy: () => art.eyes(0, -102, 60, 12, { happy: true }), up: () => art.eyes(0, -102, 60, 14, { white: true, look: [0.7, -1] }), wow: () => art.eyes(0, -103, 62, 17, { white: true }) },
};
export const CROWD_MOUTHS = {
  mole: { shut: () => line('M-10-90Q0-82 10-90', color.ink.base, 5), open: () => art.smile(0, -94, 26, { open: true }), oh: () => oval(0, -90, 6, 8, color.ink.shade) },
  frog: { shut: () => line('M-30-68C-18-54 18-54 30-68', color.ink.base, 5), open: () => art.smile(0, -74, 58, { open: true }), oh: () => oval(0, -62, 12, 9, color.ink.shade) },
};

// --- the Mayor: a stiff coat, a thick scarf, dark glasses, and nobody to be seen ---
const MAYOR = { base: '#148C98', shade: '#0C6B78', light: '#4DB9C2' };
export const MAYOR_BUTTONS = [-108, -80, -52, -24];
const FLAP = 'M1-136C-30-138-56-134-64-116C-72-80-76-40-76-4C-50 4-20 4 1 0Z';
const slot = fill => `<path d="M-50-50H-22V-42H-50Z" fill="${fill}"/>`;

export const mayorThread = () => line('M-4-4C6-8 8 2 0 4C-8 7-2 14 6 11', color.sun.base, 4);
export const mayorBack = () => softShadow(78, 15) + `<path d="M-62-132H62L70-6H-70Z" fill="#084B56"/>`;
export const mayorFlap = side => (side < 0
  ? paper(FLAP, MAYOR, { depth: 8 }) + slot(MAYOR.shade)
  : `<g transform="scale(-1 1)"><path d="${FLAP}" fill="${MAYOR.base}"/><path d="M-30-137C-52-136-60-128-64-116C-72-80-76-40-76-4C-66-1-56 1-46 1C-54-50-48-100-30-137Z" fill="${MAYOR.shade}"/>${slot('#095561')}</g>`);
export const mayorSeam = () => line('M0-120V0', MAYOR.shade, 5) + MAYOR_BUTTONS.map(y => line(`M-9 ${y}H9`, '#095561', 6)).join('');
export const mayorChain = () => line('M-46-126C-34-84 34-84 46-126', color.sun.shade, 9, 'stroke-dasharray="1 12"') + at(0, -90, oval(1, 2, 13, 13, color.sun.shade) + oval(0, 0, 11, 11, color.sun.base));
export const mayorScarf = () => `<path d="M-44-186H44V-140H-44Z" fill="${color.grape.shade}"/>` +
  paper('M-56-152C-30-162 30-162 56-152C66-138 64-124 56-116C24-102-24-102-56-116C-64-124-66-138-56-152Z', color.grape, { depth: 7 }) + line('M-44-132C-20-122 20-122 46-134', color.grape.shade, 5) +
  `<path d="M22-120C34-124 46-122 50-118C54-98 56-84 54-68L28-66C28-86 26-102 22-120Z" fill="${color.grape.base}"/><path d="M42-120L50-118C54-98 56-84 54-68L44-67C44-86 44-104 42-120Z" fill="${color.grape.shade}"/>` + line('M31-66V-56M41-67V-57M51-68V-58', color.grape.light, 5);
export const mayorGlasses = () => mirror(oval(-23, -156, 24, 22, color.stone.light) + oval(-23, -156, 20, 18, color.ink.shade) + '<path d="M-38-160C-36-168-29-172-20-171L-33-147C-37-150-39-155-38-160Z" fill="#8FA6E8" opacity=".85"/>') + line('M-4-159Q0-163 4-159', color.stone.light, 6);
export const mayorArm = () => line('M0 0C-14 18-18 32-16 48', MAYOR.shade, 32) + line('M-2-2C-16 16-20 30-18 46', MAYOR.base, 25) + `<g class="glove">${at(-16, 56, `<path d="M-19-10H19V2H-19Z" fill="${color.snow.shade}"/><path d="M-20 0C-24 22-14 34 0 34C16 34 22 20 19 0Z" fill="#fff"/><path d="M8 0C12 14 8 28 0 34C16 34 22 20 19 0Z" fill="${color.snow.shade}"/><path d="M-18 6C-30 6-32 20-22 24C-16 24-14 16-14 10Z" fill="#fff"/>`)}</g>`;

// --- four of these are the Mayor ---
export const KINDS = ['duckling', 'kitten', 'piglet', 'owlet'];
const DUCK = { base: '#FFD450', shade: '#EFAE22', light: '#FFEB9C' };
const KITTEN = { base: '#A7AEC9', shade: '#7F88A8', light: '#D3D8E8' };
const PIGLET = { base: '#FBA9B5', shade: '#E9808F', light: '#FFD3D9' };
const OWL = { base: '#B089E0', shade: '#8A61C4', light: '#D6BEF3' };
const round48 = 'M-48 2C-50-30-28-44 0-44C28-44 50-30 48 2C46 32 26 42 0 42C-26 42-46 32-48 2Z';
const tinyFace = (mood, gap, r, y) => art.eyes(0, y, gap, r, mood === 'laugh' ? { happy: true } : mood === 'squashed' ? { lid: 0.5 } : {});

const TINIES = {
  duckling: mood => `<path d="M40 6C56 2 66-10 64-22C74-8 70 18 50 26Z" fill="${DUCK.shade}"/>` + line('M-4-42C-8-54 0-60 6-58M2-42C4-52 12-54 16-50', DUCK.shade, 6) +
    paper(round48, DUCK, { depth: 8 }) + `<path d="M22 0C36-8 48 0 46 14C36 24 22 20 16 10Z" fill="${DUCK.shade}" opacity=".7"/>` + tinyFace(mood, 44, 8.5, -14) +
    (mood === 'laugh' ? `<path d="M-19-2C-8-12 8-12 19-2C10 4-10 4-19-2Z" fill="${color.tangerine.base}"/><path d="M-14 3C-6 7 6 7 14 3C10 20-10 20-14 3Z" fill="${color.tangerine.shade}"/>`
      : `<path d="M-20 0C-8-12 8-12 20 0C10 12-10 12-20 0Z" fill="${color.tangerine.base}"/><path d="M-20 0C-8 5 8 5 20 0C10 12-10 12-20 0Z" fill="${color.tangerine.shade}"/>`) + art.cheeks(0, 4, 62, 8),
  kitten: mood => line('M42 22C62 20 66 2 60-10', KITTEN.shade, 11) + mirror(`<path d="M-42-16L-44-54Q-42-58-38-56L-12-40Z" fill="${KITTEN.base}"/><path d="M-36-26L-37-45L-22-37Z" fill="${color.coral.light}"/>`) +
    paper(round48, KITTEN, { depth: 8, inside: `<path d="M-4-50H4L2-28H-2ZM-18-50H-10L-10-32H-14ZM10-50H18L14-32H10Z" fill="${KITTEN.shade}"/>${oval(0, 44, 26, 20, '#fff')}` }) + tinyFace(mood, 46, 8.5, -8) +
    `<path d="M-6 0H6L0 7Z" fill="${color.coral.shade}"/>` + (mood === 'laugh' ? art.smile(0, 9, 20, { open: true }) : line('M-10 9Q-5 15 0 8Q5 15 10 9', color.ink.base, 4)) + mirror(line('M-26 4L-52-2M-26 10L-52 12', '#fff', 3)) + art.cheeks(0, 6, 64, 7),
  piglet: mood => line('M44 8C58 4 58-8 50-8C44-6 50 6 62-2', PIGLET.shade, 6) + mirror(`<path d="M-40-20C-52-34-48-52-40-52C-28-50-16-44-14-38Z" fill="${PIGLET.shade}"/>`) + paper(round48, PIGLET, { depth: 8 }) + tinyFace(mood, 52, 8.5, -12) +
    oval(1, 4, 18, 13, PIGLET.shade) + oval(0, 2, 17, 12, PIGLET.light) + mirror(oval(-6, 2, 3, 4.5, PIGLET.shade)) + (mood === 'laugh' ? art.smile(0, 18, 20, { open: true }) : art.smile(0, 21, 16)) + art.cheeks(0, 8, 70, 8),
  owlet: mood => mirror(`<path d="M-40-20L-46-54Q-44-58-40-54L-14-40Z" fill="${OWL.shade}"/>`) + paper(round48, OWL, { depth: 8 }) + mirror(oval(-20, -8, 20, 20, '#fff')) + tinyFace(mood, 38, 10, -8) +
    `<path d="M-7 2C-3-3 3-3 7 2L0 14Z" fill="${color.sun.shade}"/>` + mirror(`<path d="M-46 0C-60 14-54 34-38 36C-32 22-36 8-46 0Z" fill="${OWL.shade}"/>`) + line('M-14 24Q-9 30-4 24M4 24Q9 30 14 24M-5 33Q0 39 5 33', OWL.light, 4),
};
export const tiny = (kind, mood = 'open') => mirror(`<path d="M-22 36C-32 36-36 48-28 50H-8C-4 48-8 38-14 36Z" fill="${kind === 'duckling' || kind === 'owlet' ? color.tangerine.shade : TINY_FOOT[kind]}"/>`) + TINIES[kind](mood);
const TINY_FOOT = { kitten: '#D3D8E8', piglet: '#E9808F' };

// What reaches out of the Mayor's coat for the lettuce.
export const GRABBERS = {
  duckling: () => `<path d="M-26 0C-10-16 12-14 26-2C12 2-8 2-26 0Z" fill="${color.tangerine.base}"/><path d="M-26 2C-8 6 12 6 24 4C12 18-10 18-26 2Z" fill="${color.tangerine.shade}"/>`,
  kitten: () => line('M0 26V4', KITTEN.base, 26) + mirror(oval(-9, -8, 6, 7, KITTEN.light)) + oval(0, -11, 6, 7, KITTEN.light),
  piglet: () => oval(1, 2, 25, 19, PIGLET.shade) + oval(0, 0, 24, 18, PIGLET.light) + mirror(oval(-8, 0, 4, 7, PIGLET.shade)),
  owlet: () => `<path d="M-6 22C-28 10-24-18-2-26C2-16 6-14 12-18C12-6 18-4 24-6C24 12 12 26-6 22Z" fill="${OWL.base}"/>`,
};
