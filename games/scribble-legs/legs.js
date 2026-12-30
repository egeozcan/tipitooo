// A line of the child's that has become a leg: it springs straight like a rubber band, with its waves still in it.
import { legShape } from './build.js';
import { clamp, lerp, r1 } from './geometry.js';
import { line, makeNoodle } from './noodle.js';

const N = 17;

export class Leg {
  // x: where the hip is. host: where to draw it.
  constructor(kit, host, stroke, { x, colour, wide = 44 }) {
    const shape = legShape(stroke);
    Object.assign(this, { kit, x, wide, len: shape.len, ball: shape.ball, colour });
    this.waves = Array.from({ length: N }, (_, i) => {
      const at = (i / (N - 1)) * (shape.waves.length - 1), a = Math.floor(at);
      return lerp(shape.waves[a], shape.waves[Math.min(shape.waves.length - 1, a + 1)], at - a);
    });
    this.now = Math.min(50, this.len * 0.4); // how long it is just now; springs to `len`
    this.v = 900;
    const c = kit.color[colour], o = kit.color.tangerine;
    host.insertAdjacentHTML('beforeend', `<g display="none"><g class="foot" display="none">${line('M0-13L34 0M0-13L4 5M0-13L-24 1', o.shade, 14)}${line('M0-15L30-4', o.base, 6)}</g></g>`);
    this.el = host.lastElementChild;
    this.foot = this.el.firstElementChild;
    this.noodle = makeNoodle(this.el, this.points(0, -100, 0, 0), c, wide);
    this.footed = 0;
  }
  points(hx, hy, fx, fy) {
    const dx = fx - hx, dy = fy - hy, l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l;
    const wavy = clamp(this.len / Math.max(l, 40), 0.75, 1.5);
    return this.waves.map((s, i) => {
      const t = i / (N - 1);
      return [hx + dx * t + nx * s * wavy, hy + dy * t + ny * s * wavy];
    });
  }
  // The lines may be pieced together: a stump under a stump.
  longer(by, most) {
    this.len = Math.min(most, this.len + by);
    this.v += 500;
  }
  tick(dt) {
    for (let left = dt; left > 0; left -= 8) {
      const h = Math.min(left, 8) / 1000;
      this.v += ((this.len - this.now) * 420 - this.v * 17) * h;
      this.now += this.v * h;
    }
    if (this.footed > 0 && this.footed < 1) {
      this.footed = Math.min(1, this.footed + dt / 160);
      this.foot.setAttribute('display', 'inline');
    }
  }
  putFoot() { this.footed ||= 0.05; }
  draw(hx, hy, fx, fy, dir = 1) {
    if (!this.placed) { this.placed = true; this.el.setAttribute('display', 'inline'); }
    const end = this.footed ? 16 : this.wide / 2;
    this.noodle.bend(this.points(hx, hy, fx, fy - end));
    if (this.footed) this.foot.setAttribute('transform', `translate(${r1(fx)} ${r1(fy)}) scale(${dir * this.footed} ${this.footed})`);
  }
}

// How a body stands on legs of different lengths: its underside is the line y = a + b * x above the ground.
export function stance(legs, steepest = Math.tan((15 * Math.PI) / 180)) {
  if (!legs.length) return { a: 0, b: 0 };
  let best = null;
  for (const p of legs) for (const q of legs) {
    if (!(p.x < 0 && q.x >= 0)) continue;
    const b = (q.now - p.now) / (q.x - p.x), a = p.now - b * p.x;
    if (!best || a > best.a) best = { a, b };
  }
  // All legs on one side, or only one: he sways on what he has.
  let b = clamp(best ? best.b : 0, -steepest, steepest);
  const a = Math.max(...legs.map(l => l.now - b * l.x));
  return { a, b };
}

// The free place under a belly nearest to x.
export function freeHip(x, taken, x0, x1, apart = 50) {
  for (let gap = apart; gap > 4; gap *= 0.8) {
    for (let d = 0; d < x1 - x0; d += 4) for (const s of [1, -1]) {
      const at = clamp(x, x0, x1) + d * s;
      if (at >= x0 && at <= x1 && taken.every(t => Math.abs(t - at) >= gap)) return at;
    }
  }
  return clamp(x, x0, x1);
}
