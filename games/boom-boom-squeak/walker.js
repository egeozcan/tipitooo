// One sleepwalker. All movement is written here, once per frame, as a sum of poses:
// breathing + waiting on one foot + half a remembered shape + the trick + whatever a scene adds.
import { hugo, HUGO } from './art-hugo.js';
import { neighbour, NEIGHBOURS } from './art-neighbours.js';
import { TOP } from './art-things.js';
import { add, pose, rigWrites } from './pose.js';
import { HALF, LEAVE, shape } from './shapes.js';

const PARTS = ['rig', 'trunk', 'belly', 'head', 'neck', 'armF', 'armB', 'handF', 'handB', 'legF', 'legB', 'tubeF', 'tubeB', 'footF', 'footB', 'cap', 'puff', 'foam', 'foamBack', 'pal', 'curlers', 'beard', 'foamHorn', 'shut', 'o', 'smack'];
const STOWED = new Set(['puff', 'foam', 'foamBack', 'beard', 'foamHorn']); // out of the page while unseen
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const TRICK_MS = 640;
const LET_GO = 110; // how long a cut-off trick takes to fade out of the pose

export class Walker {
  constructor(g, kind, slot) {
    const spec = kind === 'hugo' ? HUGO : NEIGHBOURS[kind];
    this.g = g;
    this.kind = kind;
    this.on = slot;
    this.at = slot; // Hugo only: the last step that counted
    this.lastKind = 'mat';
    this.spec = { ...spec, lift: kind === 'mouse' ? 3 : 1, neck: spec.neck && { ...spec.neck, tall: amp => (amp < 0.9 ? spec.neck.len * 0.5 : this.overTheTop(100) - spec.height) / 1.12 } };
    const hit = kind === 'mouse'
      ? '<circle cx="0" cy="-60" r="78" fill="transparent"/>'
      : `<ellipse cx="6" cy="${-spec.height / 2}" rx="${Math.max(82, spec.width / 2)}" ry="${spec.height / 2 + 14}" fill="transparent"/>`;
    this.sprite = g.kit.stage.add(hit + (kind === 'hugo' ? hugo(g.kit) : neighbour(g.kit, kind)), { parent: g.world.lane('laneWalk'), x: 150 * slot, y: -TOP.mat });
    this.parts = Object.fromEntries(PARTS.map(name => [name, this.sprite.find(`.${name}`)]));
    this.written = {};
    this.stowed = {};
    this.trick = null;
    this.rest = null; // what is left of a trick that was cut off
    this.turn = null;
    this.hop = null;
    this.scene = null;
    this.perch = null; // somewhere that is not a step: () => ({ x, y })
    this.leapAt = -1e9;
    this.extra = null; // a scene's own pose, () => pose
    this.busyUntil = 0;
    this.waiting = 0; // 0…1, balancing over a puddle
    this.wantsToWait = false;
    this.dip = 0;
    this.toes = 0;
    this.half = { kind: null, k: 0, on: false };
    this.lean = 0;
    this.leanTo = 0;
    this.swing = { a: 0, v: 0 };
    this.flung = -1e9;
    this.sudsUntil = 0;
    this.smackAt = Infinity; // two smacks of the lips, once the nonsense is over
    this.smacked = false;
    this.toesOut = false;
    this.shiver = false;
    this.phase = g.kit.rand(0, 6);
    g.on(this.sprite, () => this.tapped());
    this.pose = pose();
  }

  // Height above his own feet that is h beyond the top edge of the screen.
  overTheTop(h) {
    const { street, S } = this.g.world;
    return Math.max(300, (street.y - this.g.kit.stage.view.y) / S + h + this.sprite.y);
  }

  get busy() { return this.g.now < this.busyUntil || !!this.hop || !!this.scene || !!this.perch; }
  get landY() { return -(this.g.path.get(this.on)?.step?.top ?? TOP.mat); }

  tapped() {
    const step = this.g.path.get(this.on)?.step;
    if (!step || step.kind === 'mat') {
      this.sprite.squash();
      this.g.sound.trick('mat');
    } else {
      step.hit();
      this.g.sound.trick(step.kind, { vol: 0.8, tuned: true });
      this.poke(step.kind);
    }
    if (this.kind === 'mouse') this.g.sound.mip();
    else this.g.kit.after(200, () => this.g.sound.mumble(this.kind === 'hugo' ? 1 : 1.2));
  }

  // How high the next hop is, coming from what he is still doing.
  leaving() { return this.trick ? LEAVE[this.lastKind] : LEAVE.mat; }

  // A finger's trick. The walk always wins: a busy body only wiggles.
  poke(kind) {
    if (this.busy) this.sprite.wiggle();
    else if (kind !== 'mat') this.play(kind);
  }

