// Swelling. A touch is one gulp, a held finger is many, and letting go never loses size.
import { TINY } from './poff.js';
import { LINES } from './lines.js';
import { clamp } from './spring.js';

const GULP_OWED = 350; // what a touch is worth, however short
const RESTING = 1200; // a finger that was left lying there drinks again after this
const EYES_AHEAD = 250; // eyes are faster than fingers
export const LONG_TOUCH = 600;
export const FITS = { from: 0.9, to: 1.12 };
const NEARLY = { from: 0.95, to: 1.1 };

export const growth = S => 16 + 0.09 * S; // units per second

// How the log lies when Poff is q times as big as the friend.
export const tiltFor = q => (q < 1 ? -Math.min(1, (1 - q) / 0.5) : Math.min(1, (q - 1) / 0.3));

// The part all fillings share: counting what he owes, growing, gulping, squeaking.
export class Drinking {
  constructor(game, { gulpEvery = 240 } = {}) {
    this.game = game;
    this.gulpEvery = gulpEvery;
    this.owed = 0;
    this.restFor = 0;
    this.gulpIn = 0;
    this.drinking = false;
    this.sizes = [];
    this.squeak = null;
    this.done = new Promise(resolve => { this.resolve = resolve; });
  }

  finish(result) {
    this.owed = 0;
    this.quiet();
    this.game.hands.rest();
    this.resolve(result);
  }
  quiet() {
    this.squeak?.stop();
    this.squeak = null;
  }

  touch() {
    this.owed = GULP_OWED;
    this.restFor = 0;
    if (!this.drinking) this.gulpIn = 0;
  }

  // Is somebody asking him to drink right now?
  asked(dt) {
    const { hands } = this.game;
    if (hands.down && hands.resting) {
      this.restFor += dt;
      if (this.restFor >= RESTING && this.owed <= 0) {
        hands.resting = false;
        this.restFor = 0;
      }
    }
    return hands.pressing || this.owed > 0;
  }

  // Grows for one frame. True when a gulp started in it.
  swallow(dt, slow = 1, limit = Infinity) {
    const { poff, bubbles } = this.game;
    this.owed -= dt;
    poff.S = Math.min(limit, poff.S + (growth(poff.S) * slow * dt) / 1000);
    this.sizes.push([this.game.time, poff.S]);
    while (this.sizes.length > 2 && this.game.time - this.sizes[1][0] > EYES_AHEAD) this.sizes.shift();
    if (!this.drinking) {
      this.drinking = true;
      this.startedDrinking();
    }
    if (poff.S > 190) this.rubGlass(dt);
    this.gulpIn -= dt;
    if (this.gulpIn > 0) return false;
    this.gulpIn = this.gulpEvery;
    bubbles.sip();
    return true;
  }

  rubGlass(dt) {
    this.rubIn = (this.rubIn ?? 200) - dt;
    if (this.rubIn > 0) return;
    this.rubIn = this.game.kit.rand(260, 620);
    this.game.sounds.skreek();
    this.game.tremble = 1;
  }

  startedDrinking() {
    const { poff, rivalEyes } = this.game;
    poff.longing = false;
    poff.setFace('O', 'wide');
    poff.lookAt(rivalEyes);
  }

  // The size he had when the eyes said "now", a moment before the finger lifted.
  get sizeSeen() { return this.sizes[0]?.[1] ?? this.game.poff.S; }

  sing(dt, tone) {
    this.squeak ||= this.game.sounds.squeak();
    this.squeak.set(dt, tone);
  }

  // Lips shut, a wobble, and a noise that says how big he is.
  holdIt() {
    const { poff, sounds, rivalEyes } = this.game;
    this.drinking = false;
    this.quiet();
    poff.setFace('shut');
    poff.wobble();
    sounds.pip(poff.S);
    poff.glance(() => ({ x: poff.x, y: poff.y }), rivalEyes, null);
  }

  // Many children press the friend first. It answers, and shows who should be pressed.
  touchFriend(friend) {
    const { kit, poff } = this.game;
    friend.lookAt(() => poff.eyePoint);
    friend.leanTo(-8, 700);
    if (!this.drinking) {
      kit.sfx('squeak', { pitch: 1.5, vol: 0.5 });
      poff.playSwell(poff.S < 60 ? 0.23 : 0.1);
    }
    this.friendTouches = (this.friendTouches || 0) + 1;
    if (this.friendTouches === 3) {
      this.friendTouches = 0;
      this.game.repeatInstruction();
      kit.showHint();
    }
  }
}

