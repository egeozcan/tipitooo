// Geometry for drawing: smooth lines, and tubes that taper. All of it returns path data.
const f = n => n.toFixed(1);

// A smooth line through the middles of its points.
export function flow(pts, start = 'M') {
  let d = `${start}${f(pts[0].x)} ${f(pts[0].y)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    d += `Q${f(a.x)} ${f(a.y)} ${f((a.x + b.x) / 2)} ${f((a.y + b.y) / 2)}`;
  }
  const end = pts[pts.length - 1];
  return `${d}L${f(end.x)} ${f(end.y)}`;
}

// Catmull-Rom: n points per piece, going exactly through the given ones.
export function spline(knots, n = 8) {
  const p = knots.map(k => (Array.isArray(k) ? { x: k[0], y: k[1], w: k[2] } : k));
  const out = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
    for (let j = 0; j < n; j++) {
      const t = j / n;
      const at = key => 0.5 * (2 * b[key] + (c[key] - a[key]) * t + (2 * a[key] - 5 * b[key] + 4 * c[key] - d[key]) * t * t + (3 * b[key] - a[key] - 3 * c[key] + d[key]) * t ** 3);
      out.push(b.w === undefined ? { x: at('x'), y: at('y') } : { x: at('x'), y: at('y'), w: at('w') });
    }
  }
  out.push(p[p.length - 1]);
  return out;
}

function normals(pts) {
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const L = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { x: -(b.y - a.y) / L, y: (b.x - a.x) / L };
  });
}

// The line moved sideways by `by` (a number, or a function of the point's index).
export function beside(pts, by) {
  const n = normals(pts);
  return pts.map((p, i) => {
    const d = typeof by === 'function' ? by(i) : by;
    return { x: p.x + n[i].x * d, y: p.y + n[i].y * d };
  });
}

// A tube with round ends along a line; `width(t)` for t = 0..1, or each point's own `w`.
export function tube(pts, width) {
  const last = pts.length - 1;
  const half = i => (width ? width(i / last) : pts[i].w) / 2;
  const left = beside(pts, i => half(i)), right = beside(pts, i => -half(i)).reverse();
  const cap = (r, to) => `A${f(r)} ${f(r)} 0 0 0 ${f(to.x)} ${f(to.y)}`;
  return `${flow(left)}${cap(half(last), right[0])}${flow(right, 'L')}${cap(half(0), left[0])}Z`;
}

export const path = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
export const line = (d, stroke, width, more = '') =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
export const dot = (x, y, r, fill, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
export const oval = (x, y, rx, ry, fill, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
export const at = (x, y, markup, more = '') => `<g transform="translate(${x} ${y})${more ? ` ${more}` : ''}">${markup}</g>`;

// A shape with a shade plane on its lower right: the outline in shade, and on top the same outline
// a little smaller, touching it on the upper left. Works for round, fairly plump shapes w x h
// around (cx, cy).
export function lit(d, tone, { w, h, cx = 0, cy = 0, k = 0.9 }) {
  const dx = cx * (1 - k) - ((1 - k) * w) / 2, dy = cy * (1 - k) - ((1 - k) * h) / 2;
  return path(d, tone.shade) + path(d, tone.base, `transform="translate(${f(dx)} ${f(dy)}) scale(${k})"`);
}

// Spiral eyes for whoever has been spun too much.
export function dizzyEyes(x, y, gap, r, ink, white = '') {
  const swirl = Array.from({ length: 22 }, (_, i) => {
    const a = i * 0.62, q = r * (0.12 + (0.95 * i) / 21);
    return { x: Math.cos(a) * q, y: Math.sin(a) * q };
  });
  const one = cx => at(cx, y, (white ? dot(0, 0, f(r * 1.25), white) : '') + line(flow(swirl), ink, f(r * 0.26)));
  return one(x - gap / 2) + one(x + gap / 2);
}
