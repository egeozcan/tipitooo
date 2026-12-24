// Small helpers for writing SVG by hand.

const f = v => Number(v.toFixed(1));

export const path = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
export const line = (d, stroke, width, more = '') =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
export const oval = (x, y, rx, ry, fill, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
export const dot = (x, y, r, fill, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
export const part = (cls, inner, more = '') => `<g class="${cls}" ${more}>${inner}</g>`;
export const at = (x, y, inner, more = '') => `<g transform="translate(${x} ${y}) ${more}">${inner}</g>`;

let ids = 0;
export const newId = () => `puffer-seesaw-${++ids}`;

// The house look: a base colour, a darker plane at the lower right and a lighter one at the upper left, both cut to the shape.
export function lit(d, { base, shade, light }, planes, over = '') {
  const id = newId();
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>${path(d, base)}<g clip-path="url(#${id})">${
    planes.shade ? path(planes.shade, shade) : ''}${planes.light ? path(planes.light, light) : ''}${over}</g>`;
}

export const bezier = (a, b, c, d) => t => {
  const u = 1 - t;
  const mix = k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k];
  return [mix(0), mix(1)];
};

// The outline of a soft tube along a curve, `from` wide at the start and `to` wide at its round tip.
export function tube(curve, from, to, steps = 12) {
  const left = [];
  const right = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const [x, y] = curve(t);
    const [ax, ay] = curve(Math.max(0, t - 0.02));
    const [bx, by] = curve(Math.min(1, t + 0.02));
    const len = Math.hypot(bx - ax, by - ay) || 1;
    const r = (from + (to - from) * t) / 2;
    const nx = (-(by - ay) / len) * r;
    const ny = ((bx - ax) / len) * r;
    left.push([x + nx, y + ny]);
    right.push([x - nx, y - ny]);
  }
  const smooth = pts => pts.slice(1).map((p, i) => {
    const q = pts[i];
    return `Q${f(q[0])} ${f(q[1])} ${f((p[0] + q[0]) / 2)} ${f((p[1] + q[1]) / 2)}`;
  }).join('') + `L${pts.at(-1).map(f).join(' ')}`;
  const cap = f(to / 2);
  return `M${left[0].map(f).join(' ')}${smooth(left)}A${cap} ${cap} 0 0 0 ${right.at(-1).map(f).join(' ')}${smooth([...right].reverse())}A${f(from / 2)} ${f(from / 2)} 0 0 0 ${left[0].map(f).join(' ')}Z`;
}
