// Everything that is not Mup or a creature: sky, clouds, stars, the pom-pom, and what a yak keeps in her wool.
import { CREAM, NAVY, path, line, oval, cut } from './creatures.js';

const NIGHT = ['#231F52', '#3D3A8C', '#7A5CC0'];

export const skyDefs = () =>
  `<linearGradient id="yarn-yak-sky" x2="0" y2="1"><stop stop-color="${NIGHT[0]}"/><stop offset=".55" stop-color="${NIGHT[1]}"/><stop offset="1" stop-color="${NIGHT[2]}"/></linearGradient>`;

// A long bank of cloud: bumps of different size along a line.
function bank(y, bumps, seed) {
  let d = 'M-1500 2800V' + y;
  let x = -1500;
  for (let i = 0; x < 2700; i++) {
    const w = bumps * (0.7 + 0.6 * Math.abs(Math.sin(i * 2.4 + seed)));
    const lift = Math.sin(i * 1.7 + seed) * bumps * 0.12;
    d += `A${(w * 0.56).toFixed(0)} ${(w * 0.46).toFixed(0)} 0 0 1 ${(x += w).toFixed(0)} ${(y + lift).toFixed(0)}`;
  }
  return `${d}V2800Z`;
}

export function sky({ stage, color, mix }) {
  const { view, h } = stage;
  const dust = Array.from({ length: 70 }, (_, i) => {
    // A spiral of golden angles covers any screen evenly without looking like a grid.
    const a = i * 2.39996, r = Math.sqrt(i / 70) * Math.max(view.w, view.h) * 0.72;
    return `<circle cx="${(view.x + view.w / 2 + Math.cos(a) * r).toFixed(0)}" cy="${(view.y + view.h / 2 + Math.sin(a) * r).toFixed(0)}" r="${i % 5 ? 2.6 : 4}"/>`;
  }).join('');
  const moon = mix(NIGHT[1], color.sun.light, 0.34);
  return `<rect x="-1500" y="-1500" width="4200" height="1500" fill="${NIGHT[0]}"/>
    <rect x="-1500" y="${view.y}" width="4200" height="${view.h}" fill="url(#yarn-yak-sky)"/>
    <rect x="-1500" y="${view.y + view.h}" width="4200" height="1500" fill="${NIGHT[2]}"/>
    <path transform="translate(${view.x + 34} ${view.y + 84}) rotate(-24) scale(.78)" d="M-60-150C60-150 140-60 140 30C140 130 50 200-60 200C30 170 80 100 76 24C72-60 20-120-60-150Z" fill="${moon}"/>
    <g fill="#fff" opacity=".34">${dust}</g>
    <path d="${bank(h - 90, 300, 1)}" fill="${mix(NIGHT[2], '#ffffff', 0.08)}" opacity=".55"/>
    <path d="${bank(h - 10, 220, 4)}" fill="${mix(NIGHT[2], '#ffffff', 0.2)}" opacity=".6"/>`;
}

// A cloud to stand on: its top edge is nearly flat at y 0, its belly hangs down in big scallops.
export function standCloud({ mix }, w, { quiet = 0 } = {}) {
  const fill = mix('#EEE8FF', NIGHT[1], quiet);
  const shade = mix('#B7ABE8', NIGHT[1], quiet);
  const u = w / 100;
  const s = n => (n * u).toFixed(1);
  const h = Math.min(1, 240 / w) * u;
  const v = n => (n * h).toFixed(1);
  const d = `M${s(-46)} ${v(20)}C${s(-54)} ${v(8)} ${s(-46)} ${v(-6)} ${s(-34)} ${v(-1)}C${s(-28)} ${v(-10)} ${s(-14)} ${v(-10)} ${s(-9)} ${v(-2)}C${s(-2)} ${v(-9)} ${s(12)} ${v(-9)} ${s(16)} ${v(-1)}C${s(24)} ${v(-9)} ${s(38)} ${v(-7)} ${s(39)} ${v(2)}C${s(54)} ${v(2)} ${s(54)} ${v(24)} ${s(40)} ${v(26)}C${s(36)} ${v(42)} ${s(16)} ${v(44)} ${s(9)} ${v(34)}C${s(0)} ${v(46)} ${s(-20)} ${v(44)} ${s(-24)} ${v(32)}C${s(-34)} ${v(38)} ${s(-47)} ${v(34)} ${s(-46)} ${v(20)}Z`;
  return path(d, shade) + `<g transform="translate(${s(-0.8)} ${v(-3)}) scale(.97 .84)">${path(d, fill)}</g>`;
}

