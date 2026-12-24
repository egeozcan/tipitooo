// What everything alive is made of: joints that turn, and actors that live in the puddle.
import { between, lerp } from './geometry.js';

// A named part of a sprite's art that moves around the pivot it was drawn at.
export class Joint {
  constructor(sprite, name) {
    this.el = sprite.find(`.${name}`);
    this.pivot = this.el?.getAttribute('transform') || '';
  }

  set({ x = 0, y = 0, rot = 0, sx = 1, sy = 1 }) {
    this.el?.setAttribute('transform', `${this.pivot} translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);
  }
}

// Something with a spot in the puddle. It is put on the screen again every frame, so turning the
// screen in the middle of a jump changes nothing about the jump.
export class Actor {
  constructor({ kit, space }, markup, { spot, shift = { x: 0, y: 0 }, scale = 1, layer = 'main' }) {
    this.kit = kit;
    this.space = space;
    this.spot = { ...spot };
    this.shift = { ...shift };   // offset on the screen, e.g. to stand on something
    this.raise = 0;              // height above its spot
    this.tilt = 0;
    this.sprite = kit.stage.add(markup, { layer, scale });
    this.stopPlacing = kit.frame(() => this.place());
    this.place();
  }

  get stage() {
    const p = this.space.toStage(this.spot);
    return { x: p.x + this.shift.x, y: p.y + this.shift.y - this.raise };
  }

  place() { this.sprite.set({ ...this.stage, rot: this.tilt }); }

  // Jumps to another spot. A newer jump, or halt(), takes over; the promise then never resolves.
  async leap(spot, { shift = this.shift, ms = 360, height = 90, turns = 0, crouch = 90 } = {}) {
    const mine = (this.journey = {});
    const from = { spot: { ...this.spot }, shift: { ...this.shift }, raise: this.raise, tilt: this.tilt };
    if (crouch) await this.sprite.react(crouch, k => ({ sx: 1 + 0.16 * k, sy: 1 - 0.2 * k }));
    if (this.journey !== mine) return new Promise(() => {});
    await this.kit.tween(ms, k => {
      if (this.journey !== mine) return;
      this.spot = between(from.spot, spot, k);
      this.shift = between(from.shift, shift, k);
      this.raise = lerp(from.raise, 0, k) + Math.sin(Math.PI * k) * height;
      this.tilt = lerp(from.tilt, 0, Math.min(1, k * 2)) + turns * 360 * k;
      const stretch = Math.abs(Math.cos(Math.PI * k)) * 0.12;
      this.sprite.fx = { x: 0, y: 0, rot: 0, sx: 1 - stretch, sy: 1 + stretch };
      this.place();
    }, 'linear');
    if (this.journey !== mine) return new Promise(() => {});
    this.tilt = 0;
    this.sprite.squash();
    return undefined;
  }

  halt() { this.journey = null; }

  remove() {
    this.halt();
    this.stopPlacing();
    this.sprite.remove();
  }
}
