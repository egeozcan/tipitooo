// The slide: high up in the big tree, with the puddle far below, and what comes after.
import { hull, line, oval, paper, part, spot } from './paint.js';
import { nearFerns } from './art-forest.js';

const r1 = v => Number(v.toFixed(1));

// scene: { top, pond, rest } in stage units.
export function valley(kit, { top, pond }, view) {
  const { color, mix, art } = kit;
  const air = mix(color.sun.light, '#ffffff', 0.5);
  const green = k => mix(mix(color.leaf.light, color.leaf.base, 0.25), air, k);
  const hills = (y, r, k, shift) => {
    const step = r * 1.35;
    const crowns = Array.from({ length: Math.ceil(3000 / step) }, (_, i) => `<path d="${art.leafy(r * (0.85 + ((i * 37) % 30) / 100), 9)}" transform="translate(${r1(-900 + shift + i * step)} ${r1(y + ((i * 53) % 24))})"/>`).join('');
    return `<g fill="${green(k)}">${crowns}<rect x="-1500" y="${y}" width="4200" height="2700"/></g>`;
  };
  const floor = { base: mix(color.leaf.light, color.sand.light, 0.4), shade: mix(color.leaf.light, color.sand.base, 0.25), dark: mix(color.leaf.base, color.cocoa.light, 0.42) };
  const ground = pond.y - 190;
  const bark = { base: mix(color.cocoa.light, color.sand.shade, 0.3), shade: mix(color.cocoa.base, color.cocoa.light, 0.35), light: mix(color.cocoa.light, color.sand.light, 0.55) };
  const x = top.x + 24, foot = pond.y - 40;
  return `<rect x="-1500" y="-1500" width="4200" height="4200" fill="url(#stretchy-weasel-dusk)"/>
    <circle cx="${top.x - 560}" cy="${top.y - 40}" r="92" fill="#fff" opacity=".55"/><circle cx="${top.x - 560}" cy="${top.y - 40}" r="66" fill="${color.sun.light}"/>
    ${[[-420, 90, 0.9], [-760, 230, 0.7], [170, -120, 0.8]].map(([dx, dy, s]) => `<g transform="translate(${top.x + dx} ${top.y + dy}) scale(${s})" opacity=".8">${art.cloud(210, '#ffffff', mix(color.sun.light, '#ffffff', 0.5))}</g>`).join('')}
    ${hills(ground - 170, 92, 0.72, 0)}${hills(ground - 96, 76, 0.5, 40)}${hills(ground - 34, 60, 0.26, 10)}
    <path d="M-1500 ${ground + 26}Q-600 ${ground - 24} 100 ${ground + 14}T1300 ${ground + 6}T2700 ${ground + 20}V2700H-1500Z" fill="${floor.dark}"/>
    <path d="M-1500 ${ground + 36}Q-600 ${ground - 14} 100 ${ground + 24}T1300 ${ground + 16}T2700 ${ground + 30}V2700H-1500Z" fill="${floor.base}"/>
    ${[[-420, 90, 80], [560, 60, 60], [640, 180, 110], [-520, 260, 120], [80, 330, 130], [430, 300, 70]].map(([dx, dy, r], i) => `<path d="${art.blob(r, 8, i + 3)}" transform="translate(${pond.x + dx} ${pond.y + dy}) scale(1 .6)" fill="${floor.shade}" opacity=".6"/>`).join('')}
    <ellipse cx="${x + 10}" cy="${foot + 18}" rx="170" ry="24" fill="${color.ink.base}" opacity=".12"/>
    ${paper(`M${x - 40} ${top.y}Q${x - 46} ${foot - 140} ${x - 58} ${foot - 50}Q${x - 70} ${foot} ${x - 128} ${foot + 14}Q${x - 60} ${foot + 34} ${x - 20} ${foot + 14}Q${x + 20} ${foot + 40} ${x + 56} ${foot + 14}Q${x + 100} ${foot + 32} ${x + 140} ${foot + 10}Q${x + 82} ${foot} ${x + 66} ${foot - 60}Q${x + 50} ${foot - 160} ${x + 46} ${top.y}Z`, bark, { dx: -12, dy: -4 })}
    ${line(`M${x - 8} ${top.y + 220}V${top.y + 290}M${x + 18} ${top.y + 250}V${foot - 60}M${x - 24} ${foot - 90}V${foot - 30}`, bark.shade, 7, 'opacity=".55"')}
    ${nearFerns(kit, view)}`;
}

