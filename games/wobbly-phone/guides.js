// The lines the friends swim ahead, in logic space (u to the right, v down).
import { Stroke, STEP, readStroke } from './stroke.js';

const from = { u: 340, v: 400 };
const curve = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
const corners = list => list.map(([u, v]) => ({ u, v, corner: true }));

const wave = height => curve(90, k => ({ u: 340 + 695 * k, v: 400 - height(k) }));

function loops(centres, radii) {
  const line = corners([[340, 400], [400, 470]]);
  centres.forEach((c, i) => {
    const r = radii[i];
    line.push(...curve(Math.round(r / 2.2), k => {
      const f = 2 * Math.PI * k;
      return { u: c + 80 * k + r * Math.sin(f), v: 480 - r * (1 - Math.cos(f)) };
    }));
  });
  return [...line, ...corners([[940, 460], [1035, 400]])];
}

const LINES = {
  wave: {
    A: wave(k => 110 * Math.sin(3 * Math.PI * k)),
    B: wave(k => (60 + 120 * k) * Math.sin(4 * Math.PI * k)),
  },
  zigzag: {
    A: corners([[340, 400], [440, 260], [570, 540], [700, 260], [830, 540], [940, 300], [1035, 400]]),
    B: corners([[340, 400], [420, 310], [510, 500], [630, 230], [770, 580], [920, 220], [1035, 400]]),
  },
  loop: {
    A: loops([440, 680], [105, 105]),
    B: loops([480, 760], [150, 70]),
    C: loops([410, 580, 750], [75, 75, 75]),
  },
};
// The strokes of round 4, each as simple as it can be. On its sign the loop is painted bigger.
const SIGNS = {
  wave: LINES.wave.A,
  zigzag: corners([[340, 400], [460, 260], [630, 540], [800, 260], [950, 520], [1035, 400]]),
  loop: loops([600], [115]),
};
const backwards = line => line.map(p => ({ ...p, u: 1375 - p.u })).reverse();
LINES.wave.C = backwards(LINES.wave.B);
LINES.zigzag.C = backwards(LINES.zigzag.B);

export const VARIANTS = ['A', 'B', 'C'];

// A line you can walk along. `points` carry `at`, the distance from the start.
export function makeTrail(kind, points) {
  let at = 0;
  const pts = points.map((p, i) => {
    if (i) at += Math.hypot(p.u - points[i - 1].u, p.v - points[i - 1].v);
    return { ...p, at };
  });
  const length = at;
  const pointAt = d => {
    let i = 1;
    while (i < pts.length - 1 && pts[i].at < d) i++;
    const a = pts[i - 1], b = pts[i];
    const k = Math.max(0, Math.min(1, (d - a.at) / (b.at - a.at || 1)));
    return { u: a.u + (b.u - a.u) * k, v: a.v + (b.v - a.v) * k };
  };
  return { kind, points: pts, length, pointAt };
}

export function makeGuide(kind, variant = 'A', flipped = false) {
  const line = LINES[kind][variant];
  return makeTrail(kind, flipped ? line.map(p => ({ ...p, v: 800 - p.v })) : line);
}

export const signLine = kind => makeTrail(kind, kind === 'loop' ? loops([600], [185]) : SIGNS[kind]);

// The stroke on a sign, squeezed into the space left between the tip and a friend's lane.
export function strokeInto(kind, tip, lane) {
  const line = SIGNS[kind].map(p => {
    const k = (p.u - from.u) / 695;
    return { ...p, u: tip.u + (960 - tip.u) * k, v: p.v + (tip.v - 400) * (1 - k) + (lane - 400) * k };
  });
  return makeTrail(kind, line.map(p => ({ ...p, v: Math.max(60, Math.min(740, p.v)) })));
}

// The crests of a guide, found the same way as those of a child's line.
export function crestsOf(guide) {
  const stroke = new Stroke(guide.points[0]);
  for (let d = STEP; d < guide.length; d += STEP) stroke.add(guide.pointAt(d));
  return readStroke(stroke).turns;
}
