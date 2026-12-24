// A friend who waits, waves, swims in one way of its own, and bends to whatever was drawn.
import { Actor } from './actor.js';
import { FRIENDS } from './friends-art.js';
import { bendFriend } from './bend.js';
import { hiccupBubble } from './effects.js';
import { makeGuide } from './guides.js';
import { nameStroke, readStroke, Stroke, STEP } from './stroke.js';
import { GIGGLE } from './sounds.js';

// The friend's own stroke, as if somebody had drawn it: for showing off.
export function ownShape(kind, variant = 'A') {
  const guide = makeGuide(kind, variant);
  const stroke = new Stroke(guide.points[0]);
  for (let d = STEP; d < guide.length; d += STEP) stroke.add(guide.pointAt(d));
  return nameStroke(readStroke(stroke), kind === 'loop' ? null : kind, { loopsOnly: true });
}

export class Friend extends Actor {
  constructor(kit, id, where, { layer } = {}) {
    super(kit, kit.stage.add('', { layer }), where);
    this.id = id;
    this.kind = FRIENDS[id];
    this.stroke = this.kind.stroke;
    this.squeeze = { x: 1, y: 1 };
    this.jumpOff = 0;
    this.t = kit.rand(0, 5000);
    this.face('idle');
    this.sprite.float(5, 2600);
    this.stopRig = kit.frame(dt => this.rig(dt));
    this.tap = kit.tap(this.sprite, () => this.poke(), { hit: 70 / 0.6 });
  }

  face(pose) {
    if (this.bending || pose === this.pose) return;
    this.pose = pose;
    this.sprite.art(this.kind.art(this.kit, pose, { tied: this.tied }));
    this.waves = pose === 'call';
  }

  // Back to its own shape, whatever it was bending to.
  straighten(pose = 'idle') {
    this.bendId = null;
    this.bending = this.busy = false;
    this.pose = null;
    this.off = { x: 0, y: 0, rot: 0, scale: 1 };
    this.squeezeTo(1, 1, 0);
    this.face(pose);
  }

  rig(dt) {
    this.t += dt;
    if (this.bending) return;
    this.kind.rig(this.sprite, this.t);
    const lift = this.waves ? Math.max(0, Math.sin(this.t / 240)) * 24 * (this.t % 1500 < 1000 ? 1 : 0.15) : 0;
    this.sprite.find('.armL')?.setAttribute('transform', lift ? `rotate(${-lift.toFixed(1)})` : '');
    this.sprite.find('.armR')?.setAttribute('transform', lift ? `rotate(${lift.toFixed(1)})` : '');
  }

  // Tapped: its own move, and a giggle.
  poke() {
    if (this.onTap?.()) return;
    this.giggle();
    if (!this.bending && !this.busy) this.trick(700, this.pose);
    else this.sprite.squash();
  }

  giggle(vol = 1) { this.kit.sfx('giggle', { pitch: GIGGLE[this.id] * this.kit.rand(0.95, 1.08), vol }); }

  // Does its own stroke with its own body.
  async trick(ms = 900, after = this.pose) {
    this.busy = true;
    const done = await bendFriend(this.kit, this, (this.own ||= ownShape(this.stroke)), { ms, quiet: true, spins: 1 });
    if (!done) return;
    this.face(after);
    this.busy = false;
  }

  bounce(height) {
    const id = (this.bouncing = {});
    this.kit.tween(230, k => { if (this.bouncing === id) this.off.y = -Math.sin(Math.PI * k) * height; }, 'linear');
  }

  bubble() { hiccupBubble(this.kit, { x: this.x - 20 * this.sprite.scale, y: this.y - 60 * this.sprite.scale }); }

  // Squashes the art towards the feet.
  squeezeTo(sx, sy, feet) {
    this.squeeze = { x: sx, y: sy };
    this.sprite.artEl.setAttribute('transform', sx === 1 && sy === 1 ? '' : `translate(0 ${(feet * (1 - sy)).toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);
  }

  pancakeEyes(on) {
    this.flatEyes?.remove();
    this.flatEyes = on ? this.kit.stage.add(this.kit.art.eyes(0, 0, 58, 13), { parent: this.sprite.el, x: 0, y: 84 }) : null;
    if (on) this.kit.tween(480, k => { if (this.flatEyes) this.flatEyes.set({ scale: Math.abs(k - 0.45) < 0.09 || Math.abs(k - 0.75) < 0.09 ? 0.2 : 1 }); }, 'linear');
  }

  // Where it holds the phone, in stage units.
  ear() {
    const [x, y] = this.kind.ear;
    const { scale } = this.sprite;
    return { x: this.x + x * scale, y: this.y + (y + 46) * scale, scale: Math.max(0.6, scale * 0.85) };
  }

  // Swims along a guide in its own way; onWay(distance) lays the bubbles.
  async swim(space, guide, ms, goal, onWay) {
    this.face('idle');
    const gait = GAITS[this.id](guide);
    const at = k => {
      const g = gait(k);
      const p = space.toStage(guide.pointAt(g.at));
      onWay?.(g.at);
      this.off.rot = g.rot || 0;
      return p;
    };
    if (this.id === 'snip') this.clickAtCorners(guide, ms);
    await this.go(goal, ms, { along: at, ease: 'linear' });
    this.off.rot = 0;
  }

  async clickAtCorners(guide, ms) {
    const n = guide.points.length - 2;
    for (let i = 0; i < n; i++) {
      await this.kit.wait(ms / (n + 1));
      this.kit.sfx('click', { vol: 0.8 });
      this.sprite.squash();
    }
  }

  remove() {
    this.stopRig();
    super.remove();
  }
}

// How far along the guide each of them is after k = 0..1 of the time.
const GAITS = {
  // slow pushes, like a bell filling with water
  jelly: guide => k => ({ at: guide.length * (k + Math.sin(k * Math.PI * 10) / 40), rot: Math.sin(k * Math.PI * 10) * 7 }),
  // darts from corner to corner, with a stop at each
  snip: guide => {
    const knots = guide.points.map(p => p.at);
    const n = knots.length - 1;
    return k => {
      const i = Math.min(n - 1, Math.floor(k * n));
      const q = Math.min(1, ((k * n) - i) / 0.68);
      const go = 1 - (1 - q) ** 2;
      return { at: knots[i] + (knots[i + 1] - knots[i]) * go, rot: (i % 2 ? 12 : -12) * (1 - q) };
    };
  },
  // glides, turning with the line
  twirl: guide => k => {
    const at = guide.length * k;
    const a = guide.pointAt(Math.max(0, at - 14)), b = guide.pointAt(Math.min(guide.length, at + 14));
    return { at, rot: (Math.atan2(b.v - a.v, b.u - a.u) * 180) / Math.PI };
  },
};
