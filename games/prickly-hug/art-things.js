// Everything small: what sticks to Pim, what blooms on his cap, and the sky around them.

export const STUCK = {
  sock: {
    sound: ['boing', 1.2],
    draw: ({ color }) => `<g transform="rotate(-14)">
      <path d="M-14-30H12V4C12 10 16 12 24 14C36 18 34 34 22 34H-2C-14 34-16 24-15 14Z" fill="${color.coral.shade}"/>
      <path d="M-16-32H10V2C10 9 14 11 22 13C33 16 31 31 20 31H-4C-15 31-17 22-16 12Z" fill="${color.snow.base}"/>
      <path d="M-16-22H10V-12H-16ZM-16-3H10V2C10 5 11 7 12 8H-16ZM-15 18C-5 14 10 18 14 31H-4C-12 31-15 26-15 18Z" fill="${color.coral.base}"/>
      <rect x="-19" y="-36" width="32" height="12" rx="6" fill="${color.coral.light}"/></g>`,
  },
  toast: {
    sound: ['munch', 1],
    draw: ({ color }) => `<g transform="rotate(12)">
      <path d="M-25 30V-4C-36-10-34-31-14-31H16C36-31 38-10 27-4V30C27 33 25 34 22 34H-20C-23 34-25 33-25 30Z" fill="${color.cocoa.base}"/>
      <path d="M-19 24V-7C-29-11-26-25-13-25H12C26-25 29-11 19-7V24C19 27 18 28 15 28H-15C-18 28-19 27-19 24Z" fill="${color.sand.base}"/>
      <path d="M-11-12C-2-20 12-14 9-3C16 4 8 18-2 13C-14 17-18 2-11-12Z" fill="${color.sun.base}"/><path d="M-7-7C-3-11 2-10 3-6" stroke="${color.sun.light}" stroke-width="5" fill="none" stroke-linecap="round"/></g>`,
  },
  tuft: {
    sound: ['squeak', 1],
    draw: ({ art, color }) => `<path d="${art.leafy(31, 7)}" fill="${color.ocean.light}"/><path d="${art.leafy(27, 7)}" fill="${color.snow.base}" transform="translate(-2 -3)"/>${art.eyes(0, -2, 20, 3.5)}${art.smile(0, 6, 9)}`,
  },
  star: {
    sound: ['ding', 1],
    draw: ({ art }) => `${art.star(27)}${art.eyes(0, 0, 18, 3.5)}${art.smile(0, 7, 8)}`,
  },
  plane: {
    sound: ['whoosh', 1.3],
    draw: ({ color }) => `<path d="M-32 8L34-24L8 30L-4 12Z" fill="${color.snow.base}"/><path d="M-32 8L34-24L-4 12Z" fill="${color.snow.shade}"/><path d="M-4 12L34-24L-2 28Z" fill="${color.stone.light}"/><path d="M34-24L8 30L-4 12Z" fill="#fff"/>`,
  },
  feather: {
    sound: ['giggle', 1.8],
    draw: ({ color }) => `<g transform="rotate(38)">
      <path d="M0 40C-1 20 0 0 2-26" stroke="${color.sand.shade}" stroke-width="6" stroke-linecap="round" fill="none"/>
      <path d="M2-40C-14-34-20-20-19-6L-12-7L-19 4C-18 14-12 22-1 26C12 22 19 12 19 0L11 1L19-10C18-24 12-35 2-40Z" fill="${color.berry.light}"/>
      <path d="M2-40C12-35 18-24 19-10L11 1L19 0C19 12 12 22-1 26C2 4 4-18 2-40Z" fill="${color.berry.base}"/>
      <path d="M0 20C0 4 1-12 2-28M0 8L-9 0M1-6L-9-14M0 10L9 3M1-5L9-12" stroke="${color.sand.light}" stroke-width="3.5" stroke-linecap="round" fill="none"/></g>`,
  },
};

// ---- the flower on Pim's cap: petals open one after another ----

const petals = (n, d, fill, turn = 0) => Array.from({ length: n }, (_, i) =>
  `<g transform="rotate(${(i * 360) / n + turn})"><g class="petal"><path d="${d}" fill="${fill}"/></g></g>`).join('');
