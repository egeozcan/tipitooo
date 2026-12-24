// The child's line. It is kept twice: `points` as she drew it, and `clean` without its loops,
// because the dips around a loop would look just like waves.
export const STEP = 12; // units between two points

const SWING = 45;       // smaller changes of height are only a trembling hand
const LOOK_BACK = 1920; // how far behind the tip a crossing still closes a loop
const LOOP_MIN = 60;    // smaller loops are only kinks
const MANY = 800;       // from here on the older half is thinned out

const dist = (a, b) => Math.hypot(a.u - b.u, a.v - b.v);

export class Stroke {
  constructor(start) {
    const first = { u: start.u, v: start.v, at: 0 };
    this.points = [first];
    this.clean = [first];
    this.loops = [];
    this.length = 0;
    this.finder = new TurnFinder();
    this.finder.push(first, first.v);
  }

  get tip() { return this.points[this.points.length - 1]; }

  // Adds a point and tells what the hand just did: a list of { type: 'loop' | 'turn', ... }.
  add(p) {
    this.length += dist(p, this.tip);
    const point = { u: p.u, v: p.v, at: this.length };
    this.points.push(point);
    this.clean.push(point);
    thinOut(this.points);
    thinOut(this.clean);
    const loop = this.closeLoop();
    if (loop) return [loop];
    const turn = this.finder.push(point, point.v);
    return turn ? [{ type: 'turn', u: turn.point.u, v: turn.point.v, sharp: this.finder.sharpness }] : [];
  }

  // If the newest piece crosses an older one, everything in between is taken out of `clean`.
  closeLoop() {
    const c = this.clean;
    const b = c[c.length - 1], a = c[c.length - 2];
    for (let i = c.length - 4; i >= 0 && b.at - c[i].at < LOOK_BACK; i--) {
      const hit = crossing(a, b, c[i], c[i + 1]);
      if (!hit) continue;
      const cut = c.splice(i + 1, c.length - i - 2, { ...hit, at: a.at });
      this.finder = new TurnFinder();
      this.finder.push(c[i + 1], hit.v);
      const loop = measureLoop([hit, ...cut]);
      if (loop.w < LOOP_MIN || loop.h < LOOP_MIN) return null;
      this.loops.push(loop);
      return { type: 'loop', ...loop };
    }
    return null;
  }
}

function measureLoop(ring) {
  const us = ring.map(p => p.u), vs = ring.map(p => p.v);
  const w = Math.max(...us) - Math.min(...us), h = Math.max(...vs) - Math.min(...vs);
  let area = 0;
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length];
    area += p.u * q.v - q.u * p.v;
  });
  const middle = ring[ring.length >> 1];
  return { at: middle.at, dir: Math.sign(area) || 1, size: (w + h) / 2, w, h,
    u: (Math.max(...us) + Math.min(...us)) / 2, v: (Math.max(...vs) + Math.min(...vs)) / 2 };
}

function thinOut(list) {
  if (list.length <= MANY) return;
  const half = list.length >> 1;
  list.splice(0, half, ...list.slice(0, half).filter((_, i) => i % 2 === 0));
}

function crossing(a, b, c, d) {
  const ru = b.u - a.u, rv = b.v - a.v, su = d.u - c.u, sv = d.v - c.v;
  const k = ru * sv - rv * su;
  if (Math.abs(k) < 1e-9) return null;
  const qu = c.u - a.u, qv = c.v - a.v;
  const t = (qu * sv - qv * su) / k, s = (qu * rv - qv * ru) / k;
  return t >= 0 && t <= 1 && s >= 0 && s <= 1 ? { u: a.u + t * ru, v: a.v + t * rv } : null;
}

// Watches a height go up and down and reports each point where it changed direction
// by more than SWING on both sides.
class TurnFinder {
  constructor() {
    this.dir = 0;
    this.leg = [];
    this.sharpness = 1;
  }

  push(point, h) {
    const p = { point, h };
    this.leg.push(p);
    if (!this.first) {
      this.first = this.low = this.high = this.peak = p;
      return null;
    }
    if (this.dir) {
      if ((h - this.peak.h) * this.dir > 0) this.peak = p;
      return (this.peak.h - h) * this.dir > SWING ? this.turn(this.peak, -this.dir, p) : null;
    }
    if (h > this.high.h) this.high = p;
    if (h < this.low.h) this.low = p;
    if (h - this.low.h > SWING) return this.turn(this.low, 1, p);
    if (this.high.h - h > SWING) return this.turn(this.high, -1, p);
    return null;
  }

  turn(peak, dir, now) {
    const legStart = this.leg[0];
    const cut = this.leg.indexOf(peak);
    this.sharpness = legSharpness(this.leg.slice(0, cut + 1));
    this.leg = this.leg.slice(cut);
    this.dir = dir;
    this.peak = now;
    return Math.abs(peak.h - legStart.h) > SWING ? peak : null;
  }
}

// How blunt one leg arrives at its tip: about .3 for a crisp corner, .5 for a round one.
function legSharpness(leg) {
  const tip = leg[leg.length - 1];
  const height = Math.abs(tip.h - leg[0].h);
  const away = d => {
    for (let i = leg.length - 2; i >= 0; i--) {
      const far = Math.abs(leg[i].h - tip.h);
      if (far < d) continue;
      const near = Math.abs(leg[i + 1].h - tip.h);
      const k = (d - near) / (far - near || 1);
      return Math.abs(leg[i + 1].point.u + (leg[i].point.u - leg[i + 1].point.u) * k - tip.point.u);
    }
    return Math.abs(leg[0].point.u - tip.point.u);
  };
  const half = away(height * 0.5);
  return half < 8 ? 0 : away(height * 0.15) / half;
}

