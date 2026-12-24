// Wilf's body as pure geometry: a line of points that grows behind his nose, folds back into itself
// when he returns, and never gets longer than the puddle can bear. No drawing and no sound in here;
// the `on` callbacks report what just happened.
import { clamp, dist, dot, nearestOn, segmentsCross, unit } from './geometry.js';

export const STEP = 16;          // distance between two points of the body
export const NOSE_CLEARANCE = 40;
const BOUNDS = { left: 70, right: 1130, top: 75, bottom: 725 };

const STRIDE = 8;                // the nose moves in small steps so it can't jump through a wall
const PACE = 1.8;                // units per ms
const MAX_LAG = 120;             // ms the nose may be behind the finger

const FOLD_BEFORE_REEL = 340;    // way back travelled before the fold springs tight
const FOLD_WIDTH = 55;
const FORGIVEN_LAPSE = 48;
const LOOK_BACK = { from: 24, to: 900 };

const MAX_LENGTH = 6500;
const LOOP = { gap: 40, from: [700, 200], to: 1500 }; // long loops first, so it doesn't twang all the time
const SAME_CROSSING = 150;

export class Trail {
  constructor({ start, mouth, obstacles = [], on = {} }) {
    const dir = unit(start, mouth);
    this.rooted = Math.max(1, Math.floor(dist(start, mouth) / STEP)); // from the bed to the way out nothing ever moves
    this.points = Array.from({ length: this.rooted + 1 }, (_, i) => ({ x: start.x + dir.x * STEP * i, y: start.y + dir.y * STEP * i }));
    this.nose = { ...mouth };
    this.obstacles = obstacles;
    this.on = on;
    this.pin = this.rooted;
    this.crossings = [];
    this.touching = null;        // the obstacle, or 'edge', that holds the nose back right now
    this.reelAfter = FOLD_BEFORE_REEL;
    this.changedFrom = 0;        // lowest point changed since the last drawing; the painter resets it
    this.queue = [];
    this.checked = { ...mouth };
    this.way = { travelled: 0, back: 0, lapse: 0, reeling: false };
  }

  get last() { return this.points[this.points.length - 1]; }
  get length() { return (this.points.length - 1) * STEP + dist(this.last, this.nose); }
  get reeling() { return this.way.reeling; }

  // --- following the finger ---

  push(pt) { this.queue.push({ x: pt.x, y: pt.y }); }
  forget() { this.queue.length = 0; }

  follow(dt) {
    let budget = Math.max(PACE * dt, (this.#queued() * dt) / MAX_LAG);
    while (this.queue.length && budget > 0) budget -= this.#stride(this.queue[0], Math.min(STRIDE, budget));
  }

  #queued() {
    let sum = 0, from = this.nose;
    for (const p of this.queue) { sum += dist(from, p); from = p; }
    return sum;
  }

  #stride(goal, reach) {
    const before = dist(this.nose, goal);
    if (before < 0.5) { this.queue.shift(); return 0; }
    const dir = unit(this.nose, goal);
    const step = Math.min(reach, before);
    const to = this.#keepClear({ x: this.nose.x + dir.x * step, y: this.nose.y + dir.y * step });
    const progress = before - dist(to, goal);
    this.moveNose(to);
    // Pressed against a wall: this wish can't be granted, the next one may lead around it.
    if (progress < 0.6 * (step / STRIDE)) this.queue.shift();
    return Math.max(step, 0.5);
  }