const PETAL = 'M0 0C-24-24-20-66 0-70C20-66 24-24 0 0Z';
const face = ({ art, color }, y = 0) => `${art.eyes(0, y - 3, 22, 4)}${art.cheeks(0, y + 5, 34, 5)}<path d="M-6 ${y + 5}Q0 ${y + 12} 6 ${y + 5}" stroke="${color.ink.base}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;

export const FLOWERS = {
  daisy: kit => `${petals(9, PETAL, kit.color.snow.shade, 20)}${petals(9, PETAL, kit.color.snow.base)}
    <circle r="27" fill="${kit.color.sun.shade}"/><circle r="25" cx="-1.5" cy="-1.5" fill="${kit.color.sun.base}"/>${face(kit)}`,
  sunflower: kit => `${petals(12, 'M0 0C-18-26-12-62 0-72C12-62 18-26 0 0Z', kit.color.sun.shade, 15)}${petals(12, 'M0 0C-18-26-12-62 0-72C12-62 18-26 0 0Z', kit.color.sun.base)}
    <circle r="34" fill="${kit.color.cocoa.base}"/><circle r="30" cx="-1.5" cy="-1.5" fill="${kit.color.cocoa.light}"/>${face(kit)}`,
  tulip: kit => `<g class="petal"><path d="M-52-50C-60 10-40 48 0 50C40 48 60 10 52-50C38-42 34-30 30-24C22-40 12-56 0-66C-12-56-22-40-30-24C-34-30-38-42-52-50Z" fill="${kit.color.berry.shade}"/></g>
    <g class="petal"><path d="M0-68C-26-44-34-6-22 46C-8 51 8 51 22 46C34-6 26-44 0-68Z" fill="${kit.color.berry.light}"/></g>
    <g class="petal"><path d="M-52-50C-60 10-40 48-6 50C-26 20-26-10-52-50Z" fill="${kit.color.berry.base}"/></g>
    <g class="petal"><path d="M52-50C60 10 40 48 6 50C26 20 26-10 52-50Z" fill="${kit.color.berry.base}"/></g>${face(kit, 2)}`,
  pompom: kit => `<g class="petal"><path d="${kit.art.leafy(70, 14)}" fill="${kit.color.coral.shade}"/></g>
    <g class="petal"><path d="${kit.art.leafy(58, 12)}" fill="${kit.color.coral.base}" transform="translate(-2 -3)"/></g>
    <g class="petal"><path d="${kit.art.leafy(43, 10)}" fill="${kit.color.coral.light}" transform="translate(-3 -4)"/></g>
    <g class="petal"><path d="${kit.art.leafy(27, 8)}" fill="${kit.color.sand.light}" transform="translate(-2 -3)"/></g>${face(kit, -3)}`,
};

export const flowerStem = ({ color }) => `<path d="M-68 24C-60 6-40-4 0 0" fill="none" stroke="${color.leaf.shade}" stroke-width="13" stroke-linecap="round"/><path d="M-46 8C-52-14-34-28-22-26C-20-12-28 4-46 8Z" fill="${color.leaf.base}"/>`;

// ---- sky ----

const LEGS = [
  { top: ['sun', 'light'], bottom: ['tangerine', 'light'] },
  { top: ['tangerine', 'light'], bottom: ['berry', 'light'] },
  { top: ['berry', 'light'], bottom: ['grape', 'base'] },
  { top: ['grape', 'shade'], bottom: ['ink', 'base'] },
];
const CLOUD_TINTS = [['snow', 'base'], ['sand', 'light'], ['berry', 'light'], ['grape', 'light']];

export const cloudTint = ({ color, mix }, leg) => {
  const [name, tone] = CLOUD_TINTS[leg];
  const fill = mix('#ffffff', color[name][tone], [0, 0.6, 0.35, 0.45][leg]);
  const shade = [color.ocean.light, color.tangerine.light, color.berry.base, color.grape.base][leg];
  return { fill, shade: mix(fill, shade, 0.35), edge: mix(fill, '#ffffff', 0.55) };
};

export const skyDefs = ({ color }) => LEGS.map(({ top, bottom }, i) => `
  <linearGradient id="prickly-hug-sky-${i}" x2="0" y2="1"><stop offset=".3" stop-color="${color[top[0]][top[1]]}"/><stop offset=".72" stop-color="${color[bottom[0]][bottom[1]]}"/></linearGradient>`).join('');

const BANKS = [
  'M-1500 640C-1300 560-1180 610-1080 570C-960 500-820 560-760 600C-640 540-520 560-460 610C-330 540-200 550-120 610C0 550 130 560 190 616C300 560 430 570 480 622C620 556 760 566 820 620C940 560 1060 566 1120 616C1260 560 1390 570 1450 620C1600 560 1760 570 1860 616C2050 550 2300 570 2700 600V2700H-1500Z',
  'M-1500 830C-1360 750-1240 780-1160 820C-1040 740-900 760-820 826C-690 760-560 780-500 836C-360 760-240 776-170 830C-40 760 90 770 160 830C300 766 430 780 500 836C640 770 770 780 830 834C960 770 1100 776 1170 830C1310 766 1440 780 1500 834C1660 770 1840 770 1960 826C2200 760 2460 780 2700 810V2700H-1500Z',
];

const bankColors = ({ color, mix }, leg) => {
  const { bottom, top } = LEGS[leg];
  const base = color[bottom[0]][bottom[1]];
  const light = leg === 3 ? color.grape.base : mix(color[top[0]][top[1]], '#ffffff', 0.55);
  return [mix(base, light, leg === 3 ? 0.28 : 0.35), mix(base, light, leg === 3 ? 0.42 : 0.62)];
};

// Four skies on top of each other; only their opacity changes as the evening goes on.
export const skies = kit => LEGS.map((_, i) => {
  const [far, near] = bankColors(kit, i);
  return `<g class="sky" opacity="${i ? 0 : 1}"><rect x="-1500" y="-1500" width="4200" height="4200" fill="url(#prickly-hug-sky-${i})"/>
    <path class="bank-far" d="${BANKS[0]}" fill="${far}" opacity=".6"/><path class="bank-near" d="${BANKS[1]}" fill="${near}" opacity=".65"/></g>`;
}).join('');

// A chunky cloud 400 wide whose flat-ish top can be stood on at y -40.
export const bigCloud = tint => `
  <path class="c-shade" d="M-168 62C-214 62-216 4-172-2C-176-42-126-62-98-38C-78-66-30-66-12-42C10-68 62-66 78-38C104-60 158-46 156-6C208-6 214 62 166 62C140 82 104 82 84 66C60 88 10 88-10 68C-34 88-84 86-102 66C-122 80-152 78-168 62Z" fill="${tint.shade}"/>
  <path class="c-fill" d="M-168 44C-206 44-206 0-172-2C-176-42-126-62-98-38C-78-66-30-66-12-42C10-68 62-66 78-38C104-60 158-46 156-6C196-6 198 42 160 44C134 60 102 60 84 46C58 66 12 66-10 48C-34 66-82 64-102 46C-122 58-150 58-168 44Z" fill="${tint.fill}"/>
  <path class="c-edge" d="M-158-2C-158-34-126-46-104-28C-116-30-138-22-142-2C-146 8-156 8-158-2ZM-80-30C-66-52-34-52-20-34C-40-40-58-36-68-24C-76-18-84-22-80-30Z" fill="${tint.edge}"/>`;

export const smallCloud = tint => `
  <path class="c-shade" d="M-78 30C-106 30-104-8-76-10C-72-42-36-50-16-30C4-54 48-46 54-14C92-20 102 30 70 32C50 44 32 42 22 34C6 46-22 46-34 34C-48 42-66 40-78 30Z" fill="${tint.shade}"/>
  <path class="c-fill" d="M-76 20C-98 18-96-8-74-10C-70-42-36-50-16-30C4-54 48-46 54-14C86-18 92 18 68 20C52 32 34 30 22 22C6 34-20 34-34 22C-48 30-64 28-76 20Z" fill="${tint.fill}"/>
  <path class="c-edge" d="M-60-14C-56-32-36-38-22-26C-34-26-46-20-50-10C-54-4-62-6-60-14Z" fill="${tint.edge}"/>`;

export const skyStar = ({ art, color }, r) => art.star(r, color.sun.light, color.sun.base);

export const threadPath = (a, b) => {
  const sagY = 40;
  return `M${a.x} ${a.y}Q${(a.x + b.x) / 2} ${(a.y + b.y) / 2 + sagY} ${b.x} ${b.y}`;
};
