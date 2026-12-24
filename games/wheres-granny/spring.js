// A damped spring that settles at 0. Pushing it adds speed; step() must run every frame.
export function spring({ stiffness = 180, damping = 9 } = {}) {
  return {
    a: 0,
    v: 0,
    push(speed) { this.v += speed; },
    step(dt, limit = Infinity) {
      for (let left = dt; left > 0; left -= 16) {
        const s = Math.min(16, left) / 1000;
        this.v += (-stiffness * this.a - damping * this.v) * s;
        this.a += this.v * s;
        if (Math.abs(this.a) > limit) {
          this.a = Math.sign(this.a) * limit;
          this.v *= -0.3;
        }
      }
    },
  };
}
