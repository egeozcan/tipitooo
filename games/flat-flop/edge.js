// The thin paper edge round a guest who isn't hidden yet. It lies on top of the paint, cut into short
// stretches, and each one sinks into the picture once there is paint on both sides of it.
import { segmentDistance } from './geometry.js';

const WIDTH = 9;
const INSIDE = 20, OUTSIDE = 30; // where to look for paint on either side
const SINK_MS = 190;

const line = pts => `M${pts.map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')}`;

export class PaperEdge {
  // points: the closed outline every 10 units, in sheet units.
  constructor({ group, points, length, contains }) {
    const n = points.length - 1, per = Math.max(3, Math.round(length / 10)), count = Math.round(n / per);
    this.time = 0;
    this.fluttering = false;
    this.stretches = Array.from({ length: count }, (_, i) => {
      const from = Math.round((i / count) * n), to = Math.round(((i + 1) / count) * n);
      const pts = points.slice(from, to + 1).map((p, j) => ({ ...p, normal: normalAt(points, from + j, contains) }));
      const mid = pts[Math.floor(pts.length / 2)];
      return { pts, mid, open: true, phase: i, inner: along(mid, -INSIDE), outer: along(mid, OUTSIDE) };
    });
    group.insertAdjacentHTML('beforeend', `<g fill="none" stroke-linecap="round" stroke-linejoin="round"></g>`);
    this.el = group.lastElementChild;
    for (const s of this.stretches) this.build(s);
  }

  build(s) {
    this.el.insertAdjacentHTML('beforeend', `<g><path d="${line(s.pts)}" stroke="#2B2350" stroke-opacity=".2" stroke-width="${WIDTH}" transform="translate(3 5)"/><path d="${line(s.pts)}" stroke="#FFFDF4" stroke-width="${WIDTH}"/></g>`);
    s.el = this.el.lastElementChild;
    [s.shadow, s.strip] = s.el.children;
  }

  get open() { return this.stretches.filter(s => s.open); }
  get gone() { return 1 - this.open.length / this.stretches.length; }

  // Stretches with paint on both sides.
  finished(cells) { return this.open.filter(s => cells.has(s.inner.x, s.inner.y) && cells.has(s.outer.x, s.outer.y)); }

  passed(a, b, reach) { return this.open.filter(s => segmentDistance(s.mid, a, b) <= reach); }

  sink(s) {
    s.open = false;
    s.sinking = 0;
  }

  step(dt) {
    this.time += dt;
    for (const s of this.stretches) {
      if (s.sinking !== undefined) this.sinkStep(s, dt);
      else if (s.open && this.fluttering) this.flutterStep(s);
    }
  }

  sinkStep(s, dt) {
    s.sinking += dt;
    const k = Math.min(1, s.sinking / SINK_MS);
    s.strip.setAttribute('stroke-width', (k < 0.35 ? WIDTH + k * 34 : (1 - k) * 30).toFixed(1));
    s.shadow.setAttribute('stroke-width', ((1 - k) * WIDTH).toFixed(1));
    if (k < 1) return;
    s.el.remove();
    s.sinking = undefined;
  }

  // Lifts like a flag in the wind.
  flutterStep(s) {
    const lifted = s.pts.map((p, i) => along(p, 6 + Math.sin(this.time / 75 + s.phase * 1.7 + i * 0.75) * 8));
    s.strip.setAttribute('d', line(lifted));
    s.shadow.setAttribute('d', line(lifted));
    s.shadow.setAttribute('transform', 'translate(6 10)');
  }

  // The longest row of neighbouring stretches that still show.
  longestRun() {
    const n = this.stretches.length;
    let best = [];
    for (let i = 0; i < n; i++) {
      const run = [];
      while (run.length < n && this.stretches[(i + run.length) % n].open) run.push(this.stretches[(i + run.length) % n]);
      if (run.length > best.length) best = run;
    }
    return best;
  }

  remove() { this.el.remove(); }
}

export const along = (p, far) => ({ x: p.x + p.normal.x * far, y: p.y + p.normal.y * far });

// Which way is out, at one point of a closed outline.
export function normalAt(points, i, contains) {
  const n = points.length - 1, a = points[(i - 1 + n) % n], b = points[(i + 1) % n];
  const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const normal = { x: (b.y - a.y) / d, y: -(b.x - a.x) / d };
  const p = points[i];
  return contains({ x: p.x + normal.x * 5, y: p.y + normal.y * 5 }) ? { x: -normal.x, y: -normal.y } : normal;
}