export const crown = kit => {
  const { color, art, mix } = kit;
  const tone = { base: mix(color.leaf.base, color.leaf.light, 0.15), shade: mix(color.leaf.shade, color.leaf.base, 0.3), light: color.leaf.light };
  const clump = (x, y, r, lobes) => `<g transform="translate(${x} ${y})">${paper(art.leafy(r, lobes), tone, { dx: -9, dy: -11 })}</g>`;
  return clump(150, 74, 96, 9) + clump(-146, 66, 88, 9) + clump(10, 104, 110, 9) + `${paper(art.leafy(196, 13), tone, { dx: -12, dy: -14 })}` +
    [[-90, -96, 40], [60, -120, 34], [-20, -40, 30], [118, -40, 36], [-130, -10, 30]].map(([x, y, r]) => `<path d="${art.leafy(r, 6)}" transform="translate(${x} ${y})" fill="${tone.light}" opacity=".4"/>`).join('');
};

// A little bush that each of the nine animals hides behind.
export const nest = kit => {
  const { color, art, mix } = kit;
  const tone = { base: mix(color.leaf.base, color.leaf.light, 0.32), shade: color.leaf.shade, light: color.leaf.light };
  return paper(art.leafy(40, 8), tone, { dx: -5, dy: -6 }) + `<path d="${art.leafy(14, 6)}" transform="translate(-12 -12)" fill="${tone.light}" opacity=".6"/>`;
};

export const pondShape = 'M-380 6C-388-60-300-118-160-128C-60-150 90-146 190-122C320-108 392-54 380 14C370 82 280 122 150 132C40 148-90 144-190 126C-310 112-374 72-380 6Z';

export const pond = kit => {
  const { color, mix } = kit;
  return `<path d="${pondShape}" fill="${mix(color.leaf.base, color.cocoa.light, 0.5)}" transform="translate(-4 -8) scale(1.035 1.07)" opacity=".75"/><path d="${pondShape}" fill="url(#stretchy-weasel-pond)"/>` +
    line('M-250-50q30-7 60 0t60 0M60-92q22-6 44 0t44 0M130 70q34-7 68 0t68 0M-190 84q22-6 44 0t44 0', '#fff', 8, 'opacity=".65"');
};
export const pondGradient = ({ color, mix }) =>
  `<linearGradient id="stretchy-weasel-pond" x2=".2" y2="1"><stop stop-color="${mix(color.sun.light, color.lagoon.light, 0.45)}"/><stop offset=".5" stop-color="${mix(color.lagoon.light, '#ffffff', 0.15)}"/><stop offset="1" stop-color="${mix(color.lagoon.light, color.lagoon.base, 0.3)}"/></linearGradient>`;

export const dryMoss = kit => {
  const { color, mix, art } = kit;
  const moss = mix(color.leaf.base, color.lime.base, 0.45);
  return `<path d="${pondShape}" fill="${mix(color.cocoa.light, color.sand.shade, 0.45)}"/><path d="${pondShape}" fill="${mix(color.sand.base, color.lime.light, 0.5)}" transform="scale(.95 .92) translate(-4 -5)"/>` +
    [[-210, -30, 80], [-40, 40, 100], [170, -20, 90], [40, -70, 60], [240, 50, 56], [-130, 70, 60]].map(([x, y, r], i) => `<path d="${art.blob(r, 9, i + 4)}" transform="translate(${x} ${y}) scale(1 .5)" fill="${moss}" opacity=".5"/>`).join('') +
    line('M-290 20l34-10l18 16M-110-70l26 12l30-10M96 90l28-14l34 8M280-30l-26 10', mix(color.cocoa.light, color.sand.shade, 0.5), 5, 'opacity=".6"');
};