  #keepClear(p) {
    this.touching = null;
    for (let pass = 0; pass < 2; pass++) {
      for (const o of this.obstacles) {
        const q = nearestOn(p, o.a, o.b);
        const room = o.r + NOSE_CLEARANCE;
        const d = dist(p, q);
        if (d >= room) continue;
        const out = d > 0.01 ? unit(q, p) : { x: 0, y: -1 };
        p = { x: q.x + out.x * room, y: q.y + out.y * room };
        this.touching = o;
      }
    }
    const inside = { x: clamp(p.x, BOUNDS.left, BOUNDS.right), y: clamp(p.y, BOUNDS.top, BOUNDS.bottom) };
    if (dist(inside, p) > 0.01) this.touching ||= 'edge';
    return inside;
  }

  moveNose(to) {
    const moved = dist(this.nose, to);
    this.nose = to;
    if (!this.way.reeling) this.#grow();
    this.way.travelled += moved;
    if (this.way.travelled >= STEP) this.#lookBack();
    this.on.moved?.(moved);
  }

  #grow() {
    let grown = 0;
    while (dist(this.last, this.nose) >= STEP) {
      const { last } = this;
      const dir = unit(last, this.nose);
      this.#touch(this.points.length - 1);
      this.points.push({ x: last.x + dir.x * STEP, y: last.y + dir.y * STEP });
      this.#noticeCrossing(this.points.length - 1);
      grown++;
    }
    if (!grown) return;
    this.on.grew?.(grown);
    if (this.length > MAX_LENGTH) this.#tightenOldestLoop();
  }

  #touch(index) { this.changedFrom = Math.min(this.changedFrom, Math.max(0, index)); }

  // --- reeling in ---

  // From now on a way back is surely meant (or not), so the body gives in sooner (or later).
  reelsAfter(distance = FOLD_BEFORE_REEL) {
    this.reelAfter = distance;
    if (!this.way.reeling) this.way.back = 0;
  }

  // Every sharp turn begins like a way back, so nothing is taken away until a good stretch
  // has been travelled along the body. Then it shortens like a tape measure.
  #lookBack() {
    const { way } = this;
    const heading = unit(this.checked, this.nose);
    const moved = way.travelled;
    way.travelled = 0;
    this.checked = { ...this.nose };
    const spot = this.#strandBehind(heading);
    if (spot < 0) {
      way.lapse += moved;
      if (way.lapse > FORGIVEN_LAPSE) { way.back = 0; way.reeling = false; }
      return;
    }
    way.lapse = 0;
    way.back += moved;
    if (way.back < this.reelAfter) return;
    const springsTight = !way.reeling;
    way.reeling = true;
    this.#cutTo(spot, springsTight);
  }

  // The nearest point of the body that runs against the nose's movement, or -1.
  #strandBehind(heading) {
    const { points, nose, pin } = this;
    const end = points.length - 1;
    const slack = dist(points[end], nose);
    let best = -1, bestD = FOLD_WIDTH;
    for (let i = end; i >= pin; i--) {
      const behind = (end - i) * STEP + slack;
      if (behind > LOOK_BACK.to) break;
      if (behind < LOOK_BACK.from && !this.way.reeling) continue;
      const d = dist(points[i], nose);
      if (d > bestD) continue;
      if (dot(unit(points[Math.max(0, i - 1)], points[Math.min(end, i + 1)]), heading) >= -0.3) continue;
      best = i;
      bestD = d;
    }
    return best;
  }

  #cutTo(index, springsTight) {
    if (index >= this.points.length - 1) return;
    const slack = this.points.splice(index + 1);
    this.crossings = this.crossings.filter(c => c.j <= index);
    this.#touch(index);
    this.on.shortened?.({ slack: [this.points[index], ...slack], springsTight });
  }

  // --- loops ---

  #noticeCrossing(j) {
    if (!this.#findCrossing(j)) return;
    this.on.crossed?.(this.crossings[this.crossings.length - 1]);
  }

  #findCrossing(j) {
    const { points, crossings } = this;
    const newest = crossings[crossings.length - 1];
    if (newest && (j - newest.j) * STEP < SAME_CROSSING) return false;
    const a = points[j - 1], b = points[j];
    const dir = unit(a, b);
    for (let i = 1; i < j - 1; i++) {
      const c = points[i - 1], d = points[i];
      if (Math.abs(c.x - a.x) > 2 * STEP || Math.abs(c.y - a.y) > 2 * STEP) continue;
      if (!segmentsCross(a, b, c, d)) continue;
      // Two strands in nearly opposite directions are a fold or a zigzag, not a loop.
      if (dot(dir, unit(c, d)) < -0.8) continue;
      crossings.push({ i, j });
      return true;
    }
    return false;
  }

  #tightenOldestLoop() {
    const loop = this.#oldestLoop();
    if (!loop) return;
    const { points } = this;
    const a = points[loop.i], b = points[loop.j];
    const gap = Math.round(dist(a, b) / STEP);
    const bridge = Array.from({ length: Math.max(0, gap - 1) }, (_, k) => ({
      x: a.x + ((b.x - a.x) * (k + 1)) / gap, y: a.y + ((b.y - a.y) * (k + 1)) / gap,
    }));
    const slack = points.splice(loop.i + 1, loop.j - loop.i - 1, ...bridge);
    this.crossings = [];
    for (let j = 2; j < points.length; j++) this.#findCrossing(j);
    this.#touch(loop.i);
    this.on.loopTightened?.({ slack: [a, ...slack], at: loop.i * STEP });
  }

  #oldestLoop() {
    for (const gap of [LOOP.gap, LOOP.gap * 2, Infinity]) {
      for (const shortest of LOOP.from) {
        const loop = this.#firstLoop(gap, shortest / STEP, Math.floor(LOOP.to / STEP));
        if (loop) return loop;
      }
    }
    return null;
  }

  #firstLoop(gap, shortest, longest) {
    const { points, pin } = this;
    for (let i = pin + 1; i < points.length; i++) {
      for (let j = Math.min(points.length - 2, i + longest); j >= i + shortest; j--) {
        if (dist(points[i], points[j]) < gap) return { i, j };
      }
    }
    return null;
  }

  // --- reading the line ---

  // The spot `s` units along the drawn curve, which runs through the midpoints between the points.
  at(s) {
    const { points, nose } = this;
    const end = points.length - 1;
    if (s <= STEP / 2) return this.#on(points[0], points[0], this.#mid(0), clamp(s / (STEP / 2), 0, 1));
    const u = s / STEP + 0.5;
    const i = Math.min(end, Math.floor(u));
    if (i < end) return this.#on(this.#mid(i - 1), points[i], this.#mid(i), u - i);
    const tail = STEP / 2 + dist(points[end], nose);
    return this.#on(this.#mid(end - 1), points[end], nose, clamp((s - (end - 0.5) * STEP) / tail, 0, 1));
  }

  #mid(i) {
    const a = this.points[i], b = this.points[i + 1];
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  }

  #on(a, c, b, t) {
    const k = 1 - t;
    const heading = unit(
      { x: a.x * k + c.x * t, y: a.y * k + c.y * t },
      { x: c.x * k + b.x * t, y: c.y * k + b.y * t },
    );
    return {
      x: k * k * a.x + 2 * k * t * c.x + t * t * b.x,
      y: k * k * a.y + 2 * k * t * c.y + t * t * b.y,
      dir: heading,
    };
  }

  // How far along the body the spot nearest to p is, and how far p is away from it.
  nearest(p) {
    let s = 0, d = Infinity;
    this.points.forEach((q, i) => {
      const e = dist(p, q);
      if (e < d) { d = e; s = i * STEP; }
    });
    const e = dist(p, this.nose);
    return e < d ? { s: this.length, d: e } : { s, d };
  }
}
