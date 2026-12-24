// The four rounds: who comes, how they behave together, and what the child should do about them.
import { Bit } from './bits.js';
import { middleOf } from './cells.js';
import { Eel, Flop, Star, Tiny } from './guests.js';
import { LINES } from './lines.js';
import { TURN, dist, segmentDistance } from './geometry.js';
import { alongEdge, alongEel, overBare, overMiddle, rub, through } from './moves.js';

// One guest who lies there until he is hidden. The others build on this.
class Act {
  constructor(game, guests) {
    this.game = game;
    this.kit = game.kit;
    this.guests = guests;
    game.guests.push(...guests);
    this.whenHidden = Promise.all(guests.map(g => g.whenHidden));
  }

  get lead() { return this.guests[0]; }
  get waiting() { return this.guests.filter(g => g.state === 'lying' || g.state === 'row'); }
  get share() { return this.guests.reduce((n, g) => n + (g.stamped ? g.share : 0), 0) / this.guests.length; }
  wants(p) { return this.waiting.some(g => g.isClose(p)); }
  enter() { return this.lead.enter(); }
  leave(how) { return this.lead.leave(how); }

  // What still shows although nobody lies there waiting for paint. Help points it out to a child who is busy
  // elsewhere: { at, progress, line, call(), rolled(), r }. progress is any number that changes when the child
  // gets on with it, rolled() is what happens when a drop of paint has found its own way there.
  get leftOver() { return null; }

  // Somewhere on a guest that still needs paint.
  barePoint() {
    const g = this.waiting[0];
    if (!g) return null;
    const bare = this.game.cells.largestBare(g.inside);
    return g.state === 'row' ? { ...g.centre } : bare.length ? middleOf(bare) : { ...g.at };
  }

  move() {
    const g = this.waiting[0];
    if (!g) return null;
    if (!g.stamped || g.share < g.need.inside) return overBare(g);
    return g.covered ? overMiddle(g) : alongEdge(g);
  }
}

export class FlopAct extends Act {
  constructor(game) {
    super(game, [new Flop(game)]);
    this.key = 'flop';
    this.peepSpot = { x: 30, y: -250 };
  }
}

const STAR_PLACES = [[60, -320], [205, -335], [335, -290], [110, -185], [275, -172]];

export class StarsAct extends Act {
  constructor(game) {
    super(game, STAR_PLACES.map(([x, y], i) => new Star(game, i, { x, y }, { x: -230 + i * 135, y: -20 })));
    this.key = 'stars';
    this.peepSpot = { x: 250, y: -240 };
    this.whenHidden = this.whenHidden.then(() => this.waveArms());
  }

  enter() {
    return Promise.all(this.guests.map((s, i) => this.kit.wait(i * 200).then(() => s.enter())));
  }

  // A dab tickles the nearest star, a sweep every one it crosses.
  hear({ a, b, reach, splat, echo }) {
    if (echo) return;
    const row = this.guests.filter(g => g.state === 'row');
    if (!splat) row.filter(g => segmentDistance(g.centre, a, b) < reach + 40).forEach(g => g.tumble());
    else row.filter(g => dist(g.centre, b) < 126).sort((g, h) => dist(g.centre, b) - dist(h.centre, b)).slice(0, 1).forEach(g => g.tumble());
  }

  // They do everything together, so one arm after another has to wave.
  async waveArms() {
    const { kit, game } = this;
    const spot = (star, a, far) => ({ x: star.at.x + Math.cos(a) * far, y: star.at.y + Math.sin(a) * far });
    // Not where Pinch is peeping, or it would look like one of hers.
    const choices = kit.shuffle(this.guests).map(star => ({
      star, arms: [1, 2, 3, 4].map(n => (n / 5) * TURN - TURN / 4).filter(a => !game.pinch.peepsOver(this.peepSpot, spot(star, a, 80))),
    })).filter(({ arms }) => arms.length);
    for (let i = 0; i < 3; i++) {
      const { star, arms } = choices[i], a = kit.pick(arms);
      const bit = new Bit(game, { kind: 'arm', size: 1.25, ...spot(star, a, 34), rot: (a * 180) / Math.PI + 90 });
      star.sing(0.4);
      await bit.whenGone;
      star.sing(0.5);
      await kit.wait(i < 2 ? 90 : 200);
    }
  }

