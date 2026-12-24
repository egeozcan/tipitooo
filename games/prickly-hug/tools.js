// Small helpers the two heroes and their props share.

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const mixPoints = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// A value on a spring: it overshoots, wobbles and settles, whatever happens to it.
export class Spring {
  constructor(value = 0, stiffness = 200, damping = 12) {
    Object.assign(this, { value, target: value, stiffness, damping, speed: 0 });
  }

  jump(value) {
    this.value = this.target = value;
    this.speed = 0;
  }

  kick(speed) { this.speed += speed; }

  step(dt) {
    // Small steps, so a slow frame can't blow the spring up.
    for (let left = Math.min(dt, 250) / 1000; left > 0; left -= 0.008) {
      const h = Math.min(left, 0.008);
      this.speed += ((this.target - this.value) * this.stiffness - this.speed * this.damping) * h;
      this.value += this.speed * h;
    }
    return this.value;
  }
}

// Like clamp around 0, but the last bit gets harder and harder instead of hitting a wall.
export const soften = (v, limit) => limit * Math.tanh(v / limit);

// Where a point inside some artwork really is, in stage units, however deep it is nested.
export function locate({ stage }, el, x = 0, y = 0) {
  const m = el.getCTM();
  return {
    x: (m.a * x + m.c * y + m.e - stage.ox) / stage.px,
    y: (m.b * x + m.d * y + m.f - stage.oy) / stage.px,
    scale: Math.hypot(m.a, m.b) / stage.px,
    rot: (Math.atan2(m.b, m.a) * 180) / Math.PI,
  };
}

// The face of a hero: a mood that lasts, and short flashes of another one on top of it.
export class Mood {
  constructor(kit, el, draw, name) {
    Object.assign(this, { kit, el, draw, name, flashing: null, shown: null });
    this.show();
  }

  set(name) {
    this.name = name;
    this.show();
  }

  flash(name, ms = 600) {
    const mine = (this.flashing = { name });
    this.show();
    this.kit.after(ms, () => {
      if (this.flashing !== mine) return;
      this.flashing = null;
      this.show();
    });
  }

  show() {
    const name = this.flashing?.name || this.name;
    if (name === this.shown) return;
    this.shown = name;
    this.el.innerHTML = this.draw(this.kit, name);
    this.pupils = [...this.el.querySelectorAll('.pupil')];
  }
}

// Moves a sprite between named spots. The spots are looked up all the time, so when the screen
// turns in the middle of a jump the sprite simply lands where that spot is now.
export class Mover {
  constructor(kit, sprite, spot, at) {
    Object.assign(this, { kit, sprite, spot, at, trip: null });
  }

  settle() {
    if (!this.trip && !this.sprite.dragging) this.sprite.set(this.spot(this.at));
  }

  // Someone else (a flight) moves the sprite until the next go().
  release() { this.trip = {}; }

  // Whoever calls go() last decides where the sprite ends up, also when an earlier trip is still
  // waiting out its delay. Resolves with false if another trip took over.
  async go(at, ms, { height = 0, ease = 'inOut', delay = 0 } = {}) {
    const trip = (this.trip = {});
    this.at = at;
    if (delay) await this.kit.wait(delay);
    if (this.trip !== trip) return false;
    const from = { x: this.sprite.x, y: this.sprite.y };
    await this.kit.tween(ms, (k, raw) => {
      if (this.trip !== trip) return;
      const p = mixPoints(from, this.spot(at), k);
      this.sprite.set({ x: p.x, y: p.y - Math.sin(Math.PI * raw) * height });
    }, ease);
    if (this.trip !== trip) return false;
    this.trip = null;
    this.settle();
    return true;
  }
}
