// Mup: first as a mountain of wool with a face that never changes, then as what was underneath.
import { CREAM, NAVY, TAILS, path, line, oval, both, rope } from './creatures.js';

export const FULL = 165; // radius of the whole coat; the pictures below are drawn at this size

const f = n => n.toFixed(1);

// A ring of scallops, like a cut-paper cloud of wool.
function scallops(r, n = 16) {
  const at = (q, i) => [Math.cos((i / n) * Math.PI * 2 - 0.2) * q, Math.sin((i / n) * Math.PI * 2 - 0.2) * q];
  const out = r * 0.93 * Math.cos(Math.PI / n) * 1.24;
  return `M${at(r * 0.93, 0).map(f).join(' ')}${Array.from({ length: n }, (_, i) => `Q${at(out, i + 0.5).map(f).join(' ')} ${at(r * 0.93, i + 1).map(f).join(' ')}`).join('')}Z`;
}

const curl = (x, y, s, paint, width) => `<g transform="translate(${x} ${y}) scale(${s})">${line('M-22 6C-24-14 6-24 16-8C24 8 4 20-4 10C-8 4-2-2 2 0', paint, width / Math.abs(s))}</g>`;

export function coatSvg({ color, mix }, colour) {
  const c = color[colour];
  const soft = mix(c.base, c.shade, 0.6);
  const glow = mix(c.base, c.light, 0.55);
  return path(scallops(FULL), c.shade) +
    `<g transform="translate(-6 -8) scale(.95)">${path(scallops(FULL), c.base)}</g>` +
    path('M-132-52C-146-30-150-4-146 20C-134 24-126 16-126 6C-116 6-112-6-116-16C-106-22-104-38-112-46C-98-58-98-78-108-86C-120-80-128-66-132-52Z', glow) +
    line('M-138 62Q-116 92-88 76Q-66 110-34 90Q-4 122 30 92Q62 112 86 78Q114 94 138 60', soft, 9) +
    line('M-96 116Q-72 138-46 124Q-16 148 16 126Q48 144 72 120Q86 126 98 112', soft, 9) +
    curl(118, -10, 0.9, soft, 9) + curl(-104, 30, -0.7, glow, 8) + curl(108, -76, 0.62, soft, 8);
}

// The back view is only ever seen in the middle of a twirl.
export function backSvg({ color, mix }, colour) {
  const c = color[colour];
  const soft = mix(c.base, c.shade, 0.6);
  return curl(-50, -60, 1.3, soft, 9) + curl(60, -40, 1.1, soft, 9) + curl(-70, 40, 1, soft, 9) +
    line('M6 44C-10 74 14 92 0 122', c.shade, 34) + line('M4 42C-12 72 12 90-2 118', c.light, 22) +
    path('M-20 108C-24 140-10 156 2 158C16 154 24 138 18 108Z', c.base);
}

const HORNS = ['M-62 10C-120 10-128-60-96-84', 'M62 10C118 0 112-34 150-34C176-34 176-66 160-78'];

// Points along both, for whoever wants to keep clear of them.
export const HORN_SPOTS = [[-62, 10], [-96, -1], [-113, -28], [-112, -59], [-96, -84], [62, 10], [113, -16], [150, -34], [171, -52], [160, -78]];

export const hornsSvg = ({ color: { sand } }) => HORNS.map((d, i) =>
  line(d, sand.shade, 32) + line(d, sand.base, 21, 'transform="translate(-3 -4)"') +
  line(i ? 'M108-4L100-22M134-24L132-42M162-38L152-52' : 'M-111-15L-98-22M-116-46L-101-46', sand.shade, 6)).join('');

export const hoovesSvg = ({ color: { cocoa } }) => [-92, -34, 34, 92].map((x, i) => {
  const up = i % 3 ? 0 : -9;
  return `<g transform="translate(${x} ${up})"><rect x="-19" y="-34" width="38" height="58" rx="13" fill="${cocoa.shade}"/><rect x="-18" y="-36" width="31" height="55" rx="12" fill="${cocoa.base}"/>${line('M-2 8V18', cocoa.shade, 5)}</g>`;
}).join('');

// Seven fat locks where anybody else has eyes, all growing from one crown.
function fringe({ color, mix }, colour) {
  const c = color[colour];
  const hair = mix(c.base, c.light, 0.3);
  const lock = (x, y, i) => {
    const w = i === 3 ? 25 : 23;
    const root = x * 0.42;
    const rise = -104 + Math.abs(x) * 0.16;
    const side = d => `C${f(root + d * 13 + x * 0.36)} ${f(rise + 26)}`;
    const d = `M${f(root)} ${f(rise)}${side(-1)} ${f(x - w)} ${f(y - 58)} ${f(x - w)} ${f(y - 16)}C${f(x - w)} ${f(y + 8)} ${f(x + w)} ${f(y + 8)} ${f(x + w)} ${f(y - 16)}C${f(x + w)} ${f(y - 58)} ${f(root + 13 + x * 0.36)} ${f(rise + 26)} ${f(root)} ${f(rise)}Z`;
    return path(d, c.shade, `stroke="${c.shade}" stroke-width="7" stroke-linejoin="round"`) +
      path(d, hair, 'transform="translate(-4 -3)"') +
      line(`M${f(x - w * 0.42)} ${f(y - 46)}Q${f(x - w * 0.62)} ${f(y - 28)} ${f(x - w * 0.5)} ${f(y - 14)}`, c.light, 7, 'opacity=".9"');
  };
  const locks = [[-92, 34], [-64, 12], [-33, 24], [0, 8], [33, 22], [64, 12], [92, 34]];
  // From right to left, so that every lock throws its edge of shade on the next.
  return [6, 5, 4, 3, 2, 1, 0].map(i => lock(...locks[i], i)).join('') +
    line('M-22-104C-26-122-2-128 4-112M8-104C14-122 34-118 28-104', c.shade, 15) + line('M-24-106C-28-122-4-128 1-113M7-106C12-122 31-118 26-106', hair, 10);
}

