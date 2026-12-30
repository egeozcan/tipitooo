// From scribble to somebody. Pure functions: lines in, a body with places for eyes and feet out.
// A line is { p: [[x, y], ...] }, a ball is { p: [[x, y]], r }.
import { box, clamp, dist, insidePolygon, length, nearest, resample, smooth } from './geometry.js';

const FAT = 62;
const MOST_POINTS = 240;
const EYE = 31;
export const FEET = { long: 'bird', tall: 'sock', round: 'flipper', tiny: 'spring' };

const isBall = s => s.p.length === 1;
const move = (s, dx, dy) => ({ ...s, p: s.p.map(p => [p[0] + dx, p[1] + dy]) });
const map = (s, fn, k = 1) => ({ ...s, p: s.p.map(fn), ...(s.r ? { r: s.r * k } : {}) });

// Is this piece surrounded by that line? A smile in a ring stays a smile.
function within(s, ring) {
  if (isBall(ring) || ring === s) return false;
  const a = box(s.p), b = box(ring.p);
  if (a.w === b.w && a.h === b.h) return false; // the same line twice: neither lies inside the other
  if (a.x0 < b.x0 || a.x1 > b.x1 || a.y0 < b.y0 || a.y1 > b.y1) return false;
  return insidePolygon([a.cx, a.cy], ring.p) && dist(ring.p[0], ring.p.at(-1)) < Math.max(b.w, b.h) * 0.55;
}

// Pieces slide together until they touch. Returns them in the order they were drawn.
function assemble(raw) {
  const lines = raw.filter(s => !isBall(s));
  const home = new Map(raw.map(s => [s, lines.filter(l => within(s, l)).sort((a, b) => box(a.p).w - box(b.p).w)[0]]));
  // The longest line stays where it is, and everything else comes to it. Not one inside a ring: that stays with its ring.
  const outer = lines.filter(s => !home.get(s));
  const main = outer.length ? outer.reduce((a, s) => (length(s.p) > length(a.p) ? s : a)) : raw[0];
  const moved = new Map([[main, [0, 0]]]);
  const body = [main];
  const waiting = raw.filter(s => s !== main && !home.get(s));
  const reach = s => (isBall(s) ? s.r * 0.8 : 25);
  while (waiting.length) {
    const placed = body.map(b => ({ b, ps: b.p.map(p => [p[0] + moved.get(b)[0], p[1] + moved.get(b)[1]]) }));
    let best = null;
    for (const s of waiting) for (const { b, ps } of placed) {
      const n = nearest(s.p, ps);
      if (!best || n.d < best.n.d) best = { s, b, n };
    }
    const touch = reach(best.s) + reach(best.b), k = best.n.d > touch ? (best.n.d - touch) / best.n.d : 0;
    moved.set(best.s, [(best.n.b[0] - best.n.a[0]) * k, (best.n.b[1] - best.n.a[1]) * k]);
    body.push(best.s);
    waiting.splice(waiting.indexOf(best.s), 1);
  }
  const offsets = raw.map(s => {
    let ring = s;
    for (let i = 0; i < 9 && !moved.has(ring); i++) ring = home.get(ring);
    return moved.get(ring) || [0, 0];
  });
  return { offsets, home: raw.map(s => home.get(s)), main };
}

// Small circles in the upper part of a ring are eyes, with or without a dot in them. A mouth or a nose lies lower.
function eyesIn(raw, home) {
  const small = raw.map((s, i) => {
    if (!home[i] || isBall(s)) return null;
    const b = box(s.p), R = box(home[i].p), big = Math.max(b.w, b.h);
    const round = Math.min(b.w, b.h) > big * 0.45 && length(s.p) > big * 2.1;
    return round && big < Math.min(R.w * 0.5, Math.max(110, R.w / 3)) && b.cy < R.cy + R.h * 0.08 ? { s, b, band: R.h * 0.18 } : null;
  }).filter(Boolean);
  if (!small.length) {
    // Two dots at one height are the eyes, and what lies below them is a nose or a button.
    const balls = raw.map((s, i) => ({ s, ring: home[i] })).filter(e => e.ring && isBall(e.s)), y = e => e.s.p[0][1];
    const first = balls.reduce((a, e) => (!a || y(e) < y(a) ? e : a), null);
    const level = balls.filter(e => y(e) < y(first) + box(first.ring.p).h * 0.18);
    return { eyes: (level.length > 1 ? level : balls).slice(0, 3).map(e => e.s), pupils: [] };
  }
  const top = Math.min(...small.map(e => e.b.cy)), rings = small.filter(e => e.b.cy < top + e.band);
  const pupils = raw.filter(s => rings.some(e => e.s !== s && within(s, e.s)));
  const dots = raw.filter((s, i) => home[i] && isBall(s) && !pupils.includes(s) && Math.abs(s.p[0][1] - top) < rings[0].band);
  return { eyes: [...rings.map(e => e.s), ...dots].slice(0, 3), pupils };
}

