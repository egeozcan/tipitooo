// Tipi finishes his sentences. A child who can't read lives off what he says, so a new line waits for its
// turn instead of cutting the last one short, and a line that no longer fits by then is not said at all.
export class Voice {
  constructor(game) {
    Object.assign(this, { game, kit: game.kit, waiting: [], speaking: null, quietSince: -1e4 });
  }

  // rest: how long it has to have been quiet before; within: after waiting this long it is too late;
  // fits: once this is false the line is dropped; ready: whether this is a good moment.
  // The promise tells whether it was said.
  say(text, options) { return this.queue(() => this.kit.say(text), options); }
  cheer(text, options) { return this.queue(() => this.kit.cheer(text), options); }

  // The voice button knows the new task at once, even if it still has to wait for its turn.
  instruction(text, options) {
    this.kit.instruction(text, { silent: true });
    return this.say(text, { within: 6000, ...options });
  }

  // For the one moment that can't wait.
  interrupt(text) {
    this.waiting.splice(0).forEach(line => line.done(false));
    this.speak({ utter: () => this.kit.say(text), done() {} });
  }

  queue(utter, { rest = 150, within = 2500, fits = () => true, ready = () => true } = {}) {
    return new Promise(done => {
      this.waiting.push({ utter, rest, fits, ready, done, until: this.kit.now() + within });
      this.step();
    });
  }

  get talking() { return !!this.speaking || this.kit.talking; }

  step() {
    const now = this.kit.now();
    if (this.talking) this.quietSince = now;
    const late = this.waiting.filter(line => now > line.until || !line.fits());
    this.waiting = this.waiting.filter(line => !late.includes(line));
    late.forEach(line => line.done(false));
    if (this.talking || this.game.hush) return;
    const next = this.waiting.find(line => now - this.quietSince >= line.rest && line.ready());
    if (!next) return;
    this.waiting = this.waiting.filter(line => line !== next);
    this.speak(next);
  }

  speak(line) {
    this.speaking = line;
    line.done(true);
    line.utter().then(() => { if (this.speaking === line) this.speaking = null; });
  }
}
