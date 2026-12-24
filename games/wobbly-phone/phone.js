// The travelling phone. An invisible handle takes the finger; the tip of the cord runs after it
// in small steps and draws the line; Ding rides on the tip and feels every turn.
import { Actor } from './actor.js';
import { Stroke, STEP } from './stroke.js';
import { START } from './layout.js';
import { dingPhone } from './art-phone.js';
import { hic, humPitch, ringBell } from './sounds.js';
import { hiccupBubble } from './effects.js';

const SPEED = 1800;    // units a second; faster if the finger gets away
const MAX_LAG = 0.12;  // seconds
const EASE_IN = 120;   // over this distance the tip moves under the finger
const EVERYWHERE = [{ x: 600, y: 600, r: 5000 }]; // so letting go is never a miss
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.u - b.u, a.v - b.v);

export class Phone {
  // on: { point(tip), event(e), grab(), ring(), steer(goal) }, all optional; each round sets its own.
  constructor(kit, space) {
    Object.assign(this, { kit, space, on: {}, queue: [], tip: { ...START } });
    this.halo = kit.stage.add(`<circle r="70" fill="none" stroke="#ffffff" stroke-width="12"/>`, { opacity: 0 });
    this.halo.el.style.pointerEvents = 'none';
    this.sprite = kit.stage.add('', { layer: 'front' });
    this.sprite.el.style.pointerEvents = 'none';
    this.onSand = () => space.toStage(this.tip);
    this.body = new Actor(kit, this.sprite, this.onSand);
    this.handle = kit.stage.add('', { layer: 'front', ...this.onSand() });
    this.ctl = kit.drag(this.handle, {
      lift: 1, hit: 130, keep: true,
      targets: () => EVERYWHERE,
      onDrop: () => true,
      onGrab: () => this.grab(),
      onMove: p => this.follow(p),
    });
    this.faceUntil = this.ringUntil = 0;
    this.t = 0;
    this.lean = this.swing = this.spin = this.jump = 0;
    this.nudge = { x: 0, y: 0 };
    this.velocity = { x: 0, y: 0 };
    this.setLive(false);
    kit.frame(dt => this.frame(dt));
  }

  // Whether the phone is the child's to move.
  setLive(live) {
    this.live = live;
    this.ctl.enabled = live;
    this.handle.el.style.pointerEvents = live ? '' : 'none';
    this.ringAt = this.t + 200;
    this.rings = 0;
  }

  get dragging() { return this.handle.dragging && !this.ignoring; }
  // In the finale Ding is carried round by another handle.
  get inHand() { return this.dragging || this.carried; }

  startLine() {
    this.jumpTo(START);
    this.stroke = new Stroke(START);
    return this.stroke;
  }

  // Moves the tip without drawing. A finger still on the glass counts for nothing until the next grab.
  jumpTo(point) {
    this.queue = [];
    this.tip = { u: point.u, v: point.v };
    this.ignoring = true;
  }

  // --- the finger ---

  grab() {
    this.ignoring = false;
    this.queue = [];
    this.gap = null;
    this.touched = true;
    this.ringUntil = 0;
    this.face('held', 260);
    this.jumpUp(18);
    this.sprite.squash();
    this.on.grab?.();
  }

  follow(p) {
    if (this.ignoring) return;
    const finger = this.space.toLogic(p);
    if (!this.gap) this.gap = { u: this.tip.u - finger.u, v: this.tip.v - finger.v, moved: 0, last: finger };
    const { gap } = this;
    gap.moved += dist(finger, gap.last);
    gap.last = finger;
    const left = Math.max(0, 1 - gap.moved / EASE_IN);
    let goal = { u: finger.u + gap.u * left, v: finger.v + gap.v * left };
    goal = this.on.steer?.(goal) || goal;
    this.queue.push({ u: clamp(goal.u, 60, 1150), v: clamp(goal.v, 60, 740) });
  }

  // The tip eats up the finger's way in steps, so a line has the same points at any speed.
  walk(dt) {
    let behind = 0, from = this.tip;
    for (const q of this.queue) { behind += dist(from, q); from = q; }
    let budget = Math.max(SPEED, behind / MAX_LAG) * (dt / 1000);
    while (budget > 0 && this.queue.length) {
      const goal = this.queue[0];
      const d = dist(this.tip, goal);
      if (d < 0.5) { this.queue.shift(); continue; }
      const step = Math.min(budget, d, Math.max(1, STEP - dist(this.tip, this.stroke.tip)));
      this.tip = { u: this.tip.u + ((goal.u - this.tip.u) * step) / d, v: this.tip.v + ((goal.v - this.tip.v) * step) / d };
      budget -= step;
      if (dist(this.tip, this.stroke.tip) >= STEP - 0.01) this.addPoint();
    }
  }

  addPoint() {
    for (const e of this.stroke.add(this.tip)) this.feel(e);
    this.on.point?.(this.tip);
  }

  // --- what Ding feels ---

  feel(e) {
    if (e.type === 'loop') {
      this.face('dizzy', 700);
      this.whirl(e.dir);
      this.swoop = 350;
    } else if (this.on.isCorner?.(e) ?? e.sharp < 0.36) {
      e.corner = true;
      this.hiccup();
    } else {
      this.face('whee', 420);
      this.kick = Math.sign(this.velocity.x || 1) * 25;
      this.kit.sfx('squeak', { pitch: 0.7, vol: 0.3 });
    }
    this.on.event?.(e);
  }

