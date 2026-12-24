// Anybody who can sit on something: the log, the coral step, a friend's head, a bubble.
// The seat carries them up; when it stops they fly on a little, land, and wobble.
import { spring } from './spring.js';

const GRAVITY = 3400;

export class Rider {
  constructor(S) {
    this.S = S;
    this.ground = () => ({ x: 0, y: 0 });
    this.x = 0;
    this.y = 0;
    this.speed = 0;
    this.grounded = true;
    this.groundY = null;
    this.flight = null;
    this.squash = spring({ stiffness: 420, damping: 11 }); // above 0: tall and thin, below: short and wide
    this.lean = spring({ stiffness: 160, damping: 14 });
    this.onLand = () => {};
  }

  // Sits here from now on. `where` is asked again and again, because seats move and screens turn.
  // glued: carried along without ever leaving the seat, like somebody inside a bubble.
  sit(where, { glued = false } = {}) {
    this.ground = where;
    this.glued = glued;
    this.flight?.done(false); // nobody waits for a landing that never comes
    this.flight = null;
    this.settle();
  }

  // Straight onto the seat, wherever that is now.
  settle() {
    if (this.flight) return;
    const spot = this.ground();
    this.x = spot.x;
    this.y = this.groundY = spot.y;
    this.speed = 0;
    this.grounded = true;
  }

  hop(height) {
    if (this.flight || this.glued) return;
    this.speed = Math.min(this.speed, -Math.sqrt(2 * GRAVITY * height));
    this.grounded = false;
    this.squash.push(2.4);
  }

  // Flies in an arc to wherever `to` is by then. `bend` can hold the time back in the air.
  fly({ to = this.ground, ms, height, tick, bend = k => k }) {
    this.flight?.done(false);
    this.glued = false;
    const flight = { from: { x: this.x, y: this.y }, to, ms, height, tick, bend, t: 0 };
    flight.landed = new Promise(resolve => { flight.done = resolve; });
    this.flight = flight;
    this.squash.push(3);
    return flight.landed;
  }

  step(ms) {
    this.squash.step(ms);
    this.lean.step(ms);
    if (this.flight) this.stepFlight(ms);
    else if (this.glued) this.settle();
    else this.stepOnGround(ms);
  }

  stepFlight(ms) {
    const f = this.flight;
    f.t += ms;
    const raw = Math.min(1, f.t / f.ms);
    const k = f.bend(raw);
    const to = f.to();
    const y = f.from.y + (to.y - f.from.y) * k - f.height * 4 * k * (1 - k);
    this.speed = (y - this.y) / (ms / 1000);
    this.x = f.from.x + (to.x - f.from.x) * k;
    this.y = y;
    f.tick?.(raw, ms);
    if (raw < 1) return;
    this.ground = f.to;
    this.groundY = to.y;
    this.y = to.y;
    this.flight = null;
    const impact = Math.min(2200, (4 * f.height) / (f.ms / 1000));
    this.speed = 0;
    this.squash.push(-impact / 260);
    this.onLand(impact);
    f.done(true);
  }

  stepOnGround(ms) {
    const s = ms / 1000;
    const spot = this.ground();
    const last = this.groundY ?? spot.y;
    const rise = (spot.y - last) / s;
    this.groundY = spot.y;
    this.x = spot.x;
    this.speed += GRAVITY * s;
    this.y += this.speed * s;
    if (this.y < spot.y) {
      this.grounded = false;
      return;
    }
    const hit = this.speed - rise;
    this.y = spot.y;
    this.speed = rise;
    if (hit > 60) this.squash.push(-Math.min(6, hit / 210));
    if (!this.grounded && hit > 260) this.onLand(hit);
    this.grounded = true;
  }

  // Height above the seat, and how the body is stretched right now.
  get up() { return Math.max(0, (this.groundY ?? this.y) - this.y); }
  get stretch() { return Math.max(0.6, 1 + this.squash.value); }
}
