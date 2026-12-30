// One puller for everything that is stuck. The hand pulls ahead, the boots come after at their own pace,
// and what lies between is the sock. It knows no picture; it only tells what happened.
import { clamp } from './layout.js';

const FINGER = 440;       // stage units of finger for one whole way
const SOCK = 0.5;         // as long as the sock gets
const SHORT = 0.35;       // up to here all is well
const SLIP = 1.1;         // seconds of shaking until the feet come out
const AWAY = 0.9;         // seconds barefoot in the air
const HOP = 0.5;
const SINK = 0.4;
const BUD = 0.4;          // of a way on a short sock, for one pair of flowers
const FREE_PACE = 2.5;
const SQUEEZE = 0.8, STEP = 0.25, STEPS = 3, REST = 0.15;
const LEAP = 0.15, LEAP_PACE = 0.75;
const LETS_GO = 0.1;      // before the very top the lip gives the rest
const PORTION = 0.008;

export class Puller {
  // free: how much of the way comes as fast as any hand; hugs: where the Mud holds on
  constructor({ pace, free = 0, hugs = [], bud = 0, on = {} }) {
    Object.assign(this, { pace, free, hugs, on, way: free + 1 });
    this.r = 0;
    this.h = 0;
    this.bud = bud;
    this.held = false;
    this.away = 0;
    this.trouble = 0;       // seconds of shaking so far
    this.done = false;
    this.hugged = 0;        // hugs that are over
    this.squeeze = 0;
    this.rest = 0;
    this.leap = 0;
    this.sinceUp = 9;
    this.upwards = 0;
    this.left = 0;
    this.climbing = false;
  }

  get d() { return Math.min(this.h, this.r + SOCK); }
  get x() { return this.d - this.r; }
  get long() { return clamp((this.x - SHORT) / (SOCK - SHORT)); }
  get inHug() { return this.hugged < this.hugs.length && this.r >= this.hugs[this.hugged]; }
  get tight() { return this.inHug && (this.squeeze < SQUEEZE || !this.resting); }
  get resting() { return !this.held || this.sinceUp > REST; }
  get steps() { return this.inHug ? Math.min(STEPS, Math.ceil(this.rest / STEP)) : 0; }
  get shaking() { return !this.away && !this.done && (this.tight || (!this.inHug && this.x >= SOCK - 1e-3)); }

  grab() { this.held = true; this.h = this.d; this.sinceUp = 9; this.upwards = 0; }

  move(units) {
    if (this.away > 0 || units <= 0) return;
    this.h = Math.min(this.way, this.h + units / FINGER);
    this.upwards += units;
    if (this.upwards >= 6) { this.upwards = 0; this.sinceUp = 0; }
  }

  drop() { this.held = false; this.h = this.d; }
  hop() { if (this.away <= 0) this.h = Math.min(this.way, this.d + HOP); }

  tick(dt) {
    this.left += dt;
    while (this.left > 1e-9 && !this.done) {
      const q = Math.min(PORTION, this.left);
      this.left -= q;
      this.#step(q);
    }
  }

  #step(q) {
    const { on } = this;
    this.climbing = false;
    if (this.away > 0) {
      this.away -= q;
      if (this.away <= 0) { this.away = 0; on.back?.(); }
      return;
    }
    this.sinceUp += q;
    if (this.sinceUp > REST) this.upwards = 0;
    if (!this.held && this.h > this.r) this.h = Math.max(this.r, this.h - SINK * q);
    if (this.leap > 0) {
      const a = Math.min(this.leap, LEAP_PACE * q);
      this.leap -= a;
      this.r += a;
      this.h = Math.max(this.h, this.r);
      return;
    }
    if (this.inHug) { this.#hug(q); return; }
    const before = this.x;
    const up = Math.min(Math.max(0, before), (this.r < this.free - 1e-9 ? FREE_PACE : this.pace) * q);
    this.r += up;
    this.climbing = up > 0;
    if (this.x < SHORT) this.#swell(up);
    this.trouble = this.x >= SOCK - 1e-3 ? this.trouble + q : 0;
    if (this.trouble >= SLIP) {
      this.trouble = 0;
      this.away = AWAY;
      on.pwip?.();
    } else if (this.r >= this.way - LETS_GO) this.#out();
  }

  #swell(up) {
    if (!up) return;
    this.bud += up / BUD;
    if (this.bud >= 1) { this.bud -= 1; this.on.flowers?.(); }
  }

  #hug(q) {
    const { on } = this;
    if (!this.squeeze) on.squeeze?.(this.hugged);
    this.r = this.hugs[this.hugged];
    this.trouble = 0;
    this.squeeze += q;
    if (this.squeeze < SQUEEZE || !this.resting) return;
    const steps = this.steps;
    this.rest += q;
    if (this.steps > steps) on.step?.(this.steps);
    if (this.rest < STEP * STEPS) return;
    this.hugged++;
    this.squeeze = this.rest = 0;
    on.flowers?.();
    if (this.hugged === this.hugs.length) this.#out();
    else { this.leap = LEAP; on.leap?.(); }
  }

  #out() {
    this.done = true;
    this.on.release?.();
  }
}
