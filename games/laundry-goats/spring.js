// A number that follows its goal like something on a spring, with overshoot.
const STEP = 8;

export class Spring {
  // speed: how eagerly it follows (radians per second). bounce: 1 overshoots a lot, 0 not at all.
  constructor(value = 0, speed = 16, bounce = 0.5) {
    Object.assign(this, { value, goal: value, velocity: 0, speed, bounce });
  }

  step(dt) {
    const drag = 2 * (1 - this.bounce) * this.speed;
    for (let left = dt; left > 0; left -= STEP) {
      const h = Math.min(STEP, left) / 1000;
      this.velocity += ((this.goal - this.value) * this.speed * this.speed - this.velocity * drag) * h;
      this.value += this.velocity * h;
    }
    return this.value;
  }

  jump(value) {
    this.value = this.goal = value;
    this.velocity = 0;
  }

  kick(velocity) { this.velocity += velocity; }
}