  // The stars in their row, and later the arm that sticks out.
  get leftOver() {
    if (this.guests.some(s => s.state === 'lying' && !s.covered)) return null;
    const row = this.guests.filter(s => s.state === 'row'), [first] = row;
    if (!first) return this.game.bits.find(b => !b.hidden)?.leftOver || null;
    return {
      at: first.rowAt, progress: row.length, line: LINES.rubStars,
      call: () => row.forEach((s, i) => this.kit.after(i * 90, () => s.beckon())),
      rolled: () => { if (first.state === 'row') first.tumble(); },
    };
  }

  async leave() {
    const { kit, game } = this;
    this.guests.forEach((s, i) => kit.after(i * 60, () => { s.face.only(0); s.face.set('open'); s.showFace(); }));
    game.sounds.eep(0.3);
    await kit.wait(420);
    this.guests.forEach(s => s.cutLoose());
    game.sounds.peel();
    await Promise.all(this.guests.map((s, i) => this.frisbee(s, i)));
  }

  // Spins up, flies one loop in line with the others, and drops back into its own hole.
  async frisbee(s, i) {
    const { kit } = this;
    await kit.wait(i * 70);
    s.sing(0.5);
    const from = { ...s.at }, loop = 2100 - i * 20;
    await kit.tween(loop, (_, k) => {
      const a = k * TURN, away = Math.sin(k * Math.PI);
      const p = s.lure({ x: from.x - 260 * (1 - Math.cos(a)) * 0.9 + 60 * Math.sin(a) * (1 + i * 0.2), y: from.y + 250 * (1 - Math.cos(a + 0.35) - (1 - Math.cos(0.35))) * 0.9 }, k);
      s.put({ x: from.x + (p.x - from.x) * Math.min(1, away * 3), y: from.y + (p.y - from.y) * Math.min(1, away * 3) }, k * k * (3 - 2 * k) * TURN * 4);
      s.lift = Math.min(1, away * 2.5);
      s.grow = 1 + away * 0.16;
    }, 'linear');
    await kit.wait(i * 45);
    s.put(from, 0);
    s.lift = 0;
    s.grow = 1;
    s.fitIn();
    s.sing(0.3);
  }

  move() {
    const row = this.guests.filter(g => g.state === 'row');
    if (row.length) return through(row.slice(0, 3).map(g => g.centre));
    const lying = this.waiting;
    if (!lying.length) return null;
    const bare = lying.filter(g => !g.stamped || g.share < g.need.inside);
    return through((bare.length ? bare : lying).slice(0, 3).map(g => g.at));
  }
}

export class EelAct extends Act {
  constructor(game) {
    super(game, [new Eel(game)]);
    this.key = 'eel';
    this.peepSpot = { x: 150, y: -228 }; // well above his cross face, which is the joke of this round
  }

  move() {
    const eel = this.lead;
    if (eel.state !== 'lying') return null;
    if (eel.onlyFace) return eel.held || eel.blowing ? null : rub(eel.faceSpot);
    return alongEel(eel.asking);
  }

  // His face. A drop that rolls over it gets blown away like all paint, but the third time is up to the child.
  get leftOver() {
    const eel = this.lead;
    if (!eel.onlyFace || eel.held || eel.blowing) return null;
    return { at: eel.faceSpot, progress: eel.blows, line: LINES.stillShows, call: () => eel.beckon(), rolled() {}, r: eel.blows < 2 ? 80 : 45 };
  }