// The whole puddle in the air: one wobbling sheet with a dripping hem.
export const waterSheet = kit => {
  const { color, mix } = kit;
  const water = { base: mix(color.lagoon.light, '#ffffff', 0.25), shade: mix(color.lagoon.light, color.lagoon.base, 0.35), light: '#fff' };
  const d = hull([[-540, -20], [-420, -150], [-200, -210], [40, -196], [260, -224], [470, -140], [552, 10], [490, 130], [400, 110], [330, 190], [240, 150], [150, 236], [60, 170], [-50, 222], [-140, 160], [-240, 210], [-330, 130], [-450, 150]]);
  const drop = (x, y, s) => `<path d="M0-26C10-8 17 2 17 12A17 17 0 0 1-17 12C-17 2-10-8 0-26Z" transform="translate(${x} ${y}) scale(${s})" fill="${water.base}"/><circle cx="${x - 5}" cy="${y + 8}" r="${4 * s}" fill="#fff"/>`;
  return paper(d, water, { dx: -14, dy: -20, light: 'M-440-60C-360-150-200-180-60-170C-200-150-340-100-400-20Z' }) +
    line('M-200-90q50-12 100 0t100 0M120-60q40-10 80 0t80 0M-300 50q30-8 60 0t60 0', '#fff', 12, 'opacity=".7"') +
    drop(-380, 214, 1.1) + drop(-190, 276, 1) + drop(-60, 290, 1.3) + drop(150, 300, 1.1) + drop(320, 262, 1.3) + drop(450, 200, 0.9);
};

// Grown from its foot at 0,0 by the game: one coronet of water.
export const splashCrown = kit => {
  const { color, mix } = kit;
  const w = mix(color.lagoon.light, '#ffffff', 0.35);
  return `<path d="M-150 10C-160-40-190-96-222-128C-176-116-140-92-122-66C-120-116-134-160-146-190C-104-166-78-128-68-92C-50-150-30-200 4-238C22-196 46-146 60-92C78-130 106-164 144-186C130-150 118-108 120-66C142-94 180-116 224-126C190-92 160-40 150 10C100 34-100 34-150 10Z" fill="${w}"/>
    <path d="M-96 8C-98-30-112-66-128-92C-96-74-78-50-70-26C-58-66-40-100-12-132C6-100 30-62 44-26C58-52 80-76 108-90C94-64 90-28 92 8C50 22-50 22-96 8Z" fill="#fff" opacity=".7"/>` +
    [[-236, -150, 13], [-152, -214, 11], [6, -264, 15], [150, -210, 12], [236, -148, 11], [-70, -240, 8], [84, -244, 9]].map(([x, y, r]) => spot(x, y, r, r * 1.2, w)).join('');
};

// Its feet melt into the air above the grass.
export const RAINBOW = { radius: 470, width: 34 };
export const rainbow = kit => {
  const { color, mix } = kit;
  return [color.coral, color.sun, color.lime, color.lagoon, color.grape].map((tone, i) => {
    const q = RAINBOW.radius - i * (RAINBOW.width - 2);
    const soft = mix(tone.base, '#ffffff', 0.18);
    return `<linearGradient id="stretchy-weasel-band-${i}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-190" y2="-10"><stop stop-color="${soft}"/><stop offset="1" stop-color="${soft}" stop-opacity="0"/></linearGradient>
      <path class="band" d="M${-q} 0A${q} ${q} 0 0 1 ${q} 0" fill="none" stroke="url(#stretchy-weasel-band-${i})" stroke-width="${RAINBOW.width}" pathLength="100" stroke-dasharray="100 200" stroke-dashoffset="100"/>`;
  }).join('');
};

