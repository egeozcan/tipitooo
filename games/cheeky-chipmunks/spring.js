// A number that chases its target like rubber. Pokes add speed, so mashing piles up nicely.
export class Spring {
  constructor(value, { hz = 3.4, damp = 0.3 } = {}) {
    this.value = this.target = value;
    this.speed = 0;
    this.stiff = (2 * Math.PI * hz) ** 2;
    this.drag = 2 * damp * 2 * Math.PI * hz;
  }

  get resting() { return Math.abs(this.speed) < 0.01 && Math.abs(this.target - this.value) < 0.001; }

  jump(value) {
    this.value = this.target = value;
    this.speed = 0;
  }

  kick(speed) { this.speed += speed; }

  step(ms) {
    // Small steps keep it stable on a slow tablet.
    for (let left = ms / 1000; left > 0; left -= 0.008) {
      const dt = Math.min(left, 0.008);
      this.speed += ((this.target - this.value) * this.stiff - this.speed * this.drag) * dt;
      this.value += this.speed * dt;
    }
    return this.value;
  }
}

export const lerp = (a, b, k) => a + (b - a) * k;
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
