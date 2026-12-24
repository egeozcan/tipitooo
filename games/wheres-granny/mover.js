// Keeps a sprite on its spot, wherever that spot goes: the hill breathes, the screen turns, the hill stands up.
import { lerp } from './paint.js';

const GRAVITY = 1800;

export class Mover {
  // spot() gives { x, y, scale?, rot? } for right now.
  constructor(kit, sprite, spot) {
    this.kit = kit;
    this.sprite = sprite;
    this.spot = spot;
    this.flight = null;
    this.lift = 0;
    this.speed = 0;
    this.spin = 0;
    this.pos = { scale: 1, rot: 0, ...spot() };
    this.onLand = null;
  }

  get flying() { return !!this.flight; }
  get airborne() { return this.lift > 0 || this.speed > 0; }

  // Leaps to a new spot in an arc. The promise resolves on landing, or when another leap takes over.
  fly(spot, { ms = 600, height = 160, turns = 0, ease = 'linear' } = {}) {
    this.spot = spot;
    this.flight?.done();
    return new Promise(done => {
      this.flight = { from: { ...this.pos }, age: 0, ms, height, turns, ease, done };
    });
  }

  // Straight up, and down again under gravity.
  jump(speed) {
    if (this.airborne) return;
    this.speed = speed;
  }

  update(dt) {
    const home = { scale: 1, rot: 0, ...this.spot() };
    this.pos = this.flight ? this.step(home, dt) : home;
    if (this.airborne) this.fall(dt / 1000);
    const { x, y, scale, rot } = this.pos;
    this.sprite.set({ x, y: y - this.lift, scale, rot: rot + this.spin });
  }

  step(home, dt) {
    const f = this.flight;
    f.age += dt;
    const k = Math.min(1, f.age / f.ms);
    const e = this.kit.ease[f.ease](k);
    if (k === 1) {
      this.flight = null;
      f.done();
      return home;
    }
    return {
      x: lerp(f.from.x, home.x, e),
      y: lerp(f.from.y, home.y, e) - Math.sin(Math.PI * k) * f.height,
      scale: lerp(f.from.scale, home.scale, e),
      rot: lerp(f.from.rot, home.rot, e) + f.turns * 360 * k,
    };
  }

  fall(s) {
    this.speed -= GRAVITY * s;
    this.lift += this.speed * s;
    if (this.lift > 0) return;
    this.lift = 0;
    this.speed = 0;
    this.spin = 0;
    this.sprite.squash();
    this.onLand?.();
  }
}

// A place that can slide over to another place, and stays right when the screen turns on the way.
export class Glide {
  constructor(kit, spot) {
    Object.assign(this, { kit, spot, from: spot, k: 1 });
  }
  now() {
    const to = this.spot();
    if (this.k === 1) return to;
    const from = this.from();
    return { x: lerp(from.x, to.x, this.k), y: lerp(from.y, to.y, this.k), scale: lerp(from.scale, to.scale, this.k) };
  }
  to(spot, ms, ease = 'inOut') {
    const start = this.now();
    this.from = this.k === 1 ? this.spot : () => start;
    this.spot = spot;
    this.k = 0;
    const id = (this.trip = {});
    return this.kit.tween(ms, (k, raw) => { if (this.trip === id) this.k = raw === 1 ? 1 : k; }, ease);
  }
}