const STAR = 68;
const BEAD_ARC = 98;
const BEAD_STEP = 18.8;
const BEAD = 14;

// Where bead i of n sits, on an arc over the star; `tilt` leans the arc away from the screen's edge.
export function beadSpot(i, n, tilt = 0) {
  const a = ((-90 + tilt + (i - (n - 1) / 2) * BEAD_STEP) * Math.PI) / 180;
  return { x: Math.cos(a) * BEAD_ARC, y: Math.sin(a) * BEAD_ARC };
}

const digit = n => `<text x="-2" y="31" text-anchor="middle" font-size="98" font-weight="800" fill="${NAVY}">${n}</text>`;

const FACES = {
  asleep: art => art.eyes(-3, -2, 44, 11, { asleep: true }) + oval(-3, 22, 7, 6, NAVY),
  laugh: art => art.eyes(-3, -8, 48, 13, { happy: true }) + art.smile(-3, 10, 38, { open: true }),
};

// face: a number, 'asleep' or 'laugh'. yarn: the colour of the wool it is tied to, once it is.
export function starSvg({ art, color, mix }, face, yarn) {
  const c = yarn && color[yarn];
  const body = c
    ? `<path d="${art.starPath(STAR)}" fill="#fff" stroke="#fff" stroke-width="30" stroke-linejoin="round"/>` + art.star(STAR * 0.94, mix(c.light, '#ffffff', 0.42), c.light)
    : face === 'asleep'
      ? art.star(STAR, mix(NIGHT[2], '#ffffff', 0.12), mix(NIGHT[2], NIGHT[0], 0.35))
      : art.star(STAR, '#FFF6DC', color.sun.base);
  return (c ? yarnLoop(c, true) : '') + body + (c ? yarnLoop(c, false) : '') + `<g class="face">${FACES[face]?.(art) ?? digit(face)}</g>`;
}

// The loop is tied round the lower left point: half of it runs behind the star.
function yarnLoop(c, behind) {
  const at = 'translate(-37 47) rotate(36)';
  return behind
    ? `<g transform="${at}">${line('M-29 0C-29-15 29-15 29 0', c.shade, 12)}</g>`
    : `<g transform="${at}">${line('M-29 0C-27 16 27 16 29 0', c.shade, 13)}${line('M-29-2C-27 13 27 13 29-2', c.base, 9)}</g>`;
}

export const beadSvg = () => `<circle class="shade" r="${BEAD}"/><circle class="ball" r="${BEAD - 2}" cx="-1" cy="-1.4"/><ellipse class="glint" cx="-4.6" cy="-5.4" rx="4" ry="3" fill="#fff"/>`;
export const beadPaint = ({ color, mix }, lit) => (lit
  ? { shade: color.sun.shade, ball: color.sun.base, glint: 0.9 }
  : { shade: mix(color.sun.light, NIGHT[1], 0.66), ball: mix(color.sun.light, NIGHT[1], 0.5), glint: 0.25 });

// A ball of cut yarn ends. Their tips are cream, whatever the wool: this is the one thing to pull,
// and it must stand out from a yak of the same colour.
export function pomSvg({ color, mix }, colour) {
  const c = color[colour];
  const tufts = (n, r, len, wide, paint, turn = 0) => Array.from({ length: n }, (_, i) => {
    const a = ((i + turn) / n) * Math.PI * 2 + Math.sin(i * 7.3) * 0.09;
    const out = r + len * (0.86 + 0.14 * Math.sin(i * 4.1));
    const bend = a + 0.13 * Math.sin(i * 2.7);
    const p = (q, t) => `${(Math.cos(t) * q).toFixed(1)} ${(Math.sin(t) * q).toFixed(1)}`;
    return `M${p(r, a)}Q${p((r + out) / 2, a)} ${p(out, bend)}`;
  }).join('');
  return line(tufts(24, 16, 26, 14, c), c.shade, 13) + `<circle r="38" fill="${c.shade}"/>` +
    `<g transform="translate(-3 -4)">${line(tufts(20, 14, 23), c.base, 11)}<circle r="32" fill="${c.base}"/>` +
    line(tufts(20, 32, 7), CREAM, 9) +
    line(tufts(13, 13, 15, 0, 0, 0.4), mix(c.base, c.shade, 0.55), 5) + `</g>` +
    line('M-14-31L-17-41M-24-22L-33-29M-4-28L-5-37M-30-10L-40-13M-15-18L-20-24M-6-14L-8-20', c.light, 7, 'opacity=".9"');
}

