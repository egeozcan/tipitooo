// Plain maths: springs, curves, and the tubes that necks are made of.

export const lerp = (a, b, k) => a + (b - a) * k;
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const smoothstep = k => { const q = clamp(k, 0, 1); return q * q * (3 - 2 * q); };
export const f = n => n.toFixed(1);

// Runs step(seconds) in slices of at most 8 ms, so that one slow frame can't make a spring explode.
export function slices(dt, step) {
  for (let left = dt; left > 0; left -= 8) step(Math.min(left, 8) / 1000);
}

// A spring for one number. hz: how fast it swings, damping: 1 = no overshoot at all.
export function spring(hz, damping, value = 0) {
  return {
    hz, damping, value,
    v: 0,
    goal: value,
    step(s) {
      const w = this.hz * Math.PI * 2;
      this.v += ((this.goal - this.value) * w * w - 2 * this.damping * w * this.v) * s;
      this.value += this.v * s;
    },
    jump(to) {
      this.value = this.goal = to;
      this.v = 0;
    },
  };
}

// A set of springs that chase a set of goals: chase({ lid: 1 }, dt).
export function rig(parts) {
  const names = Object.keys(parts);
  const at = {};
  names.forEach(n => { at[n] = parts[n].value; });
  return {
    at, parts,
    chase(goals, dt) {
      for (const n of names) if (goals[n] !== undefined) parts[n].goal = goals[n];
      slices(dt, s => { for (const n of names) parts[n].step(s); });
      for (const n of names) at[n] = parts[n].value;
      return at;
    },
  };
}

// A soft line through the points (exactly through them: Catmull-Rom).
export function throughPoints(pts) {
  let d = `M${f(pts[0].x)} ${f(pts[0].y)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i - 1] || pts[i], b = pts[i], c = pts[i + 1], e = pts[i + 2] || c;
    d += `C${f(b.x + (c.x - a.x) / 6)} ${f(b.y + (c.y - a.y) / 6)} ${f(c.x - (e.x - b.x) / 6)} ${f(c.y - (e.y - b.y) / 6)} ${f(c.x)} ${f(c.y)}`;
  }
  return d;
}

// A quick soft line near the points, good enough for dense ones.
function nearPoints(pts, move) {
  let d = `${move}${f(pts[0].x)} ${f(pts[0].y)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    d += `Q${f(pts[i].x)} ${f(pts[i].y)} ${f((pts[i].x + pts[i + 1].x) / 2)} ${f((pts[i].y + pts[i + 1].y) / 2)}`;
  }
  const end = pts[pts.length - 1];
  return `${d}L${f(end.x)} ${f(end.y)}`;
}

// Samples a curve s => {x, y} together with its normals.
export function sample(curve, n) {
  const pts = Array.from({ length: n + 1 }, (_, i) => ({ s: i / n, ...curve(i / n) }));
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)];
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    p.nx = -(b.y - a.y) / len;
    p.ny = (b.x - a.x) / len;
  });
  return pts;
}

// The outline between two offsets from the middle line; from(s) and to(s) are in stage units.
export function strip(pts, from, to) {
  const side = off => pts.map(p => { const o = off(p.s); return { x: p.x + p.nx * o, y: p.y + p.ny * o }; });
  return `${nearPoints(side(from), 'M')}${nearPoints(side(to).reverse(), 'L')}Z`;
}
export const line = pts => nearPoints(pts, 'M');
