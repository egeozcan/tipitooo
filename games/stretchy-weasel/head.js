// Wilf's front half: eager, nosy, all rubber. He goes where the nose goes.
import { wilfHat, wilfHead } from './art-wilf.js';
import { clamp, dist, lerp, Spring, unit } from './geometry.js';
import { Actor, Joint } from './rig.js';
import { show } from './paint.js';

const SIZE = 0.7;
const NOSE = 1.2;                     // the nose keeps its size on the smaller head
const HAT = { x: -81, y: -62, rot: -66 };

const POSES = {
  idle: ['e-dot', 'm-tongue'],
  calm: ['e-dot', 'm-smile'],
  held: ['e-wide', 'm-o'],
  boop: ['e-cross', 'm-o'],
  giggle: ['e-happy', 'm-open'],
  yawn: ['e-shut', 'm-yawn'],
  proud: ['e-happy', 'm-smile'],
  squint: ['e-cross', 'm-smile'],     // looking up at something on his own head
};
const PARTS = ['e-dot', 'e-wide', 'e-cross', 'e-happy', 'e-shut', 'm-smile', 'm-o', 'm-open', 'm-tongue', 'm-yawn'];

export class Head {
  constructor(world) {
    const { kit, space } = world;
    this.kit = kit;
    this.space = space;
    this.sprite = kit.stage.add(wilfHead(kit), { layer: 'front', scale: SIZE });
    this.whole = new Joint(this.sprite, 'head');
    this.nose = new Joint(this.sprite, 'nose');
    this.eyes = new Joint(this.sprite, 'eyes');
    this.paws = [new Joint(this.sprite, 'paw-l'), new Joint(this.sprite, 'paw-r')];
    this.parts = Object.fromEntries(PARTS.map(name => [name, this.sprite.find(`.${name}`)]));
    this.lean = new Spring(0, { stiffness: 240, damping: 13 });
    this.squash = new Spring(0, { stiffness: 480, damping: 13 });   // of the nose
    this.jelly = new Spring(0, { stiffness: 260, damping: 9 });     // of the whole head
    this.reach = { x: new Spring(0, { stiffness: 200, damping: 12 }), y: new Spring(0, { stiffness: 200, damping: 12 }) };
    this.gaze = { x: 0, y: 0 };
    this.mood = 'idle';
    this.flashed = null;
    this.speed = 0;
    this.travelled = 0;
    this.heading = { x: 1, y: 0 };
    this.ticklish = 0;                 // how much he trembles with held-in laughter
    this.paddling = 0;
    this.peer = null;                  // an offset on the screen he can't take his eyes off
    this.pointing = null;              // a direction on the screen he stretches a paw to
    this.at = { x: 0, y: 0 };
    this.free = false;                 // true while a scene moves him
    this.clock = 0;
    this.hat = new Hat(world);
    this.wearing = null;
    this.pose('idle');
  }

  // --- faces ---

  pose(name) { this.mood = name; if (!this.flashed) this.#face(name); }
  flash(name, ms = 500) {
    const mine = (this.flashed = {});
    this.#face(name);
    this.kit.after(ms, () => {
      if (this.flashed !== mine) return;
      this.flashed = null;
      this.#face(this.mood);
    });
  }
  #face(name) {
    if (this.wearing === name) return;
    this.wearing = name;
    for (const part of PARTS) show(this.parts[part], POSES[name].includes(part));
  }

  boop(strength = 1) {
    this.squash.kick(9 * strength);
    this.flash('boop', 300);
  }
  jiggle(strength = 1) { this.jelly.kick(5 * strength); }
  // "Over here!": the nose strains towards a spot on the screen.
  strain(spot) {
    const dir = unit(this.at, spot);
    this.reach.x.kick(dir.x * 420);
    this.reach.y.kick(dir.y * 420);
    this.squash.kick(3);
  }
  slapForehead(ms = 1200) {
    show(this.sprite.find('.slap'), true);
    this.kit.after(ms, () => show(this.sprite.find('.slap'), false));
  }

  // --- every frame ---

  update(dt, spot, { held = false, lookAt = null } = {}) {
    this.clock += dt;
    if (!this.free) this.#move(dt, spot);
    const panting = this.wearing === 'idle' ? Math.sin((this.clock / 500) * Math.PI * 2) * 4 : 0;
    const tremble = this.ticklish * Math.sin(this.clock * 0.09) * 2.2;
    this.#headShape(dt, panting, tremble);
    this.#pawShape(held);
    this.#look(dt, lookAt);
    this.hat.ride(this, dt);
  }