export function faceSvg(kit, colour) {
  const { sand, coral, berry } = kit.color;
  const pink = kit.mix(coral.light, berry.light, 0.4);
  return oval(3, 61, 86, 57, sand.shade) + oval(-2, 57, 82, 53, CREAM) +
    oval(2, 47, 53, 29, kit.mix(pink, berry.base, 0.35)) + oval(-2, 43, 49, 25, pink) + oval(-34, 36, 9, 6, '#fff', 'opacity=".6" transform="rotate(-30 -34 36)"') +
    // Curved nostrils: two dots here would read as eyes.
    line('M-17 34Q-28 42-22 55M13 34Q24 42 18 55', kit.mix(berry.shade, NAVY, 0.25), 6.5) +
    line('M-26 91H26', NAVY, 8) + fringe(kit, colour);
}

// --- under the wool ---

export const PANTS = ['spots', 'stripes', 'hearts', 'bananas'];

function pantsPattern({ art, color: { coral, ocean, berry, sun } }, kind) {
  const spread = (one) => [[-38, 28], [-12, 34], [14, 29], [40, 27], [-26, 48], [2, 52], [28, 47]].map(([x, y], i) => `<g transform="translate(${x} ${y})">${one(i)}</g>`).join('');
  return {
    spots: () => spread(() => `<circle r="6.5" fill="${coral.base}"/>`),
    stripes: () => line('M-60 28Q0 42 60 28M-60 42Q0 56 60 42M-60 56Q0 70 60 56', ocean.base, 6.5),
    hearts: () => spread(() => art.heart(8, berry.base)),
    bananas: () => spread(i => `<g transform="rotate(${i * 50 - 40})">${line('M-7-3Q0 7 8-3', sun.shade, 6.5)}${line('M-7-4Q0 5 7-4', sun.base, 4.5)}</g>`),
  }[kind]();
}

const bodyOutline = 'M0-60C36-60 55-34 55 2C55 36 34 60 0 60C-34 60-55 36-55 2C-55-34-36-60 0-60Z';

export const tinyDefs = () => `<clipPath id="yarn-yak-tummy"><path d="${bodyOutline}"/></clipPath>`;

// The eyes, the mouth, and whatever she wears are separate, so they can change without redrawing her.
export function tinySvg(kit, pants) {
  const { sand, cocoa, coral, berry } = kit.color;
  const pink = kit.mix(coral.light, berry.light, 0.4);
  return `<g class="feet">${both(`<rect x="-34" y="46" width="23" height="28" rx="9" fill="${cocoa.shade}"/><rect x="-33" y="45" width="19" height="26" rx="8" fill="${cocoa.base}"/>`)}</g>
    <g transform="translate(0 -42) scale(.43)">${HORNS.map(d => line(d, sand.shade, 32) + line(d, '#F0C98A', 20, 'transform="translate(-3 -4)"')).join('')}</g>
    ${both(`<g transform="translate(-56 -30) rotate(18)">${oval(0, 0, 18, 10, sand.shade)}${oval(-1, -1, 12, 6, pink)}</g>`)}
    ${path(bodyOutline, sand.shade)}<g clip-path="url(#yarn-yak-tummy)">
      <g transform="translate(-4 -5)">${path(bodyOutline, CREAM)}</g>
      ${path('M-60 13Q0 30 60 13V70H-60Z', '#fff')}${pantsPattern(kit, pants)}
      ${path('M22 66C24 52 40 42 60 40V70ZM-22 66C-24 52-40 42-60 40V70Z', sand.shade)}
      ${path('M30 20Q46 18 60 13V44C50 46 46 50 40 58Q34 40 30 20Z', NAVY, 'opacity=".1"')}
    </g>
    ${line('M-52 14Q0 30 52 14', coral.shade, 11)}${line('M-52 12Q0 28 50 12', coral.base, 7)}
    <g class="arms">${both(line('M-51 0C-64 4-68 14-64 26', sand.shade, 17) + line('M-52-1C-63 3-67 13-64 24', CREAM, 12))}</g>
    ${line('M-4-58C-12-72 4-80 9-70C11-64 3-62 2-67', cocoa.base, 6)}
    ${oval(1, -6, 17, 10, kit.mix(pink, berry.base, 0.35))}${oval(-1, -8, 15.5, 8.5, pink)}${line('M-5-12Q-9-9-7-5M4-12Q8-9 6-5', kit.mix(berry.shade, NAVY, 0.25), 2.8)}
    <g class="eyes" transform="translate(0 -27)"></g>
    <g class="mouth">${tinyMouth(false)}</g><g class="slippers"></g><g class="scarf"></g><g class="hat"></g>`;
}
export const tinyMouth = smiling => line(smiling ? 'M-9 5Q0 14 9 5' : 'M-7 7H7', NAVY, 4.2);

// The long tail, wound round her neck. Drawn in her own units.
export function scarfSvg({ color }, kind, colour) {
  const c = color[colour];
  const { rings } = TAILS[kind];
  const band = 'M-48 16Q0 40 50 14', end = 'M-40 24Q-60 40-57 63';
  const ring = d => (rings ? line(d, c.light, 13, 'stroke-dasharray="8 13" style="stroke-linecap:butt" transform="translate(-1 -1.5)"') : '');
  return rope(end, 19, c) + ring(end) + (rings ? line('M-58 54Q-58 59-57 63', '#fff', 13) : '') + rope(band, 21, c) + ring(band);
}
