// Lines as lists of [x, y].
export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const r1 = n => Math.round(n * 10) / 10;
export const plot = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
export const shift = (ps, dx, dy) => ps.map(p => [p[0] + dx, p[1] + dy]);

export function box(ps) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const [x, y] of ps) {
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  return { x0, x1, y0, y1, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
}

export function length(ps) {
  let s = 0;
  for (let i = 1; i < ps.length; i++) s += dist(ps[i], ps[i - 1]);
  return s;
}

export function resample(ps, step) {
  const out = [ps[0]];
  let last = ps[0], i = 1;
  while (i < ps.length) {
    const d = dist(last, ps[i]);
    if (d >= step) {
      const k = step / d;
      last = [lerp(last[0], ps[i][0], k), lerp(last[1], ps[i][1], k)];
      out.push(last);
    } else i++;
  }
  if (out.length < 2 || dist(out.at(-1), ps.at(-1)) > step * 0.3) out.push(ps.at(-1));
  return out;
}

export function smooth(ps, times = 2) {
  for (; times > 0; times--) {
    ps = ps.map((p, i) => (i && i < ps.length - 1
      ? [(ps[i - 1][0] + 2 * p[0] + ps[i + 1][0]) / 4, (ps[i - 1][1] + 2 * p[1] + ps[i + 1][1]) / 4]
      : p));
  }
  return ps;
}

export function path(ps) {
  const [x, y] = ps[0];
  if (ps.length < 2) return `M${r1(x)} ${r1(y)}h.1`;
  let d = `M${r1(x)} ${r1(y)}`;
  for (let i = 1; i < ps.length - 1; i++) {
    const p = ps[i], q = ps[i + 1];
    d += `Q${r1(p[0])} ${r1(p[1])} ${r1((p[0] + q[0]) / 2)} ${r1((p[1] + q[1]) / 2)}`;
  }
  return `${d}L${r1(ps.at(-1)[0])} ${r1(ps.at(-1)[1])}`;
}

export function nearest(as, bs) {
  let best = { d: Infinity, a: as[0], b: bs[0] };
  for (const a of as) for (const b of bs) {
    const d = dist(a, b);
    if (d < best.d) best = { d, a, b };
  }
  return best;
}

export function insidePolygon([x, y], ps) {
  let odd = false;
  for (let i = 0, j = ps.length - 1; i < ps.length; j = i++) {
    const a = ps[i], b = ps[j];
    if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) odd = !odd;
  }
  return odd;
}

// A curve through every point (Catmull-Rom).
export function through(pts, n = 9) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p = pts[Math.max(0, i - 1)], a = pts[i], b = pts[i + 1], q = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 0; j < n; j++) {
      const t = j / n;
      out.push([0, 1].map(k => 0.5 * (2 * a[k] + (b[k] - p[k]) * t + (2 * p[k] - 5 * a[k] + 4 * b[k] - q[k]) * t * t + (3 * a[k] - p[k] - 3 * b[k] + q[k]) * t ** 3)));
    }
  }
  out.push(pts.at(-1));
  return out;
}
