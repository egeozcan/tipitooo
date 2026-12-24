// The cut-paper look in a few helpers: every shape gets its shade on the lower right
// and its light on the upper left, so all the art agrees on where the sun is.

const PREFIX = 'stretchy-weasel-';
let serial = 0;
export const uid = () => `${PREFIX}${++serial}`;

const n = v => Number(v.toFixed(1));

// One piece of paper: the shape in its shade, the same shape in its base colour moved towards
// the light, and an optional highlight, all inside the outline.
export function paper(d, tone, { dx = -6, dy = -8, light = '', lightness = 0.75, inside = '' } = {}) {
  const id = uid();
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${tone.shade}"/>` +
    `<g clip-path="url(#${id})"><path d="${d}" fill="${tone.base}" transform="translate(${dx} ${dy})"/>` +
    `${light && `<path d="${light}" fill="${tone.light}" opacity="${lightness}"/>`}${inside}</g>`;
}

export const oval = (cx, cy, rx, ry = rx) =>
  `M${n(cx - rx)} ${n(cy)}A${n(rx)} ${n(ry)} 0 1 1 ${n(cx + rx)} ${n(cy)}A${n(rx)} ${n(ry)} 0 1 1 ${n(cx - rx)} ${n(cy)}Z`;

export const box = (x, y, w, h, r) =>
  `M${n(x + r)} ${n(y)}h${n(w - 2 * r)}a${r} ${r} 0 0 1 ${r} ${r}v${n(h - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${r}h${n(-(w - 2 * r))}a${r} ${r} 0 0 1 ${-r} ${-r}v${n(-(h - 2 * r))}a${r} ${r} 0 0 1 ${r} ${-r}Z`;

// A smooth closed outline through a list of [x, y].
export function hull(points, tension = 1) {
  const at = i => points[(i + points.length) % points.length];
  let d = `M${n(points[0][0])} ${n(points[0][1])}`;
  points.forEach((p, i) => {
    const [a, b, c] = [at(i - 1), at(i + 1), at(i + 2)];
    const k = tension / 6;
    d += `C${n(p[0] + (b[0] - a[0]) * k)} ${n(p[1] + (b[1] - a[1]) * k)} ${n(b[0] - (c[0] - p[0]) * k)} ${n(b[1] - (c[1] - p[1]) * k)} ${n(b[0])} ${n(b[1])}`;
  });
  return `${d}Z`;
}

// The left half of a face or a body is the right half mirrored.
export const mirrored = half => [...half, ...[...half].reverse().filter(([x]) => x !== 0).map(([x, y]) => [-x, y])];

export const line = (d, stroke, width, more = '') =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
export const spot = (cx, cy, rx, ry, fill, more = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
export const part = (name, markup, { at, turn, scale, hidden } = {}) => {
  const move = [at && `translate(${at[0]} ${at[1]})`, turn && `rotate(${turn})`, scale && `scale(${scale})`].filter(Boolean).join(' ');
  return `<g class="${name}"${move ? ` transform="${move}"` : ''}${hidden ? ' display="none"' : ''}>${markup}</g>`;
};

export const show = (el, visible) => {
  if (visible) el?.removeAttribute('display');
  else el?.setAttribute('display', 'none');
};