// The room inside a closed line that is no scribble: its middle, and how wide it is there. Null if there is none.
function roomIn(s, w) {
  if (isBall(s)) return null;
  const b = box(s.p), n = s.p.length;
  if (dist(s.p[0], s.p.at(-1)) > Math.max(b.w, b.h) * 0.4 || length(s.p) > 2.4 * (b.w + b.h)) return null;
  const at = [0, 1].map(i => s.p.reduce((sum, p) => sum + p[i], 0) / n), wide = 2 * Math.min(...s.p.map(p => dist(p, at)));
  return insidePolygon(at, s.p) && wide - w > 6 ? { at, wide: wide + w } : null;
}

// How often the lines run over each other.
export function crowded(strokes, w) {
  const cell = 12, seen = new Set(), r = w / 2;
  let ink = 0;
  for (const s of strokes) {
    ink += length(s.p) * w + (Math.PI * w * w) / 4;
    for (const [px, py] of s.p) {
      for (let x = Math.floor((px - r) / cell); x * cell <= px + r; x++) {
        for (let y = Math.floor((py - r) / cell); y * cell <= py + r; y++) {
          if (Math.hypot(x * cell + 6 - px, y * cell + 6 - py) <= r) seen.add(x * 9973 + y);
        }
      }
    }
  }
  return ink / (seen.size * cell * cell || 1);
}

function findHips(all, b, count, w) {
  let hips = [];
  if (b.w < FAT * 1.6 || all.length === 1) {
    const low = all.reduce((a, p) => (p[1] > a[1] ? p : a));
    return [[low[0] - w * 0.22, low[1], -1], [low[0] + w * 0.22, low[1], 1]];
  }
  for (let i = 0; i < count; i++) {
    const a = b.x0 + (b.w * i) / count, z = b.x0 + (b.w * (i + 1)) / count, mid = (a + z) / 2;
    const here = all.filter(p => p[0] >= a - 1 && p[0] <= z + 1);
    if (!here.length) continue;
    const worth = p => p[1] - Math.abs(p[0] - mid) * 0.15;
    const low = here.reduce((q, p) => (worth(p) > worth(q) ? p : q));
    const last = hips.at(-1);
    if (!last || low[0] - last[0] >= 70) hips.push([low[0], low[1], 0]);
    else if (low[1] > last[1] + 40) hips[hips.length - 1] = [low[0], low[1], 0];
  }
  // No leg from the top of an arch when both neighbours start lower.
  hips = hips.filter((h, i) => !(i && i < hips.length - 1 && hips[i - 1][1] - h[1] > 60 && hips[i + 1][1] - h[1] > 60));
  if (hips.length < 2) {
    const h = hips[0];
    hips = [[h[0] - w * 0.3, h[1], -1], [h[0] + w * 0.3, h[1], 1]];
  }
  return hips;
}

