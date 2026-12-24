// Somebody who stands where the layout says, and can travel to another place there.
// Places are functions, so turning the screen in the middle of a jump is no problem.
export class Actor {
  constructor(kit, sprite, where) {
    this.kit = kit;
    this.sprite = sprite;
    this.where = where;
    this.off = { x: 0, y: 0, rot: 0, scale: 1 };
    this.stop = kit.frame(() => this.settle());
    this.settle();
  }

  get x() { return this.sprite.x; }
  get y() { return this.sprite.y; }
  center() { return { x: this.sprite.x, y: this.sprite.y }; }

  spot() {
    const goal = this.where();
    const { trip } = this;
    if (!trip) return goal;
    const { k, from, height, along } = trip;
    if (along) return { ...along(k), scale: from.scale + (goal.scale - from.scale) * k };
    const mix = key => from[key] + (goal[key] - from[key]) * k;
    return { x: mix('x'), y: mix('y') - Math.sin(Math.PI * trip.linear) * height, scale: mix('scale') };
  }

  settle() {
    if (this.sprite.removed) return this.stop?.();
    const { x, y, scale = 1 } = this.spot();
    const { off } = this;
    this.sprite.set({ x: x + off.x, y: y + off.y, rot: off.rot, scale: scale * off.scale });
  }

  // Moves to another place. height: how high it jumps on the way; along(k): a path of its own.
  async go(where, ms = 500, { height = 0, ease = 'inOut', along } = {}) {
    const from = { scale: 1, ...this.spot() };
    this.where = () => ({ scale: 1, ...where() });
    const trip = (this.trip = { from, height, along, k: 0, linear: 0 });
    await this.kit.tween(ms, (k, linear) => { trip.k = k; trip.linear = linear; }, ease);
    if (this.trip === trip) this.trip = null;
  }

  // A jump on the spot, or to a place, with a squash at both ends.
  async hop(where = this.where, ms = 450, height = 90) {
    this.sprite.squash();
    await this.kit.wait(90);
    await this.go(where, ms, { height, ease: 'linear' });
    this.sprite.squash();
  }

  // Tweens the offset from its place.
  async lean(to, ms = 200, ease = 'out') {
    const from = { ...this.off };
    const id = (this.leaning = {});
    await this.kit.tween(ms, k => {
      if (this.leaning !== id) return;
      for (const key in to) this.off[key] = from[key] + (to[key] - from[key]) * k;
    }, ease);
  }

  remove() {
    this.stop();
    this.sprite.remove();
  }
}
