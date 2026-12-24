// Everything Trudy might be thinking of, and other small things that lie or float about.
import { path, line, dot, oval, at, lit, flow } from './shapes.js';

const banana = ({ color: C }) =>
  path('M-34-22C-36 12-6 36 34 22C40 18 38 10 32 10C8 12-14-2-20-28C-24-36-34-32-34-22Z', C.sun.shade) +
  path('M-34-22C-34 6-8 26 30 17C36 14 36 10 32 10C8 12-14-2-20-28C-24-36-34-32-34-22Z', C.sun.base) +
  line('M-28-16C-24 4-6 16 20 15', C.sun.light, 5) + path('M-34-24L-32-38L-23-38L-20-28C-26-34-32-30-34-24Z', C.cocoa.base) + path('M30 22C38 20 40 12 34 9L40 10C44 16 40 24 34 24Z', C.cocoa.base);

const teapot = ({ color: C }) =>
  line('M26-6C46-18 50 14 26 16', C.lagoon.shade, 9) +
  path('M-24 0C-36-2-34-18-46-22L-38-30C-28-24-26-14-18-14Z', C.lagoon.shade) +
  lit('M-30 4C-30-14-16-22 2-22C20-22 32-12 32 6C32 24 20 32 2 32C-18 32-30 22-30 4Z', C.lagoon, { w: 62, h: 54, cx: 1, cy: 5, k: 0.9 }) +
  path('M-20-18Q2-30 24-18Q2-12-20-18Z', C.lagoon.light) + dot(2, -29, 6, C.sun.base) + path('M-21 2C-21-8-14-14-6-15C-12-8-14 0-14 6Z', '#ffffff', 'opacity=".7"') +
  [[8, 8], [18, 16], [0, 20]].map(([x, y]) => dot(x, y, 4, '#ffffff')).join('');

const cheese = ({ color: C }) =>
  path('M-38 4L22-30C34-26 40-12 40 4V28H-38Z', C.sun.shade) + path('M-38 4H40V28H-38Z', C.sun.base) + path('M-38 4L22-30C34-26 40-12 40 4Z', C.sun.light) +
  [[-18, 17, 7], [6, 22, 5], [24, 13, 8]].map(([x, y, r]) => dot(x, y, r, C.sun.shade)).join('') + oval(16, -10, 8, 5, C.sun.base);

const spaghetti = ({ color: C }) =>
  line('M2-14L30-46', C.stone.shade, 9) + line('M1-16L28-47', C.stone.light, 4) +
  [[-22, 40, 4], [-9, 46, 5], [5, 41, -4], [18, 45, 6]].map(([x, len, dx], i) => line(`M${x * 0.8} 6q${dx * 2} ${len * 0.3} 0 ${len * 0.5}t0 ${len * 0.5}`, i % 2 ? C.sun.light : C.sand.shade, 7)).join('') +
  oval(-1, 0, 33, 21, C.sand.shade) + oval(-3, -2, 30, 18, C.sun.light) +
  line('M-28-4Q-4 12 24-2M-26-12Q-2-2 22-12M-18 10Q0 18 18 9', C.sand.shade, 4) + dot(-14, -16, 9, C.coral.base) + dot(-17, -19, 3, C.coral.light);

const scarf = ({ color: C }) => {
  const end = (x, y, turn) => at(x, y, path('M-12 0H12L14 44H-14Z', C.berry.base) + path('M4 0H12L14 44H6Z', C.berry.shade) + path('M-12.6 12H12.6L13 23H-13Z', C.sun.base) + line('M-10 45v8M0 45v8M10 45v8', C.sun.base, 5), `rotate(${turn})`);
  return end(-8, 2, 24) + end(8, 2, -16) + path('M-36-18C-36-44 36-44 36-18C36 10-36 10-36-18Z', C.berry.shade) + path('M-22-22C-20-34 20-34 22-22C20-12-20-12-22-22Z', C.ink.light, 'opacity=".55"') +
    path('M-36-18C-34-8-20-10 0-10C20-10 34-8 36-18C36 12-36 12-36-18Z', C.berry.base) + [-22, 0, 22].map(x => path(`M${x - 5} -11h10l-1 15h-8z`, C.sun.base)).join('');
};