// field: [x0, x1, y0, y1], from the eyes to the feet.
export function build(raw, field) {
  raw = raw.map(s => {
    const b = box(s.p);
    // Tiny squiggles next to other pieces count as dots: small hands draw eyes like that.
    return s.r || s.p.length < 2 || (raw.length > 1 && Math.max(b.w, b.h) < 46) ? { p: [[b.cx, b.cy]], r: s.r || Math.max(EYE, Math.max(b.w, b.h) / 2 + 22) } : { p: s.p };
  });
  const total = raw.reduce((n, s) => n + length(s.p), 0), step = Math.max(14, total / MOST_POINTS);
  raw = raw.map(s => (isBall(s) ? s : { p: smooth(resample(s.p, step)) }));
  const { offsets, home, main: longest } = assemble(raw);
  const { eyes, pupils } = eyesIn(raw, home);
  let pieces = raw.map((s, i) => ({ ...move(s, ...offsets[i]), inner: !!home[i], main: s === longest, eye: eyes.includes(s), pupil: pupils.includes(s) }));
  const bodyOf = () => pieces.filter(s => !s.inner);
  const points = () => bodyOf().flatMap(s => s.p);
  const beads = bodyOf().every(isBall);
  const edge = beads ? 2 * Math.max(...bodyOf().map(s => s.r)) : FAT;

  const b0 = box(points()), m = Math.max(b0.w, b0.h);
  let k = 1;
  if (!beads && m < 130) k = 130 / Math.max(m, 24);
  k = Math.min(k, (600 - edge) / (b0.w || 1), (330 - edge) / (b0.h || 1));
  const centre = [b0.cx, b0.cy];
  pieces = pieces.map(s => map(s, p => [centre[0] + (p[0] - centre[0]) * k, centre[1] + (p[1] - centre[1]) * k], isBall(s) && !s.inner && beads ? 1 : k));

  let b = box(points());
  const outer = { w: b.w + edge, h: b.h + edge };
  const tiny = beads ? bodyOf().length === 1 : m <= 130;
  const kind = tiny ? 'tiny' : outer.w > 1.4 * outer.h ? 'long' : outer.h > 1.4 * outer.w ? 'tall' : 'round';
  const lines = bodyOf().filter(s => !isBall(s));
  const over = lines.length ? crowded(lines, FAT) : 0;
  const wool = over > 2.1 && !tiny;
  let w = bodyOf().length > 2 && !beads ? 44 : FAT;
  if (!wool && over > 1.2) w = clamp((w * 1.2) / over, Math.min(w, 37), w);
  // A figure made smaller gets thinner lines too, or its face fills up.
  if (!beads && !wool && (bodyOf().length > 2 || pieces.some(s => s.inner))) w = Math.min(w, Math.max(24, 56 * k));
  if (beads) w = 2 * Math.min(...bodyOf().map(s => s.r));

  const legs = clamp(112 - b.w * 0.05 - b.h * 0.08, 62, 100);
  const count = kind === 'long' ? clamp(Math.round(outer.w / 135), 3, 5) : 2;
  let hips = findHips(points(), b, count, w);
  const low = Math.max(...bodyOf().map(s => box(s.p).y1 + (isBall(s) ? s.r : w / 2)));
  const ground = low + legs;

  // The face: on the eyes she drew inside a ring if there are any, else up where a frog has its eyes.
  // A circle becomes an eye of its own size.
  const marks = pieces.filter(s => s.inner && !s.eye && !s.pupil);
  const eyed = pieces.filter(s => s.eye), rings = raw.filter((s, i) => eyes.includes(s)).map(s => home[raw.indexOf(s)]);
  const hole = Math.min(...rings.map(s => box(s.p).w * k - w)); // the room inside the head
  const dot = eyed.length ? clamp(hole * 0.29, 19, EYE) : EYE;
  const spots = eyed.map(s => { const e = box(s.p); return [e.cx, e.cy, isBall(s) ? dot : clamp(Math.max(e.w, e.h) / 2, Math.min(26, dot), 48)]; }).sort((p, q) => p[0] - q[0]);
  for (let i = 1; i < spots.length; i++) {
    const g = spots[i][2] + spots[i - 1][2] + 2 - (spots[i][0] - spots[i - 1][0]);
    if (g > 0 && Math.abs(spots[i][1] - spots[i - 1][1]) < 60) { spots[i - 1][0] -= g / 2; spots[i][0] += g / 2; }
  }
  const several = bodyOf().length > 1 && !beads, main = pieces.find(s => s.main);
  const from = bodyOf().length > 2 && !beads ? main.p : points();
  const hb = box(from), H = Math.max(hb.h, 170), W = Math.max(hb.w, 170);
  const ends = bodyOf().flatMap(s => [s.p[0], s.p.at(-1)]);
  const ring = ends.length === 2 && dist(...ends) < 90;
  // One line has its head at an end, a little towards the front; a figure of several has it in the middle.
  const worth = p => (hb.y1 - p[1]) / H + (several ? -0.6 * Math.abs(p[0] - hb.cx) / W : (ring || beads ? 0 : 0.3 * Math.max(0, 1 - Math.min(...ends.map(q => dist(p, q))) / 70)) + (0.3 * (p[0] - hb.cx)) / W);
  let head = from.reduce((a, p) => (worth(p) > worth(a) ? p : a));
  if (wool) {
    const q = [b.cx, b.y0 + b.h * 0.33];
    head = from.reduce((a, p) => (dist(p, q) < dist(a, q) ? p : a));
  }
  // A figure with an empty ring on top, or as its largest piece, has its eyes in there: a person, a sun, a house.
  let room = null;
  if (several && !wool && !tiny && !spots.length) {
    const highest = lines.reduce((a, s) => (box(s.p).y0 < box(a.p).y0 ? s : a), main);
    const face = [highest, main].map(s => roomIn(s, w)).find(Boolean);
    if (face) {
      const below = marks.some(s => dist([box(s.p).cx, box(s.p).cy], face.at) < face.wide / 2); // a mouth or a door below them
      head = [face.at[0], face.at[1] - face.wide * (below ? 0.2 : 0.06)];
      room = clamp(face.wide * (below ? 0.16 : 0.2), 16, 40);
    }
  }

  // Into the field, then everything relative to the feet.
  const top = Math.min(b.y0 - edge / 2, ...(spots.length ? spots.map(p => p[1] - p[2] * 1.5) : [head[1] - 62 - EYE]));
  const side = Math.max(edge / 2, 46) + 10;
  const [fx0, fx1, fy0, fy1] = field;
  const x = clamp(b.cx, fx0 + b.w / 2 + side, fx1 - b.w / 2 - side), y = Math.min(fy1, Math.max(ground, fy0 + ground - top)); // feet on the sand come first
  const put = p => [p[0] - b.cx, p[1] - ground];
  const data = {
    kind, wool, w, thin: Math.min(28, w * 0.5), feet: FEET[kind], legs,
    body: bodyOf().map(s => ({ p: s.p.map(put), ...(s.r ? { r: s.r } : {}) })),
    marks: marks.map(s => ({ p: s.p.map(put), ...(s.r ? { r: 14 } : {}) })),
    dots: spots.map(p => [...put(p), p[2]]), // x, y and size of the eyes she drew
    head: put(head),
    ...(room ? { room } : {}), // the size of eyes that sit inside a ring
    hips: hips.map(h => [...put(h), h[2]]),
    box: { w: b.w + edge, h: low - top },
  };
  // Where a point of the finished body lies in the sand now, so that eyes can be put on the drawing itself.
  const toSand = ([px, py]) => [centre[0] + (px + b.cx - centre[0]) / k, centre[1] + (py + ground - centre[1]) / k];
  return { data, place: { x, y }, toSand, k, offsets };
}