// --- reading a finished line ---

// Everything that counts is found once, over the whole line. Heights are taken from the chord
// (the straight line from start to end), or one swing of a slanted zigzag would vanish.
export function readStroke(stroke) {
  const { clean } = stroke;
  const height = aboveChord(clean[0], clean[clean.length - 1]);
  const finder = new TurnFinder();
  const legs = clean.map(p => ({ point: p, h: height(p) }));
  const peaks = legs.map(l => finder.push(l.point, l.h)).filter(Boolean).map(t => legs.findIndex(l => l.point === t.point));
  const knots = [0, ...peaks, clean.length - 1];
  const turns = peaks.map((i, n) => ({ ...clean[i], h: legs[i].h, blunt: bluntness(legs, knots[n], i, knots[n + 2]) }));
  const far = legs.reduce((a, b) => (Math.abs(b.h) > Math.abs(a.h) ? b : a));
  return { points: stroke.points, length: stroke.length || 1, loops: stroke.loops, turns, tip: { ...far.point, h: far.h } };
}

// Signed height over the straight line a-b, measured along v.
function aboveChord(a, b) {
  const slope = Math.abs(b.u - a.u) < 1 ? 0 : (b.v - a.v) / (b.u - a.u);
  return p => p.v - (a.v + (p.u - a.u) * slope);
}

// Width near the tip of a bump, compared with its width halfway down.
function bluntness(legs, from, tip, to) {
  const e = legs[tip];
  const h = Math.min(Math.abs(e.h - legs[from].h), Math.abs(e.h - legs[to].h));
  const side = (d, step, end) => {
    for (let i = tip; i !== end; i += step) {
      const near = Math.abs(legs[i].h - e.h), far = Math.abs(legs[i + step].h - e.h);
      if (far >= d) return legs[i].point.u + (legs[i + step].point.u - legs[i].point.u) * ((d - near) / (far - near || 1));
    }
    return legs[end].point.u;
  };
  const width = d => Math.abs(side(d, 1, to) - side(d, -1, from));
  const half = width(h * 0.5);
  return half < 16 ? 0 : width(h * 0.15) / half;
}

const ONE_BUMP = 35; // a line that leaves the chord by less is flat

// What she was after decides, and the shape only where nobody knows.
// judge: 'wave' or 'zigzag' (settled), 'jelly' (a wave unless every corner is crisp), or null.
export function nameStroke(reading, judge = null, { loopsOnly = false } = {}) {
  const { turns, loops, tip } = reading;
  let bumps = '';
  if (turns.length >= 2) bumps = roundOrSharp(turns, judge);
  else if (!loops.length && (turns.length || Math.abs(tip.h) > ONE_BUMP)) bumps = 'one';
  if (loops.length && loopsOnly) bumps = '';
  const corners = bumps === 'zigzag' ? turns.map(t => t.at) : [];
  return { reading, bumps, loops, corners, flat: !bumps && !loops.length, profile: profileOf(reading, bumps) };
}

function roundOrSharp(turns, judge) {
  if (judge === 'wave' || judge === 'zigzag') return judge;
  const blunts = turns.map(t => t.blunt).sort((a, b) => a - b);
  if (judge === 'jelly') return blunts.every(b => b < 0.42) ? 'zigzag' : 'wave';
  const n = blunts.length;
  return (blunts[(n - 1) >> 1] + blunts[n >> 1]) / 2 < 0.46 ? 'zigzag' : 'wave';
}

// A friend who asked for a zigzag takes one bump as a try: two straight pieces and a corner.
export function foldOnce(shape) {
  const { reading } = shape;
  return { ...shape, bumps: 'zigzag', corners: [reading.tip.at], profile: profileOf({ ...reading, turns: [reading.tip] }, 'zigzag') };
}

export function asWave(shape) {
  return { ...shape, bumps: 'wave' };
}

// The line as a wobble: for s = 0..1 along the line, how far it is from the chord, -1..1.
function profileOf({ points, length, turns }, bumps) {
  const height = aboveChord(points[0], points[points.length - 1]);
  let knots = points.map(p => ({ s: p.at / length, h: height(p) }));
  if (bumps === 'zigzag') knots = [{ s: 0, h: 0 }, ...turns.map(t => ({ s: t.at / length, h: height(t) })), { s: 1, h: 0 }];
  // The floor keeps a trembling finger from being blown up into a ripple.
  const top = Math.max(60, ...knots.map(k => Math.abs(k.h)));
  const last = knots.length - 1;
  return s => {
    if (s <= 0 || s >= 1) return 0;
    let lo = 0, hi = last;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (knots[mid].s <= s) lo = mid; else hi = mid;
    }
    const a = knots[lo], b = knots[hi];
    const h = a.h + (b.h - a.h) * ((s - a.s) / (b.s - a.s || 1));
    return (h / top) * Math.min(1, 8 * s, 8 * (1 - s));
  };
}

// Did she follow this wave? Every turn near a crest of its own, and at most one crest left over.
export function followed(reading, crests) {
  const used = new Set();
  for (const t of reading.turns) {
    let best = null, bestD = 110;
    for (const c of crests) {
      const d = dist(c, t);
      if (!used.has(c) && d < bestD) { best = c; bestD = d; }
    }
    if (!best) return false;
    used.add(best);
  }
  return used.size >= crests.length - 1;
}
