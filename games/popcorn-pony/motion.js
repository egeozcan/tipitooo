// Small helpers for things that move.

const STEP = 8;

// A number that follows its goal like something on a spring, with overshoot.
export class Spring {
  // speed: how eagerly it follows (radians per second). bounce: 0 not at all, near 1 forever.
  constructor(value = 0, speed = 18, bounce = 0.5) {
    Object.assign(this, { value, goal: value, velocity: 0, speed, bounce });
  }

  step(dt) {
    const drag = 2 * (1 - this.bounce) * this.speed;
    for (let left = Math.min(dt, 200); left > 0; left -= STEP) {
      const h = Math.min(STEP, left) / 1000;
      this.velocity += ((this.goal - this.value) * this.speed * this.speed - this.velocity * drag) * h;
      this.value += this.velocity * h;
    }
    return this.value;
  }

  get resting() { return Math.abs(this.goal - this.value) < 0.002 && Math.abs(this.velocity) < 0.02; }

  jump(value, velocity = 0) {
    this.value = value;
    this.velocity = velocity;
  }
}

// The arc of a jump: rises `height` above the end point, whatever the difference in level.
export function arc(from, to, height) {
  const drop = from.y - to.y;
  const root = (Math.sqrt(Math.max(height, 1)) + Math.sqrt(Math.max(height + drop, 1))) / 2;
  const a = root * root;
  return k => ({
    x: from.x + (to.x - from.x) * k,
    y: from.y + (to.y - from.y) * k - 4 * a * k * (1 - k),
    s: from.s + (to.s - from.s) * k,
  });
}

export const wave = (t, ms, phase = 0) => Math.sin((t / ms + phase) * Math.PI * 2);

export const until = (kit, done) => new Promise(resolve => {
  if (done()) return resolve();
  const stop = kit.frame(() => {
    if (!done()) return;
    stop();
    resolve();
  });
});
