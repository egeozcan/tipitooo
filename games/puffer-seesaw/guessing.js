// The seat is empty: friends wait beside it, and only the eyes can tell how big is big enough.
// Nothing here gives the answer away. Whoever is closest to Poff's size jumps on, and then the log tells the truth.
import { Drinking, FITS, growth, LONG_TOUCH } from './drinking.js';
import { ALONE, seatAt } from './layout.js';
import { plumpDown } from './seating.js';

const SLOWER = 0.7;
const JUMPS_FROM = 0.75;
const CANT_WAIT = 1.25;
const KNEES_BEND = 500;
// How long "quiet" is depends on the last touch only: whoever sips is still comparing.
const quietAfter = touchMs => (touchMs >= LONG_TOUCH ? 1200 : 2500);

export const nearSpot = (game, friend) => () => ({ x: game.L.near(friend.S), y: game.L.step.top });
export const farSpot = (game, friend) => () => ({ x: game.L.far(friend.S), y: game.L.step.top });

export class Guessing extends Drinking {
  // waiting: one or two friends, the smaller one first
  constructor(game, waiting) {
    super(game, { gulpEvery: 340 });
    this.waiting = waiting;
    this.nearest = null;
    this.quietFor = 0;
    this.lastTouch = 0;
    this.askedAgain = true;
    this.jumping = false;
    game.log.friend = null;
    game.log.goal = ALONE;
    game.rival = waiting[0];
    game.poff.longing = false;
  }

  get closest() {
    const [a, b] = this.waiting;
    return b && this.game.poff.S >= Math.sqrt(a.S * b.S) ? b : a;
  }

  touch() {
    if (this.jumping) {
      this.game.poff.playSwell();
      return;
    }
    super.touch();
    this.friendTouches = 0;
    this.lastTouch = 0;
  }

  lift(ms) {
    this.lastTouch = ms;
    this.seen = this.sizeSeen;
  }

  touchFriend(friend) { if (!this.jumping) super.touchFriend(friend); }

  step(dt) {
    if (this.jumping) return;
    if (this.asked(dt)) this.stepDrinking(dt);
    else this.stepQuiet(dt);
  }

  stepDrinking(dt) {
    const { poff } = this.game;
    this.quietFor = 0;
    this.askedAgain = false;
    if (this.nearest) this.straighten(this.nearest);
    this.swallow(dt, SLOWER);
    this.sing(dt, { pitch: 260 * 4 ** (poff.S / 200), vol: 0.03 + 0.05 * Math.min(1.3, poff.S / 170) });
    if (this.closest !== this.nearest) this.invite(this.closest);
    const biggest = this.waiting.at(-1);
    if (poff.S >= CANT_WAIT * biggest.S) this.jump(biggest);
  }

  // "Me!" From now on this one is the ruler, and stands still.
  invite(friend) {
    const before = this.nearest;
    this.nearest = friend;
    this.game.rival = friend;
    friend.calm = false;
    friend.takePose('rest');
    friend.hop(42);
    friend.play(0.5);
    friend.react({ mouth: 'open' }, 500);
    friend.lookAt(() => this.game.poff.eyePoint);
    if (!before) return;
    before.crouch.goal = 1; // out of the way, so the view is free
    before.react({ mouth: 'oh' }, 700);
    this.game.kit.sfx('squeak', { pitch: 0.7, vol: 0.4 });
  }

  straighten(friend) {
    friend.crouch.goal = 0;
    friend.lookAt(() => this.game.poff.eyePoint);
  }

  stepQuiet(dt) {
    const { poff, L, log } = this.game;
    if (this.drinking) this.holdIt();
    if (!this.nearest) {
      poff.longing = true;
      return;
    }
    this.quietFor += dt;
    const patience = quietAfter(this.lastTouch);
    const q = poff.S / this.nearest.S;
    if (q < JUMPS_FROM) {
      if (this.quietFor < patience || this.askedAgain) return;
      this.askedAgain = true;
      poff.hop(18);
      poff.setFace('O');
      poff.lookAt(null);
      return;
    }
    if (this.quietFor > patience - KNEES_BEND) {
      this.nearest.crouch.goal = 0.24;
      this.nearest.lookAt(() => seatAt(L, 1, log.tilt));
    }
    if (this.quietFor > patience) this.jump(this.nearest);
  }

  async jump(friend) {
    const { game } = this;
    this.jumping = true;
    this.owed = 0;
    if (this.drinking) this.holdIt();
    friend.crouch.goal = 0;
    const other = this.waiting.find(f => f !== friend);
    if (other) this.makeRoom(other, other.S > friend.S);
    const q = game.poff.S / friend.S;
    const seen = (this.lastTouch >= LONG_TOUCH ? this.seen : game.poff.S) / friend.S;
    await plumpDown(game, friend, { height: 120 });
    this.finish({ friend, other, fits: q >= FITS.from && seen <= FITS.to });
  }

  makeRoom(other, stepsAside) {
    other.crouch.goal = stepsAside ? 0 : 0.7;
    other.lookAt(() => this.game.log.pearl);
    const to = stepsAside ? () => ({ x: this.game.L.aside, y: this.game.L.step.top }) : farSpot(this.game, other);
    other.fly({ to, ms: stepsAside ? 380 : 620, height: stepsAside ? 24 : 6 }).then(() => { other.crouch.goal = 0; });
  }

  move() {
    if (this.jumping || this.drinking) return null;
    const { poff } = this.game;
    const friend = this.nearest || this.waiting[0];
    if (poff.S >= JUMPS_FROM * friend.S) return null;
    let ms = 0;
    for (let S = poff.S; S < friend.S && ms < 20000; ms += 10) S += growth(S) * SLOWER * 0.01;
    return { hold: this.game.poffPoint, ms };
  }
}
