// The wood around the hill: sky, meadow, and everything in it that is only what it seems to be.
import { dot, flowerHead, group, line, lit, oval, path, put, tuft } from './paint.js';

const BIG = 'x="-1500" y="-1500" width="4200" height="4200"';

export const skyDefs = ({ sky }) => `<linearGradient id="wheres-granny-sky" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="620"><stop class="wheres-granny-high" stop-color="${sky[0]}"/><stop class="wheres-granny-low" offset="1" stop-color="${sky[1]}"/></linearGradient>`;

// The sky from morning to gold, by way of cream, because blue and orange make mud.
export function skyAt(kit, { sky }, k) {
  const { color: c, mix } = kit;
  const hours = [sky, [mix(sky[0], '#ffffff', 0.25), mix(c.sand.light, '#ffffff', 0.35)], [mix(sky[0], '#ffffff', 0.55), mix(c.sun.light, c.tangerine.light, 0.25)], [mix(c.sun.light, '#ffffff', 0.3), mix(c.tangerine.light, c.sun.light, 0.25)]];
  const at = Math.min(k, 0.9999) * 3;
  const i = Math.floor(at);
  return [0, 1].map(n => mix(hours[i][n], hours[i + 1][n], at - i));
}

// The far ridges sit on y = 0 of their group, which the layout puts on the meadow's edge.
// They go on below it, because that edge sinks when Granny sits up.
export function backdrop({ ridges }) {
  const far = 'M-1500 400V-150C-1200-250-1000-140-800-170C-560-210-420-300-220-250C-60-210 40-150 200-190C420-250 560-330 760-270C940-220 1080-160 1280-210C1560-290 1900-190 2700-230V400Z';
  const near = 'M-1500 400V-70C-1240-150-1060-60-860-90C-640-130-480-180-260-130C-100-90 60-60 240-100C460-150 700-170 900-120C1100-80 1260-90 1440-130C1700-180 2100-80 2700-140V400Z';
  const firs = [-560, -500, -90, -40, 30, 1120, 1170, 1250, 1330].map((x, i) => `<path transform="translate(${x} ${i % 2 ? -96 : -84})" d="M0-70Q14-34 30-10Q18-14 14-12L30 14H-30L-14-12Q-18-14-30-10Q-14-34 0-70Z" fill="${ridges[1]}"/>`).join('');
  return `<rect ${BIG} fill="url(#wheres-granny-sky)"/>
    <g class="ridges">${path(far, ridges[0])}${firs}${path(near, ridges[1])}</g>`;
}

export function sun(c) {
  const rays = Array.from({ length: 12 }, (_, i) => `<path d="M-11-62Q0-104 11-62Z" fill="${i % 2 ? c.sun.light : c.sun.base}" transform="rotate(${i * 30})"/>`).join('');
  return `<g class="rays">${rays}</g>${dot(0, 0, 54, c.sun.shade)}${dot(-3, -4, 50, c.sun.base)}${path('M-40-8C-38-30-20-42 0-42C-18-32-28-22-30-6C-31 2-40 2-40-8Z', c.sun.light)}`;
}

export const meadow = ({ meadow: tone, hill, snow }) => {
  const blades = Array.from({ length: 75 }, (_, i) => put(-1480 + i * 56 + ((i * 37) % 23), 3, tuft(i % 3 ? tone.base : tone.shade, 0.8 + ((i * 7) % 5) / 10))).join('');
  const patches = [[90, 86, 150], [520, 40, 210], [1010, 70, 180], [320, 210, 190], [820, 190, 240], [150, 420, 190], [620, 460, 210], [-260, 150, 200], [1420, 180, 220], [60, 640, 200], [560, 700, 220]]
    .map(([x, y, w], i) => oval(x, y, w, w * 0.16, i % 2 ? tone.light : tone.shade, 'opacity=".45"')).join('');
  const tufts = [[250, 60], [905, 44], [355, 110], [1120, 120], [38, 150], [690, 130], [220, 300], [520, 350], [980, 250], [420, 520], [90, 560], [730, 560]]
    .map(([x, y], i) => put(x, y, tuft(snow ? tone.shade : i % 2 ? hill.light : tone.shade, 0.9))).join('');
  return `${snow ? '' : blades}<rect x="-1500" y="0" width="4200" height="2700" fill="${tone.base}"/>${path('M-1500 0H2700V14Q600 34-1500 14Z', tone.light, 'opacity=".6"')}${patches}${tufts}`;
};

