// The sea from its floor up to the surface, and the sky above it for the finale.
import { bezier, dot, line, lit, oval, part, path, tube } from './paint.js';
import { SURFACE } from './layout.js';

export const SKIES = ['sunset', 'night', 'rainbow'];

export const defs = ({ color: c, mix }) => {
  const stops = (id, colors) => `<linearGradient id="puffer-seesaw-${id}" x2="0" y2="1">${colors.map(([at, col]) => `<stop offset="${at}" stop-color="${col}"/>`).join('')}</linearGradient>`;
  return stops('water', [[0, mix(c.lagoon.light, c.snow.base, 0.3)], [0.55, mix(c.lagoon.light, c.snow.base, 0.35)], [1, mix(c.lagoon.base, c.ocean.light, 0.5)]]) +
    stops('sunset', [[0, c.grape.base], [0.45, c.berry.light], [0.78, c.tangerine.light], [1, c.sun.light]]) +
    stops('night', [[0, c.ink.shade], [0.5, c.grape.shade], [1, c.grape.light]]) +
    stops('rainbow', [[0, c.ocean.base], [0.6, c.ocean.light], [1, mix(c.ocean.light, c.snow.base, 0.65)]]) +
    `<radialGradient id="puffer-seesaw-halo"><stop offset=".35" stop-color="${mix(c.ocean.light, c.snow.base, 0.75)}" stop-opacity=".75"/><stop offset="1" stop-color="${mix(c.ocean.light, c.snow.base, 0.75)}" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="puffer-seesaw-beam" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
};

// --- things that grow on a reef, standing on 0,0 ---
const branchCoral = (fill, k = 1) => `<g transform="scale(${k})">${[
  [[0, 8], [-4, -40], [6, -70], [0, -128], 26, 13], [[-2, -30], [-20, -56], [-52, -50], [-54, -98], 18, 11], [[2, -46], [24, -66], [50, -64], [48, -112], 18, 11],
  [[-40, -58], [-60, -64], [-78, -60], [-82, -84], 12, 9], [[38, -70], [58, -70], [76, -72], [78, -94], 12, 9], [[2, -86], [14, -98], [26, -104], [24, -140], 12, 9],
].map(([a, b, d, e, w0, w1]) => path(tube(bezier(a, b, d, e), w0, w1), fill)).join('')}</g>`;
const kelp = (fill, h, k = 1) => `<g transform="scale(${k} 1)">${path(`M-12 6C-22 ${-h * 0.2} 14 ${-h * 0.32}-4 ${-h * 0.52}S10 ${-h * 0.84} 6 ${-h}C24 ${-h * 0.82} 8 ${-h * 0.72} 18 ${-h * 0.5}S6 ${-h * 0.2} 14 6Z`, fill)}${
  [0.2, 0.36, 0.52, 0.68, 0.82].map((t, i) => { const s = i % 2 ? 1 : -1; return path(`M${2 + s * 2} ${-h * t}C${s * 20} ${-h * t - 26} ${s * 46} ${-h * t - 24} ${s * 60} ${-h * t - 44}C${s * 58} ${-h * t - 8} ${s * 30} ${-h * t + 8} ${2 + s * 2} ${-h * t}Z`, fill); }).join('')}</g>`;
const tubes = (fill, hole) => [[-34, 86, 17], [0, 122, 20], [36, 70, 16]].map(([x, h, r]) => path(`M${x - r * 0.8} 6L${x - r} ${-h}H${x + r}L${x + r * 0.8} 6Z`, fill) + oval(x, -h, r, r * 0.42, hole)).join('');
const brain = (fill, groove) => path('M-70 6C-80-40-44-72 0-72S80-40 70 6Z', fill) + line('M-46-14Q-40-42-18-34T4-48M-18-4Q-8-26 10-18T38-34M26 0Q34-16 52-12', groove, 6);
const mound = (w, h, fill) => path(`M${-w} 40C${-w * 0.86} ${-h * 0.5} ${-w * 0.5} ${-h * 0.72} ${-w * 0.32} ${-h * 0.72}C${-w * 0.2} ${-h * 1.1} ${w * 0.24} ${-h * 1.08} ${w * 0.34} ${-h * 0.62}C${w * 0.6} ${-h * 0.72} ${w * 0.86} ${-h * 0.4} ${w} 40Z`, fill);
const put = (x, y, inner, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${inner}</g>`;

function reefs(L, { color: c, mix }) {
  const deep = mix(c.lagoon.base, c.ocean.light, 0.5);
  const pale = mix(mix(c.lagoon.light, c.ocean.light, 0.5), '#ffffff', 0.25);
  const mid = mix(mix(c.lagoon.light, c.ocean.light, 0.5), deep, 0.45);
  const y = L.ground;
  const far = [-2900, -2050, -1200, -420, 260, 900, 1640, 2400, 3300, 4100].map((x, i) =>
    put(x, y - 30, mound(330 + (i % 3) * 70, 190 + ((i * 7) % 4) * 46, pale) + put(-90, -120 - (i % 2) * 40, branchCoral(pale, 1.1)) + put(120, -110, i % 2 ? tubes(pale, mid) : kelp(pale, 330)))).join('');
  const near = [[-2500, 0], [-1650, 1], [-900, 2], [-330, 0], [90, 1], [1010, 2], [1500, 0], [2100, 1], [2900, 2], [3800, 0]].map(([x, kind]) =>
    put(x, y + 4, mound(190, 92, mid) + [put(-40, -66, kelp(mid, 300)) + put(70, -50, kelp(mid, 210, -1)), put(0, -76, branchCoral(mid, 1)), put(-60, -60, tubes(mid, deep)) + put(80, -50, kelp(mid, 240))][kind])).join('');
  return far + near;
}

const beams = L => [[-700, 210], [150, 170], [820, 240], [1900, 260]].map(([x, w], i) =>
  path(`M${x} ${SURFACE}H${x + w}L${x + w * 1.9 - 260 - i * 20} ${L.ground - 60}H${x - w * 0.5 - 260 - i * 20}Z`, 'url(#puffer-seesaw-beam)')).join('');

function sandFloor(L, { color: c, mix }) {
  const y = L.ground;
  const pale = mix(c.sand.base, c.lagoon.light, 0.28);
  const ripple = (x, dy, w) => line(`M${x} ${y + dy}q${w * 0.25} -9 ${w * 0.5} 0t${w * 0.5} 0`, mix(c.sand.base, c.sand.shade, 0.75), 6);
  const ripples = [];
  for (let row = 0; row < 12; row++) for (let i = 0; i < 16; i++) {
    const x = -3400 + i * 520 + ((row * 211) % 400);
    const dy = 34 + row * 46;
    if (row < 9) ripples.push(ripple(x, dy + ((i * 37) % 24), 120 + ((i * 53 + row * 31) % 90)));
  }
  const pebbles = [[-60, 60, 11], [330, 96, 8], [388, 104, 12], [690, 74, 9], [1010, 92, 13], [250, 190, 10], [560, 260, 12], [700, 330, 9], [60, 330, 13]]
    .map(([x, dy, r]) => oval(x, y + dy, r * 1.3, r * 0.8, c.sand.shade) + oval(x - 2, y + dy - 2, r * 1.05, r * 0.6, c.sand.light)).join('');
  return `${path(`M-3600 ${y - 34}Q-2400 ${y - 74}-1200 ${y - 40}T300 ${y - 34}T1500 ${y - 46}T4800 ${y - 36}V3000H-3600Z`, pale)}
    ${path(`M-3600 ${y + 4}Q-2200 ${y - 30}-900 ${y - 2}T600 ${y - 6}T2200 ${y - 8}T4800 ${y}V3000H-3600Z`, c.sand.base)}
    ${path(`M-3600 ${y + 330}Q-1600 ${y + 280} 200 ${y + 320}T2200 ${y + 300}T4800 ${y + 330}V3000H-3600Z`, mix(c.sand.base, c.sand.shade, 0.35))}
    ${ripples.join('')}${pebbles}`;
}

// The flat step where friends wait. Its top is exactly as high as Poff's seat while he sits there alone.
function coralStep({ step, ground }, { color: c, mix }) {
  const { top, left, right } = step;
  const base = mix(c.coral.light, c.sand.light, 0.6);
  const shade = mix(base, c.coral.light, 0.5);
  const light = mix(base, '#ffffff', 0.5);
  const foot = ground + 34;
  const knobs = [];
  for (let x = left + 40; x < 2700; x += 92) knobs.push(oval(x, top + 24 + ((x * 7) % 30), 26 + ((x * 3) % 14), 11, shade, 'opacity=".55"'));
  const holes = [[120, 60, 13], [330, 52, 10], [390, 74, 7], [610, 62, 14], [900, 56, 11], [1240, 66, 13]].map(([dx, dy, r]) => dot(left + dx, top + dy, r, mix(shade, c.coral.base, 0.25), 'opacity=".5"')).join('');
  return `${path(`M${left - 26} ${foot + 8}H${right}V${foot + 22}Q${left + 400} ${foot + 40} ${left - 40} ${foot + 18}Z`, c.ink.base, 'opacity=".1"')}
    ${path(`M${left + 14} ${top}H${right}V${foot}C${left + 700} ${foot + 16} ${left + 260} ${foot + 12} ${left - 18} ${foot + 8}C${left - 34} ${foot - 20} ${left + 4} ${foot - 30} ${left - 6} ${top + 44}C${left - 22} ${top + 24} ${left - 16} ${top} ${left + 14} ${top}Z`, base)}
    ${knobs.join('')}${holes}
    ${path(`M${left + 14} ${top}H${right}V${top + 13}H${left + 4}Q${left - 12} ${top + 10} ${left + 14} ${top}Z`, light)}
    ${put(1390, top + 8, brain(mix(c.berry.light, c.sand.light, 0.45), mix(c.berry.light, c.sand.light, 0.1)))}
    ${put(1560, top + 6, branchCoral(mix(c.tangerine.light, c.sand.light, 0.4), 1.2))}
    ${put(1860, top + 6, tubes(mix(c.grape.light, c.sand.light, 0.45), c.grape.light))}
    ${put(2120, top + 6, branchCoral(mix(c.coral.light, c.sand.light, 0.3), 1.4))}`;
}

const bankOnTheLeft = (L, { color: c, mix }) => {
  const soft = (a, k = 0.45) => mix(a, mix(c.lagoon.light, c.sand.light, 0.5), k);
  const y = L.ground;
  return `${put(-190, y + 20, branchCoral(soft(c.coral.light), 1.5))}${put(-330, y + 40, brain(soft(c.berry.light), soft(c.berry.base, 0.6)), 1.3)}
    ${put(-560, y + 16, tubes(soft(c.grape.light), soft(c.grape.base, 0.5)), 1.5)}${put(-860, y + 30, branchCoral(soft(c.tangerine.light), 1.7))}`;
};

// --- above the sea ---
const gull = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${path('M-70-14C-48-34-18-30 0-6C18-30 48-34 70-14C46-20 22-10 8 10Q0 16-8 10C-22-10-46-20-70-14Z', '#fff')}</g>`;
const stars = seed => Array.from({ length: 70 }, (_, i) => dot(-1300 + ((i * 397 + seed) % 3900), -2700 + ((i * 263) % 1450), 3 + ((i * 7) % 4), '#fff', `opacity="${0.45 + ((i * 3) % 5) / 10}"`)).join('');

function sky(kind, L, { art, color: c, mix }) {
  const middle = L.sky.bubble.x;
  const sunX = L.portrait ? 740 : 980;
  const moon = L.portrait ? [850, -2060] : [1250, -1640];
  const cloud = (x, y, w, fill = '#fff', shade = '#DDEBFA') => put(x, y, art.cloud(w, fill, shade));
  const extras = {
    sunset: () => `${dot(sunX, SURFACE - 70, 330, mix(c.sun.base, '#ffffff', 0.55), 'opacity=".45"')}${dot(sunX, SURFACE - 70, 230, c.sun.base)}${path(`M${sunX - 160} ${SURFACE - 235}A230 230 0 0 1 ${sunX} ${SURFACE - 300}A190 190 0 0 0 ${sunX - 180} ${SURFACE - 130}Z`, c.sun.light)}` +
      cloud(40, -1960, 420, mix(c.berry.light, '#ffffff', 0.6), c.berry.light) + cloud(1180, -1720, 330, mix(c.tangerine.light, '#ffffff', 0.55), c.tangerine.light) + cloud(-420, -1420, 360, mix(c.berry.light, '#ffffff', 0.6), c.berry.light),
    night: () => stars(11) + put(...moon, `${dot(0, 0, 130, c.sun.light)}${dot(-6, -6, 122, '#FFF6D8')}${dot(34, -30, 22, c.sun.light)}${dot(-38, 30, 15, c.sun.light)}${dot(24, 48, 11, c.sun.light)}`) +
      cloud(60, -1500, 380, c.grape.light, c.grape.base) + cloud(1220, -1330, 330, c.grape.light, c.grape.base) + cloud(-520, -1900, 330, c.grape.base, c.grape.shade),
    rainbow: () => `<g fill="none" stroke-width="58">${['coral', 'tangerine', 'sun', 'leaf', 'ocean', 'grape'].map((k, i) => `<circle cx="${middle}" cy="${SURFACE + 120}" r="${1010 - i * 56}" stroke="${mix(c[k].light, '#ffffff', 0.25)}" opacity=".85"/>`).join('')}</g>` +
      cloud(-240, -1300, 460) + cloud(1400, -1280, 480) + cloud(middle + 340, -2230, 320),
  };
  return `<rect x="-3500" y="-4000" width="8200" height="${4000 + SURFACE + 20}" fill="url(#puffer-seesaw-${kind})"/>${extras[kind]()}
    ${gull(230, -1790, 1)}${gull(-10, -1690, 0.7)}`;
}

export const waves = (y, fill, w = 130, x0 = -3500, x1 = 4700, depth = 60) => {
  const n = Math.ceil((x1 - x0) / w);
  return path(`M${x0} ${y}${Array.from({ length: n }, () => `q${w / 2} -34 ${w} 0`).join('')}V${y + depth}H${x0}Z`, fill);
};

export const scenery = (kit, L, skyKind) => {
  const { color: c, mix } = kit;
  return `${sky(skyKind, L, kit)}
    <rect x="-3500" y="${SURFACE}" width="8200" height="${L.ground - SURFACE + 40}" fill="url(#puffer-seesaw-water)"/>
    ${waves(SURFACE + 6, mix(c.lagoon.light, '#ffffff', 0.55))}
    ${beams(L)}${reefs(L, kit)}${sandFloor(L, kit)}${bankOnTheLeft(L, kit)}${coralStep(L, kit)}`;
};

// The strip of sea in front of the heads in the last picture.
export const frontWater = ({ color: c, mix }) => waves(SURFACE + 34, c.ocean.light, 150, -3500, 4700, 1200) + waves(SURFACE + 96, mix(c.ocean.light, c.ocean.base, 0.3), 190, -3560, 4700, 1200);

// The whale's wave, in stage units: its crest at 0, wide enough for every screen.
export const waveArt = ({ color: c, mix }) => {
  const crest = (y, w, fill) => path(`M-2400 ${y}${Array.from({ length: Math.ceil(4800 / w) }, () => `q${w * 0.2} -70 ${w * 0.5} -50t${w * 0.5} 50`).join('')}V4000H-2400Z`, fill);
  return crest(0, 300, mix(c.lagoon.light, '#ffffff', 0.4)) + crest(90, 380, c.lagoon.light) + crest(200, 460, mix(c.lagoon.light, c.ocean.light, 0.5));
};

const FISH = ['sun', 'leaf', 'berry'];
export const fishArt = (c, look) => {
  const tone = c[FISH[look % FISH.length]];
  return part('fish', `${path('M-46 0C-60-10-70-30-84-34Q-92-30-86-18Q-80 0-86 18Q-92 30-84 34C-70 30-60 10-46 0Z', tone.shade)}
    ${path('M-10-34C0-54 20-56 30-50Q24-38 26-28ZM-4 34C2 50 16 52 24 48Q18 38 20 28Z', tone.shade)}
    ${lit('M-54 0C-40-34 0-46 34-34C56-24 64-10 62 0C64 10 56 24 34 34C0 46-40 34-54 0Z', tone, { shade: 'M66-10C54 20 0 34-46 8V50H70Z', light: 'M-38-8C-24-28 4-36 28-28C8-24-12-16-22-2C-28 6-42 4-38-8Z' })}
    ${dot(28, -8, 11, '#fff')}${dot(30, -8, 7, c.ink.base)}${dot(27, -11, 2.6, '#fff')}${oval(60, 8, 8, 10, c.coral.base)}${oval(61, 8, 4.4, 6.4, c.ink.shade)}`);
};

// Far away, a school of pale fish passes by.
export const schoolArt = ({ color: c, mix }) => {
  const tone = mix(mix(c.lagoon.light, c.ocean.light, 0.5), '#ffffff', 0.3);
  const one = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${path('M34 0C22-17-8-20-28-3L-46-16Q-42 0-46 16L-28 3C-8 20 22 17 34 0Z', tone)}</g>`;
  return part('school', [[0, 0, 1], [-96, -46, 0.8], [-88, 44, 0.9], [-190, 4, 0.75], [-210, -76, 0.6], [-196, 84, 0.65], [-300, 40, 0.55]].map(a => one(...a)).join(''));
};

