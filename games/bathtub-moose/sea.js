// The heavy, sloshing sea. The Moon says where it should be (`want`); it comes after him.
import { clamp, slices } from './rig.js';

const COLS = 56, GAP = 50, LEFT = -700;
const GLUG = 44;

export class Sea {
  constructor(sounds, els) {
    this.sounds = sounds;
    this.els = els; // back, front, foam: paths; levels: the groups that carry them
    this.h = new Float32Array(COLS); // ripples on top of the level, down is positive
    this.u = new Float32Array(COLS);
    this.y = 0; // the level
    this.v = 0;
    this.want = 0;
    this.moonX = 0;
    this.pull = 1; // how strongly the hill under the Moon shows
    this.scripted = false; // a cutscene moves the level itself
    this.bottomless = false;
    this.hole = null; // { x, depth, width }: the whirlpool's dip
    this.gap = null; // { x, r }: no foam line across the funnel
    this.lastGlug = 0;
    this.t = 0;
  }

  setLayout(L, y) {
    this.L = L;
    this.y = this.lastGlug = y;
    this.v = 0;
    this.h.fill(0);
    this.u.fill(0);
  }

  // The highest and lowest level right now, hard stops for the water too.
  setStops(top, bottom) { this.top = top; this.bottom = bottom; }

  step(dt) {
    const { h, u } = this;
    this.t += dt;
    slices(dt, s => {
      if (!this.scripted) {
        this.v += ((this.want - this.y) * 40 - this.v * 7) * s;
        this.y += this.v * s;
        if (this.y < this.top) { this.y = this.top; this.v *= -0.15; }
        if (this.y > this.bottom + 8) { this.y = this.bottom + 8; this.v *= -0.15; }
      }
      const slosh = this.scripted ? 0 : (this.want - this.y) * 0.9;
      for (let i = 0; i < COLS; i++) {
        const l = h[i ? i - 1 : 0], r = h[i < COLS - 1 ? i + 1 : i];
        u[i] += (90 * (l + r - 2 * h[i]) - 2.2 * u[i] - 3 * h[i] + slosh * Math.cos(i * 0.55)) * s;
      }
      for (let i = 0; i < COLS; i++) h[i] = clamp(h[i] + u[i] * s, -70, 70);
    });
    this.glugs();
  }

  glugs() {
    const moved = this.y - this.lastGlug;
    if (Math.abs(moved) < GLUG) return;
    this.lastGlug = this.y;
    const pitch = 0.35 + 0.3 * clamp(this.L.q(this.y), -0.4, 1);
    this.sounds.glug(pitch, 0.7);
    if (moved > 0) this.sounds.kit.after(90, () => this.sounds.glug(pitch * 0.86, 0.6));
  }

  kick(x, amount, spread = 60) {
    for (let i = 0; i < COLS; i++) this.u[i] += amount * Math.exp(-(((LEFT + i * GAP - x) / spread) ** 2));
  }

  // The water under the Moon heaps up towards him before anything else moves. A calm sea still breathes.
  bump(x) {
    let d = 2.6 * Math.sin(x * 0.011 + this.t * 1.5) + 1.8 * Math.sin(x * 0.027 - this.t * 2.1);
    d += this.scripted ? 0 : -clamp((this.y - this.want) * 0.5, -45, 60) * this.pull * Math.exp(-(((x - this.moonX) / 150) ** 2));
    if (this.hole) d += this.hole.depth * Math.exp(-(((x - this.hole.x) / this.hole.width) ** 2));
    return d;
  }
  surface(x) {
    const f = clamp((x - LEFT) / GAP, 0, COLS - 1.001), i = Math.floor(f);
    return this.y + this.h[i] + (this.h[i + 1] - this.h[i]) * (f - i) + this.bump(x);
  }
  slope(x, reach = 80) { return (this.surface(x + reach) - this.surface(x - reach)) / (2 * reach); }

  brokenLine(pt) {
    const { x: mid, r } = this.gap, points = Array.from({ length: COLS }, (_, i) => pt(i));
    const side = list => `M${list.map(([x, y]) => `${x} ${y.toFixed(1)}`).join('L')}`;
    return side([...points.filter(([x]) => x < mid - r), [mid - r, 4]]) + side([[mid + r, 4], ...points.filter(([x]) => x > mid + r)]);
  }
  draw() {
    const { back, front, foam, levels } = this.els;
    const pt = i => { const x = LEFT + i * GAP; return [x, this.h[i] + this.bump(x)]; };
    let [px, py] = pt(0);
    let top = `${px} ${py.toFixed(1)}`;
    for (let i = 1; i < COLS; i++) {
      const [x, y] = pt(i);
      top += `Q${px} ${py.toFixed(1)} ${(px + x) / 2} ${((py + y) / 2).toFixed(1)}`;
      [px, py] = [x, y];
    }
    const body = `M${top}V2400H${LEFT}Z`;
    back.setAttribute('d', body);
    front.setAttribute('d', body);
    foam.setAttribute('d', this.gap ? this.brokenLine(pt) : `M${top}`);
    front.setAttribute('opacity', this.gap ? 0.12 : 0.18);
    for (const el of levels) el.setAttribute('transform', `translate(0 ${this.y.toFixed(2)})`);
  }
}