// --- things that grow and lie about: all stand on 0,0 ---
const ROCKS = [
  'M-80-4C-90-46-72-92-34-112C-4-126 44-118 64-86C82-58 88-24 78-4C50 8-52 8-80-4Z',
  'M-82-4C-86-40-78-70-52-92C-24-118 30-122 58-98C80-76 90-36 80-4C48 8-50 8-82-4Z',
  'M-78-4C-92-34-80-84-48-106C-16-124 22-116 50-100C80-82 88-40 80-4C46 8-48 8-78-4Z',
];
// Every boulder has its ladybird, so a tortoise can't be told by his.
export const boulder = (kit, look, shape = 0) => rock(kit.color, shape) + rockMoss(look) + put([4, -8, 2][shape], [-112, -106, -112][shape], ladybird(kit.color), { scale: 1.1 });
export function rock(c, shape = 0) {
  const cracks = line('M-6-116C2-92-14-78-10-58M-10-58L-40-40M-10-58L22-44M58-92C46-80 44-62 50-48', c.stone.shade, 4.5, 'opacity=".7"');
  return lit(ROCKS[shape], c.stone, {
    shade: 'M40-124C62-90 62-40 20-14C-10 0-50-6-84-12V20H100V-124Z',
    light: 'M-70-30C-76-66-58-94-30-104C-46-84-54-60-54-34C-55-22-68-18-70-30Z',
    over: cracks,
  });
}
export const rockMoss = look => (look.snow
  ? path('M-60-84C-40-124 40-128 62-88C50-78 40-92 26-80C12-70 0-86-16-76C-32-68-44-86-60-84Z', '#fff')
  : path('M-56-88C-38-122 34-126 56-92C46-82 36-94 24-86C12-78 2-92-12-82C-28-72-42-90-56-88Z', look.hill.base) + path('M-50-91C-34-116 8-122 24-112C0-112-22-104-36-92C-42-88-48-88-50-91Z', look.hill.light));

export const MUSHROOM_CAP = 'M-74-62C-80-112-44-150 0-150S80-112 74-62C58-46-58-46-74-62Z';
export function mushroomCap(c) {
  const spots = oval(-34, -100, 15, 12, '#fff', 'transform="rotate(-24 -34 -100)"') + oval(10, -124, 17, 11, '#fff') + oval(42, -92, 13, 14, '#fff') +
    oval(2, -80, 12, 9, '#fff') + oval(-60, -70, 9, 10, '#fff');
  return lit(MUSHROOM_CAP, c.coral, {
    shade: 'M30-154C60-120 60-76 20-62C-20-52-60-56-80-62V-30H90V-154Z',
    light: 'M-64-82C-64-114-42-136-12-140C-32-126-46-108-48-84C-50-74-64-72-64-82Z',
    over: spots,
  });
}
export const mushroomStalk = c => lit('M-26-64C-24-40-32-20-38-6C-28 6 28 6 38-6C32-20 24-40 26-64Z', c.sand, {
  shade: 'M6-70C10-40 8-16-4 6H50V-70Z M-30-66H30V-50Q0-40-30-50Z',
  light: 'M-24-46C-24-28-28-16-32-8L-20-6C-16-20-14-34-14-46Z',
});
export const mushroom = c => mushroomStalk(c) + group('cap', mushroomCap(c));

const BUSH = 'M-92-4C-110-26-104-56-82-62C-92-92-62-118-36-108C-24-140 24-144 38-112C66-122 94-96 84-66C108-56 110-24 92-4C50 8-50 8-92-4Z';
export const berryAt = [[-52, -52], [6, -92], [56, -48]];
export function bush(c, look, { berries = true } = {}) {
  const tone = look.bush;
  return lit(BUSH, tone, {
    shade: 'M52-120C74-84 58-56 40-48C56-30 20-10-10-14C-30-2-70 0-100-14V20H120V-120Z',
    light: 'M-84-40C-88-60-70-66-60-64C-68-88-46-102-30-94C-22-116 4-122 16-112C-2-106-12-92-12-80C-30-86-44-78-44-60C-62-56-68-46-68-36C-74-28-82-32-84-40Z',
  }) + [[-22, -30, -30], [30, -68, 24], [-60, -22, -60], [66, -20, 40], [2, -108, 6]].map(([x, y, r]) => put(x, y, path(LEAF, tone.light), { rot: r, scale: 0.36 })).join('') +
    (look.snow ? path('M-40-106C-26-140 26-144 40-110C28-98 18-112 6-102C-8-92-20-110-40-106ZM-88-62C-90-88-66-108-46-106C-52-92-66-94-68-80C-72-68-80-60-88-62Z', '#fff') : '') +
    (berries ? berryAt.map(([x, y], i) => group('berry', berry(c), `data-i="${i}" transform="translate(${x} ${y})"`)).join('') : '');
}
export const berry = c => dot(0, 0, 11, c.berry.shade) + dot(-1.5, -2, 9.5, c.berry.base) + dot(-4, -5, 3, c.berry.light);

export const LEAF = 'M0 0C-20-12-24-38-2-62C24-44 22-14 0 0Z';
export const leaf = (tone, more = '') => path(LEAF, tone.base, more) + path('M0 0C22-14 24-44-2-62C4-40 4-18 0 0Z', tone.shade) + line('M0 0Q2-26-1-50', tone.light, 3, 'opacity=".7"');