const carrot = ({ color: C }) =>
  path('M28-18C44-34 38-46 32-40C34-52 22-52 22-40C14-48 6-38 16-28Z', C.leaf.base) + path('M22-24C26-34 26-42 22-40C14-48 6-38 16-28Z', C.leaf.shade) +
  path('M30-20C38-8 26 4 8 14C-8 24-28 38-40 36C-42 24-26 4-14-10C0-26 20-32 30-20Z', C.tangerine.shade) +
  path('M27-21C32-12 20 0 4 9C-10 18-30 34-39 35C-40 24-26 4-14-10C0-26 18-31 27-21Z', C.tangerine.base) +
  line('M8-20l8 8M-8-6l7 7M-20 10l6 6', C.tangerine.shade, 4) + path('M-14 -4C-4-16 8-22 16-22C6-14-6-4-14 6Z', C.tangerine.light);

const pillow = ({ color: C }) =>
  path('M-45-29C-28-20 28-20 45-29C37-14 37 14 45 29C28 20-28 20-45 29C-37 14-37-14-45-29Z', C.stone.base) +
  path('M-45-29C-28-20 28-20 45-29C35-14 34 6 38 19C24 13-26 13-42 22C-37 10-37-14-45-29Z', '#ffffff') +
  [-22, 0, 22].map(x => line(`M${x} -20Q${x - 3} 0 ${x} 13`, C.ocean.light, 7)).join('') + line('M-36-20q4 7 9 8M34-18q-4 5-8 6', C.stone.light, 4);

const soap = ({ color: C }) =>
  lit('M-36 0C-36-18-20-22 0-22C22-22 38-16 38 2C38 20 22 26 0 26C-22 26-36 18-36 0Z', C.berry, { w: 74, h: 48, cx: 1, cy: 2, k: 0.9 }).replaceAll(C.berry.base, C.berry.light).replaceAll(C.berry.shade, C.berry.base) +
  oval(-1, 0, 22, 11, 'none', `stroke="${C.berry.base}" stroke-width="4"`) +
  [[-26, -26, 11], [-10, -33, 8], [28, -24, 9]].map(([x, y, r]) => dot(x, y, r, '#ffffff', 'opacity=".9"') + dot(x + r * 0.2, y + r * 0.2, r * 0.7, C.lagoon.light, 'opacity=".5"')).join('');

const spoon = ({ color: C }) =>
  `<g transform="rotate(38)">${line('M0-6V44', C.cocoa.shade, 12)}${line('M-2-6V42', C.cocoa.base, 8)}${oval(0, -24, 19, 25, C.cocoa.shade)}${oval(-1.5, -26, 17, 22, C.cocoa.base)}${oval(0, -23, 11, 16, C.cocoa.shade)}${oval(1, -21, 9, 13, C.cocoa.light, 'opacity=".5"')}</g>`;

const umbrella = ({ color: C }) =>
  `<g transform="rotate(28)">${line('M0-44V36Q0 47 10 47Q19 47 19 37', C.cocoa.base, 7)}${path('M0-44C14-22 18 6 13 24L6 17L0 25L-6 17L-13 24C-18 6-14-22 0-44Z', C.coral.base)}${path('M0-44C14-22 18 6 13 24L6 17C8-2 6-26 0-44Z', C.coral.shade)}${path('M-2-38C-10-18-13 4-11 18L-6 17C-7 0-6-20-2-38Z', '#ffffff')}${path('M-15 6H15L14 13H-14Z', C.sun.base)}</g>`;

export const openUmbrella = ({ color: C }) =>
  line('M0-30V46Q0 58 12 58Q22 58 22 48', C.cocoa.base, 7) + path('M-92 6C-86-46-44-76 0-76C44-76 86-46 92 6Q76-10 61 4Q46-12 31 4Q16-10 0 4Q-16-10-31 4Q-46-12-61 4Q-76-10-92 6Z', C.coral.base) +
  path('M0-76C44-76 86-46 92 6Q76-10 61 4C58-34 36-66 0-76Z', C.coral.shade) + path('M0-76C-18-54-31-28-31 4Q-16-10 0 4Q16-10 31 4C31-28 18-54 0-76Z', '#ffffff') +
  path('M-80-12C-70-42-46-60-22-68C-44-50-56-30-62-8Q-72-14-80-12Z', C.coral.light) + dot(0, -78, 6, C.cocoa.base);

