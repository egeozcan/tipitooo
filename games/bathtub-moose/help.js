// Notices a child who is busy but not getting nearer, and shows the way without a word of blame.
import { ghostMoon } from './art-moon.js';
import { clamp, fade, place } from './rig.js';

const ENOUGH = 12; // so much closer is a move in the right direction

export class Help {
  constructor(g) {
    Object.assign(this, { g, kit: g.kit, lost: 0, counted: -1e9, shown: false, outsideSince: null, handDue: null, alpha: 0, beat: null });
    this.ring = g.moonLayer.find('.behind').appendChild(g.child('bubbles'));
  }
  setLayout(L) { this.L = L; this.ring.innerHTML = ghostMoon(L.moon.r); }

  // --- counting ---
  touched(thing, resting) { if (resting && (thing.name === 'guest' || thing.name === 'house')) this.count(false, 0); }
  lifted(moved) {
    const { g } = this;
    if (g.tide.wiggled) { g.tide.wiggled = false; return; }
    this.count(this.nearer(), moved);
  }
  gap() {
    const goal = this.g.goal();
    return goal ? Math.abs(this.g.tide.gapTo(goal, this.g.tide.want)) : null;
  }
  // Has this very touch helped? What an earlier one did never counts, or a child who once got it
  // right would be left alone for good. A beat without a sea to level says by `gain` how far she is.
  nearer() {
    const { beat } = this.g;
    if (beat.next !== this.scene) return true; // the story moved on under her finger
    if (beat.gain) return beat.gain() - this.had >= ENOUGH;
    const now = this.gap();
    return now === 0 || (this.start !== null && now !== null && this.start - now >= ENOUGH);
  }
  // Called whenever a finger takes hold of something.
  mark() {
    const { beat } = this.g;
    Object.assign(this, { scene: beat.next, start: this.gap(), had: beat.gain?.() ?? 0 });
  }
  count(nearer, moved) {
    if (nearer) { this.lost = 0; return; }
    if (!this.g.beat.next?.()) return;
    if (this.g.now - this.counted < 600) return; // drumming fingers are one touch
    this.counted = this.g.now;
    this.lost += moved < 20 ? 1 : 2;
    if (this.lost >= 4) { this.lost = 0; this.show(); }
  }

  show() {
    this.shown = !!this.g.goal();
    this.handDue = this.g.now + 700;
    this.g.voice.adviseAgain();
  }
  reset() { this.shown = false; this.lost = 0; this.handDue = null; this.outsideSince = null; }

  // Which way he should show: -1 up, 1 down, 0 not at all.
  way() {
    const { g } = this, goal = g.goal();
    if (!goal || g.beat.busy) return 0;
    const gap = g.tide.gapTo(goal, this.L.seaAt(g.tide.y));
    if (!gap) return 0;
    const wanted = this.shown || (g.beat.shows && (g.tide.pulled < 30 || (this.outsideSince !== null && g.now - this.outsideSince > 4000)));
    return wanted ? Math.sign(gap) : 0;
  }

  tick(dt, t) {
    const { g } = this, goal = g.goal();
    if (g.beat !== this.beat) { this.beat = g.beat; this.reset(); } // every round starts without help
    const outside = goal && !g.inside(goal) && !g.finger.on;
    if (!outside) this.outsideSince = null;
    else this.outsideSince ??= g.now;
    if (g.finger.on && this.handDue) this.handDue = g.now + 700;
    if (this.handDue && g.now > this.handDue) { this.handDue = null; this.kit.showHint(); }
    this.alpha += clamp((this.shown && goal && !g.moon.free ? 1 : 0) - this.alpha, -dt * 4, dt * 4);
    fade(this.ring, this.alpha);
    if (goal && this.alpha > 0) place(this.ring, { x: this.L.moon.x, y: this.L.moonAt(goal.aim), rot: t * 24, sx: 1 + 0.03 * Math.sin(t * 4), sy: 1 + 0.03 * Math.sin(t * 4) });
  }
}
