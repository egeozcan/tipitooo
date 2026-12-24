// Small tools for moving things by hand.

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const radians = degrees => (degrees * Math.PI) / 180;

// The turn from one angle to another, the short way round, in radians.
export const turnBetween = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

// Moves a value towards a target, equally fast at any frame rate. `rate` is per second.
export const ease = (value, target, rate, dt) => target + (value - target) * Math.exp((-rate * dt) / 1000);

export const unit = (from, to) => {
  const d = distance(from, to) || 1;
  return { x: (to.x - from.x) / d, y: (to.y - from.y) / d, d };
};

export const show = (el, on) => (on ? el?.removeAttribute('display') : el?.setAttribute('display', 'none'));

export const pose = (el, { x = 0, y = 0, rot = 0, skew = 0, sx = 1, sy = 1 }) => el?.setAttribute('transform',
  `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) skewX(${skew.toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);

export const nearest = (point, list, radius = Infinity) => {
  let best = null;
  let bestD = radius;
  for (const item of list) {
    const d = distance(point, item);
    if (d <= bestD) { best = item; bestD = d; }
  }
  return best;
};

export const farthest = (point, list) => list.reduce((a, b) => (distance(point, b) > distance(point, a) ? b : a));

// A smooth line through points, as path data (Catmull-Rom).
export function smoothPath(points) {
  if (points.length < 2) return '';
  const f = n => n.toFixed(1);
  let d = `M${f(points[0].x)} ${f(points[0].y)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, e] = [points[i - 1] || points[i], points[i], points[i + 1], points[i + 2] || points[i + 1]];
    d += `C${f(b.x + (c.x - a.x) / 6)} ${f(b.y + (c.y - a.y) / 6)} ${f(c.x - (e.x - b.x) / 6)} ${f(c.y - (e.y - b.y) / 6)} ${f(c.x)} ${f(c.y)}`;
  }
  return d;
}

export const lengthOf = points => points.reduce((sum, p, i) => (i ? sum + distance(p, points[i - 1]) : 0), 0);

// The point that lies `way` along a line of points.
export function along(points, way) {
  let left = way;
  for (let i = 1; i < points.length; i++) {
    const d = distance(points[i], points[i - 1]);
    if (left <= d) {
      const k = left / (d || 1);
      return { x: lerp(points[i - 1].x, points[i].x, k), y: lerp(points[i - 1].y, points[i].y, k) };
    }
    left -= d;
  }
  return points[points.length - 1];
}

export const middleOf = points => ({
  x: points.reduce((sum, p) => sum + p.x, 0) / points.length,
  y: points.reduce((sum, p) => sum + p.y, 0) / points.length,
});

// The closed, gently rounded ring that a hand-drawn loop was meant to be.
export function roundLoop(way, corners = 14) {
  const centre = middleOf(way);
  const spokes = way.map((p, i) => ({
    angle: Math.atan2(p.y - centre.y, p.x - centre.x),
    radius: distance(p, centre),
    length: distance(p, way[Math.max(0, i - 1)]) + 1, // where she dawdled there are more points, not more loop
  }));
  const average = weight => {
    const weights = spokes.map(weight);
    return spokes.reduce((sum, s, i) => sum + s.radius * weights[i], 0) / weights.reduce((a, b) => a + b);
  };
  const usual = average(s => s.length);
  const ring = Array.from({ length: corners }, (_, i) => {
    const angle = (i / corners) * 2 * Math.PI;
    const near = average(s => s.length * Math.exp(-((turnBetween(angle, s.angle) / 0.7) ** 2)) + 1e-6);
    const radius = Math.max(70, clamp(near, usual * 0.75, usual * 1.3));
    return { x: centre.x + radius * Math.cos(angle), y: centre.y + radius * Math.sin(angle) };
  });
  return [...ring, ring[0], ring[1]];
}
