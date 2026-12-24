// Everything that floats, sinks, swims, flies or shoots out of a drain. Centred on 0,0 unless noted.
import { art, color as c, cut, fill, group, line, lit, oval } from './paper.js';

// --- floaters: 0,0 is the waterline ---
const DUCK = 'M-46-8C-38 0-24 2-14-2C-18-14-18-40 4-46C26-50 40-34 36-16C34-8 44-2 44 8C44 26 24 32 0 32C-28 32-48 22-46-8Z';
const duck = () => cut('duck', DUCK, c.sun.shade, lit(DUCK, c.sun.base, -6, -5) + fill('M-10-24C-8-38 2-42 10-42C2-34 0-28 0-18Z', c.sun.light)) +
  fill('M32-30C44-34 56-28 58-22C54-16 42-14 33-18Z', c.tangerine.shade) + fill('M32-31C44-35 55-29 57-24C48-22 40-22 33-23Z', c.tangerine.base) +
  fill('M-30 6C-24-6 4-6 12 4C10 18-14 24-30 6Z', c.sun.shade) + fill('M-28 5C-22-4 0-4 8 3C2 14-16 16-28 5Z', c.sun.light) + art.eyes(17, -28, 0, 6);
const ball = () => cut('ball', 'M-36 0A36 36 0 0 1 36 0A36 36 0 0 1-36 0Z', '#fff',
  fill('M0-38C-30-30-44 0-24 34H-44V-40ZM0-38C-8-20-8 14 6 40H34C30 10 18-20 0-38ZM0-38C24-34 44-10 46 14V-40Z', c.coral.base) + fill('M26-40C34 0 14 24-26 34L0 46L50 30V-20Z', c.ink.base, 'opacity=".14"') + oval(-15, -17, 9, '#fff', 6, -40)) + oval(0, -33, 7, c.sun.base, 4);
const HUSK = 'M-38 2C-38-24-18-36 2-36C24-36 38-20 38 0C38 24 20 34 0 34C-22 34-38 24-38 2Z';
const coconut = () => cut('coconut', HUSK, c.cocoa.shade, lit(HUSK, c.cocoa.base, -6, -5) + line('M-30-14Q-18-28-2-30M-32 2Q-28-6-22-10M-20 20Q-10 26 2 26M12-28Q22-24 27-14M28 6Q24 18 16 22', c.cocoa.light, 3.5)) +
  oval(4, -14, 5.5, c.ink.base, 6.5) + oval(22, -12, 5, c.ink.base, 6) + oval(14, 1, 5.5, c.ink.base, 6);
const APPLE = 'M0-24C-10-34-38-32-38-2C-38 20-20 34-8 32Q0 29 8 32C20 34 38 20 38-2C38-32 10-34 0-24Z';
const apple = () => cut('apple', APPLE, c.leaf.shade, lit(APPLE, c.leaf.base, -7, -5) + fill('M-30-4C-31-20-22-26-13-26C-21-20-24-12-23-2Z', c.leaf.light)) +
  line('M0-24Q0-36 7-42', c.cocoa.shade, 6) + fill('M4-34C10-48 28-48 34-42C28-30 14-28 4-34Z', c.lime.base) + fill('M4-34C12-36 24-40 34-42C28-30 14-28 4-34Z', c.lime.shade);

// --- sinkers: standing on 0,0 ---
const anchor = () => line('M0-58V-8', c.ocean.shade, 13) + line('M-22-48H22', c.ocean.shade, 11) + line('M-36-26C-34-4-14-4 0-6C14-4 34-4 36-26', c.ocean.shade, 13) +
  line('M-3-58V-10', c.ocean.base, 6) + line('M-23-50H16', c.ocean.base, 5) + line('M-38-24C-34-8-16-7-2-8', c.ocean.base, 5) +
  fill('M-52-22L-36-42L-24-18ZM52-22L36-42L24-18Z', c.ocean.shade) + fill('M-50-24L-37-40L-34-22Z', c.ocean.base) + oval(0, -68, 11, 'none').replace('fill="none"', `fill="none" stroke="${c.ocean.shade}" stroke-width="8"`);
