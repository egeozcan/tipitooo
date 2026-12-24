// What happens when nothing happens: the street asks, then the answer flies in as a ghost, and
// only then comes the hand. Any touch starts it again from the top.

const THINK = 2800, TIME = 4000, LOOK = 3000, HAND = 4000;
const NOTE_MS = 320, GROUP_GAP = 160;

export class Help {
  constructor(g) {
    this.g = g;
    this.slot = null;
    this.ladder = false; // rounds with a right answer to find
    this.next = null; // { step, at }
    this.asking = null;
    this.missAt = -1e9;
    this.quiet = false; // after a miss, the hand and the robot wait for the question
    this.lines = [];
    this.teasing = false;
    this.patient = false; // from round 4 on the hand waits until Tipi has finished explaining
    this.halfFrom = 0;
  }

  // Said when he next stops at a gap.
  explain(line) { this.lines = [line]; }

  stoppedAt(s) {
    this.slot = s;
    this.instruct(s);
    if (!this.ladder || s.free) return;
    if (this.g.now - this.missAt < 1500) this.plan('ask', this.missAt + (s.misses > 1 ? 1800 : 1600));
    else this.plan('ask', this.g.now + THINK);
  }

  // Waits for whatever is being said, and saves the line if the child was quicker.
  async instruct(s) {
    const { talk } = this.g;
    while (talk.busy) await talk.over;
    if (this.slot === s && this.lines.length) talk.instruct(this.lines.pop());
  }

  goOn() {
    this.stopAsking();
    this.slot = this.next = null;
    this.quiet = false;
  }

  missed() {
    this.missAt = this.g.now;
    this.quiet = this.ladder;
  }

  touch() {
    this.quiet = false;
    this.stopAsking();
    if (this.next) this.plan('ask', this.g.now + THINK);
  }

  plan(step, at) { this.next = { step, at }; }

  stopAsking() {
    this.asking = null;
    this.g.hugo.halfShape(null);
    for (const w of this.g.walkers) w.leanTo = 0;
  }

  // True as long as the kit's own hand would come too early.
  get holdsHand() {
    const { g } = this;
    return !!this.next || g.busy || (this.ladder && g.walk.walking && !this.slot) || (this.patient && g.talk.busy);
  }

  frame(t) {
    const { g } = this;
    if (this.quiet && t - this.missAt > 3600) this.quiet = false;
    if (this.teasing && this.slot && !g.talk.busy) g.kerb.tease(t);
    if (!this.next) return;
    if (g.kerb.held || (g.talk.busy && this.next.step === 'ask' && t - this.missAt > 2500)) {
      this.next.at = Math.max(this.next.at, t + 300);
      return;
    }
    this.remember(t);
    if (t < this.next.at) return;
    const { step } = this.next;
    if (step === 'ask') this.ask();
    else if (step === 'ghost' && !this.slot.ghost) {
      g.path.throwGhost(this.slot);
      this.plan('hand', t + 420 + LOOK);
    } else if (step === 'hand' || step === 'ghost') {
      g.kit.showHint();
      this.plan('again', t + HAND);
    } else this.plan('ask', t + 400);
  }

  // Between question and answer his body sinks back into the missing shape every two seconds.
  remember(t) {
    if (this.asking || !this.halfFrom || !this.slot) return;
    const k = (t - this.halfFrom) % 2900;
    this.g.hugo.halfShape(k > 2000 ? this.slot.want : null);
  }

  // The pattern plays from left to right and falls into the hole.
  async ask() {
    const { g, slot } = this;
    const { path, kit } = g;
    const mine = (this.asking = {});
    const gone = () => this.asking !== mine;
    this.next.at = Infinity;
    this.halfFrom = 0;
    const from = path.askFrom(slot), { start, period } = path.round;
    for (let i = from; i <= slot.i; i++) {
      if (i > from && (i - start) % period === 0) await kit.wait(GROUP_GAP);
      if (gone()) return;
      if (i === slot.i) break;
      this.light(i);
      await kit.wait(NOTE_MS);
      if (gone()) return;
    }
    g.sound.cricket();
    path.ripple(slot.i);
    kit.after(330, () => !gone() && path.ripple(slot.i));
    g.hugo.halfShape(slot.want);
    for (const w of g.walkers) w.leanTo = 5;
    await kit.wait(900);
    if (gone()) return;
    this.stopAsking();
    this.quiet = false;
    this.halfFrom = g.now;
    if (slot.misses > 1) this.plan('hand', g.now + 700);
    else this.plan('ghost', g.now + TIME);
  }

  // One note of the question: sound, light, and the body that stands on it.
  light(i) {
    const { g } = this;
    const step = g.path.get(i)?.step;
    if (!step) return;
    step.hit(0.8);
    step.sprite.pop();
    g.sound.trick(step.kind, { vol: 0.7, tuned: true });
    const { x, y } = g.world.point(i, 50);
    g.kit.ring(x, y, { color: g.kit.color.sun.light });
    g.walkers.find(w => w.on === i && !w.busy)?.play(step.kind, 0.6);
  }
}