  barePoint() {
    const eel = this.lead;
    return super.barePoint() && eel.stamped && eel.share > 0.9 ? { ...eel.faceSpot } : super.barePoint();
  }
}

// Bits of everybody that can stick out in the last round, and who winks when one is found.
const BIT_SPOTS = [
  { x: -350, y: -255, rot: -90, owner: 'flop' }, { x: 75, y: -140, rot: 200, kind: 'arm', owner: 'star', star: 3 },
  { x: 365, y: -325, rot: 65, kind: 'arm', owner: 'star', star: 2 }, { x: -370, y: 20, rot: -95, owner: 'eel' },
  { x: -335, y: 160, rot: -40, owner: 'tiny' }, { x: 320, y: 340, rot: 130, owner: 'tiny' },
];
const APART = 300;
const STILL_MS = 4000, BEG_MS = 8000;
const FOUND = ['C5', 'E5', 'G5', 'C6'];

export class TinyAct extends Act {
  constructor(game) {
    super(game, [new Tiny(game)]);
    this.key = 'tiny';
    this.searching = null;
    this.whenHidden = this.whenHidden.then(() => this.search());
  }

  // Something enormous is coming down.
  async enter() {
    const { kit, game } = this, tiny = this.lead;
    game.eyes.allLookAt({ x: 0, y: -900 }, 1700);
    const shadow = kit.stage.add('<ellipse rx="400" ry="190" fill="#2B2350" opacity=".2"/>', { parent: game.sheet.groups.edges, x: 0, y: 250, scale: 0.6 });
    for (const scale of [0.75, 0.875, 1]) {
      shadow.to({ scale }, 260, 'back');
      kit.sfx('drum', { pitch: 0.5, vol: 0.5 });
      await kit.wait(500);
    }
    kit.after(0, () => shadow.remove()); // from his first frame on he covers it, but it would lie on top of him
    await tiny.fall();
    tiny.land();
    game.sounds.whump();
    for (const [x, y] of [[-330, 380], [-180, 60], [0, 400], [200, 60], [340, 380], [-380, 180]]) game.puff({ x, y }, '#FBF6E0');
    game.friendsHop(1.5, true);
    game.reef.clap();
    game.brush.big = 1.4;
    game.choose(game.reef.clams[0]);
    game.reef.clams.forEach((c, i) => kit.after(300 + i * 130, () => c.spit({ x: -180 + i * 190, y: 160 + i * 60 }, 60)));
    kit.after(420, () => tiny.coverEyes());
  }

  step() {
    const tiny = this.lead;
    // A quick painter is there before Tipi has even said who this is.
    if (this.introduced && !this.saidHalf && tiny.state === 'lying' && tiny.stamped && tiny.share > 0.5) {
      this.saidHalf = true;
      this.game.voice.say(LINES.halfTiny, { rest: 700, within: 20000, fits: () => tiny.state === 'lying' });
    }
    if (this.searching) this.searchStep();
  }

  async search() {
    const { kit, game } = this;
    game.brush.big = game.brush.boost = 1;
    await kit.wait(600);
    game.sounds.eep(0.5);
    this.bitsLeft = this.pickSpots().map(spot => Object.assign(new Bit(game, { ...spot, size: 1.2 }), { spot, wagging: false }));
    game.voice.instruction(LINES.bits, { fits: () => this.bitsLeft.length > 1 });
    this.startSearch();
    let found = 0;
    while (this.bitsLeft.length) {
      const bit = await Promise.race(this.bitsLeft.map(b => b.whenGone));
      this.bitsLeft = this.bitsLeft.filter(b => b !== bit);
      kit.note(FOUND[found++], { type: 'bell', ms: 400 });
      this.wink(bit.spot);
      this.startSearch();
    }
    this.searching = null;
    game.eyes.allLookAt(null);
    await this.cheek();
  }

