// One puller for everything that is stuck. The hand pulls ahead, the boots come after at their own pace,
// and what lies between is the sock. It knows no picture; it only tells what happened.
import { clamp } from './layout.js';

const FINGER = 440;       // stage units of finger for one whole way
const SOCK = 0.5;         // as long as the sock gets
const SHORT = 0.35;       // up to here all is well
const LED = 0.3;          // no longer than this while the Mud leads the boots up
const AWAY = 0.9;         // seconds barefoot in the air
const HOP = 0.5;
const SINK = 0.4;
const BUD = 0.4;          // of a way on a short sock, for one pair of flowers
const GENTLE = 0.5;       // of a bud under a slow hand, and its flowers get faces
const JERK = 0.3;         // letting go of a sock that is at its end lets the feet slip a step
const FREE_PACE = 2.5;
const SQUEEZE = 1.1, STEP = 0.3, STEPS = 3;
const PATIENCE = 3.2;     // seconds; after that the Mud gives in to a hand that never rests, at half the speed
const MOVING = 6, REST = 0.15;     // units up that count as pulling, and how long until they are forgotten
const LEAP = 0.15, LEAP_PACE = 0.75;
const LETS_GO = 0.1;      // before the very top the lip gives the rest
const PORTION = 0.008;

export class Puller {
  // free: how much of the way comes as fast as any hand; hugs: where the Mud holds on
  // slip: seconds of shaking, added up, until the feet come out of the boots
  // led: until the first flowers with a face the sock stays short, however quick the hand is
  constructor({ pace, slip = Infinity, free = 0, hugs = [], bud = 0, led = false, on = {} }) {
    Object.assign(this, { pace, slip, free, hugs, led, on, way: free + 1 });
    this.r = 0;
    this.h = 0;
    this.bud = bud;
    this.gentle = 0;        // how much of this bud has swollen under a hand that was pulling slowly
    this.held = false;
    this.away = 0;
    this.trouble = 0;       // seconds of shaking so far; a calm sock takes them back
    this.done = false;
    this.hugged = 0;        // hugs that are over
    this.squeeze = 0;
    this.rest = 0;
    this.tended = false;    // has a hand been there in this hug?
    this.leap = 0;
    this.upwards = 0;       // how much the hand has been moving up just now
    this.left = 0;
    this.climbing = false;
  }

  get d() { return Math.min(this.h, this.r + (this.led ? LED : SOCK)); }
  get x() { return this.d - this.r; }
  get long() { return clamp((this.x - SHORT) / (SOCK - SHORT)); }
  get loose() { return clamp(this.trouble / this.slip); }      // how far the feet are out of the boots
  get inHug() { return this.hugged < this.hugs.length && this.r >= this.hugs[this.hugged]; }
  get tight() { return this.inHug && this.squeeze < (this.resting ? SQUEEZE : PATIENCE); }
  get resting() { return !this.held || this.upwards < MOVING; }
  get steps() { return this.inHug ? Math.min(STEPS, Math.ceil(this.rest / STEP)) : 0; }
  get shaking() { return !this.away && !this.done && (this.tight || (!this.inHug && this.x >= SOCK - 1e-3)); }

  grab() { this.held = true; this.h = this.d; this.upwards = 0; }

  move(units) {
    if (this.away > 0 || units <= 0) return;
    this.h = Math.min(this.way, this.h + units / FINGER);
    this.upwards = Math.min(2 * MOVING, this.upwards + units);
  }

  drop() {
    if (this.shaking && !this.inHug && this.r >= this.free - 1e-9) this.trouble += JERK;
    this.held = false;
    this.h = this.d;
  }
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
    this.upwards = Math.max(0, this.upwards - (MOVING / REST) * q);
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
    if (this.x < SHORT && this.r > this.free) this.#swell(up);     // the little boots come too easily for flowers
    if (this.x < SHORT) this.trouble = Math.max(0, this.trouble - q / 2);
    else if (this.shaking && this.r >= this.free - 1e-9) this.trouble += q;
    if (this.trouble >= this.slip) {
      this.trouble = 0;
      this.slip = Infinity;       // once in a pull is funny, twice is not
      this.away = AWAY;
      on.pwip?.();
    } else if (this.r >= this.way - LETS_GO) this.#out();
  }

  #swell(up) {
    if (!up) return;
    this.bud += up / BUD;
    if (!this.resting) this.gentle += up / BUD;
    if (this.bud < 1) return;
    const slow = this.led || this.gentle >= GENTLE;
    if (this.led) { this.h = this.d; this.led = false; }      // from here on the hand is free, from where the animal is
    this.bud -= 1;
    this.gentle = 0;
    this.on.flowers?.(slow);
  }

  #hug(q) {
    const { on } = this;
    if (!this.squeeze) on.squeeze?.(this.hugged);
    this.r = this.hugs[this.hugged];
    this.trouble = 0;
    this.squeeze += q;
    this.tended ||= this.held;
    if (this.tight) return;
    const steps = this.steps;
    this.rest += this.resting ? q : q / 2;
    if (this.steps > steps) on.step?.(this.steps);
    if (this.rest < STEP * STEPS) return;
    this.hugged++;
    this.squeeze = this.rest = 0;
    on.flowers?.(this.tended);
    this.tended = false;
    if (this.hugged === this.hugs.length) this.#out();
    else { this.leap = LEAP; on.leap?.(); }
  }

  #out() {
    this.done = true;
    this.on.release?.();
  }
}
