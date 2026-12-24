// The thing on the sea floor that somebody knocks inside of: a bucket or a teapot.
import { bucket, teapot } from './art-guests.js';
import { oval, color as c } from './paper.js';
import { Spring, clamp, place, slices, visible } from './rig.js';

export class House {
  constructor(g, kind, el) {
    Object.assign(this, { g, kit: g.kit, el, teapot: kind === 'octopus', y: 0, vy: 0, open: false, gone: false });
    el.innerHTML = `<g>${this.teapot ? teapot() : bucket()}</g>`;
    this.art = el.firstChild;
    this.lid = el.querySelector('.lid');
    this.rot = new Spring(0, 130, 6);
    this.squash = new Spring(1, 280, 11);
    this.lift = new Spring(0, 200, 10); // the teapot's lid
  }
  setLayout(L) { this.L = L; }
  spot() { return { x: this.L.bucket, y: this.L.floor - 42 * this.L.s, r: 82 }; }
  center() { const p = this.spot(); return { x: p.x + this.g.cam.x, y: p.y + this.g.cam.y }; }
  shake() { this.knock(1.4); }

  // Muffled while its time hasn't come yet.
  knock(power = 1) {
    if (this.open) return;
    this.vy = -210 * power;
    this.rot.kick(this.kit.pick([-90, 90]) * power);
    this.kit.sfx('drum', { pitch: 1.5, vol: 0.35 * power });
    if (this.teapot) { this.kit.sfx('ding', { pitch: 0.6, vol: 0.2 * power }); this.lift.kick(-220 * power); }
    if (this.g.sea.y < this.L.floor - 90) this.bubbles();
  }
  bubbles() {
    const { x } = this.spot();
    for (let i = 0; i < 3; i++) this.kit.after(i * 130, () => this.g.bubbleUp(x + this.kit.rand(-18, 18), this.L.floor - 70 * this.L.s, this.kit.rand(5, 9)));
  }

  // The bucket flies up, turns over and lands on its owner; the teapot only loses its lid.
  async flip(guest) {
    this.open = true;
    this.kit.sfx(this.teapot ? 'pop' : 'boing', { pitch: 0.8 });
    guest.place = 'home';
    visible(guest.el, true);
    visible(guest.parts.hat, false);
    const { L } = this, home = { x: L.bucket, y: L.floor + 4, scale: 0.85 * L.s };
    if (this.teapot) {
      this.lift.kick(-1500);
      guest.home = { ...home, scale: home.scale * 0.15 };
      await this.kit.tween(520, k => { guest.home = { ...home, y: home.y - 62 * L.s * Math.min(1, k * 1.5), scale: home.scale * (0.15 + 0.95 * k) }; }, 'back');
      visible(this.el, false);
      visible(guest.parts.hat, true);
      await this.kit.tween(180, k => { guest.home = { ...home, y: home.y - 62 * L.s * (1 - k), scale: home.scale * (1.1 - 0.1 * k) }; }, 'in');
    } else {
      guest.home = home;
      const top = 105 * L.s; // stays under the ledge
      await this.kit.tween(620, k => {
        this.fly = { y: -Math.sin(Math.PI * Math.min(1, k * 1.02)) * top - 60 * L.s * k, rot: 360 * k, scale: 1 - 0.4 * k };
      }, 'linear');
      visible(this.el, false);
      visible(guest.parts.hat, true);
    }
    this.gone = true;
    this.kit.sfx('drop');
    guest.springs.squash.kick(-4);
  }

  step(dt) {
    if (this.gone) return;
    const wet = this.g.sea.y < this.L.floor - 80;
    slices(dt, h => {
      this.vy += (wet ? 700 : 1500) * h;
      this.y = Math.min(0, this.y + this.vy * h);
      if (this.y === 0 && this.vy > 0) { if (this.vy > 90) this.squash.kick(-1.6); this.vy = 0; }
    });
    for (const s of [this.rot, this.squash, this.lift]) s.step(dt);
    const { s } = this.L, sq = clamp(this.squash.x, 0.75, 1.3), f = this.fly;
    place(this.el, f ? { x: this.L.bucket, y: this.L.floor + 4 + f.y, rot: f.rot, sx: s * f.scale, sy: s * f.scale, pivot: [0, 0] }
      : { x: this.L.bucket, y: this.L.floor + 4 + this.y, rot: this.rot.x, sx: s * (2 - sq), sy: s * sq });
    if (this.lid) place(this.lid, { y: Math.min(0, this.lift.x), rot: clamp(this.lift.x * 0.3, -40, 10), pivot: [0, -70] });
  }
}
export const bubble = r => oval(0, 0, r, c.lagoon.light).replace('/>', ' opacity=".55"/>') + oval(-r * 0.3, -r * 0.35, r * 0.3, '#fff');
