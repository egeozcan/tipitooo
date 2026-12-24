// The row of puddles: what each one wants, what lies in it, and how things get there.
//
// A slot `holds` a kind from the moment it is dropped, and has a `kind` once the thing touches the
// water, so Hugo never steps on something that is still in the air.
import { ghostThing, puddle } from './art-things.js';
import { Step } from './things.js';
import { SLOT } from './world.js';

const fits = (s, kind) => s.free || kind === s.want;

export class Path {
  constructor(g) {
    this.g = g;
    this.slots = new Map();
    this.flying = new Set();
    this.round = { start: 1, period: 2 };
  }

  get(i) { return this.slots.get(i); }
  values() { return [...this.slots.values()]; }

  // --- laying out a stretch of street ---

  add(i, { want = null, free = false, given = false, kind = null, delay = 0, dry = false } = {}) {
    const s = { i, want, free, given, kind, holds: kind, laid: false, open: !kind, misses: 0, step: null, ghost: null, puddle: null };
    if (!dry) s.puddle = this.addPuddle(i, delay);
    if (kind) {
      s.step = new Step(this.g, i, kind);
      if (delay !== null) s.step.popUp(delay);
    }
    this.slots.set(i, s);
    return s;
  }

  mat(i, delay = 0) { return this.add(i, { kind: 'mat', free: true, dry: true, delay }); }

  // pattern: the kinds in order. holes: which of them the child lays.
  open(start, pattern, holes, period) {
    this.round = { start, period };
    pattern.forEach((want, k) => {
      const hole = holes.includes(k);
      this.add(start + k, { want, given: !hole, kind: hole ? null : want, delay: k * 70 });
    });
  }

  addPuddle(i, delay) {
    const { kit } = this.g;
    const sprite = kit.stage.add(`${puddle(kit)}<circle cy="-10" r="75" fill="transparent"/>`, { parent: this.g.world.lane('puddles'), x: SLOT * i, scale: 0 });
    kit.after(delay || 0, () => sprite.to({ scale: 1 }, 320, 'back'));
    const p = { sprite, rings: [sprite.find('.r1'), sprite.find('.r2')], ring: sprite.find('.ring'), pulse: 0, pulsing: false, shown: 0 };
    this.g.on(sprite, () => {
      kit.sfx('splash', { pitch: 1.25, vol: 0.45 });
      this.ripple(i);
    });
    return p;
  }

  // --- questions ---

  isOpen(s) { return !!s && s.kind !== 'mat' && !!s.puddle && !s.given && !(s.holds && fits(s, s.holds)); }
  openOnes() { return this.values().filter(s => this.isOpen(s)); }
  gap() {
    let first = null;
    for (const s of this.slots.values()) if (this.isOpen(s) && (!first || s.i < first.i)) first = s;
    return first;
  }

  // Where a question starts: one whole repeat before the one with the hole in it.
  askFrom(s) {
    const { start, period } = this.round;
    return start + period * Math.max(0, Math.floor((s.i - start) / period) - 1);
  }

  // A drop stays where it was let go if the child can only have meant that puddle.
  goesTo(s, kind) {
    const gap = this.gap();
    return s.free || (kind === s.want && kind !== gap?.want) ? s : gap;
  }

  targets() {
    const { world, hugo, kit } = this.g;
    const gap = this.gap();
    if (!gap) return [];
    const zones = this.openOnes().map(s => ({ ...world.point(s.i, 40), r: s === gap ? kit.pos(150, 170) : 110, slot: s }));
    const belly = world.local(hugo.sprite.center());
    zones.push({ ...world.point(belly.x / SLOT, -belly.y + 130), r: 150, slot: gap });
    return zones;
  }

  // --- laying ---

  // The thing leaves the finger at `from` (stage units) and becomes part of the street.
  lay(kind, s, from, scale, straight) {
    const { g } = this;
    s.holds = kind;
    const at = g.world.local(from);
    const step = new Step(g, s.i, kind, { x: at.x, y: at.y, scale: scale / g.world.S });
    this.flying.add(step);
    const land = () => {
      this.flying.delete(step);
      this.touchDown(s, step);
    };
    if (straight) return step.sprite.to({ x: SLOT * s.i, y: 0, scale: 1 }, 160, 'in').then(land);
    g.kit.sfx('whoosh', { vol: 0.6 });
    return this.arc(step.sprite, { x: SLOT * s.i, y: 0, scale: 1 }, 420, 130).then(land);
  }

  touchDown(s, step) {
    const { g } = this;
    // Something newer is already on its way here.
    if (s.holds !== step.kind) return this.sendHome(step);
    if (s.step) this.sendHome(s.step);
    s.step = step;
    s.kind = step.kind;
    s.laid = true;
    step.sprite.squash();
    g.kit.sfx('splash', { pitch: 1.5, vol: 0.3 });
    g.sound.trick(step.kind, { vol: 0.25, tuned: false });
    this.ripple(s.i);
    if (fits(s, s.kind)) this.dropGhost(s);
    s.wake?.();
    g.laidOne?.(s);
    return null;
  }

