// Distances and angles, in sheet units.
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const TURN = Math.PI * 2;

// From p to the nearest point of the segment a-b.
export function segmentDistance(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, n = dx * dx + dy * dy;
  const k = n ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / n)) : 0;
  return Math.hypot(p.x - a.x - dx * k, p.y - a.y - dy * k);
}

// The short way round from angle a to angle b.
export function turnTowards(a, b, k) {
  const d = Math.atan2(Math.sin(b - a), Math.cos(b - a));
  return a + d * k;
}

export class Box {
  constructor() { this.clear(); }
  clear() { this.x0 = this.y0 = Infinity; this.x1 = this.y1 = -Infinity; }
  add(x, y, r) {
    this.x0 = Math.min(this.x0, x - r);
    this.y0 = Math.min(this.y0, y - r);
    this.x1 = Math.max(this.x1, x + r);
    this.y1 = Math.max(this.y1, y + r);
  }
  get empty() { return this.x1 < this.x0; }
}
