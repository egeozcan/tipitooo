// A value that swings towards its goal and overshoots a little: the reason things here feel soft.
export function spring(value = 0, { k = 200, c = 16 } = {}) {
  return {
    value, goal: value, v: 0, k, c,
    step(dt) {
      // Two half steps keep stiff springs calm when a slow tablet drops frames.
      for (let i = 0; i < 2; i++) {
        const h = dt / 2;
        this.v += (-this.k * (this.value - this.goal) - this.c * this.v) * h;
        this.value += this.v * h;
      }
      return this.value;
    },
    set(v) { this.value = this.goal = v; this.v = 0; return this; },
  };
}

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, k) => a + (b - a) * k;
