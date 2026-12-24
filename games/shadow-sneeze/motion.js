// Springs and 2D matrices, the two things all the wobbling is made of.

export class Spring {
  constructor(stiffness = 180, damping = 12, x = 0) {
    Object.assign(this, { stiffness, damping, x, to: x, v: 0 });
  }

  step(dt) {
    // Small steps keep a stiff spring calm on a slow device.
    for (let left = Math.min(dt, 200); left > 0; left -= 8) {
      const h = Math.min(left, 8) / 1000;
      this.v += ((this.to - this.x) * this.stiffness - this.v * this.damping) * h;
      this.x += this.v * h;
    }
    return this.x;
  }

  kick(v) { this.v += v; return this; }
  snap(x) { this.x = this.to = x; this.v = 0; return this; }
}

const RAD = Math.PI / 180;
export const lerp = (a, b, k) => a + (b - a) * k;
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// A matrix is [a, b, c, d, e, f], as in SVG.
export const IDENTITY = [1, 0, 0, 1, 0, 0];
export const shift = (x, y) => [1, 0, 0, 1, x, y];
export const scale = (sx, sy = sx) => [sx, 0, 0, sy, 0, 0];
export const rotate = deg => { const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD); return [c, s, -s, c, 0, 0]; };
export const skewX = deg => [1, 0, Math.tan(deg * RAD), 1, 0, 0];

const times = (m, n) => [
  m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5],
];
// The last matrix acts first, as in SVG.
export const chain = (...ms) => ms.reduce(times);
export const about = (x, y, m) => chain(shift(x, y), m, shift(-x, -y));
export const apply = (m, { x, y }) => ({ x: m[0] * x + m[2] * y + m[4], y: m[1] * x + m[3] * y + m[5] });
export const attr = m => `matrix(${m.map(v => Math.round(v * 1e4) / 1e4).join(' ')})`;

// Longer and thinner along one direction.
export const pulled = (angle, amount) => chain(rotate(angle), scale(1 + amount, 1 / (1 + amount)), rotate(-angle));

// Laid over the line y = feet: up 1 stands, up -0.4 lies below the feet as a short cast shadow.
export const laid = (feet, up, slant) => [1, 0, -slant, up, feet * slant, feet * (1 - up)];
