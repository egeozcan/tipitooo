// The ring of bubbles that turns things: first Trudy, then the rope. The whole ring is the handle,
// Ding runs after the finger, and he stays where she leaves him.
import { Turning } from './turning.js';
import { guideBubble } from './art-things.js';

export const RADIUS = 120;
const REACH = 170;     // how far from the middle Ding follows
const BUBBLES = 12;
const CIRCLE = 2 * Math.PI;

export class Crank {
  // onTurn(angle, coasting): how far things turned since the last frame.
  constructor(world, onTurn) {
    const { kit, space, phone } = world;
    Object.assign(this, { world, kit, space, phone, onTurn, live: true });
    this.angle = Math.PI / 2; // Ding starts at the bottom
    this.out = RADIUS;
    this.total = 0;           // turned so far, in circles
    this.turning = new Turning();
    this.fingers = [];
    this.coast = null;
    phone.cranking = true;
    this.addBubbles();
    this.handle = kit.stage.add('', { layer: 'front', ...this.middle() });
    this.ctl = kit.drag(this.handle, {
      lift: 1, hit: 230, keep: true,
      targets: () => [{ x: 600, y: 600, r: 5000 }],
      onDrop: () => true,
      onGrab: () => this.grab(),
      onMove: p => { this.fingers.push(p); this.follow(p); },
    });
    this.tap = kit.tap(this.handle, p => this.touch(p));
    phone.onSand = () => this.ding();
    phone.body.where = phone.onSand;
    phone.ringAt = phone.t + 1500;
    this.stops = [kit.onLayout(() => this.layout()), kit.frame(dt => this.frame(dt))];
    this.show();
  }

  middle() { return this.space.place('crank'); }
  ding() {
    const { x, y } = this.middle();
    return { x: x + Math.cos(this.angle) * this.out, y: y + Math.sin(this.angle) * this.out };
  }

  addBubbles() {
    this.bubbles = Array.from({ length: BUBBLES }, (_, i) => {
      const s = this.kit.stage.add(guideBubble(this.kit, 21), { scale: 0 });
      s.el.style.pointerEvents = 'none';
      s.to({ scale: 1 }, 260 + i * 25, 'back');
      return { sprite: s, a: (i / BUBBLES) * CIRCLE, gone: 0 };
    });
  }

  layout() {
    const { x, y } = this.middle();
    for (const b of this.bubbles) b.sprite.set({ x: x + Math.cos(b.a) * RADIUS, y: y + Math.sin(b.a) * RADIUS });
  }

  // Ding swims round once: like this! Any touch ends the show.
  async show() {
    const id = (this.showing = {});
    await this.kit.wait(450);
    const from = this.angle;
    await this.kit.tween(1300, k => { if (this.showing === id) this.angle = from + CIRCLE * k; }, 'inOut');
    if (this.showing === id) this.showing = null;
  }

  // --- the finger ---

  grab() {
    this.showing = null;
    this.held = true;
    this.phone.carried = true;
    this.coast = null;
    this.turning.lift();
    this.fingers = [];
  }

  follow(p) {
    const m = this.middle();
    const d = Math.hypot(p.x - m.x, p.y - m.y);
    if (d < 6) return;
    this.angle = Math.atan2(p.y - m.y, p.x - m.x);
    this.out = Math.max(40, Math.min(REACH, d));
  }

  touch(p) {
    const m = this.middle();
    const near = [...this.bubbles].filter(b => !b.gone).sort((a, b) => Math.hypot(a.sprite.x - p.x, a.sprite.y - p.y) - Math.hypot(b.sprite.x - p.x, b.sprite.y - p.y))[0];
    if (near) this.pop(near);
    if (this.held || Math.hypot(p.x - m.x, p.y - m.y) < 20) return;
    this.showing = null;
    this.follow(p);
  }

  pop(b) {
    b.gone = 900;
    this.kit.sfx('bubble', { pitch: 0.9 + ((b.a / CIRCLE) * 0.7), vol: 0.5 });
    b.sprite.to({ scale: 1.6, opacity: 0 }, 120);
  }

  letGo() {
    this.held = this.phone.carried = false;
    this.phone.ringAt = this.phone.t + 2500;
    // What was turned runs on to the end of the circle, and stops up high.
    const rest = Math.ceil(this.total) - this.total;
    if (rest > 0.001 && rest < 0.98 && this.live) this.coast = { rest, gone: 0, t: 0, ms: Math.max(260, rest * (this.turning.per > 700 ? 900 : 600)) };
  }

  frame(dt) {
    const { handle } = this;
    if (this.held && !handle.dragging) this.letGo();
    if (!handle.dragging) {
      this.ctl.home = this.middle();
      handle.set(this.ctl.home);
    }
    this.turning.down = this.held;
    let turned = this.held ? this.turning.frame(this.fingers, dt) / CIRCLE : 0;
    this.fingers = [];
    if (this.coast) turned = this.coastOn(dt);
    if (turned && this.live) {
      this.total += turned;
      this.onTurn(turned);
    }
    const p = this.ding();
    for (const b of this.bubbles) {
      if (b.gone > 0) {
        b.gone -= dt;
        if (b.gone <= 0) b.sprite.set({ scale: 0, opacity: 1 }).to({ scale: 1 }, 260, 'back');
      } else if (Math.hypot(b.sprite.x - p.x, b.sprite.y - p.y) < 42) this.pop(b);
    }
  }

  // Slows down until the circle is full.
  coastOn(dt) {
    const { coast } = this;
    coast.t = Math.min(coast.ms, coast.t + dt);
    const gone = coast.rest * (1 - (1 - coast.t / coast.ms) ** 2);
    const step = gone - coast.gone;
    coast.gone = gone;
    if (coast.t >= coast.ms) this.coast = null;
    return step;
  }

  // The way for the hint hand, just inside the bubbles and from the side Ding is on: round and round,
  // and the last turn runs on by itself.
  path(turns) {
    const circles = Math.max(1, turns - 0.7);
    const m = this.middle();
    const r = RADIUS - 20;
    const steps = Math.ceil((CIRCLE * r) / this.space.handStep());
    const pts = Array.from({ length: Math.ceil(circles * steps) + 1 }, (_, i) => {
      const a = this.angle + (i / steps) * CIRCLE;
      return { x: m.x + Math.cos(a) * r, y: m.y + Math.sin(a) * r };
    });
    return [this.ding(), ...pts];
  }

  close() {
    this.live = false;
    this.ctl.enabled = false;
    this.tap.off();
    this.handle.el.style.pointerEvents = 'none';
    this.phone.carried = this.phone.cranking = false;
    this.stops.forEach(stop => stop());
    this.bubbles.forEach(b => b.sprite.to({ scale: 0 }, 200).then(() => b.sprite.remove()));
  }
}