// --- two neighbours who like to be poked ---
export const clamArt = c => `
  ${oval(0, 24, 74, 12, c.ink.base, 'opacity=".12"')}
  ${part('inside', oval(0, 2, 50, 15, c.berry.light) + dot(0, 0, 13, '#fff') + dot(-4, -4, 4, c.berry.light))}
  ${lit('M-66 6Q-58 30 0 30T66 6Q40 16 0 16T-66 6Z', c.grape, { shade: 'M20 40Q60 30 70 0V40Z' })}
  ${part('lid', lit('M-68 8C-72-20-58-26-48-24C-42-46-24-46-16-38C-8-54 8-54 16-38C24-46 42-46 48-24C58-26 72-20 68 8Q0 26-68 8Z', { ...c.grape, base: c.grape.light, shade: c.grape.base }, { shade: 'M34-60Q64-6-24 24H80V-60Z' }, line('M-34 12L-42-20M-12 15L-15-36M12 15L15-36M34 12L42-20', c.grape.base, 4, 'opacity=".7"')))}`;

export const anemoneArt = c => {
  const arms = [-58, -36, -13, 10, 32, 55].map((x, i) => part('feeler', path(tube(bezier([0, 0], [x * 0.2, -22], [x * 0.5, -48], [x, -70 - ((i * 13) % 22)]), 17, 11), i % 2 ? c.leaf.light : c.lime.light) + dot(x, -70 - ((i * 13) % 22), 7.5, c.berry.light))).join('');
  return `${oval(0, 22, 62, 10, c.ink.base, 'opacity=".12"')}${part('feelers', arms)}${lit('M-42-4Q-34 14-46 22Q0 34 46 22Q34 14 42-4Q0-14-42-4Z', c.leaf, { shade: 'M10-20Q34 20-10 40H60V-20Z', light: '' })}`;
};
