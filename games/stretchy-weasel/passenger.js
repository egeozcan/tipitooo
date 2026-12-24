// One small animal who can't get wet feet. Each kind moves in its own way.
import { animal } from './art-animals.js';
import { lerp } from './geometry.js';
import { Actor, Joint } from './rig.js';
import { show } from './paint.js';

export const FEET = { x: 0, y: -50 };            // standing on a spot on the ground
export const ON_WILF = { x: 0, y: -66 };         // standing on his back
const PATTER = 100 / 6;                          // a mouse takes six steps in 100 units
const STOMP = 36;
const LEAP = 120;

const GAITS = {
  mouse(d) {
    const phase = (d / PATTER) * Math.PI;
    return { lift: Math.abs(Math.sin(phase)) * 8, tilt: Math.sin(phase) * 5, legs: Math.sin(phase) * 38, arms: 55 + Math.sin(phase) * 18 };
  },
  beetle(d) {
    const phase = (d / STOMP) * Math.PI;
    return { lift: Math.abs(Math.sin(phase)) * 11, tilt: Math.sin(phase) * 8, legs: Math.sin(phase) * 24, arms: 40 + Math.cos(phase) * 14 };
  },
  rabbit(d) {
    const k = (d % LEAP) / LEAP;
    return { lift: Math.sin(Math.PI * k) * 60, tilt: Math.cos(Math.PI * k) * -6, legs: Math.sin(Math.PI * k) * 40, spread: true, arms: 60 + Math.sin(Math.PI * k) * 50, ears: Math.cos(Math.PI * k) * 0.22 };
  },
};
const STRIDE = { mouse: PATTER * 2, beetle: STOMP, rabbit: LEAP };

export class Passenger extends Actor {
  constructor(world, kind, { spot, scarfed = false, shift = FEET, scale = 1 }) {
    super(world, animal(world.kit, kind, { scarfed }), { spot, shift, scale });
    this.kind = kind;
    this.scarfed = scarfed;
    this.home = { ...spot };
    const joint = name => new Joint(this.sprite, name);
    this.arms = [joint('arm-l'), joint('arm-r')];
    this.legs = [joint('leg-l'), joint('leg-r')];
    this.ears = joint('ears');
    this.armAngle = [0, 0];
    this.s = 0;                       // how far along Wilf's body
    this.walked = 0;
    this.state = 'bank';              // bank | island | boarding | standing | walking | entering | home
    this.hasFlower = false;
    this.spinning = 0;
    this.face = 'calm';
    this.sprite.breathe(0.025, 2000 + world.kit.rand(0, 700));
  }

  // --- looks ---

  mood(name) {
    if (this.face === name) return;
    this.face = name;
    for (const f of ['calm', 'glee', 'shy']) show(this.sprite.find(`.face-${f}`), f === name);
  }
  flashMood(name, ms) {
    const mine = (this.moodSwing = {});
    this.mood(name);
    this.kit.after(ms, () => { if (this.moodSwing === mine) this.mood('calm'); });
  }
  setArms(l, r = -l) {
    this.armAngle = [l, r];
    this.arms[0].set({ rot: l });
    this.arms[1].set({ rot: r });
  }
  async moveArms(l, r, ms = 160) {
    const [a, b] = this.armAngle;
    const mine = (this.armMove = {});
    await this.kit.tween(ms, k => { if (this.armMove === mine) this.setArms(lerp(a, l, k), lerp(b, r, k)); }, 'back');
  }
  setLegs(angle, spread = false) {
    this.legs[0].set({ rot: angle });
    this.legs[1].set({ rot: spread ? angle : -angle });
  }
  pickFlower() {
    this.hasFlower = true;
    show(this.sprite.find('.flower'), true);
    this.sprite.pop();
  }
  dropUmbrella() { show(this.sprite.find('.umbrella-side'), false); }
  swim(on) {
    const whole = this.sprite.find('.whole');
    if (on) whole.setAttribute('clip-path', `url(#${whole.getAttribute('data-water')})`);
    else whole.removeAttribute('clip-path');
    show(this.sprite.find('.swim'), on);
    this.groundShadow(!on);
  }
  groundShadow(on) { show(this.sprite.find('.ground-shadow'), on); }

  // --- sounds ---