export function sapling(c, look) {
  const twig = 'M-7 0C-9-40-3-80-7-122Q0-132 7-122C3-80 11-40 9 0Z';
  return path(twig, c.cocoa.base) + path('M1 0C1-40 5-80 2-128Q5-128 7-122C3-80 11-40 9 0Z', c.cocoa.shade) +
    line('M-3-66Q-22-76-32-92M3-84Q20-90 28-104', c.cocoa.base, 7) +
    saplingLeaves(look);
}
export const saplingLeaves = look =>
  put(-30, -88, leaf(look.pine), { rot: -48, scale: 0.92 }) + put(27, -100, leaf(look.pine), { rot: 46, scale: 0.92 }) + group('top-leaf', put(0, -120, leaf(look.pine), { rot: 4, scale: 1.08 }));

// --- the log, the flowers and the small folk ---
export function log(c) {
  const bark = 'M-62-82H66C92-82 98-56 98-40S92 2 66 2H-62Z';
  return `<g class="log-feet" display="none">${[-34, 38].map(x => `<g class="log-foot" transform="translate(${x} 0)">${line('M0-6V20', c.cocoa.shade, 11)}${path('M-14 26Q-14 14 2 14T22 26Z', c.cocoa.shade)}</g>`).join('')}</g>` +
    group('log-body', lit(bark, c.cocoa, {
      shade: 'M-70-22C0-14 70-20 100-44V10H-70Z',
      light: 'M-40-76H62C74-76 82-70 84-62C50-68 0-66-40-66Z',
      over: line('M0-50H44M-22-34H18M56-32H78', c.cocoa.shade, 5),
    }) + oval(-62, -40, 30, 42, c.cocoa.light) + oval(-60, -40, 22, 33, c.cocoa.shade) + path('M-78-28C-82-62-60-76-46-62C-62-60-70-44-66-18Q-74-18-78-28Z', c.ink.shade, 'opacity=".55"') +
    line('M46-80C50-98 62-100 70-94', c.cocoa.base, 9) + put(68, -94, path(LEAF, c.leaf.base), { rot: 50, scale: 0.4 }));
}

export function flowers(c, look) {
  const stalks = [[-46, -44, c.berry.light], [4, -66, '#ffffff'], [50, -40, c.sun.light]];
  const heart = look.snow ? c.sun.shade : c.sun.base;
  return oval(0, 0, 84, 13, look.meadow.shade) + stalks.map(([x, y, petal]) =>
    `<g class="flower">${line(`M${x * 0.7} 0Q${x * 0.7 + 4} ${y * 0.5} ${x} ${y}`, c.leaf.shade, 6)}${put(x * 0.75, y * 0.28, path(LEAF, c.leaf.base), { rot: x < 0 ? -62 : 62, scale: 0.45 })}${put(x, y, flowerHead(petal, petal === c.sun.light ? c.tangerine.base : heart, 25, 7))}</g>`).join('') +
    put(-74, 2, tuft(look.hill.base, 1)) + put(80, 3, tuft(look.hill.base, 0.9));
}

export const ladybird = c => path('M-13 0C-13-18 13-18 13 0Z', c.coral.base) + path('M4-13C10-11 13-7 13 0H0V-13Z', c.coral.shade) + path('M9-10C18-12 21-4 18 0H10Z', c.ink.base) +
  dot(-6, -5, 2.6, c.ink.base) + dot(3, -8, 2.6, c.ink.base) + dot(2, -2.5, 2, c.ink.base) + dot(15.5, -5.5, 1.5, '#fff');

export const butterfly = c => ['-1', '1'].map(k => `<g class="wing" data-side="${k}" transform="scale(${k} 1)">${path('M0 0C6-34 44-42 46-20C47-4 24 4 0 0Z', c.grape.light)}${path('M0 0C22 0 36 12 28 24C18 34 4 18 0 0Z', c.berry.light)}${dot(30, -20, 6, c.grape.base)}</g>`).join('') + line('M0-10V12', c.ink.base, 7) + line('M0-10Q-4-20-10-22M0-10Q4-20 10-22', c.ink.base, 2.5);

export const snail = c => lit('M-20 0C-28-24-8-42 10-34C30-26 28 0 14 0Z', c.tangerine, { shade: 'M8-36C26-20 14 0-6 2H30V-36Z' }) + line('M4-6C-8-6-10-20 2-22C12-22 14-12 7-12', c.tangerine.shade, 3.5);

// A soft shadow that shrinks when its thing is in the air.
export const groundShadow = rx => `<ellipse class="shade" cx="6" cy="2" rx="${rx}" ry="${rx * 0.16}" fill="#2B2350" opacity=".15"/>`;