  play(kind, amp = 1) {
    this.letGo();
    this.lastKind = kind;
    if (kind === 'mat') {
      this.sprite.squash();
      return;
    }
    this.trick = { kind, amp, start: this.g.now, rate: TRICK_MS / this.g.beat };
    if (kind === 'mattress' && !this.turn) this.turn = { start: this.g.now + 80 / this.trick.rate, ms: 560 / this.trick.rate, dir: 1 };
    if (kind === 'washtub') this.sudsUntil = this.g.now + this.g.beat * 2.6;
    if (amp < 0.9) return;
    this.smackAt = this.g.now + this.g.beat * 1.05;
    this.smacked = false;
  }

  // Cut the running trick off, keeping the pose it was in as something to ease out of.
  letGo() {
    if (!this.trick) return;
    this.rest = { pose: this.trickPose(this.g.now), start: this.g.now };
    this.trick = null;
  }

  trickPose(t) {
    if (!this.trick) return pose();
    const { kind, amp, start, rate } = this.trick;
    const ms = (t - start) * rate;
    if (ms >= TRICK_MS) return pose();
    return shape(kind, ms, amp, this.spec);
  }

  hopTo(slot, landAt, { height = 46, zigzag = 0, spin = 0 } = {}) {
    const { now } = this.g;
    // The tail of a trick flows into the hop: a somersault or a slow leak carries him over.
    if (this.trick && (now - this.trick.start) * this.trick.rate < 330) this.letGo();
    this.hop = { x0: this.sprite.x, y0: this.sprite.y, to: slot, start: now, end: Math.max(now + 1, landAt), height, zigzag };
    if (spin && !this.turn) this.turn = { start: now, ms: landAt - now, dir: spin };
    this.busyUntil = Math.max(this.busyUntil, landAt + 360 * (this.g.beat / 640));
  }

  // A scene moves the whole walker itself: fn(k) returns { x, y, scale, pose }.
  act(ms, fn) {
    this.hop = null;
    this.letGo();
    return new Promise(done => { this.scene = { start: this.g.now, ms, fn, done }; });
  }

  fling() { this.flung = this.g.now; }

  // On top of whatever is going on.
  leap() { if (this.g.now - this.leapAt > 200) this.leapAt = this.g.now; }

  halfShape(kind) {
    if (kind) this.half.kind = kind;
    this.half.on = !!kind;
  }

  place(t) {
    if (this.scene) return this.actOut(t);
    if (this.perch) {
      this.sprite.set(this.perch(t));
      return null;
    }
    if (!this.hop) {
      this.sprite.set({ x: 150 * this.on, y: this.landY });
      return null;
    }
    const h = this.hop;
    const k = clamp((t - h.start) / (h.end - h.start));
    const to = this.g.path.get(h.to)?.step;
    const y1 = -(to ? to.top : TOP.mat), arc = Math.sin(Math.PI * k);
    this.sprite.set({
      x: h.x0 + (150 * h.to - h.x0) * (k * k * (3 - 2 * k) * 0.5 + k * 0.5),
      y: h.y0 + (y1 - h.y0) * k - h.height * arc + h.zigzag * Math.sin(k * Math.PI * 5) * (1 - k),
    });
    if (k === 1) {
      this.on = h.to;
      this.hop = null;
    }
    const tucked = h.height > 20 ? 1 : 0.4;
    return pose({ sx: -0.07 * arc, sy: 0.09 * arc, legF: 26 * arc * tucked, legB: -22 * arc * tucked, cap: 30 * (0.5 - k) * arc });
  }

  actOut(t) {
    const a = this.scene;
    const k = clamp((t - a.start) / a.ms);
    const at = a.fn(k, t);
    this.sprite.set(at);
    if (k === 1) {
      this.scene = null;
      a.done();
    }
    return at.pose || null;
  }

  // One foot out over the water; dip is how far the big toe goes in.
  hover(t) {
    const top = this.g.path.get(this.on)?.step?.top ?? 6;
    const wobble = Math.sin(t / 170) * 8 * (1 - this.dip);
    const down = -22 + (top + 2) * this.dip;
    const reach = { x: 78 + 6 * this.dip, y: 56 + down };
    const far = Math.hypot(reach.x, reach.y);
    const shiver = this.shiver ? Math.sin(t / 14) * 3 : 0;
    return pose({
      legF: (Math.atan2(reach.x, reach.y) * 180) / Math.PI + wobble, longF: far / this.spec.legLen - 1,
      lean: 3 * Math.sin(t / 260) + 4 * this.dip + shiver, armF: 14 + 10 * Math.sin(t / 240), armB: 26 + 10 * Math.sin(t / 240 + 1.3),
      hands: 0.35, headTilt: -3 * Math.sin(t / 260) + shiver, toesF: 0.22 * this.toes * (1 + 0.6 * Math.sin(t / 50)),
    });
  }

  breathe(t) {
    const b = Math.sin(t / 420 + this.phase);
    const calm = this.busy ? 0.3 : 1;
    return pose({ sy: 0.014 * b * calm, sx: -0.008 * b * calm, headY: 2.4 * Math.sin(t / 420 + this.phase - 0.6) * calm, headTilt: 1.6 * Math.sin(t / 840 + this.phase) * calm, belly: 0.12 * b * calm });
  }