  speak(vol = 1) {
    const { kit, kind } = this;
    if (kind === 'mouse') kit.sfx('squeak', { pitch: 1.5, vol });
    else if (kind === 'beetle') kit.sfx('hum', { pitch: 1.4, vol });
    else { kit.sfx('thud', { pitch: 1.5, vol: 0.5 * vol }); kit.after(110, () => kit.sfx('thud', { pitch: 1.6, vol: 0.5 * vol })); }
  }
  squeal() {
    this.kit.sfx('squeak', { pitch: { mouse: 1.5, beetle: 0.9, rabbit: 1.2 }[this.kind] * this.kit.rand(0.94, 1.08), vol: 0.8 });
  }

  // --- small scenes; a newer one, or being picked up, ends the one before ---

  scene() {
    const mine = (this.act = {});
    return () => this.act === mine && !this.sprite.removed;
  }
  settle() {
    this.act = null;
    this.setArms(0);
    this.setLegs(0);
    this.tilt = 0;
  }

  async greet() {
    const on = this.scene();
    this.speak();
    this.flashMood('glee', 900);
    this.moveArms(150, -150, 140);
    await this.leap(this.spot, { ms: 300, height: 60, crouch: 60 });
    if (on()) await this.waveArms(2, on);
    if (on()) this.settle();
  }

  async waveArms(times, on = this.scene()) {
    for (let i = 0; i < times && on(); i++) {
      await this.moveArms(165, -120, 130);
      if (on()) await this.moveArms(120, -165, 130);
    }
    if (on()) await this.moveArms(0, 0, 160);
  }

  // A toe in the water, a shudder from foot to ears, and out again: this is why they need a bridge.
  async dipToe(edge, water, { rings, quiet }) {
    const { kit } = this;
    const on = this.scene();
    const back = { spot: { ...this.home }, shift: { ...this.shift } };
    if (edge) await this.leap(edge, { ms: 300, height: 46, crouch: 60 });
    if (!on()) return;
    this.setArms(70);
    await kit.tween(260, k => { if (on()) { this.tilt = 10 * k; this.legs[1].set({ rot: -48 * k, y: -4 * k }); } });
    if (!on()) return;
    rings.drop(water, { size: 46 });
    if (!quiet()) kit.sfx('squeak', { pitch: 1.25, vol: 0.2 });
    this.mood('shy');
    this.setArms(150);
    this.sprite.shake();
    this.kit.tween(420, k => this.ears.set({ rot: Math.sin(k * 24) * 9 * (1 - k) }));
    await kit.wait(430);
    if (!on()) return;
    this.tilt = 0;
    this.setLegs(0);
    if (edge) await this.leap(back.spot, { ms: 300, height: 60, crouch: 0 });
    if (!on()) return;
    await kit.tween(460, k => { if (on()) this.legs[1].set({ rot: -30 + Math.sin(k * 26) * 18 }); });
    if (!on()) return;
    this.setLegs(0);
    this.mood('calm');
    await this.waveArms(2, on);
    if (on()) this.settle();
  }

  // --- walking on Wilf ---

  // Puts the walker at arc s of the body; the gait follows from the distance walked.
  walkTo(s, body, air = 0) {
    const before = this.walked;
    this.walked += Math.max(0, s - this.s);
    this.s = s;
    const p = body.at(s);
    const gait = GAITS[this.kind](this.walked);
    this.spot = p.puddle;
    const ground = this.space.toStage(p.puddle);
    this.shift = { x: p.x - ground.x + ON_WILF.x, y: p.y - ground.y + ON_WILF.y };
    this.raise = gait.lift * (1 - Math.min(1, air / 70)) + air;
    this.tilt = gait.tilt + this.spinning;
    this.setLegs(gait.legs, gait.spread);
    if (air > 2) this.setArms(160); else this.setArms(gait.arms);
    if (gait.ears !== undefined) this.ears.set({ sy: 1 + gait.ears, sx: 1 - gait.ears * 0.4 });
    return Math.floor(before / STRIDE[this.kind]) !== Math.floor(this.walked / STRIDE[this.kind]);
  }
  twirl() {
    this.kit.tween(380, k => { this.spinning = 360 * k; }, 'inOut').then(() => { this.spinning = 0; });
  }
}
