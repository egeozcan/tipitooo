// Mr. Crumpet asks for his things back, and the child remembers which cheek to poke.
import { LINES, fill } from './lines.js';

const ASKING_MS = 700; // a wrong poke before this comes from a child who has not seen the bubble yet
const LOOK_MS = 520; // one cheek in the second look

export class Wishes {
  constructor(party) {
    Object.assign(this, { party, kit: party.kit, wish: [], left: [], worn: [], first: party.round === 0 });
  }

  // orders: [[a, b], [c]] means two things at once, then one.
  async grantAll(orders) {
    this.party.turn = this;
    for (const things of orders) await this.grant(things);
  }

  grant(things) {
    const { party } = this;
    Object.assign(this, {
      wish: things, left: [...things], worn: [], eager: [], joke: null,
      misses: 0, wandered: 0, bubblePokes: 0, inAir: 0, beat: 1500,
    });
    const [a, b] = things;
    let line = LINES.wish[a.id];
    if (b) line = fill(LINES.pair, { got: a.id, want: b.id });
    else if (this.first) line = fill(LINES.firstWish, { want: a.id });
    this.first = false;
    party.bubble.show(things);
    party.crumpet.mime(a.id);
    this.ask(line);
    this.asking();
    return new Promise(resolve => { this.done = resolve; });
  }

  ask(line) {
    const mine = (this.talking = {});
    this.line = line;
    this.kit.instruction(line).then(() => { if (this.talking === mine) this.talking = null; });
  }

  // The bubble asks from now on, and every clock that leads to help starts again.
  asking() {
    this.askedAt = this.party.now;
    this.quiet();
    this.kit.thaw();
  }

  quiet() {
    this.touchedAt = this.party.now;
    this.looked = false;
  }

  wants(thing) { return this.left.includes(thing); }
  get next() { return this.left[0] && this.party.where(this.left[0]); }
  // He is waiting, and nothing is flying, being used or going wrong.
  get waiting() { return this.left.length > 0 && !this.joke && !this.inAir; }

  move() {
    return this.joke || !this.next ? null : { tap: this.next.cheek.sprite };
  }

  // --- pokes ---
  pokeCheek(sib, cheek) {
    this.quiet();
    this.wandered = 0;
    this.stopLook();
    if (this.wants(cheek.thing)) {
      if (this.joke && !this.joke.over) this.holdBreath(sib, cheek);
      else this.payOff(sib, cheek);
      return true;
    }
    if (!this.waiting || this.party.now - this.askedAt < ASKING_MS) return false;
    this.playJoke(sib, cheek);
    return true;
  }

  pokeBubble() {
    this.quiet();
    this.wandered = 0;
    this.party.bubble.jiggle();
    if (!this.waiting) return;
    this.nudge();
    if (++this.bubblePokes > 1) this.show();
  }

  pokeCrumpet() {
    const { crumpet } = this.party;
    if (!this.left.length && !this.worn.length && !this.inAir) return false;
    crumpet.twitch();
    if (this.waiting) {
      this.stray();
      if (this.wandered % 4) this.nudge();
    }
    return true;
  }

  // "Not me. Them!"
  pokeNub() {
    const { party } = this;
    if (!this.left.length) return false;
    party.nub.refuse(undefined, { then: () => this.left.length && party.nub.pointTo(this.pointHere()) });
    this.stray();
    return true;
  }

  // In round 1 straight at the right one, later only at the whole row.
  pointHere() {
    const { round, row } = this.party;
    return (round === 0 && this.next?.sib.sprite) || row[1].sprite;
  }

  // Busy but lost: after four such pokes a nudge, after eight something stronger.
  stray() {
    this.quiet();
    if (!this.waiting) return;
    this.wandered++;
    if (this.wandered % 4) return;
    this.nudge();
    if (this.wandered >= 8) this.show();
  }

  // During a joke the cheek that is out keeps its own side of a double face.
  keepsSide(sib) { return this.joke?.sib === sib; }

  // --- a wish comes true ---
  async payOff(sib, cheek) {
    const { party, kit } = this;
    const { crumpet, bubble } = party;
    const { thing } = cheek;
    this.left = this.left.filter(t => t !== thing);
    this.inAir++;
    if (sib.slurping) {
      sib.holdBreath(cheek);
      await sib.slurping;
    }
    bubble.grant(thing);
    this.askedAt = Infinity;
    if (this.left.length) this.askNext();
    else kit.say(thing.id === 'umbrella' ? LINES.foundUmbrella : kit.pick(LINES.found));
    crumpet.prepare(thing.id);
    await sib.ptoo(cheek, crumpet.grip(thing.id));
    cheek.thing = null;
    crumpet.take(thing, thing.id);
    party.nub.grow();
    this.worn.push(thing);
    this.inAir--;
    if (this.worn.length < this.wish.length) return this.wearMeanwhile(thing);
    if (this.wish.length > 1) await crumpet.doubleAct(this.worn, thing.id);
    else await crumpet.use(thing.id, thing);
    this.tidy();
    this.done();
  }

  // The first of two: the bubble shrinks to the other picture and asks for that.
  askNext() {
    const [other] = this.left;
    this.ask(fill(LINES.pairNext, { want: other.id }));
    this.kit.after(350, () => { if (this.left.includes(other)) this.asking(); });
  }

