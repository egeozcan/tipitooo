// Tipi's lines, with the house rule that no line cuts another off.
export class Talk {
  constructor(kit) {
    this.kit = kit;
    this.busy = false;
    this.over = Promise.resolve();
    this.last = null;
  }

  track(promise, canStop) {
    const mine = (this.last = {});
    this.busy = true;
    this.canStop = canStop;
    // A hushed line resolves seconds late; only the newest one may declare silence.
    this.over = promise.then(() => { if (this.last === mine) this.busy = false; });
    return this.over;
  }

  say(text, opts) { return this.track(this.kit.say(text, opts), false); }
  instruct(text) { return this.track(this.kit.instruction(text), true); }
  help(text) { return this.track(this.kit.say(text), true); }

  // Left out when anything else is being said.
  small(text) { if (!this.busy) this.say(text); }

  // The child has clearly understood: stop explaining.
  hush() {
    if (!this.busy || !this.canStop) return;
    this.busy = false;
    this.last = null;
    this.over = Promise.resolve();
    this.kit.say(' ');
  }
}
