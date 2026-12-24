// Help for a child who is busy somewhere else. Sand is never a mistake; it is only a question of who shows
// what is still to do: first the guest himself, then the paint, which rolls over to him on its own.
import { Bit } from './bits.js';
import { Cells, middleOf } from './cells.js';
import { LINES } from './lines.js';
import { dist } from './geometry.js';
import { mixNum } from './rigs.js';

const APART = 4000; // ms between two helping hands
const LOOSE_AFTER = 4000, ASK_AFTER = 8000, ROLL_AFTER = 15000, ROLL_AGAIN = 8000;
const ENOUGH_FOR_BIT = 0.55, ROLL_UP_TO = 0.6;
const NEAR_MISS = 150;
const LONG_WAITS = [25000, 45000];
const HINT_HAND_AT = 7000;

export class Help {
  constructor(game) {
    this.game = game;
    this.kit = game.kit;
    this.lastTouch = 0;
    this.watch(null);
  }

  // A new guest has lain down.
  watch(act) {
    Object.assign(this, { act, still: 0, sinceHelp: APART, waited: 0, asked: false, boosts: 0, rollAt: ROLL_AFTER, progress: null });
    this.bit = null;
  }

  hear({ echo }) { if (!echo) this.lastTouch = this.game.now; }

  // The guest who still needs paint, and nothing else.
  get guest() { return this.act?.waiting.find(g => g.state === 'lying' && !g.covered) || null; }

  step(dt) {
    const { guest, game } = this, leftOver = this.act?.leftOver || null;
    if (this.bit && this.bitOf.state !== 'lying') this.bit.hide();
    if (!(guest || leftOver) || game.gag || game.now - this.lastTouch > HINT_HAND_AT) return;
    if (this.gotOn(guest, leftOver)) Object.assign(this, { still: 0, rollAt: ROLL_AFTER });
    this.still += dt;
    this.sinceHelp += dt;
    if (guest) this.growBrush(guest, dt);
    if (this.sinceHelp >= APART && (leftOver ? this.pointOut(leftOver) : this.helpGuest(guest))) this.sinceHelp = 0;
  }

  // Has there been anything new since the last look?
  gotOn(guest, leftOver) {
    const before = this.progress;
    this.progress = leftOver ? leftOver.progress : null;
    return this.progress !== before || (!leftOver && guest.time - guest.lastProgress < 100);
  }

  helpGuest(guest) {
    const share = guest.stamped ? guest.share : 0;
    if (this.still > LOOSE_AFTER && share >= ENOUGH_FOR_BIT && !this.bit) return this.looseBit(guest);
    if (this.still > ASK_AFTER && share < ENOUGH_FOR_BIT && !this.asked) return this.ask(guest);
    if (this.still > this.rollAt && share < ROLL_UP_TO) {
      this.rollAt += ROLL_AGAIN;
      return this.roll(guest);
    }
    return false;
  }

  // The stars in their row, a cross face or a bare cheek: it calls, Tipi says so, and then the paint goes there.
  pointOut({ at, line, call, rolled, r }) {
    if (this.still > this.rollAt) {
      this.rollAt += ROLL_AGAIN;
      const from = this.game.brush.at || this.game.brush.lastAt;
      if (from) this.game.brush.roll(from, { x: at.x, y: at.y }, r).then(rolled);
      return !!from;
    }
    if (!call || this.still < LOOSE_AFTER) return false;
    call();
    this.game.ring(at);
    if (this.still > ASK_AFTER && !this.asked) {
      this.asked = true;
      this.tell(line);
    }
    return true;
  }

  // Only if nothing else is being said, and only while it is still news.
  tell(line) {
    const { progress } = this;
    return this.game.voice.say(line, { rest: 500, fits: () => this.act && this.progress === progress });
  }

  // A strip of him comes loose where most of him still shows.
  looseBit(guest) {
    const { game } = this;
    const bare = game.cells.largestBare(guest.inside), run = guest.edge.longestRun();
    if (bare.length < 3 && !run.length) return false;
    const spot = bare.length >= 3 ? middleOf(bare) : run[Math.floor(run.length / 2)].mid;
    const bit = (this.bit = new Bit(game, { ...spot, rot: this.kit.rand(-30, 30) }));
    this.bitOf = guest;
    game.ring(spot);
    if (!this.saidLoose) game.voice.say(LINES.stillShows, { rest: 500, fits: () => !bit.hidden }).then(said => { this.saidLoose ||= said; });
    bit.whenGone.then(() => {
      this.bit = null;
      if (guest.state !== 'lying') return;
      game.cells.paint(bit, bit, 70);
      guest.edge.passed(bit, bit, 90).forEach(s => guest.close(s));
    });
    return true;
  }

  // He admires the paint next door, and pats his own bare belly.
  ask(guest) {
    this.asked = true;
    this.kit.sfx('hum', { pitch: 1.4 });
    guest.patBelly?.();
    guest.ripple = 14;
    this.tell(LINES.rubHim);
    return true;
  }

  // Called when a finger leaves the sheet: paint that nearly reached him goes the rest of the way by itself.
  strokeEnded(at, startedAt) {
    const { guest } = this;
    if (!guest || !at || guest.lastProgress > startedAt || (guest.stamped && guest.share >= ROLL_UP_TO)) return;
    if (this.sinceHelp < APART || !guest.points.some(p => dist(p, at) < NEAR_MISS)) return;
    if (this.roll(guest, at)) this.sinceHelp = 0;
  }

  roll(guest, from = this.game.brush.at || this.game.brush.lastAt) {
    if (!from) return false;
    const bare = guest.state === 'lying' ? this.game.cells.bare(guest.inside) : [];
    if (!bare.length) return false;
    const to = bare.map(Cells.centre).reduce((p, q) => (dist(p, from) < dist(q, from) ? p : q));
    const inside = { x: mixNum(to.x, guest.at.x, 0.25), y: mixNum(to.y, guest.at.y, 0.25) };
    this.game.brush.roll(from, inside);
    return true;
  }

  growBrush(guest, dt) {
    this.waited += dt;
    if (this.boosts >= LONG_WAITS.length || this.waited < LONG_WAITS[this.boosts]) return;
    this.boosts++;
    this.game.brush.boost *= 1.33;
    for (const g of this.act.guests) {
      g.need.inside -= 0.1;
      g.need.edge -= 0.1;
    }
  }

  // The guest is hidden: the brush is its old self again.
  over() {
    this.game.brush.boost = 1;
    this.bit?.hide();
    this.watch(null);
  }
}