  #move(dt, spot) {
    const step = dist(this.at, spot);
    if (step < 200 && dt > 0) {
      const speed = (step / dt) * 1000;
      if (step > 0.5) {
        const dir = unit(this.at, spot);
        this.heading = { x: lerp(this.heading.x, dir.x, 0.35), y: lerp(this.heading.y, dir.y, 0.35) };
      }
      this.speed = lerp(this.speed, speed, 0.3);
      this.travelled += step;
      this.lean.target = clamp(((spot.x - this.at.x) / dt) * 1000 * 0.012, -14, 14);
    }
    this.at = { ...spot };
    this.sprite.set(spot);
  }

  #headShape(dt, panting, tremble) {
    const lean = this.lean.step(dt);
    const jelly = this.jelly.step(dt);
    const pull = clamp(this.speed / 1800, 0, 1) * 0.13;
    const angle = (Math.atan2(this.heading.y, this.heading.x) * 180) / Math.PI;
    this.whole.el.setAttribute('transform',
      `translate(${tremble.toFixed(1)} ${panting.toFixed(1)}) rotate(${(lean + tremble).toFixed(1)}) rotate(${angle.toFixed(1)}) scale(${(1 + pull).toFixed(3)} ${(1 - pull).toFixed(3)}) rotate(${(-angle).toFixed(1)}) scale(${(1 + jelly * 0.35).toFixed(3)} ${(1 - jelly * 0.35).toFixed(3)})`);
    const flat = clamp(this.squash.step(dt), -0.5, 0.5);
    const sniff = this.wearing === 'idle' ? Math.sin(this.clock / 90) * Math.max(0, Math.sin(this.clock / 900)) * 2.5 : 0;
    this.nose.set({ x: this.reach.x.step(dt) + sniff, y: this.reach.y.step(dt), sx: NOSE * (1 + flat), sy: NOSE * (1 - flat) });
  }

  #pawShape(held) {
    const phase = (this.travelled / 90) * Math.PI * 2;
    this.paddling = lerp(this.paddling, clamp(this.speed / 400, 0, 1), 0.2);
    this.paws.forEach((paw, i) => {
      const side = i ? 1 : -1;
      const swing = Math.sin(phase) * side * 14 * this.paddling;
      const p = this.pointing;
      const points = p && Math.sign(p.x || 1) === side;
      const beat = points ? 0.7 + 0.3 * Math.sin(this.clock / 110) : 0;
      paw.set({ x: points ? p.x * 60 * beat : held ? side * 5 : 0, y: swing + (points ? p.y * 60 * beat : 0), sx: points ? 1.25 : 1, sy: points ? 1.25 : 1 });
    });
  }

  #look(dt, target) {
    const at = this.peer ? { x: this.at.x + this.peer.x, y: this.at.y + this.peer.y } : target;
    const dir = at ? unit(this.at, at) : { x: 0, y: 0 };
    const k = clamp(dt / 90, 0, 1);
    this.gaze = { x: lerp(this.gaze.x, dir.x * 7, k), y: lerp(this.gaze.y, dir.y * 6, k) };
    this.eyes.set(this.gaze);
  }

  // --- scenes ---

  // Pops out of (or into) a hole.
  async pop(visible, ms = 320) {
    if (visible) this.sprite.set({ scale: 0 });
    await this.sprite.to({ scale: visible ? SIZE : 0 }, ms, visible ? 'back' : 'in');
  }
}

// The hat rides on the head, lagging a little behind, until something knocks it off.
class Hat extends Actor {
  constructor(world) {
    super(world, '', { spot: { x: 0, y: 0 }, scale: SIZE, layer: 'front' });
    this.worn = true;
    this.lag = { x: new Spring(0, { stiffness: 150, damping: 9 }), y: new Spring(0, { stiffness: 150, damping: 9 }), rot: new Spring(0, { stiffness: 120, damping: 7 }) };
    this.last = null;
  }

  dress(jumper) { this.sprite.art(wilfHat(this.kit, jumper)); }

  place() { if (!this.worn) super.place(); }

  ride(head, dt) {
    if (!this.worn) return;
    const { x, y } = head.at;
    const v = this.last && dt > 0 ? { x: clamp((x - this.last.x) / dt, -3, 3), y: clamp((y - this.last.y) / dt, -3, 3) } : { x: 0, y: 0 };
    this.last = { x, y };
    this.lag.x.target = clamp(-v.x * 14, -18, 18);
    this.lag.y.target = clamp(-v.y * 14, -18, 18);
    this.lag.rot.target = clamp(-v.x * 10, -16, 16);
    const lean = (head.lean.value * Math.PI) / 180;
    const scale = head.sprite.scale / SIZE;
    const ox = HAT.x * Math.cos(lean) - HAT.y * Math.sin(lean), oy = HAT.x * Math.sin(lean) + HAT.y * Math.cos(lean);
    this.sprite.set({
      x: head.sprite.x + ox * scale + this.lag.x.step(dt), y: head.sprite.y + oy * scale + this.lag.y.step(dt),
      rot: HAT.rot + head.lean.value + this.lag.rot.step(dt), scale: head.sprite.scale, opacity: head.sprite.opacity,
    });
  }

  // Shoots up from the head and lands on a spot; `height` depends on how long the child made him.
  async fly(from, spot, { height, shift = { x: 0, y: 0 }, turns = 2 }) {
    this.worn = false;
    this.spot = { ...from };
    this.shift = { x: HAT.x, y: HAT.y };
    this.tilt = HAT.rot;
    await this.leap(spot, { shift, ms: 520 + height * 1.6, height, turns, crouch: 0 });
  }

  putOn() {
    this.halt();
    this.worn = true;
    this.last = null;
    this.tilt = 0;
    this.sprite.set({ opacity: 1 });
  }
}
