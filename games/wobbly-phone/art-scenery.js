// The sea floor seen from above, with a strip of far water along the top. Everything is drawn
// around the edge of the sand (y = 0), so the finale can slide that edge down the screen.
import { path, line, oval, dot, at } from './shapes.js';

const WIDE = [-1500, 2700];
const NEAR = [-500, 2200]; // where small details are worth drawing: from x, this wide
// Fixed "random" numbers, so the sand looks the same in every play.
const scatter = (n, seed) => Array.from({ length: n }, (_, i) => {
  const r = k => { const v = Math.sin(seed + i * 127.1 + k * 311.7) * 43758.5; return v - Math.floor(v); };
  return [r(1), r(2), r(3)];
});

export const seaDefs = ({ color: C, mix }) =>
  `<linearGradient id="wobbly-phone-water" gradientUnits="userSpaceOnUse" x1="0" y1="-760" x2="0" y2="0">
    <stop stop-color="${mix(C.lagoon.light, C.ocean.light, 0.35)}"/><stop offset=".6" stop-color="${C.lagoon.light}"/><stop offset="1" stop-color="${mix(C.lagoon.light, '#ffffff', 0.62)}"/></linearGradient>
   <linearGradient id="wobbly-phone-ray" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;

const edge = (y, amp, step) => {
  let d = `M${WIDE[0]} ${y}`;
  for (let x = WIDE[0], i = 0; x < WIDE[1]; x += step, i++) d += `q${step / 2} ${i % 2 ? amp : -amp} ${step} 0`;
  return `${d}V3400H${WIDE[0]}Z`;
};

const FINGERS = 'M-46 6C-52-40-74-44-70-70C-66-84-50-80-48-66C-46-90-52-118-34-122C-18-124-20-96-18-78C-14-104-10-150 8-150C26-148 18-104 20-82C26-98 34-116 48-110C62-102 48-74 42-60C54-68 72-66 70-52C66-34 48-24 46 6Z';
const DOMES = 'M-90 8C-96-34-66-58-40-50C-34-92 28-98 40-58C70-66 96-36 88 8Z';
const KELP = 'M-14 6C-30-40 4-66-12-108C-22-140-2-168 4-196C14-168 30-140 18-106C6-68 32-40 16 6Z';

export function seaFloor({ color: C, mix }) {
  const pale = mix(C.lagoon.light, '#ffffff', 0.5);
  const reefFar = mix(C.lagoon.light, C.grape.light, 0.28), reefNear = mix(C.lagoon.light, C.lagoon.base, 0.22);
  const sand = mix(C.sand.light, C.lagoon.light, 0.14), farSand = mix(sand, C.lagoon.light, 0.32);
  const reef = [
    [-420, DOMES, 1.5, reefFar], [-130, KELP, 1.1, reefNear], [60, FINGERS, 1.15, reefFar], [230, DOMES, 0.8, reefNear], [330, KELP, 0.8, reefFar], [440, KELP, 1, reefNear],
    [610, DOMES, 1.3, reefFar], [760, FINGERS, 0.8, reefNear], [930, KELP, 1.15, reefFar], [1010, DOMES, 0.9, reefNear], [1170, FINGERS, 1.3, reefFar], [1340, KELP, 1.2, reefNear], [1560, DOMES, 1.6, reefFar],
  ];
  const ripples = scatter(90, 3).map(([a, b, c]) => {
    const x = NEAR[0] + a * NEAR[1], y = 70 + b * 1500, w = 46 + c * 60;
    return line(`M${x.toFixed(0)} ${y.toFixed(0)}q${w / 4} -9 ${w / 2} 0t${w / 2} 0`, mix(sand, C.sand.shade, 0.45), 6, 'opacity=".55"');
  }).join('');
  const patches = scatter(34, 11).map(([a, b, c]) => oval((NEAR[0] + a * NEAR[1]).toFixed(0), (90 + b * 1500).toFixed(0), 90 + c * 110, 26 + c * 30, mix(sand, '#ffffff', 0.5), 'opacity=".6"')).join('');
  const pebbles = scatter(46, 23).map(([a, b, c]) => oval((NEAR[0] + a * NEAR[1]).toFixed(0), (60 + b * 1500).toFixed(0), 5 + c * 5, 4 + c * 3, mix(sand, C.stone.base, 0.4))).join('');
  return `<g class="sea"><rect x="${WIDE[0]}" y="-2600" width="4200" height="2640" fill="url(#wobbly-phone-water)"/>` +
    [-300, 40, 380, 700, 1060].map((x, i) => path(`M${x + 210} -1560L${x + 310 + i * 14} -1560L${x - 150} 30L${x - 320} 30Z`, 'url(#wobbly-phone-ray)')).join('') +
    reef.map(([x, d, k, fill]) => at(x, 10, path(d, fill, 'opacity=".75"'), `scale(${k})`)).join('') +
    path(edge(0, 16, 300), farSand) + path(edge(34, 22, 420), pale, 'opacity=".5"') + path(edge(44, 22, 420), sand) +
    patches + ripples + pebbles + '</g>';
}

const BLADES = [[-26, 128, 0], [2, 168, 1], [28, 112, 2]];
// Three blades, each its own part so they can sway.
export const seaweed = ({ color: C, mix }) => {
  const tones = [mix(C.leaf.base, C.lagoon.light, 0.25), mix(C.leaf.shade, C.lagoon.light, 0.25), mix(C.leaf.light, C.leaf.base, 0.4)];
  return `<ellipse cx="0" cy="2" rx="62" ry="11" fill="${C.ink.base}" opacity=".12"/>` + BLADES.map(([x, h, i]) =>
    at(x, 4, `<g class="blade">${path(`M-15 0C-30 ${-h * 0.3} 10 ${-h * 0.45}-8 ${-h * 0.7}C-14 ${-h * 0.86} 0 ${-h * 0.95} 6 ${-h}C16 ${-h * 0.86} 22 ${-h * 0.7} 14 ${-h * 0.56}C4 ${-h * 0.36} 26 ${-h * 0.2} 15 0Z`, tones[i])}${line(`M0-4C-10 ${-h * 0.3} 14 ${-h * 0.45} 3 ${-h * 0.74}`, mix(tones[i], '#ffffff', 0.25), 4)}</g>`)).join('');
};

export const rocks = ({ color: C, mix }) => {
  const tone = { base: mix(C.stone.light, C.lagoon.light, 0.25), shade: mix(C.stone.base, C.lagoon.light, 0.25) };
  return oval(6, 26, 84, 13, C.ink.base, 'opacity=".12"') +
    path('M-10 26C-20-6 8-34 38-28C66-22 78 6 72 26Z', tone.shade) + path('M-8 24C-16-6 8-32 36-27C54-22 60 0 52 24Z', tone.base) +
    path('M-70 28C-78 4-56-16-32-12C-8-8 4 12-2 28Z', tone.shade) + path('M-69 26C-75 4-55-15-34-11C-16-7-10 10-16 26Z', tone.base) + path('M-58 2C-54-8-44-10-36-8C-46-4-52 2-54 10Z', '#ffffff', 'opacity=".5"');
};

export const starfish = ({ color: C, art, mix }) => {
  const tone = { base: mix(C.tangerine.light, C.coral.light, 0.5), shade: C.coral.light };
  return art.star(34, tone.base, tone.shade) + [[0, -20], [18, -5], [11, 17], [-11, 17], [-19, -5], [0, 2]].map(([x, y]) => dot(x, y, 3.6, '#ffffff', 'opacity=".75"')).join('') + art.eyes(0, -3, 17, 4, {});
};

// A sign on a driftwood stick. w x h is the card; `stick` leads to the friend it belongs to.
export function card({ color: C, art }, w, h, [dx, dy]) {
  const box = (x, y, fill, more = '') => `<rect x="${-w / 2 + x}" y="${-h / 2 + y}" width="${w}" height="${h}" rx="22" fill="${fill}" ${more}/>`;
  return line(`M0 0L${dx} ${dy}`, C.cocoa.shade, 13) + line(`M-2-2L${dx - 2} ${dy - 2}`, C.cocoa.base, 9) +
    box(5, 8, C.ink.base, 'opacity=".12"') + box(0, 0, C.snow.shade) + `<rect x="${-w / 2}" y="${-h / 2}" width="${w - 4}" height="${h - 5}" rx="20" fill="#ffffff"/>` +
    `<path class="stroke" fill="none" stroke="${C.ink.base}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>` + `<g class="tick" opacity="0">${at(w / 2 - 6, -h / 2 + 6, art.star(17))}</g>`;
}

