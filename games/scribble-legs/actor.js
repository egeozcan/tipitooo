// Everybody who can walk into the sea, swim there and march past: one body on its feet at x, y.
import { clamp, lerp, r1 } from './geometry.js';
import { layout } from './layout.js';

let count = 0;

export class Actor {
  // spec: { w, h, water, long }: how wide and tall it is, how far above the feet the water reaches when it swims,
  // and how long it is there, if that is less than its width.
  constructor(w, host = w.slots.actors) {
    this.w = w;
    this.kit = w.kit;
    this.id = `scribble-legs-swim${count++}`;
    host.insertAdjacentHTML('beforeend', `<g><clipPath id="${this.id}"><rect x="-1500" y="-1500" width="4200" height="4200"/></clipPath><g class="cut"><g class="mover" transform="scale(0)"></g></g><g class="rim" display="none"><ellipse ry="7" fill="#fff" opacity=".9"/><ellipse cy="7" ry="9" fill="${w.kit.mix(w.kit.color.lagoon.light, '#ffffff', 0.45)}"/></g></g>`);
    this.el = host.lastElementChild;
    this.cut = this.el.querySelector('.cut');
    this.g = this.el.querySelector('.mover');
    this.rim = this.el.querySelector('.rim');
    this.x = this.y = 0;
    this.scale = 1;
    this.dir = 1; // where the feet point
    this.lift = 0; // above the ground
    this.phase = 0;
    this.pace = 0; // steps per second just now
    this.mode = 'stand';
    this.roll = 0; // head over heels, in degrees
    this.tall = 1; // stretched like rubber
    this.turn = 1; // width of a paper figure that turns round: 1, 0, -1
    this.fright = 0; // 1: frozen in the air, long and thin
    this.squeeze = 0; // squash of the whole body, springs back
    this.squeezeV = 0;
    this.spec = { w: 100, h: 200, water: 80 };
    this.seat = null;
    this.trip = null;
    w.actors.add(this);
  }

  get z() { return this.y; }

  bounce(v = 5) { this.squeezeV += v; }

  // The size at which it fits a box as high as `size`.
  fit(size) { return Math.min((size * 1.2) / this.spec.w, size / this.spec.h); }
  swimSize() {
    const above = this.spec.h - this.spec.water;
    return Math.min((this.seat().size * 1.2) / (this.spec.long || this.spec.w), (this.seat().size * 0.95) / above);
  }

  // --- journeys --- They go on while a finger is on the glass.

  // where: () => {x, y}, asked again and again, so that turning the screen only bends the way.
  travel(where, { ms, scale = this.scale, bow = 0, pace = 2.4, stops = 0, hop = 0, ease = k => k * k * (3 - 2 * k) }) {
    const from = { x: this.x, y: this.y, scale: this.scale };
    return new Promise(done => { this.trip = { where, ms, t: 0, from, scale, bow, pace, stops, hop, ease, done }; });
  }
  jump(where, o) { return this.travel(where, { pace: 0, ease: k => k, hop: 90, ms: 420, ...o }); }

  tickTrip(dt) {
    const T = this.trip;
    if (!T) return;
    T.t += dt;
    const k = Math.min(1, T.t / T.ms);
    // Stops on the way, to find its balance.
    const way = T.stops ? (k * (T.stops + 1) - Math.sin(k * (T.stops + 1) * Math.PI * 2) / (Math.PI * 2)) / (T.stops + 1) : T.ease(k);
    const to = T.where(), before = this.x;
    this.x = lerp(T.from.x, to.x, way);
    this.y = lerp(T.from.y, to.y, way) + Math.sin(way * Math.PI) * T.bow;
    this.scale = lerp(T.from.scale, typeof T.scale === 'function' ? T.scale() : T.scale, way);
    this.lift = T.hop * Math.sin(Math.PI * k);
    if (Math.abs(this.x - before) > 0.5) this.dir = Math.sign(this.x - before);
    this.pace = T.pace * (T.stops ? 1 - Math.cos(k * (T.stops + 1) * Math.PI * 2) : 1);
    if (k < 1) return;
    this.trip = null;
    this.lift = 0;
    this.pace = 0;
    T.done();
  }

  async intoSea(ms = 2300) {
    const L = () => layout(this.kit);
    this.mode = 'walk';
    this.seat ??= this.w.sea.seatFor(this);
    await this.travel(() => ({ x: this.seat().x, y: L().shore + 14 }), { ms, scale: () => this.swimSize() * 1.25, bow: 60, ...this.gait() });
    await this.dive();
    this.w.sea.arrived(this);
  }
  async dive() {
    const mine = (this.diving = {});
    this.kit.after(230, () => { if (this.diving === mine) this.under(true); });
    await this.jump(() => ({ x: this.seat().x, y: this.floor() }), { scale: () => this.swimSize(), hop: 80 });
    this.mode = 'swim';
    this.splash();
  }
  gait() { return {}; }

  // --- in the water ---