// A line that becomes a leg: as long as the line itself, with its waves kept.
export const LEG = { least: 80, most: 200 };
export function legShape(stroke) {
  if (stroke.p.length < 2) return { len: LEG.least, waves: [0, 0], ball: true };
  const p = resample(stroke.p, Math.max(8, length(stroke.p) / 60)), b = box(p);
  // The main axis, by how the points spread.
  let mx = 0, my = 0, xx = 0, xy = 0, yy = 0;
  for (const q of p) { mx += q[0] / p.length; my += q[1] / p.length; }
  for (const q of p) { xx += (q[0] - mx) ** 2; xy += (q[0] - mx) * (q[1] - my); yy += (q[1] - my) ** 2; }
  const a = Math.atan2(2 * xy, xx - yy) / 2;
  const down = Math.sin(a) >= 0 ? 1 : -1;
  const side = q => (-(q[0] - mx) * Math.sin(a) + (q[1] - my) * Math.cos(a)) * -down;
  if (p[0][1] > p.at(-1)[1]) p.reverse();
  let waves = smooth(p.map((q, i) => [i, side(q)])).map(q => q[1]);
  const mid = (Math.max(...waves) + Math.min(...waves)) / 2;
  waves = waves.map(v => v - mid);
  const most = Math.max(...waves.map(Math.abs), 1), k = Math.min(1, 26 / most);
  return { len: clamp(length(stroke.p), LEG.least, LEG.most), waves: waves.map(v => v * k), at: b.cx };
}