  async wearMeanwhile(thing) {
    const { crumpet } = this.party;
    await crumpet.use(thing.id, thing);
    if (this.waiting) crumpet.mime(this.left[0].id);
  }

  tidy() {
    const { crumpet } = this.party;
    this.worn.forEach(t => { crumpet.drop(t); t.toTable(); });
    this.worn = [];
    crumpet.rest();
  }

  // --- the wrong thing ---
  // He uses it as if it were right, it misbehaves, and it goes home to the same cheek.
  async playJoke(sib, cheek) {
    const { party, kit } = this;
    const { crumpet } = party;
    const got = cheek.thing, [want] = this.left;
    const words = { got: got.id, want: want.id };
    const joke = (this.joke = { sib, over: false });
    kit.say(fill(LINES.joke[want.id], words));
    crumpet.prepare(want.id);
    await sib.ptoo(cheek, crumpet.grip(want.id));
    crumpet.take(got, want.id);
    await crumpet.use(want.id, got, { quick: true });
    await crumpet.misbehave(got, want.id);
    joke.over = true;
    if (this.eager.length) return this.passInTheAir(joke, cheek, got);
    await crumpet.chuckle();
    await this.sendHome(joke, cheek, got);
    if (this.left[0] !== want) return; // found it meanwhile
    this.afterMiss(sib, cheek, words);
  }

  async sendHome(joke, cheek, got) {
    const { crumpet } = this.party;
    const { sib } = joke;
    crumpet.drop(got);
    const home = sib.slurp(got, cheek, { ms: 420, height: 130, quick: true });
    sib.slurping = home;
    await home;
    sib.slurping = null;
    if (this.party.round === 0) sib.stayClear(cheek);
    if (this.joke === joke) this.joke = null;
  }

  // Poked while the joke still ran: it answers at once, and comes out the moment it can.
  holdBreath(sib, cheek) {
    sib.holdBreath(cheek);
    if (!this.eager.some(e => e.cheek === cheek)) this.eager.push({ sib, cheek });
  }

  passInTheAir(joke, cheek, got) {
    const { eager } = this;
    this.eager = [];
    this.sendHome(joke, cheek, got);
    eager.forEach((e, i) => this.kit.after(i * 400, () => this.payOff(e.sib, e.cheek)));
  }

  afterMiss(sib, cheek, words) {
    const { party, kit } = this;
    this.misses++;
    party.misses++;
    kit.sfx('boing', { vol: 0.5, pitch: 0.85 });
    sib.sprite.shake();
    sib.reveal(cheek, 2000);
    party.bubble.jiggle();
    party.crumpet.mime(this.left[0].id);
    if (this.misses > 1) this.giveAway(words);
    else kit.say(fill(LINES.afterJoke[party.misses % 2 ? 0 : 1], words), { queue: true });
    this.asking();
  }

  // Two jokes on one wish: the right cheek bulges in full colour and keeps jiggling.
  giveAway(words) {
    const { sib, cheek } = this.next;
    if (!cheek.bulging) sib.bulge(cheek, { ms: 0, colour: true });
    this.kit.say(fill(LINES.help, words), { queue: true });
    this.kit.showHint();
  }

  // --- help ---
  // Says where to look.
  nudge() {
    const { party, kit } = this;
    party.bubble.jiggle();
    if (!this.talking) this.ask(this.line);
    party.crumpet.turnRound();
    party.fullCheeks.forEach(({ sib, cheek }, i) => kit.after(250 + i * 120, () => sib.jiggle(cheek, 6)));
  }

  // Says more: the hand in round 1, a second look at every picture later on.
  show() {
    if (this.party.round === 0) this.handSoon();
    else this.secondLook();
  }

  // A moment later, because the finger that asked for it would hide it again.
  handSoon() {
    const at = this.touchedAt;
    this.kit.after(400, () => { if (this.waiting && this.touchedAt === at) this.kit.showHint(); });
  }

  async secondLook() {
    if (this.looking) return;
    const mine = (this.looking = {});
    this.kit.thaw();
    await this.kit.wait(450);
    for (const { sib, cheek } of this.party.fullCheeks) {
      if (this.looking !== mine) return;
      sib.reveal(cheek, 500);
      sib.jiggle(cheek, 5);
      cheek.thing.noise({ muffled: true });
      await this.kit.wait(LOOK_MS);
    }
    if (this.looking !== mine) return;
    this.looking = null;
    this.kit.thaw();
  }

  stopLook() { this.looking = null; }

  tick(dt) {
    if (!this.waiting) return;
    const { party } = this;
    const silence = party.now - this.touchedAt;
    this.beat += dt;
    const { sib, cheek } = this.next;
    if (this.beat > (party.round === 0 ? 1500 : 1200)) {
      this.beat = 0;
      if (party.round === 0) {
        sib.hopCheek(cheek, 24);
        party.bubble.hop(24);
      } else if (cheek.bulging) sib.jiggle(cheek, 6);
    }
    if (this.looked || silence < (party.round === 0 ? 4000 : 6000)) return;
    this.looked = true;
    if (party.round === 0) this.kit.showHint();
    else this.secondLook();
  }
}
