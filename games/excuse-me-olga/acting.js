// Olga the actress: breathing, blinking, looking away, whistling, hiding, gulping.
// Every feature eases towards a wish; scripted moments only change the wishes for a while.
import { blend, clamp, distance, hide, reach, up } from './neck.js';

export const towards = (value, wish, dt, tau) => value + (wish - value) * (1 - Math.exp(-dt / tau));
const SKY = { x: 0.35, y: -0.8, lid: 0.3, size: 1 };
const FEET = [{ x: -52, y: 0 }, { x: 62, y: 0 }];

// A spring that is pushed now and then and wobbles back to 0.
export class Spring {
  constructor(stiff = 0.0011, damp = 0.012) { Object.assign(this, { stiff, damp, x: 0, v: 0 }); }
  kick(v) { this.v += v; }
  step(dt) {
    for (let left = dt; left > 0; left -= 8) {
      const h = Math.min(8, left);
      this.v += (-this.stiff * this.x - this.damp * this.v) * h;
      this.x += this.v * h;
    }
  }
}

export class Acting {
  constructor(kit, olga, sounds) {
    Object.assign(this, { kit, olga, sounds });
    this.t = 0;
    this.face = null;        // { x, y, lid, size, cross, mood, until }
    this.lumpOut = null;     // { u, x, y }: she watches the lump that is on its way
    this.pose = 'up';        // up, hide or reach
    this.build = { w: 1, h: 1 }; // how fat she is
    this.fat = { w: 1, h: 1 };
    this.wish = { wing: 0, beak: 0, cheeks: 0, sweat: 0, glow: 0, headTilt: 0 };
    this.jelly = new Spring();
    this.nod = new Spring(0.0009, 0.009);
    this.lift = new Spring(0.0014, 0.013); // the whole bird, for hops
    this.blinkAt = 2000;
    this.shiverAt = 4000;
    this.dance = null;       // (t) => feet, until it ends
  }

  step(dt, t) {
    this.t = t;
    const { look } = this.olga;
    this.jelly.step(dt);
    this.nod.step(dt);
    this.lift.step(dt);
    const breath = 0.018 * Math.sin((t / 2800) * Math.PI * 2);
    this.fat.w = towards(this.fat.w, this.build.w, dt, 160);
    this.fat.h = towards(this.fat.h, this.build.h, dt, 160);
    look.body.w = this.fat.w * (1 - breath * 0.5 + this.jelly.x);
    look.body.h = this.fat.h * (1 + breath - this.jelly.x * 1.3);
    look.sway = this.pose === 'up' ? 9 * Math.sin((t / 3200) * Math.PI * 2) : 0;
    for (const k of ['beak', 'cheeks', 'sweat', 'glow']) look[k] = towards(look[k], this.wish[k], dt, k === 'glow' ? 40 : 60);
    look.wing = towards(look.wing, this.wish.wing, dt, 75);
    look.headTilt = towards(look.headTilt, this.wish.headTilt, dt, 80);
    this.tail(t, look);
    this.eyes(dt, t, look.eyes);
    look.feet = this.dance ? this.dance(t) : FEET;
    this.olga.sprite.fx.y = this.lift.x * 100;
    this.olga.sprite.render();
  }

  tail(t, look) {
    if (t > this.shiverAt) this.shiverAt = t + 5000;
    const since = 5000 - (this.shiverAt - t);
    look.tail = 3 * Math.sin(t / 900) + (since < 500 ? 7 * Math.sin(since / 22) * (1 - since / 500) : 0);
  }

  eyes(dt, t, eyes) {
    if (this.face && t > this.face.until) this.face = null;
    const wish = { ...SKY, cross: 0, mood: 'open', ...(this.watching() || {}), ...(this.face || {}) };
    if (t > this.blinkAt) this.blinkAt = t + this.kit.rand(2200, 5200);
    const blinking = this.blinkAt - t < 130 && wish.mood === 'open' && eyes.size < 1.15;
    for (const k of ['x', 'y', 'cross', 'size']) eyes[k] = towards(eyes[k] || 0, wish[k], dt, 55);
    eyes.lid = blinking ? 1 : towards(eyes.lid, wish.lid, dt, 50);
    eyes.mood = wish.mood;
  }

  watching() {
    const out = this.lumpOut;
    if (!out || out.u < 0.04) return null;
    const head = this.olga.look.pose[3];
    const far = Math.max(1, distance(head, out));
    return { x: (out.x - head.x) / far, y: 0.95 * ((out.y - head.y) / far), lid: 0, size: 1 + 0.5 * out.u, cross: clamp((out.u - 0.55) * 3, 0, 0.7) };
  }

