// Who says what, and who has to wait. A find may cut off an instruction, never the other way round:
// that part is timing, and lives with the rounds. This keeps track of who is talking.

const lengthOf = text => 420 + text.length * 62;

export class Talk {
  constructor(kit, laughs) {
    Object.assign(this, { kit, laughs, speaking: 0, quiet: 0 });
  }
  attach(bramble) { this.speaker = bramble; }
  // Praise from kit.cheer doesn't pass through here, but it counts as talking all the same.
  get busy() { return this.speaking > 0 || this.kit.talking; }
  update(dt) { this.quiet = this.busy ? 0 : this.quiet + dt; }

  async track(promise) {
    this.speaking++;
    await promise;
    this.speaking--;
  }
  tipi(text, options) { return this.track(this.kit.say(text, options)); }
  instruct(text) { return this.track(this.kit.instruction(text)); }
  bramble(text, options) {
    this.laughs.bramble();
    this.speaker.speak(lengthOf(text) * 0.8);
    return this.track(this.kit.say(text, options));
  }
}