export const fluffSvg = ({ color }, colour, r = 14) =>
  `<circle r="${r}" fill="${color[colour].shade}"/><circle r="${r * 0.86}" cx="${-r * 0.1}" cy="${-r * 0.14}" fill="${color[colour].base}"/><circle r="${r * 0.28}" cx="${-r * 0.35}" cy="${-r * 0.4}" fill="${color[colour].light}"/>`;

// --- what falls out of the wool ---

const TREASURES = {
  spoon: ({ color: { stone } }) =>
    line('M8 8L44 46', stone.shade, 13) + line('M6 6L42 43', stone.light, 8) +
    `<g transform="rotate(-45)">${oval(0, -28, 23, 31, stone.shade)}${oval(-2, -31, 20, 27, stone.light)}${oval(1, -28, 13, 19, stone.base)}${oval(-5, -40, 6, 5, '#fff')}</g>`,
  bird: ({ art, color: { ocean, sun, coral } }) =>
    path('M-46 6C-62 2-76-8-80-20C-60-16-48-14-38-10Z', ocean.shade) +
    path('M-46 0C-46-30-14-46 14-38C40-30 46-6 36 14C26 36-10 42-30 28C-42 20-46 12-46 0Z', ocean.shade) +
    path('M-44-3C-44-31-14-44 11-38C35-31 40-8 31 10C21 30-10 36-29 24C-40 17-44 8-44-3Z', ocean.base) +
    path('M-6 6C2 26 22 26 33 6C25 28 0 38-16 28C-16 18-12 10-6 6Z', '#fff', 'opacity=".85"') +
    path('M40-16L64-8L40 4Z', sun.base, `stroke="${sun.base}" stroke-width="6" stroke-linejoin="round"`) +
    `<g class="tp-flap">${path('M-6-4C-26-22-50-24-64-18C-60 0-40 20-12 16Z', ocean.light)}</g>` + art.eyes(20, -16, 0, 7) + oval(16, 2, 6, 4, coral.light),
  clock: ({ color: { coral, stone, sun } }) =>
    line('M-26 34L-36 48M26 34L36 48', stone.shade, 11) + line('M0-44V-54', stone.shade, 9) +
    `<g>${oval(-26, -38, 19, 15, sun.shade, 'transform="rotate(-36 -26 -38)"')}${oval(26, -38, 19, 15, sun.base, 'transform="rotate(36 26 -38)"')}</g>` +
    `<circle r="45" fill="${coral.shade}"/><circle r="42" cx="-2" cy="-3" fill="${coral.base}"/><circle r="31" fill="${CREAM}"/>` +
    line('M0-19V0L13 9', NAVY, 6) + `<circle r="5" fill="${NAVY}"/>` + line('M0-27V-25M27 0H25M0 27V25M-27 0H-25', NAVY, 4),
  carrot: ({ color: { tangerine, leaf } }) =>
    line('M-4-34C-14-52-30-54-34-60M0-34C0-54 4-60 0-72M6-34C14-50 28-54 32-58', leaf.shade, 11) + line('M-6-36C-16-52-30-56-34-62M-2-36C-2-54 2-62-2-72', leaf.base, 7) +
    cut('M-26-30C-14-42 18-42 28-30C34-8 14 40 2 62Q-2 66-6 60C-20 34-34-8-26-30Z', tangerine.base, tangerine.shade, 4, 3) +
    line('M-24-12Q-12-6-4-10M24 0Q12 6 4 2M-14 20Q-6 24 0 20', tangerine.shade, 5),
};
export const treasureNames = Object.keys(TREASURES);
export const treasureSvg = (kit, name) => TREASURES[name](kit);
