// Pure geometry of Olga's neck and of the way a lump takes through her.
// All numbers are in Olga's own units: 0,0 is the middle of her body.

export const lerp = (a, b, k) => a + (b - a) * k;
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const point = (x, y) => ({ x, y });
const between = (a, b, k) => point(lerp(a.x, b.x, k), lerp(a.y, b.y, k));

export const BEAK = point(120, 7); // from the end of the neck to the tip of the beak
export const NECK_FROM = 0.3; // below this u a lump is a bump in the belly
export const BOW_AT = 0.58; // how far up the neck the bow tie sits
export const BOW_U = NECK_FROM + (1 - NECK_FROM) * BOW_AT;
export const PLACES = [point(-185, 5), point(0, 100), point(185, 5)];

// Four points of a cubic curve per pose. These keep every bend wider than the neck, also halfway between two poses.
const UP = {
  wide: [point(105, -110), point(300, -235), point(60, -340), point(235, -455)],
  tall: [point(105, -115), point(300, -290), point(-30, -410), point(150, -560)],
};
export const up = portrait => (portrait ? UP.tall : UP.wide);
export const hide = portrait => [up(portrait)[0], point(150, -165), point(185, -190), point(220, -210)];

// Stretches until the beak touches the target, as far as she can.
export function reach(portrait, target) {
  const p0 = up(portrait)[0];
  const p3 = point(Math.max(200, target.x - BEAK.x), Math.min(-190, target.y - BEAK.y));
  return [p0, point(p0.x + 70, p0.y - 35), point(p3.x - 70, p3.y + 35), p3];
}
export const blend = (a, b, k) => a.map((p, i) => between(p, b[i], k));

const cubic = ([a, b, c, d], t) => {
  const s = 1 - t;
  const w = [s * s * s, 3 * s * s * t, 3 * s * t * t, t * t * t];
  return point(w[0] * a.x + w[1] * b.x + w[2] * c.x + w[3] * d.x, w[0] * a.y + w[1] * b.y + w[2] * c.y + w[3] * d.y);
};

// The curve measured out: at(f) is the point a fraction f of the way up, with its sideways direction.
export function measure(points, steps = 48) {
  const pts = Array.from({ length: steps + 1 }, (_, i) => cubic(points, i / steps));
  const sums = [0];
  for (let i = 1; i <= steps; i++) sums.push(sums[i - 1] + distance(pts[i], pts[i - 1]));
  const length = sums[steps];
  const at = f => {
    const s = clamp(f, 0, 1) * length;
    let i = 1;
    while (i < steps && sums[i] < s) i++;
    const span = sums[i] - sums[i - 1] || 1;
    const p = between(pts[i - 1], pts[i], (s - sums[i - 1]) / span);
    const before = pts[Math.max(0, i - 2)], after = pts[Math.min(steps, i + 1)];
    const long = distance(before, after) || 1;
    return { ...p, nx: -(after.y - before.y) / long, ny: (after.x - before.x) / long };
  };
  return { length, at };
}

// Where a lump from `place` is at u: a curve through the belly up to .3, then the neck.
export function trackPoint(neck, p0, place, u) {
  if (u >= NECK_FROM) return neck.at((u - NECK_FROM) / (1 - NECK_FROM));
  const t = Math.max(0, u) / NECK_FROM, s = 1 - t;
  const bend = point(p0.x - 10, 40);
  return point(s * s * place.x + 2 * s * t * bend.x + t * t * p0.x, s * s * place.y + 2 * s * t * bend.y + t * t * p0.y);
}

// The u nearest to a point, looking only a little way up and down from where the lump is now.
export function nearestU(track, p, from) {
  let best = from, bestD = Infinity;
  for (let u = Math.max(0, from - 0.35); u <= Math.min(1, from + 0.35); u += 0.02) {
    const d = distance(track(u), p);
    if (d < bestD) { bestD = d; best = u; }
  }
  return best;
}