  hiccup() {
    hic(this.kit, 0.8);
    this.face('hic', 330);
    this.jumpUp(26);
    hiccupBubble(this.kit, { x: this.sprite.x - 40, y: this.sprite.y - 80 }, 12);
  }

  face(name, ms) {
    this.faceName = name;
    this.faceUntil = this.t + ms;
  }

  jumpUp(height) { this.jump = Math.max(this.jump, height); }

  whirl(dir, ms = 420) {
    const id = (this.whirling = {});
    this.kit.tween(ms, k => { if (this.whirling === id) this.spin = k === 1 ? 0 : dir * 360 * k; }, 'inOut');
  }

  // "Over here!" A hop towards the finger, and back. Only the picture moves, never the line.
  beckon(pt, reach = 40) {
    const d = Math.hypot(pt.x - this.sprite.x, pt.y - this.sprite.y) || 1;
    this.nudge = { x: ((pt.x - this.sprite.x) / d) * reach, y: ((pt.y - this.sprite.y) / d) * reach };
    this.ring(0.6);
  }

  ring(loud = 1) {
    ringBell(this.kit, loud);
    this.ringUntil = this.t + 620;
  }

  // --- every frame ---

  frame(dt) {
    this.t += dt;
    const before = { x: this.sprite.x, y: this.sprite.y };
    if (this.stroke && this.queue.length) this.walk(dt);
    if (!this.handle.dragging) {
      this.ctl.home = this.onSand();
      this.handle.set(this.ctl.home);
    }
    this.watchHand();
    this.ringWhileWaiting();
    this.move(dt, before);
    this.sing(dt);
    this.show();
  }

  watchHand() {
    const holding = this.dragging;
    if (this.wasHolding && !holding) {
      this.swing = 14;
      this.swingT = 0;
      this.ringAt = this.t + 2500;
      this.rings = 1;
    }
    this.wasHolding = holding;
  }

  ringWhileWaiting() {
    if (!(this.live || this.cranking) || this.inHand || this.quiet || this.t < this.ringAt) return;
    this.ring(this.rings++ < 4 ? 1 : 0.5);
    this.ringAt = this.t + 2400;
    this.on.ring?.();
  }

  move(dt, before) {
    const { body } = this;
    const s = dt / 1000;
    const target = this.onSand();
    const vx = dt ? (target.x - before.x) / s : 0;
    this.velocity.x += (clamp(vx, -1500, 1500) - this.velocity.x) * Math.min(1, dt / 90);
    this.kick = (this.kick || 0) * Math.exp(-dt / 170);
    this.lean += ((this.inHand ? clamp(this.velocity.x / 60, -16, 16) : 0) + this.kick - this.lean) * Math.min(1, dt / 70);
    this.swingT = (this.swingT || 0) + dt;
    const swing = this.swing * Math.exp(-this.swingT / 420) * Math.sin(this.swingT / 95);
    const shake = this.t < this.ringUntil ? Math.sin(this.t / 22) * 8 : 0;
    this.jump *= Math.exp(-dt / 90);
    this.nudge.x *= Math.exp(-dt / 85);
    this.nudge.y *= Math.exp(-dt / 85);
    const bob = this.inHand ? 0 : Math.sin(this.t / 420) * 3;
    Object.assign(body.off, { x: this.nudge.x, y: this.nudge.y - this.jump + bob, rot: this.lean + swing + shake + this.spin });
  }

  // The cord hums under the moving hand: up is high, down is low.
  sing(dt) {
    const singing = this.dragging && this.stroke;
    if (singing && !this.hum) this.hum = this.kit.steady({ type: 'triangle', pitch: humPitch(this.tip.v), vol: 0 });
    if (!singing) {
      this.hum?.stop();
      this.hum = null;
      return;
    }
    this.moving = this.queue.length ? 90 : Math.max(0, (this.moving || 0) - dt);
    this.swoop = Math.max(0, (this.swoop || 0) - dt);
    const octave = 2 ** Math.sin(Math.PI * (this.swoop / 350));
    this.hum.set({ pitch: humPitch(this.tip.v) * octave, vol: this.moving ? 0.1 : 0 });
  }

  show() {
    const ringing = this.t < this.ringUntil;
    const mood = this.t < this.faceUntil ? this.faceName : ringing ? 'ring' : this.inHand ? 'held' : 'wait';
    if (mood !== this.mood) {
      this.mood = mood;
      this.sprite.art(dingPhone(this.kit, mood));
    }
    const swing = ringing ? Math.sin(this.t / 26) * 26 : 0;
    this.sprite.find('.bell').setAttribute('transform', `rotate(${swing.toFixed(1)} -52 -32)`);
    const pulse = (this.t % 1300) / 1300;
    const p = this.onSand();
    this.halo.set({ x: p.x, y: p.y - 30, scale: 0.7 + pulse * 0.9, opacity: this.live && !this.touched ? 0.75 * (1 - pulse) : 0 });
  }
}
