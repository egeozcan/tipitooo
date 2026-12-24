// One requestAnimationFrame loop drives everything in a game, so leaving a game
// cancels all of it at once and tests can run it faster.

export const ease = {
  linear: k => k,
  in: k => k * k * k,
  out: k => 1 - (1 - k) ** 3,
  inOut: k => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2),
  back: k => 1 + 2.3 * (k - 1) ** 3 + 1.3 * (k - 1) ** 2,
  bounce: k => {
    const n = 7.5625, d = 2.75;
    if (k < 1 / d) return n * k * k;
    if (k < 2 / d) return n * (k -= 1.5 / d) * k + 0.75;
    if (k < 2.5 / d) return n * (k -= 2.25 / d) * k + 0.9375;
    return n * (k -= 2.625 / d) * k + 0.984375;
  },
  elastic: k => (k === 0 || k === 1 ? k : 2 ** (-9 * k) * Math.sin((k * 9 - 0.75) * ((2 * Math.PI) / 3)) + 1),
};

export class Clock {
  constructor(speed = 1, { lean = false, manual = false, frame = 33 } = {}) {
    this.speed = speed;
    this.lean = lean || speed !== 1;
    this.manual = manual;
    this.frameMs = frame; // how long one frame of the manual clock is
    this.t = 0;
    this.stopped = false;
    this.jobs = new Set();
    this.last = null;
    this.loop = this.loop.bind(this);
    if (!manual) this.raf = requestAnimationFrame(this.loop);
  }

  // Only for tests with a manual clock: runs the game for `ms` as fast as the machine can.
  advance(ms) { return this.steps(ms, this.frameMs); }

  async steps(ms, size) {
    this.busy = true;
    for (let left = ms; left > 0 && !this.stopped; left -= size) {
      this.step(Math.min(left, size));
      // Everything that was waiting for this moment gets its turn before the next step.
      for (let i = 0; i < 60; i++) await null;
    }
    this.busy = false;
  }

  loop(now) {
    if (this.stopped) return;
    this.raf = requestAnimationFrame(this.loop);
    // A hidden tab stops the loop; the clamp keeps the first frame back from jumping ahead.
    const real = this.last === null ? 16 : now - this.last;
    if (real <= 0) return;
    if (!this.lean) {
      this.last = now;
      this.step(Math.min(real, 50));
      return;
    }
    // Test runs paint less often and catch up in small steps, so many can share a machine.
    if (this.busy || (real < 45 && this.last !== null)) return;
    this.last = now;
    this.steps(Math.min(real, 200), 50);
  }

  step(real) {
    const dt = real * this.speed;
    this.t += dt;
    for (const job of [...this.jobs]) {
      if (this.stopped) return;
      if (!this.jobs.has(job)) continue;
      try {
        job(dt, this.t);
      } catch (err) {
        // One broken callback must not freeze the whole game.
        this.jobs.delete(job);
        reportError(err);
      }
    }
  }

  frame(fn) {
    if (this.stopped) return () => {};
    // Wrapped so the same function can be registered twice.
    const job = (dt, t) => fn(dt, t);
    this.jobs.add(job);
    return () => this.jobs.delete(job);
  }

  after(ms, fn) {
    const due = this.t + ms;
    const cancel = this.frame(() => {
      if (this.t < due) return;
      cancel();
      fn();
    });
    return cancel;
  }

  every(ms, fn) {
    let due = this.t + ms;
    return this.frame(() => {
      if (this.t < due) return;
      due = Math.max(due + ms, this.t);
      fn();
    });
  }

  wait(ms) {
    return new Promise(resolve => this.after(ms, resolve));
  }

  tween(ms, fn, easing = 'out') {
    const e = typeof easing === 'function' ? easing : ease[easing] || ease.out;
    const start = this.t;
    return new Promise(resolve => {
      const cancel = this.frame(() => {
        const k = ms <= 0 ? 1 : Math.min(1, (this.t - start) / ms);
        if (k === 1) cancel();
        fn(e(k), k);
        if (k === 1) resolve();
      });
    });
  }

  stop() {
    this.stopped = true;
    this.jobs.clear();
    cancelAnimationFrame(this.raf);
  }
}