// Somebody sits on the seat, and the log shows who is bigger.
export class Filling extends Drinking {
  constructor(game, friend, { opening = false, pause = 350, teach = false, tooBig = 1.4, onSize, judgeNow = false } = {}) {
    super(game);
    Object.assign(this, { friend, opening, teach, tooBig, onSize, pauseMs: pause, drinking: judgeNow });
    this.misses = 0;
    this.longPauses = 0;
    this.idle = 0;
    this.state = 'fill';
    this.taps = 0;
    this.saidSmaller = -Infinity;
    game.log.goal = tiltFor(this.q);
  }

  finish(result) {
    this.dotted?.remove();
    super.finish(result);
  }

  get q() { return this.game.poff.S / this.friend.S; }
  get help() { return this.misses >= 2 || this.longPauses >= 2; }
  get stopsItself() { return this.opening || this.help; }

  slow(q = this.q) {
    if (this.opening) return 0.75;
    if (q >= NEARLY.from && q < NEARLY.to) return this.misses ? 0.25 : 0.35;
    return 1;
  }

  touch() {
    if (this.state === 'ping') {
      this.game.poff.playSwell();
      return;
    }
    super.touch();
    this.friendTouches = 0;
    this.idle = 0;
  }

  lift(ms) {
    this.taps = ms < 220 ? this.taps + 1 : 0;
    if (this.opening && this.taps === 4) this.game.say(LINES.keepHolding);
    if (this.state !== 'fill') return;
    const seen = this.sizeSeen / this.friend.S;
    if (ms >= LONG_TOUCH && this.q >= FITS.from && seen <= FITS.to) this.fits();
  }

  step(dt) {
    const asked = this.state !== 'ping' && this.asked(dt);
    if (this.state === 'pause') this.stepPause(dt, asked);
    else if (this.state === 'fill') this.stepFill(dt, asked);
    if (this.state !== 'ping' && this.state !== 'done') this.game.log.goal = tiltFor(this.q);
  }

  stepFill(dt, asked) {
    if (!asked) {
      if (this.drinking) this.judge();
      else this.waitForMore(dt);
      return;
    }
    const before = this.q;
    if (this.swallow(dt, this.slow(), before < 1 ? this.friend.S : Infinity)) {
      this.game.log.push(0.6);
      this.game.sounds.creak(0.5);
    }
    const { q } = this;
    this.onSize?.(this.game.poff.S);
    this.showSign(before, q);
    const clean = Math.abs(q - 1) < 0.004;
    this.sing(dt, { pitch: 260 * 4 ** Math.min(q, 1.3), vol: 0.03 + 0.06 * Math.min(q, 1.3), clean });
    if (before < 1 && q >= 1) this.levelNow();
    else if (q >= this.tooBig) this.bigger();
    else if (!this.game.hands.pressing && q >= FITS.from && q <= FITS.to) this.fits();
  }

  touchFriend(friend) { if (this.state === 'fill') super.touchFriend(friend); }

  // Raised arms mean one thing only: let go now.
  showSign(before, q) {
    if (before < NEARLY.from && q >= NEARLY.from) {
      this.friend.calm = false;
      this.friend.takePose('up');
      this.friend.react({ mouth: 'open', eyes: 'wide' }, 900);
      if ((this.teach || this.misses) && !this.opening) this.game.say(LINES.now);
    }
  }

  levelNow() {
    this.friend.takePose('open');
    if (this.stopsItself) {
      this.game.poff.react({ mouth: 'O', eyes: 'wide' }, 300);
      this.game.kit.sfx('squeak', { pitch: 0.8, vol: 0.8 });
      this.fits();
      return;
    }
    this.state = 'pause';
    this.pauseLeft = this.misses ? 1000 : this.pauseMs;
    this.game.poff.setFace('shut', 'wide');
    this.game.kit.sfx('tap', { pitch: 0.7 });
  }

