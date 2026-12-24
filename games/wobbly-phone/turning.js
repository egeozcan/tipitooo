// Counts how far a hand has gone round, wherever it circles, however slowly, and across lifts.
const CIRCLE = 2 * Math.PI;
const EVERY = 6;       // units between two finger points that count
const TOO_NEAR = 14;   // so close to the middle a direction means nothing
const SPAN_MS = 500, SPAN = 120; // the circle's middle is the average of the last points

export class Turning {
  constructor() {
    this.points = [];
    this.clock = 0;    // stands still while the finger is up
    this.counted = 0;  // clock at the last counted move
    this.dir = null;
    this.per = 650;    // at most one turn in so many ms, or a wild hand would count for ten
  }

  lift() {
    this.fresh = true;
  }

  // Finger points of one frame; returns the angle they add.
  frame(points, dt) {
    if (!points.length && !this.down) return 0;
    this.clock += dt;
    let sum = 0;
    for (const p of points) sum += this.step(p);
    if (!sum) return 0;
    const most = (CIRCLE * (this.clock - this.counted)) / this.per;
    this.counted = this.clock;
    return Math.min(sum, most);
  }

  step(p) {
    const last = this.points[this.points.length - 1];
    const d = last ? Math.hypot(p.x - last.x, p.y - last.y) : 0;
    if (last && !this.fresh && d < EVERY) return 0;
    // After a lift only the direction is taken up again; the jump of the finger is not a move.
    const moved = this.fresh ? 0 : d;
    this.points.push({ x: p.x, y: p.y, t: this.clock, way: (last?.way || 0) + moved });
    const c = this.middle();
    const far = Math.hypot(p.x - c.x, p.y - c.y) > TOO_NEAR;
    const dir = far ? Math.atan2(p.y - c.y, p.x - c.x) : null;
    const change = this.fresh || dir === null || this.dir === null ? 0 : Math.abs(wrap(dir - this.dir));
    if (this.fresh) this.counted = this.clock;
    this.fresh = false;
    this.dir = dir;
    return change;
  }

  middle() {
    const end = this.points[this.points.length - 1];
    let x = 0, y = 0, n = 0, i = this.points.length - 1;
    for (; i >= 0; i--) {
      const p = this.points[i];
      if (end.t - p.t > SPAN_MS && end.way - p.way > SPAN) break;
      x += p.x;
      y += p.y;
      n++;
    }
    if (i > 200) this.points.splice(0, i - 100);
    return { x: x / n, y: y / n };
  }
}

const wrap = a => {
  while (a > Math.PI) a -= CIRCLE;
  while (a < -Math.PI) a += CIRCLE;
  return a;
};