  // His cheek, or a bit. The bits squeak and wag by themselves.
  get leftOver() {
    const { peeking, lead: tiny } = this, bit = this.bitsLeft?.[0];
    if (peeking) return { at: peeking, progress: peeking.rubbed, line: LINES.stillShows, call: () => tiny.beckon(), rolled: () => { peeking.rubbed = Math.max(peeking.rubbed, 150); tiny.bulge.nudge(0.5); } };
    return bit ? { ...bit.leftOver, progress: this.bitsLeft.length, line: null, call: null } : null;
  }

  // Four of the six, every two of them far apart.
  pickSpots() {
    const { kit } = this;
    for (;;) {
      const some = kit.shuffle(BIT_SPOTS).slice(0, 4);
      if (some.every((p, i) => some.every((q, j) => i <= j || dist(p, q) >= APART))) return some;
    }
  }

  wink({ owner, star }) {
    const guest = this.game.guests.find(g => g.kind === owner && (star === undefined || g.index === star));
    guest?.bulge.nudge(0.7);
    this.game.friendsHop(0.2);
  }

  // For a while they lie quite still; only one painted eye gives a little sideways look.
  startSearch() {
    const { game } = this;
    this.stopTelling?.();
    this.searching = { since: game.now, called: 0 };
    this.bitsLeft.forEach(b => { b.begging = false; });
    game.eyes.allLookAt(null);
    const bit = this.kit.pick(this.bitsLeft);
    if (!bit) return;
    const [dx, dy] = [bit.x > 0 ? -120 : 120, bit.y > 0 ? -72 : 72];
    const teller = game.eyes.near(bit, 170) || game.eyes.open({ x: bit.x + dx, y: bit.y + dy }, { force: true });
    this.stopTelling = this.kit.every(1500, () => { if (!bit.begging) teller.staring = teller.staring ? null : bit; });
  }

  searchStep() {
    const { game, searching } = this, waited = game.now - searching.since;
    if (waited > BEG_MS && !this.bitsLeft[0]?.begging) {
      this.bitsLeft.forEach(b => { b.begging = true; });
      for (const e of game.eyes.list) e.staring = this.bitsLeft.reduce((p, q) => (dist(p, e) < dist(q, e) ? p : q));
    }
    const calls = Math.floor((waited - STILL_MS) / 2000) + 1;
    if (waited < STILL_MS || calls <= searching.called) return;
    searching.called = calls;
    this.bitsLeft[calls % this.bitsLeft.length].call();
  }

  // The last one is Tiny himself: he can't stand the silence and peeks.
  async cheek() {
    const { kit, game } = this, tiny = this.lead;
    await kit.wait(700);
    this.peeking = { x: 245, y: 225, rubbed: 0 };
    tiny.showPeek(true);
    game.sounds.eep(0.4);
    kit.sfx('hum', { pitch: 0.7 });
    this.cheekGone = new Promise(resolve => { this.peeking.done = resolve; });
    await this.cheekGone;
    this.peeking = null;
    tiny.showPeek(false);
    kit.sfx('giggle', { pitch: 0.6 });
    game.brush.echo({ x: 245, y: 230 }, 95);
    await kit.wait(450);
  }

  hear({ a, b, length, splat, echo }) {
    if (!this.peeking || echo || segmentDistance(this.peeking, a, b) > 125) return;
    this.peeking.rubbed += splat ? 70 : length;
    this.lead.bulge.nudge(0.12);
    if (this.peeking.rubbed >= 260) this.peeking.done();
  }

  wants(p) { return super.wants(p) || (this.peeking && dist(p, this.peeking) < 125); }

  barePoint() { return this.peeking || this.bitsLeft?.[0] || super.barePoint(); }

  move() {
    if (this.peeking) return rub(this.peeking);
    if (this.bitsLeft?.length) return rub(this.bitsLeft[0]);
    return super.move();
  }
}