  // Back onto its pile, over the kerb.
  sendHome(step) {
    const { g } = this;
    const to = g.kerb.homeOf(step.kind);
    if (step.leaving) return;
    step.leaving = true;
    for (const s of this.slots.values()) if (s.step === step) s.step = null;
    const at = g.world.local(to);
    g.world.lane('flying').append(step.sprite.el);
    this.flying.add(step);
    this.arc(step.sprite, { x: at.x, y: at.y + 40, scale: to.scale / g.world.S }, 420, 150).then(() => {
      this.flying.delete(step);
      step.remove();
      g.kerb.pile(step.kind)?.front.squash();
      g.kit.sfx('drop', { vol: 0.5 });
    });
  }

  arc(sprite, to, ms, height) {
    const from = { x: sprite.x, y: sprite.y, scale: sprite.scale };
    return this.g.kit.tween(ms, k => sprite.set({
      x: from.x + (to.x - from.x) * k,
      y: from.y + (to.y - from.y) * k - 4 * height * k * (1 - k),
      scale: from.scale + ((to.scale ?? 1) - from.scale) * k,
      rot: Math.sin(Math.PI * k) * 14 * Math.sign(to.x - from.x || 1),
    }), 'linear');
  }

  // --- water ---

  ripple(i) { const p = this.get(i)?.puddle; if (p) p.pulse = 1; }

  // The puddle that would get the thing in the child's hand.
  aim(slot) { for (const s of this.slots.values()) if (s.puddle) s.puddle.pulsing = s === slot; }

  // --- ghosts: the same step one repeat earlier, thrown over everybody's heads ---

  async throwGhost(s, { lasting = true, kind = s.want, from = s.i - this.round.period } = {}) {
    if (s.ghost) return this.pulseGhost(s);
    const { g } = this;
    const source = this.get(from);
    const sprite = g.kit.stage.add(ghostThing(g.kit, kind), { parent: g.world.lane('flying'), x: SLOT * from, y: source?.step ? -20 : 0, scale: 0.9 });
    sprite.el.setAttribute('pointer-events', 'none');
    const ghost = (s.ghost = { sprite, wobble: sprite.find('.wobble'), from });
    source?.step?.sprite.pop();
    g.kit.sfx('whoosh', { pitch: 1.4, vol: 0.35 });
    g.kit.sfx('sparkle', { vol: 0.5 });
    await this.arc(sprite, { x: SLOT * s.i, y: 0 }, 420, 190);
    if (s.ghost !== ghost) return null;
    g.world.lane('puddles').append(sprite.el);
    this.ripple(s.i);
    if (!lasting) g.kit.after(1200, () => this.dropGhost(s));
    return null;
  }

  async pulseGhost(s) {
    if (!s.ghost) return;
    const { sprite, from } = s.ghost;
    for (let i = 0; i < 2; i++) {
      this.get(from)?.step?.sprite.pop();
      await sprite.pop();
    }
  }

  dropGhost(s) {
    if (!s.ghost) return;
    const { sprite } = s.ghost;
    s.ghost = null;
    sprite.to({ opacity: 0, scale: 1.2 }, 260).then(() => sprite.remove());
  }

  // --- every frame ---

  frame(dt, t) {
    for (const step of this.flying) step.frame(t);
    for (const s of this.slots.values()) {
      s.step?.frame(t);
      if (s.ghost) s.ghost.wobble.setAttribute('transform', `skewX(${(Math.sin(t / 150) * 3).toFixed(2)}) scale(1 ${(1 + Math.sin(t / 210) * 0.03).toFixed(3)})`);
      if (s.puddle) this.rippleFrame(s.puddle, dt, t);
    }
  }

  rippleFrame(p, dt, t) {
    if (p.pulsing) {
      const k = (t % 700) / 700;
      this.drawRings(p, k, 1);
    } else if (p.pulse > 0) {
      p.pulse = Math.max(0, p.pulse - dt / 620);
      this.drawRings(p, 1 - p.pulse, p.pulse > 0 ? 1 : 0);
    } else if (p.shown) this.drawRings(p, 0, 0);
  }

  drawRings(p, k, on) {
    p.shown = on;
    p.ring.setAttribute('opacity', on ? (1 - k * 0.8).toFixed(2) : 0);
    p.rings.forEach((r, i) => r.setAttribute('transform', `scale(${(0.35 + 0.75 * ((k + i * 0.45) % 1)).toFixed(3)})`));
  }

  // Takes away what is far behind; the numbers stay.
  tidy(at) {
    for (const s of this.slots.values()) {
      if (s.i > at - 9 || !(s.step || s.puddle)) continue;
      s.step?.remove();
      s.puddle?.sprite.remove();
      s.step = s.puddle = null;
    }
  }
}