  // --- small moments ---
  show(face, ms) { this.face = { ...face, until: this.t + ms }; }
  lookAt(point, ms, more = {}) {
    const head = this.olga.look.pose[3];
    const far = Math.max(1, distance(head, point));
    this.show({ x: (point.x - head.x) / far, y: (point.y - head.y) / far, lid: 0.05, ...more }, ms);
  }
  batLashes() {
    this.show({ mood: 'happy' }, 130);
    this.kit.after(230, () => this.show({ mood: 'happy' }, 130));
    this.kit.after(460, () => this.show({ mood: 'happy' }, 130));
    this.nod.kick(0.02);
  }
  whistle() {
    this.show({ x: this.kit.pick([-0.5, 0.4]), y: -1, lid: 0.12, size: 1 }, 1100);
    this.pulse('beak', 0.28, 420);
    return this.sounds.aside(() => this.sounds.whistle());
  }
  excuseMe() {
    this.sounds.aside(() => this.sounds.excuseMe());
    for (let i = 0; i < 3; i++) this.kit.after(i * 170, () => this.pulse('beak', 0.35, 90));
    this.show({ mood: 'shut' }, 380);
  }
  // Holds one feature at a value for a moment.
  pulse(feature, value, ms, rest = 0) {
    const id = (this.pulses ||= {});
    const mine = (id[feature] = {});
    this.wish[feature] = value;
    this.kit.after(ms, () => { if (id[feature] === mine) this.wish[feature] = rest; });
  }
  jiggle(amount = 1) { this.jelly.kick(0.0011 * amount); }
  hop(amount = 1) { this.lift.kick(-0.011 * amount); this.jiggle(1.5 * amount); }

  headlights() {
    this.wish.glow = 1;
    this.kit.after(200, () => { this.wish.glow = 0.1; });
    this.kit.after(320, () => { this.wish.glow = 1; });
    this.kit.after(760, () => { this.wish.glow = 0; });
    this.pulse('wing', -78, 900);
    this.show({ x: 0, y: -0.2, lid: 0, size: 1.35 }, 700);
    this.jiggle(2);
  }

  // --- feet ---
  legs(ms, dance) {
    const from = this.t;
    this.dance = t => dance(t - from, FEET);
    const mine = this.dance;
    this.kit.after(ms, () => { if (this.dance === mine) this.dance = null; });
  }
  footTap() {
    this.legs(420, (t, [a, b]) => (Math.floor(t / 210) % 2 ? [a, { ...b, y: -26 * Math.sin((t % 210) / 67) }] : [{ ...a, y: -26 * Math.sin((t % 210) / 67) }, b]));
  }
  jitterbug(ms) {
    this.legs(ms, (t, [a, b]) => (t > ms - 500
      ? [{ ...a, x: 26 }, { ...b, x: -14 }] // she crosses her legs
      : [{ ...a, x: a.x + 16 * Math.sin(t / 40), y: -20 * Math.max(0, Math.sin(t / 48)) }, { ...b, x: b.x - 16 * Math.sin(t / 40), y: -20 * Math.max(0, -Math.sin(t / 48)) }]));
  }

  // --- neck ---
  get portrait() { return this.kit.stage.portrait; }
  local(point) { return { x: (point.x - this.olga.sprite.x) / this.olga.sprite.scale, y: (point.y - this.olga.sprite.y) / this.olga.sprite.scale }; }
  world(point) { return { x: this.olga.sprite.x + point.x * this.olga.sprite.scale, y: this.olga.sprite.y + point.y * this.olga.sprite.scale }; }

  // Called when the screen turns.
  settle() {
    this.pose = 'up';
    this.olga.posing = null;
    this.wish.wing = 0;
    this.olga.setPose(up(this.portrait));
  }
  snapUp(ms = 150) {
    if (this.pose === 'up') return this.rising || Promise.resolve();
    this.pose = 'up';
    this.wish.wing = 0;
    this.rising = this.olga.poseTo(up(this.portrait), ms, 'back').then(() => { this.rising = null; });
    return this.rising;
  }
  // Pulls her neck in like a tortoise. She comes out again by herself, or at once when needed.
  async hide(ms = 700) {
    this.pose = 'hide';
    const mine = (this.hiding = {});
    this.wish.wing = 146;
    this.show({ mood: 'shut' }, 240);
    this.olga.poseTo(hide(this.portrait), 200, 'back');
    await this.kit.wait(300);
    if (this.hiding !== mine || this.pose !== 'hide') return;
    this.batLashes();
    await this.kit.wait(Math.max(0, ms - 300));
    if (this.hiding !== mine || this.pose !== 'hide') return;
    this.show({ x: 0.9, y: 0.1, lid: 0.1, size: 1.1 }, 600);
    await this.kit.wait(250);
    if (this.hiding === mine && this.pose === 'hide') await this.snapUp(260);
  }
  // Goes for something at a point on the stage. k: how much of the way.
  async stretchTo(target, ms, k = 1) {
    this.pose = 'reach';
    this.wish.wing = 0;
    const far = reach(this.portrait, this.local(target));
    await this.olga.poseTo(blend(up(this.portrait), far, k), ms, 'out');
  }
}