  floor() { return this.seat().y + this.spec.water * this.swimSize(); }
  under(on) {
    this.waterline = on ? this.seat().y : null;
    if (on) {
      this.cut.setAttribute('clip-path', `url(#${this.id})`);
      this.el.querySelector('clipPath rect').setAttribute('height', this.seat().y + 1500);
    } else this.cut.removeAttribute('clip-path');
  }
  splash() {
    const { x, y } = this.seat();
    this.kit.sfx('splash', { vol: 0.5, pitch: 1.1 });
    this.kit.puff(x, y, { color: '#ffffff', n: 7 });
    this.kit.ring(x, y, { color: '#ffffff' });
  }
  // A swimmer that is touched dives and comes up with a fountain.
  duck() {
    if (this.mode !== 'swim' || this.ducking > 0) return;
    this.ducking = 900;
    this.voice();
    this.splash();
  }
  leaveSea() {
    this.diving = null;
    this.under(false);
    this.mode = 'stand';
  }

  voice(vol = 0.7) { this.kit.sfx('squeak', { pitch: clamp(1.9 - this.spec.h / 330, 0.6, 1.8), vol }); }
  // Being drawn on tickles.
  tickle() {
    this.giggling = 700;
    this.bounce(3);
  }

  at(x, y) { return { x: (x - this.x) / this.scale, y: (y - this.y) / this.scale }; }
  middle() { return { x: this.x, y: this.y - this.lift - this.spec.h * this.scale * 0.55 }; }

  tick(dt) {
    this.tickTrip(dt);
    const { w } = this;
    const frozen = this.mode === 'march' && w.drawing;
    this.fright += ((frozen ? 1 : 0) - this.fright) * (1 - Math.exp(-dt / 28));
    this.giggling = Math.max(0, (this.giggling || 0) - dt);
    for (let left = dt; left > 0; left -= 8) {
      const h = Math.min(left, 8) / 1000;
      this.squeezeV += (-this.squeeze * 520 - this.squeezeV * 13) * h;
      this.squeeze += this.squeezeV * h;
    }
    this.phase += (this.pace * dt) / 1000;
    this.afloat = clamp((this.afloat || 0) + (this.mode === 'swim' ? dt : -dt) / 260, 0, 1);
    let dy = -this.lift, rot = 0;
    if (this.mode === 'swim') {
      if (this.waterline !== this.seat().y) this.under(true); // the screen was turned
      this.x = this.seat().x;
      this.scale = this.swimSize();
      const t = this.kit.now() / 1000 + this.x;
      dy += Math.sin(t * 1.9) * 4;
      rot = Math.sin(t * 1.3) * 3;
      if (this.ducking > 0) {
        this.ducking -= dt;
        dy += Math.sin(clamp(this.ducking / 900, 0, 1) * Math.PI) * this.spec.h * this.scale;
        if (this.ducking <= 0) { this.splash(); this.bounce(4); }
      }
      this.y = this.floor();
      this.rim.setAttribute('transform', `translate(${r1(this.x)} ${this.seat().y})`);
      const rx = (this.spec.long || this.spec.w) * this.scale * 0.46 + 8;
      if (this.rx !== rx) {
        this.rx = rx;
        this.rim.children[0].setAttribute('rx', r1(rx));
        this.rim.children[1].setAttribute('rx', r1(rx * 1.25));
      }
    }
    if (this.swam !== this.mode) {
      this.swam = this.mode;
      this.rim.setAttribute('display', this.mode === 'swim' ? 'inline' : 'none');
    }
    const s = clamp(this.squeeze, -0.3, 0.3) + (this.giggling ? Math.sin(this.giggling / 28) * 0.035 : 0);
    const sx = this.scale * (1 - s) * (1 - 0.1 * this.fright) / Math.sqrt(this.tall), sy = this.scale * this.tall * (1 + s) * (1 + 0.22 * this.fright);
    this.g.setAttribute('transform', `translate(${r1(this.x)} ${r1(this.y + dy)}) rotate(${r1(rot)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})${this.tricks()}`);
    const f = this.face;
    if (f) {
      this.shut = Math.max(0, (this.shut || 0) - dt);
      f.set({ happy: this.giggling > 0 || this.shut > 0, wide: 1 + 0.28 * this.fright });
      const at = w.drawing ? w.finger : this.gaze?.();
      if (at) { const m = this.middle(), d = Math.hypot(at.x - m.x, at.y - m.y) || 1; f.look((at.x - m.x) / d, (at.y - m.y) / d); }
      else f.look(...(this.stare || [this.dir * 0.35, 0.5]));
      f.tick(dt);
    }
    this.draw(dt);
  }

  // Rolling and turning, round its middle. The shadow stays on the ground.
  tricks() {
    const m = r1(-this.spec.h * 0.5), roll = r1(this.roll), rolling = roll % 360 !== 0;
    if (rolling || this.rolled) this.shade.setAttribute('transform', rolling ? `rotate(${-roll} 0 ${m})` : '');
    this.rolled = rolling;
    if (!rolling && this.turn === 1) return '';
    const wide = Math.max(0.14, Math.abs(this.turn)) * (this.turn < 0 ? -1 : 1);
    return ` scale(${wide.toFixed(3)} 1) rotate(${roll} 0 ${m})`;
  }

  draw() {}
}
