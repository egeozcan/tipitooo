const LONGEST_STEP = 9; // ms

// Springs and falls go wrong in long steps, so a frame is cut into short, equal ones. Together they are exactly as long
// as the frame: whatever the screen's refresh rate, everything takes the time it should.
export function inSteps(dt, step) {
  const n = Math.ceil(dt / LONGEST_STEP);
  for (let i = 0; i < n; i++) step(dt / n);
}

// A damped spring that comes to rest at `goal`. Push it to make it swing.
export function spring({ stiffness = 180, damping = 10, value = 0 } = {}) {
  return {
    value,
    speed: 0,
    goal: value,
    stiffness,
    damping,
    push(speed) { this.speed += speed; },
    set(v) { this.value = this.goal = v; this.speed = 0; },
    step(dt) {
      inSteps(dt, ms => {
        const s = ms / 1000;
        this.speed += (this.stiffness * (this.goal - this.value) - this.damping * this.speed) * s;
        this.value += this.speed * s;
      });
      return this.value;
    },
  };
}

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, k) => a + (b - a) * k;
// Glides towards a value, whatever the frame rate.
export const ease = (from, to, dt, ms) => to + (from - to) * Math.exp(-dt / ms);