// Flowers grow upwards from 0,0.
const stem = ({ color }, h, bend) => line(`M0 0Q${bend} ${-h * 0.5} 0 ${-h}`, color.leaf.shade, 7) + `<path d="M${bend * 0.4}-18C14-38 34-40 42-34C38-18 18-10 ${bend * 0.4}-14Z" fill="${color.leaf.base}"/><path d="M${bend * 0.4}-10C-12-28-30-30-38-24C-34-10-16-4 ${bend * 0.4}-8Z" fill="${color.leaf.shade}"/>`;
const petals = (n, tone, len, wide, y) => Array.from({ length: n }, (_, i) => `<ellipse cx="0" cy="${-len * 0.62}" rx="${wide}" ry="${len * 0.62}" fill="${i % 2 ? tone.light : tone.base}" transform="translate(0 ${y}) rotate(${(i * 360) / n})"/>`).join('');
const FLOWERS = [
  kit => stem(kit, 74, 8) + petals(8, kit.color.berry, 30, 11, -78) + spot(0, -78, 12, 12, kit.color.sun.base) + spot(-3, -81, 5, 5, kit.color.sun.light),
  kit => stem(kit, 88, -8) + petals(6, kit.color.sun, 32, 15, -92) + spot(0, -92, 13, 13, kit.color.tangerine.base) + kit.art.eyes(0, -93, 11, 2.6),
  kit => stem(kit, 66, 6) + paper('M-27-98C-26-70-18-56 0-56C18-56 26-70 27-98L14-84L0-102L-14-84Z', kit.color.coral, { dx: -5, dy: -5, light: 'M-22-88C-20-72-16-64-10-60C-14-70-14-80-15-84Z' }),
  kit => stem(kit, 78, -6) + [[-14, -70], [14, -82], [-10, -96], [8, -108]].map(([x, y], i) => paper(oval(x, y, 14 - i * 1.6, 13 - i * 1.4), kit.color.grape, { dx: -3, dy: -4 })).join(''),
  kit => stem(kit, 70, 8) + petals(5, { base: '#ffffff', light: kit.mix(kit.color.lagoon.light, '#ffffff', 0.5) }, 32, 15, -76) + spot(0, -76, 11, 11, kit.color.sun.base) + kit.art.cheeks(0, -74, 16, 3),
];
export const flowerKinds = FLOWERS.length;
export const flower = (kit, kind) => part('bloom', FLOWERS[kind % FLOWERS.length](kit));

export const butterfly = kit => {
  const { color } = kit;
  const wing = paper('M2-2C10-40 44-48 50-26C54-8 34 2 20 4C38 6 42 26 28 32C14 36 4 18 2 6Z', color.tangerine, { dx: -3, dy: -5, inside: spot(34, -26, 8, 8, color.sun.light) + spot(24, 20, 6, 6, color.sun.light) });
  return part('wing-r', wing) + part('wing-l', `<g transform="scale(-1 1)">${wing}</g>`) + line('M0-14V18', color.ink.base, 8) + line('M-1-16Q-6-28-14-30M1-16Q6-28 14-30', color.ink.base, 3) + spot(0, -16, 6, 6, color.ink.base);
};

// A curtain of leaves, tall and wide enough for every screen. Its lower and upper edges are bushy.
export const leafCurtain = kit => {
  const { color, art, mix } = kit;
  const tones = [color.leaf.base, mix(color.leaf.base, color.lime.base, 0.5), color.leaf.shade, color.lime.base];
  const edge = (y, shift) => Array.from({ length: 13 }, (_, i) => `<path d="${art.leafy(150, 9)}" transform="translate(${-1320 + shift + i * 220} ${y + ((i * 47) % 60)})" fill="${tones[(i * 5 + (shift ? 1 : 0)) % 3]}"/>`).join('');
  const clumps = Array.from({ length: 26 }, (_, i) => `<path d="${art.leafy(130 + ((i * 31) % 60), 9)}" transform="translate(${-1150 + ((i * 487) % 2300)} ${-1000 + ((i * 331) % 2000)})" fill="${tones[i % 4]}" opacity=".55"/>`).join('');
  return edge(-1180, 90) + edge(1180, 90) + `<rect x="-1400" y="-1200" width="2800" height="2400" fill="${color.leaf.base}"/>${clumps}${edge(-1130, 0)}${edge(1130, 0)}`;
};
