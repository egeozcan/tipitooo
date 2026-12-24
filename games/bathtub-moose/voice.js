// Tipi has one mouth, and a sentence begun is a sentence finished: saying something new cuts the
// kit's running line off, so everything he says goes through here.
const REPEAT_MS = 8000;

export class Voice {
  constructor(kit, advice) {
    Object.assign(this, { kit, advice, now: 0, quietAt: 0, said: {}, given: null, waiting: null, chatted: -1e9 });
  }
  free() { return this.now > this.quietAt; }
  fresh(s) { return this.now - (this.said[s] ?? -1e9) > REPEAT_MS; }
  begin(s, how) {
    this.said[s] = this.now;
    this.quietAt = this.now + 700 + 62 * s.length; // the kit's own estimate, and a breath
    how(s);
  }
  // Now or never. `gap` keeps remarks about small things rare.
  chat(s, gap = 0) {
    if (!this.free() || this.waiting || !this.fresh(s) || this.now - this.chatted < gap) return;
    this.chatted = this.now;
    this.begin(s, line => this.kit.say(line));
  }
  // One place to wait; a newer line takes it.
  tell(s) { this.waiting = [s, line => this.kit.say(line)]; }
  cheer(s) { this.waiting = [s, line => this.kit.cheer(line)]; }
  drop(s) { if (this.waiting?.[0] === s) this.waiting = null; }
  adviseAgain() { if (this.free() && this.given && this.fresh(this.given)) this.given = ''; }

  tick(t) {
    this.now = t;
    if (!this.free()) return;
    if (this.waiting) {
      const [s, how] = this.waiting;
      this.waiting = null;
      return this.begin(s, how);
    }
    const s = this.advice();
    if (s && s !== this.given && this.fresh(s)) {
      this.given = s;
      this.begin(s, line => this.kit.instruction(line));
    }
  }
}