const spoon = () => `<g transform="translate(0 -14) rotate(-14)">` + line('M-46 6C-20 0 4 0 18 0', c.stone.shade, 11) + line('M-46 4C-20-2 4-2 18-2', c.stone.light, 5) +
  oval(34, 0, 25, c.stone.shade, 17) + oval(32, -2, 22, c.stone.light, 14) + oval(36, 1, 16, c.stone.base, 9) + line('M20-5Q26-10 34-11', '#fff', 4) + '</g>';
const key = () => `<g transform="translate(0 -20) rotate(-10)">` + line('M-8 2H46M30 4V18M43 4V20', c.sun.shade, 11) + line('M-8-1H45', c.sun.light, 5) +
  fill('M-28-22C-10-24-4-12-4 0C-4 14-14 24-28 23C-44 22-52 12-51 0C-50-14-42-22-28-22ZM-28-9A9 9 0 1 0-28 9A9 9 0 0 0-28-9Z', c.sun.shade, 'fill-rule="evenodd"') +
  fill('M-30-21C-18-22-10-14-10-4L-19-2C-22-12-38-10-37 2C-36 8-32 10-28 10L-30 19C-42 18-49 10-48-1C-47-13-42-20-30-21Z', c.sun.base) + '</g>';
const PAN = 'M-40-42H26V-14Q26 0 12 0H-26Q-40 0-40-14Z';
const saucepan = () => line('M26-34H62', c.cocoa.shade, 13) + line('M27-37H60', c.cocoa.light, 5) +
  cut('pan', PAN, c.coral.shade, lit(PAN, c.coral.base, -8, -4) + fill('M-34-40H-24V-14Q-24-6-18-4H-26Q-34-6-34-14Z', c.coral.light)) + line('M-42-43H28', c.stone.shade, 9) + line('M-43-45H24', c.stone.light, 4);

export const THINGS = { duck, ball, coconut, apple, anchor, spoon, key, saucepan };

// --- in the water ---
const FISH = 'M-22 0C-10-18 16-18 30 0C16 18-10 18-22 0Z';
export const fish = () => fill('M-18 0L-36-14Q-32 0-36 14Z', c.tangerine.shade) + cut('fish', FISH, c.tangerine.shade, lit(FISH, c.tangerine.base, -4, -5) + line('M4-18Q-4 0 4 18', c.tangerine.light, 5)) +
  fill('M-4 2Q8 2 6 12Q-4 12-4 2Z', c.tangerine.shade) + art.eyes(17, -3, 0, 5) + line('M22 6Q25 7 27 5', c.ink.base, 3);
export const pitEyes = () => [[-20, 0], [22, 6]].map(([x, y]) => `<g transform="translate(${x} ${y})">${art.eyes(0, 0, 17, 8, { white: true, look: [0, -0.8] })}</g>`).join('');

// The plug. 0,0 is its middle; it stands on y 49. Body and ring move apart when it stretches.
const PLUG = 'M-78 40C-78 8-60 0-50-12H50C60 0 78 8 78 40Q0 58-78 40Z';
export const plugBody = () => cut('plug', PLUG, c.coral.shade, fill('M-78 38C-78 8-60 0-50-12H34C40 0 56 8 58 38Q-10 52-78 38Z', c.coral.base)) +
  line('M-60 22C-56 6-44 2-38-4', c.coral.light, 10) + line('M-48-14H48', c.coral.shade, 16) + line('M-49-17H40', c.coral.base, 7);
export const plugRing = () => line('M-20-38a20 20 0 1 0 40 0a20 20 0 1 0-40 0', c.stone.shade, 11) + line('M-21-39a20 20 0 1 0 40 0a20 20 0 1 0-40 0', c.stone.light, 6);
export const plug = () => plugBody() + plugRing();