const skippingRope = ({ color: C }) =>
  line('M-44-14C-58 60 58 60 44-14', C.tangerine.shade, 13) + line('M-44-14C-58 60 58 60 44-14', C.tangerine.base, 9, 'stroke-dasharray="10 9"') +
  [-1, 1].map(s => at(s * 45, -30, `<rect x="-9" y="-26" width="18" height="46" rx="9" fill="${C.leaf.shade}"/><rect x="-9" y="-26" width="14" height="44" rx="7" fill="${C.leaf.base}"/>${dot(0, -26, 9, C.sun.base)}`, `rotate(${s * 12})`)).join('');

const GUESSES = { banana, teapot, cheese, spaghetti, scarf, carrot, pillow, soap, spoon, umbrella, rope: skippingRope };
export const guess = (kit, id) => GUESSES[id](kit);

export function thoughtBubble({ color: C, art }, inside) {
  return dot(-64, 66, 9, '#ffffff') + dot(-52, 48, 14, '#ffffff') + art.cloud(170, '#ffffff', C.snow.shade) + `<g class="inside" transform="translate(-4 -10)">${inside}</g>`;
}

export const guideBubble = ({ color: C }, r) =>
  dot(0, 0, r, C.lagoon.light, 'opacity=".55"') + dot(0, 0, r - 2.5, 'none', `stroke="#ffffff" stroke-width="5" opacity=".95"`) + path(`M${-r * 0.5} ${-r * 0.1}C${-r * 0.45} ${-r * 0.45} ${-r * 0.2} ${-r * 0.55} ${r * 0.05} ${-r * 0.55}C${-r * 0.15} ${-r * 0.35} ${-r * 0.25} ${-r * 0.2} ${-r * 0.3} 0Z`, '#ffffff');

// Trudy's shout as it runs through the cord. The parts say what it has been through.
const HELLO = {
  round: r => `M0 ${-r}A${r} ${r} 0 1 1 -.1 ${-r}Z`,
  wavy: r => ring(48, a => r * (1 + 0.13 * Math.sin(a * 6))),
  spiky: r => ring(18, (a, i) => r * (i % 2 ? 0.84 : 1.24), true),
};
function ring(n, radius, sharp) {
  const pts = Array.from({ length: n + 1 }, (_, i) => {
    const a = (i / n) * 2 * Math.PI, q = radius(a, i);
    return { x: Math.sin(a) * q, y: -Math.cos(a) * q };
  });
  return sharp ? `M${pts.map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')}Z` : `${flow(pts)}Z`;
}

export function hello({ color: C, art }, look) {
  const eyes = look === 'dizzy'
    ? [-14, 14].map(x => dot(x, -14, 9, '#ffffff') + line(`M${x - 5} -14a5 5 0 1 1 5 5a2.5 2.5 0 1 1 0-5`, C.ink.base, 2.6)).join('')
    : art.eyes(0, -14, 28, 7.5, { look: [0.6, 0] }).replace(' class="tp-eyes"', '');
  const outline = HELLO[look] || HELLO.round;
  return dot(0, 0, 56, C.sun.light, 'opacity=".4"') + (look === 'lump' ? oval(2, -40, 17, 20, C.sun.shade) + oval(0, -42, 14, 17, C.sun.base) : '') +
    `<g${look === 'thin' ? ' transform="scale(1.3 .34)"' : ''}>${path(outline(40), C.sun.shade)}${path(outline(36), C.sun.base, 'transform="translate(-2 -2.5)"')}${path('M-28-10C-26-24-14-31-4-31C-14-24-20-16-21-4C-22 2-29-2-28-10Z', C.sun.light)}</g>` +
    (look === 'thin' ? oval(0, 0, 14, 4, C.ink.shade) : eyes + path('M-17-1Q0 4 17-1C20 20 10 28 0 28C-10 28-20 20-17-1Z', C.ink.shade) + oval(0, 20, 9, 5, C.coral.base));
}

export const laughBall = ({ color: C }) => dot(0, 0, 17, C.sun.shade) + dot(-1.5, -2, 15, C.sun.base) + line('M-8-4q3-5 6 0M3-4q3-5 6 0', C.ink.base, 2.6) + path('M-7 2H8Q7 11 0 11Q-7 11-7 2Z', C.ink.shade);
