// Small geometry helpers shared by the drawings.

// A shade plane on the lower right and a light plane on the upper left, both cut from the outline itself.
// clip: id of a clipPath holding the same outline.
export function relief(d, clip, { dx = 12, dy = 10, shade = 0.16, light = 0.45, tint = '#2B2350' } = {}) {
  const inverse = `M-900-900H900V900H-900Z${d}`;
  return `<g clip-path="url(#${clip})" pointer-events="none">` +
    `<path transform="translate(${-dx} ${-dy})" fill-rule="evenodd" d="${inverse}" fill="${tint}" opacity="${shade}"/>` +
    `<path transform="translate(${dx * 0.6} ${dy * 0.6})" fill-rule="evenodd" d="${inverse}" fill="#fff" opacity="${light}"/></g>`;
}

const xy = p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;

// A soft line through the points' midpoints, as path data.
export function smoothPath(points) {
  if (points.length < 3) return `M${points.map(xy).join('L')}`;
  let d = `M${xy(points[0])}`;
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i], q = points[i + 1];
    d += `Q${xy(p)} ${xy(i === points.length - 2 ? q : { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 })}`;
  }
  return d;
}

// Points along the same soft line, for things that ride on it.
export function softPoints(points, per = 5) {
  const out = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    const from = i === 1 ? points[0] : lerpPoint(points[i - 1], points[i], 0.5);
    const to = i === points.length - 2 ? points[i + 1] : lerpPoint(points[i], points[i + 1], 0.5);
    for (let j = 1; j <= per; j++) out.push(lerpPoint(lerpPoint(from, points[i], j / per), lerpPoint(points[i], to, j / per), j / per));
  }
  return out;
}

// How far p is from the straight line between a and b.
export function toSegment(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const k = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return Math.hypot(p.x - a.x - dx * k, p.y - a.y - dy * k);
}

// Finds position and direction (degrees) at a distance along a polyline.
export function walker(points) {
  const legs = [];
  let length = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i];
    const size = Math.hypot(b.x - a.x, b.y - a.y);
    legs.push({ a, b, size, start: length });
    length += size;
  }
  const at = distance => {
    const leg = legs.find(l => distance <= l.start + l.size) || legs[legs.length - 1];
    const k = leg.size ? (distance - leg.start) / leg.size : 0;
    return {
      x: leg.a.x + (leg.b.x - leg.a.x) * k,
      y: leg.a.y + (leg.b.y - leg.a.y) * k,
      turn: (Math.atan2(leg.b.y - leg.a.y, leg.b.x - leg.a.x) * 180) / Math.PI,
    };
  };
  return { length, at };
}

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const lerpPoint = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// A sheet of paint with a runny front. axis 'x': covers everything right of `edge`; axis 'y': everything above it.
// The front runs along the other axis from lo to hi.
export function paintFront({ edge, lo, hi, axis = 'x', wobble = 1, phase = 0 }) {
  const front = Array.from({ length: 13 }, (_, i) => {
    const along = lerp(lo, hi, i / 12);
    const across = edge + wobble * (12 * Math.sin(along / 27 + phase) + 6 * Math.sin(along / 11 - phase * 1.7));
    return axis === 'x' ? { x: across, y: along } : { x: along, y: across };
  });
  const line = smoothPath(front);
  const far = axis === 'x' ? `L400 ${hi}V${lo}Z` : `V-900H${lo}Z`;
  return { cover: line + far, line };
}
