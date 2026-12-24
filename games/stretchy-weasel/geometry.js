// Small vector helpers shared by the whole game. Points are plain { x, y }.

export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const between = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });
export const unit = (a, b) => {
  const d = dist(a, b) || 1;
  return { x: (b.x - a.x) / d, y: (b.y - a.y) / d };
};
export const dot = (u, v) => u.x * v.x + u.y * v.y;

// The point of segment a-b that lies closest to p. A circle is a segment with a === b.
export function nearestOn(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  const k = len2 ? clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / len2, 0, 1) : 0;
  return { x: a.x + dx * k, y: a.y + dy * k };
}

const side = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
export const segmentsCross = (a, b, c, d) =>
  side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;

// A value that runs after its target like a weight on a rubber band.
export class Spring {
  constructor(value = 0, { stiffness = 220, damping = 14 } = {}) {
    Object.assign(this, { value, target: value, speed: 0, stiffness, damping });
  }

  step(dt) {
    // Short sub-steps keep it stable when a slow device delivers long frames.
    for (let left = Math.min(dt, 100) / 1000; left > 0; left -= 0.008) {
      const h = Math.min(left, 0.008);
      this.speed += ((this.target - this.value) * this.stiffness - this.speed * this.damping) * h;
      this.value += this.speed * h;
    }
    return this.value;
  }

  kick(speed) { this.speed += speed; }
}
