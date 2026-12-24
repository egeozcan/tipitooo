// A drawing whose shape hangs on a handful of numbers. Tweens on the same number take over
// from each other, so a new move can start at any moment and nothing ever fights or jumps.
export class Puppet {
  constructor(kit, pose, draw) {
    this.kit = kit;
    this.pose = { ...pose };
    this.neutral = { ...pose };
    this.owner = {};
    this.draw = draw;
  }

  set(values) {
    for (const key in values) {
      this.pose[key] = values[key];
      this.owner[key] = null;
    }
    return this;
  }

  to(values, ms = 300, ease = 'out') {
    const id = {};
    const from = {};
    for (const key in values) {
      from[key] = this.pose[key];
      this.owner[key] = id;
    }
    return this.kit.tween(ms, (k, q) => {
      for (const key in values) {
        if (this.owner[key] === id) this.pose[key] = from[key] + (values[key] - from[key]) * k;
      }
      if (q === 1) this.letGo(id);
    }, ease);
  }

  letGo(id) {
    for (const key in this.owner) if (this.owner[key] === id) this.owner[key] = null;
  }

  // Swings a number around its present value and lets it die out.
  wobble(key, amount, ms = 500, swings = 3) {
    const id = {};
    const rest = this.neutral[key];
    this.owner[key] = id;
    return this.kit.tween(ms, (_, k) => {
      if (this.owner[key] === id) this.pose[key] = rest + Math.sin(k * Math.PI * 2 * swings) * amount * (1 - k);
      if (k === 1) this.letGo(id);
    }, 'linear');
  }
}
