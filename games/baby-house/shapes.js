// Small helpers for drawing with cut paper.

let serial = 0;
const nextId = () => `baby-house-cut-${serial++}`;

// One paper shape: the shade colour, the same outline again moved towards the light,
// and whatever is drawn on it, clipped to its edge.
export function cut(d, { base, shade }, { dx = 6, dy = 7, inner = '' } = {}) {
  const id = nextId();
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${shade}"/>` +
    `<g clip-path="url(#${id})"><path d="${d}" fill="${base}" transform="translate(${-dx} ${-dy})"/>${inner}</g>`;
}

// Draws `inner` only where the outline is.
export function clipped(d, inner) {
  const id = nextId();
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
}

export const fill = (d, color, more = '') => `<path d="${d}" fill="${color}" ${more}/>`;

// Round ends, unless `more` says otherwise. d may be null for a line whose path is set later.
export const line = (d, color, width, more = '') =>
  `<path ${d === null ? '' : `d="${d}"`} fill="none" stroke="${color}" stroke-width="${width}" ${more.includes('stroke-linecap') ? '' : 'stroke-linecap="round"'} stroke-linejoin="round" ${more}/>`;

export const at = (x, y, markup, { scale = 1, rot = 0, sx = scale, sy = scale } = {}) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sx} ${sy})">${markup}</g>`;

// Many round dots in one path, so a wallpaper costs one element.
export const dots = (n, where, color, size) => line(each(n, i => `M${where(i).join(' ')}h.01`), color, size);

export const range = n => Array.from({ length: n }, (_, i) => i);

export const each = (n, fn) => range(n).map(fn).join('');

// A rectangle with round corners as path data.
export const box = (x, y, w, h, r = 8) =>
  `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
