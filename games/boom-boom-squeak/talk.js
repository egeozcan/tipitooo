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

  // Always queued: it also waits for the kit's own cheers, which nobody tracks here.
  say(text) { return this.track(this.kit.say(text, { queue: true }), false); }
  instruct(text) { return this.track(this.kit.instruction(text), true); }
  help(text) { return this.track(this.kit.say(text), true); }

  // Left out when anything else is being said.
  small(text) { if (!this.busy) this.say(text); }

  // The name of a thing takes the place of an explanation, but of nothing else.
  word(text) { if (!this.busy || this.canStop) this.track(this.kit.say(text), false); }

  // The child has clearly understood: stop explaining.
  hush() {
    if (!this.busy || !this.canStop) return;
    this.busy = false;
    this.last = null;
    this.over = Promise.resolve();
    this.kit.say(' ');
  }
}