  frame(dt, t) {
    const ease = (v, to, ms) => v + (to - v) * (1 - Math.exp(-dt / ms));
    const p = this.breathe(t);
    const moving = this.place(t);
    if (moving) add(p, moving);

    const free = !this.hop && !this.scene && !this.trick;
    this.half.k = ease(this.half.k, this.half.on && free ? 1 : 0, 110);
    this.waiting = ease(this.waiting, this.wantsToWait && free && !this.half.on ? 1 : 0, 90);
    this.lean = ease(this.lean, this.leanTo, 160);
    this.toes = ease(this.toes, this.toesOut ? 1 : 0, 80);
    if (this.waiting > 0.01) add(p, this.hover(t), this.waiting);
    if (this.half.k > 0.01) add(p, HALF[this.half.kind](this.spec), this.half.k);
    p.lean += this.lean;

    add(p, this.trickPose(t));
    if (this.trick && (t - this.trick.start) * this.trick.rate >= TRICK_MS) this.trick = null;
    if (this.rest) {
      const k = 1 - (t - this.rest.start) / LET_GO;
      if (k > 0) add(p, this.rest.pose, k * k);
      else this.rest = null;
    }
    if (this.turn) {
      const k = clamp((t - this.turn.start) / this.turn.ms);
      p.turn += 360 * this.turn.dir * (k * k * (3 - 2 * k) * 0.35 + k * 0.65);
      if (k === 1) this.turn = null;
    }
    if (this.extra) add(p, this.extra(t));
    const l = clamp((t - this.leapAt) / 420);
    if (l < 1) p.up += 50 * 4 * l * (1 - l);
    this.swingCap(p, dt, t);
    this.pose = p;
    this.write(rigWrites(this.spec, p));
    this.details(p, t);
  }

  // The cap is a pendulum: one swing per beat, thrown about by every jump.
  swingCap(p, dt, t) {
    const goal = p.cap + this.spec.swing * Math.sin((Math.PI * t) / this.g.beat);
    for (let left = Math.min(dt, 120); left > 0; left -= 12) {
      this.swing.v += (goal - this.swing.a) * 0.05 - this.swing.v * 0.26;
      this.swing.a += this.swing.v;
    }
    p.cap = this.swing.a;
  }

  details(p, t) {
    const suds = t < this.sudsUntil && this.trick?.kind !== 'washtub' && t > this.sudsUntil - this.g.beat * 2.2;
    const act = this.trick && t - this.trick.start < 330;
    const smacking = !act && t > this.smackAt && t < this.smackAt + 420;
    const mouth = act ? 'o' : smacking && Math.floor((t - this.smackAt) / 105) % 2 === 0 ? 'smack' : 'shut';
    if (smacking && !this.smacked) {
      this.smacked = true;
      if (this.kind === 'hugo' && !this.hop) this.g.sound.smack();
    }
    this.write([['beard', 'display', suds ? 'inline' : 'none'], ['foamHorn', 'display', suds ? 'inline' : 'none'],
      ...['shut', 'o', 'smack'].map(m => [m, 'display', m === mouth ? 'inline' : 'none'])]);
    const f = clamp((t - this.flung) / 620);
    const up = f < 1 ? 60 * 4 * f * (1 - f) : 0;
    if (this.parts.curlers) this.write([['curlers', 'transform', `translate(0 ${(-up).toFixed(1)}) rotate(${(up * 0.2).toFixed(1)} 0 -170)`]]);
    if (this.parts.pal) this.writePal(up, t);
  }

  // The teddy does everything the crocodile does, a moment later.
  writePal(up, t) {
    const late = this.trickPose(t - 120);
    const sx = (1 + late.sx * 1.2 + late.puff * 0.35) / (1 + this.pose.sx), sy = (1 + late.sy * 1.2 + late.puff * 0.2) / (1 + this.pose.sy);
    this.write([['pal', 'transform', `translate(36 ${(-68 - up).toFixed(1)}) rotate(${(up * 0.4).toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`]]);
  }

  write(list) {
    for (const [part, attr, value] of list) {
      const key = part + attr;
      if (this.written[key] === value) continue;
      this.written[key] = value;
      if (attr === 'display' && STOWED.has(part)) this.stow(part, value === 'none');
      this.parts[part]?.setAttribute(attr, value);
    }
  }

  // Six sleepers' worth of invisible foam is a lot to carry through a parade.
  stow(part, away) {
    const el = this.parts[part];
    if (!el) return;
    if (away) {
      this.stowed[part] = [...el.childNodes];
      el.replaceChildren();
    } else if (this.stowed[part]) el.append(...this.stowed[part]);
  }

  remove() {
    this.sprite.remove();
    this.g.walkers.splice(this.g.walkers.indexOf(this), 1);
  }
}
