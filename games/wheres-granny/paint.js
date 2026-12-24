// Small drawing helpers in the house style: a base shape, a darker plane on its lower right,
// a lighter plane on its upper left.

let count = 0;
export const newId = () => `wheres-granny-${++count}`;

export const path = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
export const line = (d, stroke, width, more = '') =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
export const oval = (x, y, rx, ry, fill, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
export const dot = (x, y, r, fill, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
export const group = (cls, markup, more = '') => `<g class="${cls}" ${more}>${markup}</g>`;
export const put = (x, y, markup, { rot = 0, scale = 1, flip = 1 } = {}) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale * flip} ${scale})">${markup}</g>`;

// An outline with its shade and light planes cut to it. The planes may spill over the edge.
export function lit(d, tone, { shade = '', light = '', over = '' } = {}) {
  const id = newId();
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>${path(d, tone.base)}<g clip-path="url(#${id})">` +
    `${shade && path(shade, tone.shade)}${light && path(light, tone.light)}${over}</g>`;
}

// The same for big shapes, whose planes follow the outline exactly: clipping them would be slow on an old tablet.
export const planes = (d, tone, { shade, light }) => path(d, tone.base) + path(shade, tone.shade) + path(light, tone.light);

export const toneOf = (kit, base, dark = 0.2, bright = 0.35) =>
  ({ base, shade: kit.mix(base, kit.color.ink.base, dark), light: kit.mix(base, '#ffffff', bright) });

// Three blades of grass growing from 0,0.
export const tuft = (fill, s = 1) =>
  path('M-9 0C-12-10-18-16-24-19C-14-20-6-14-3-6C-4-18-3-28 2-35C6-26 6-14 4-6C8-14 14-18 22-18C15-14 11-8 9 0Z', fill, `transform="scale(${s})"`);

export const flowerHead = (petal, heart, r = 34, n = 6) =>
  Array.from({ length: n }, (_, i) => oval(0, -r * 0.62, r * 0.31, r * 0.4, petal, `transform="rotate(${(i * 360) / n})"`)).join('') + dot(0, 0, r * 0.32, heart);

const written = new WeakMap();
// setAttribute, but only when the value really changed: most dials rest most of the time.
export function write(el, name, value) {
  let seen = written.get(el);
  if (!seen) written.set(el, (seen = {}));
  if (seen[name] === value) return;
  seen[name] = value;
  el.setAttribute(name, value);
}
export const show = (el, on) => write(el, 'display', on ? 'inline' : 'none');
export const move = (el, x, y, rot = 0, sx = 1, sy = sx) =>
  write(el, 'transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);

export const lerp = (a, b, k) => a + (b - a) * k;
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