// --- giant lost things, about 320 long ---
const SOCK = 'M-34-150H42V10C42 28 58 44 96 56C132 70 128 132 84 134C30 136-34 110-36 40Z';
const sock = () => cut('sock', SOCK, c.lagoon.base, [-110, -62, -14, 34].map(y => fill(`M-60 ${y}H70V${y + 24}H-60Z`, '#fff')).join('') +
  fill('M70 40Q60 90 90 140H150V40Z', c.coral.base) + fill('M-60 60Q-10 60 0 120L-60 130Z', c.coral.base) + fill('M20-150H60V20C70 50 100 60 140 90V150H0C60 130 20 60 20 10Z', c.ink.base, 'opacity=".14"')) +
  line('M-32-152H42', c.coral.shade, 26) + line('M-34-156H36', c.coral.base, 14);
const toothbrush = () => `<g transform="rotate(-52)">` + line('M-150 6C-90 14-50-6 60 0H140', c.grape.shade, 26) + line('M-150 1C-90 9-50-11 60-5H138', c.grape.base, 14) + line('M-146-3C-120 0-104 0-88-2', c.grape.light, 6) +
  [70, 88, 106, 124, 142].map((x, i) => line(`M${x}-14V-46`, i % 2 ? c.lagoon.light : '#fff', 17)).join('') + fill('M74-52C78-80 100-72 104-66C116-82 142-74 142-54Z', '#fff') + line('M84-62Q92-70 100-62', c.snow.shade, 5) + '</g>';
const giantDuck = () => `<g transform="scale(3.2)">${duck()}</g>`;
export const GIANTS = { sock, toothbrush, duck: giantDuck };

// --- in the air ---
export const gull = () => group('gull-body', line('M-7 26V38M7 26V38', c.tangerine.shade, 5) + fill('M-34 0C-30-14-8-20 4-18C4-34 26-40 34-28C40-18 34 4 26 14C14 30-14 30-26 14L-58 16C-50 6-42 2-34 0Z', c.snow.shade) +
  fill('M-34-2C-28-14-10-20 5-19C6-33 24-38 31-28C36-18 28 0 18 10C6 20-14 22-24 12Z', '#fff') + fill('M34-26L56-19L34-15Z', c.tangerine.base) + art.eyes(21, -24, 0, 5)) +
  group('gull-wing', fill('M10-2C-4-10-26-8-44 6C-30 16-6 18 8 10Z', c.stone.base) + fill('M8-3C-4-9-22-7-36 4C-24 8-8 8 4 5Z', c.stone.light));
export const cloudWig = () => {
  const d = 'M-52 16C-72 14-70-10-50-12C-48-30-24-34-14-24C-2-40 26-36 28-20C48-28 66-14 60 2C66 14 56 18 46 16C20 8-24 8-52 16Z';
  return fill(d, '#CFDDF3') + `<g transform="translate(-3 -5) scale(.95 .88)">${fill(d, '#fff')}</g>`;
};
export const bigStar = () => art.star(46) + art.eyes(-2, 0, 26, 6) + art.smile(-2, 10, 14);
export const drop = (f = c.lagoon.light) => fill('M0-14C10 2 12 8 12 14A12 12 0 0 1-12 14C-12 8-10 2 0-14Z', f);

// --- the picnic ---
export const tablecloth = () => cut('cloth', 'M-62-6C-30-14 30-14 62-6L70 26Q58 20 48 28Q36 18 24 28Q12 20 0 28Q-12 20-24 28Q-36 18-48 28Q-58 20-70 26Z', '#fff', fill('M-56-20H-38L-42 40H-64ZM-20-20H-2V40H-22ZM16-20H34L40 40H18ZM52-20H70L84 40H58Z', c.coral.base) + fill('M20-20H90V40H40Q46 6 20-20Z', c.ink.base, 'opacity=".1"'));
export const cup = () => line('M8-12Q18-12 16-5Q13 0 7-2', c.lagoon.shade, 4) + fill('M-11-18H11L8-1Q0 3-8-1Z', c.lagoon.shade) + fill('M-11-18H5L3-1Q-4 1-8-1Z', c.lagoon.base) + oval(0, -18, 11, '#fff', 3.5);