// Branching coral that holds one end of the skipping rope. Its fork is at 0,0, its foot `h` below.
export function coralPost({ color: C, mix }, h) {
  const tone = { base: mix(C.berry.light, C.sand.light, 0.35), shade: mix(C.berry.base, C.sand.light, 0.45) };
  const d = `M-26 ${h}C-22 ${h * 0.6}-20 ${h * 0.5}-22 ${h * 0.42}C-40 ${h * 0.4}-48 ${h * 0.26}-42 ${h * 0.2}C-34 ${h * 0.16}-30 ${h * 0.28}-20 ${h * 0.28}C-18 60-30 30-34 0C-36-24-14-30-10-8C-8 4-4 10 0 10C6 10 8 2 10-12C14-34 36-28 33-4C30 26 22 40 20 ${h * 0.4}C30 ${h * 0.4} 32 ${h * 0.3} 40 ${h * 0.33}C50 ${h * 0.4} 34 ${h * 0.54} 22 ${h * 0.54}C22 ${h * 0.7} 26 ${h * 0.8} 30 ${h}Z`;
  return oval(4, h, 52, 10, C.ink.base, 'opacity=".14"') + path(d, tone.shade) + path(d, tone.base, 'transform="translate(-3 0) scale(.86 1)"') +
    [[-4, h * 0.35], [2, h * 0.52], [-6, h * 0.7], [4, h * 0.86], [-22, 14], [18, 10]].map(([x, y]) => dot(x, y.toFixed(0), 4.5, '#ffffff', 'opacity=".55"')).join('');
}