  stepPause(dt) {
    const { hands } = this.game;
    this.sing(dt, { pitch: 1040, vol: 0.08, clean: true });
    if (!hands.pressing) {
      this.fits();
      return;
    }
    this.pauseLeft -= dt;
    if (this.pauseLeft > 0) return;
    this.state = 'fill';
    this.friend.flapping = true;
    this.game.poff.setFace('O', 'wide');
  }

  judge() {
    if (this.q >= FITS.from && this.q <= FITS.to) this.fits();
    else if (this.q < FITS.from) this.smaller();
    else this.bigger();
  }

  fits() {
    const { poff, kit } = this.game;
    const from = poff.S;
    this.state = 'done';
    this.holdIt();
    this.friend.flapping = false;
    this.friend.takePose('open');
    kit.tween(250, k => { poff.S = from + (this.friend.S - from) * k; });
    this.finish('fits');
  }

  smaller() {
    const { kit, time, say } = this.game;
    this.holdIt();
    this.idle = 0;
    this.friend.lookAt(() => this.game.poff.eyePoint);
    kit.after(500, () => {
      if (this.state !== 'fill' || this.drinking) return;
      this.friend.gesture('pat', 420);
      kit.sfx('drum', { pitch: 1.5, vol: 0.35 });
    });
    if (this.opening || time - this.saidSmaller < 6000) return;
    this.saidSmaller = time;
    say(LINES.smaller);
  }

  waitForMore(dt) {
    const { poff, rivalEyes } = this.game;
    const before = this.idle;
    this.idle += dt;
    if (poff.S <= TINY + 1) poff.longing = true;
    else if (before < 1200 && this.idle >= 1200) {
      poff.setFace('O');
      poff.lookAt(rivalEyes);
    }
    if (poff.S > TINY + 1 && this.idle >= 3000) {
      this.idle = 1200;
      this.longPauses++;
      poff.hop(18);
      this.offerHelp();
    }
  }

  offerHelp() {
    if (!this.help || this.opening || this.dotted) return;
    this.dotted = this.game.bubbles.dotted(this.friend);
    this.game.instructWhen(this.game.spoken, LINES.fill, this.done);
  }

  async bigger() {
    const { poff, log, kit, sounds, hands, bubbles } = this.game;
    const { friend, q } = this;
    this.state = 'ping';
    this.holdIt();
    this.owed = 0;
    const fingerStays = hands.down;
    hands.rest();
    friend.flapping = false;
    poff.setFace('shut', 'wide');
    log.swingTo(1);
    log.push(3);
    kit.sfx('boing', { pitch: friend.spec.ping });
    friend.play();
    const helpIsNext = this.misses === 1; // then Tipi has something else to say
    this.game.say(fingerStays || helpIsNext || friend.kind === 'whale' ? LINES.up(friend.name) : LINES.upAgain(friend.name));
    poff.lookAt(() => friend.middle);
    await friend.ping(clamp((q - 1) / 0.4, 0.3, 1));
    this.game.bomp(friend);
    log.swingTo(tiltFor(0.86));
    const from = poff.S;
    kit.sfx('squeak', { pitch: 1.25, vol: 0.8 });
    kit.sfx('bubble', { pitch: 0.8 });
    bubbles.hic();
    poff.react({ mouth: 'O', eyes: 'squeeze' }, 420);
    kit.tween(220, k => { poff.S = from + (friend.S * 0.86 - from) * k; });
    this.misses++;
    kit.miss();
    await kit.wait(260);
    poff.setFace('shut');
    this.state = 'fill';
    this.sizes = [];
    this.restFor = 0;
    this.idle = 0;
    this.offerHelp();
  }

  move() {
    if (this.state !== 'fill' || this.drinking) return null;
    return { hold: this.game.poffPoint, ms: Math.max(250, this.timeTo(1.02 * this.friend.S)) };
  }

  // How long he needs to be that big, slow zone and pause included.
  timeTo(goal) {
    let S = this.game.poff.S;
    let ms = 0;
    while (S < goal && ms < 20000) {
      S += growth(S) * this.slow(S / this.friend.S) * 0.01;
      ms += 10;
    }
    return ms + (this.stopsItself ? 0 : this.misses ? 1000 : this.pauseMs);
  }
}
