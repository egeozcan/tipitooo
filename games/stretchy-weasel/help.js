// Notices when a child is really held up, and shows the way: first Wilf and his friends look there,
// then ripples run along it. Mistakes don't count as such; only time spent stuck does.
import { dist, unit } from './geometry.js';

const HELD_BACK = 60;              // finger this far from a nose that can't follow
const TINY_TUG = 100;
const CLOSER = 120;
const NUDGE_AT = 2, RIPPLES_AT = 7;
const RIPPLE = { gap: 80, delay: 70, again: 1600, enough: 200 };
const SCENE = 2500;

export class Help {
  constructor(game) {
    this.game = game;
    this.kit = game.kit;
    this.reset();
  }

  reset() {
    this.lost = 0;
    this.nudged = false;
    this.nearest = Infinity;       // how much was left when the meter last went back to 0
    this.scenes = 0;
    this.rippled = false;
    this.pausedFor = 0;
    this.rippling = null;
    this.handDue = false;
  }

  // Good progress: start again from here.
  relax() {
    this.lost = 0;
    this.nudged = false;
    this.nearest = this.game.left();
  }

  grabbed() { this.grabbedAt = { ...this.game.trail.nose }; this.strayed = 0; }
  released() {
    if (this.strayed < TINY_TUG) this.lost += 1;
    if (this.handDue) { this.handDue = false; this.kit.showHint(); }
  }

  // The toad, or an animal left behind, explains first. After the second time the ripples follow at once.
  sceneBegins() {
    this.pausedFor = SCENE;
    this.scenes++;
    this.lost = this.scenes === 1 ? 0 : RIPPLES_AT;
    this.nudged = this.scenes > 1;
    return !this.rippled;          // whether the scene should have its spoken line
  }

  update(dt) {
    const { game } = this;
    this.#ripple(dt);
    if (this.pausedFor > 0) { this.pausedFor -= dt; return; }
    const { nose } = game.trail;
    if (this.grabbedAt) this.strayed = Math.max(this.strayed, dist(this.grabbedAt, nose));
    const left = game.left();
    if (this.nearest === Infinity) this.nearest = left;
    if (this.nearest - left > CLOSER) { this.relax(); return; }
    const finger = game.reins.pulling && game.reins.finger && game.space.toPuddle(game.reins.finger);
    if (finger && game.trail.touching && dist(finger, nose) > HELD_BACK) this.lost += dt / 1000;
    if (this.lost >= NUDGE_AT && !this.nudged) this.#nudge();
    if (this.lost >= RIPPLES_AT) this.#startRipples();
  }

  #direction() {
    const route = this.game.route();
    return this.game.space.turn(unit(route[0], route[Math.min(route.length - 1, 4)]));
  }

  #nudge() {
    this.nudged = true;
    const dir = this.#direction();
    const { head, crowd } = this.game;
    head.pointing = dir;
    head.flash('calm', 1300);
    crowd.urge(dir);
    this.kit.after(1300, () => { head.pointing = null; });
  }

  #startRipples() {
    this.lost = 0;
    this.nudged = true;
    this.rippled = true;
    this.handDue = true;
    this.rippling = { from: this.game.left(), wait: 0 };
    this.game.talk.now(this.game.lines.help);
    this.game.props.partAlong(this.game.route());
  }

  #ripple(dt) {
    const r = this.rippling;
    if (!r) return;
    if (r.from - this.game.left() > RIPPLE.enough) { this.rippling = null; this.handDue = false; return; }
    r.wait -= dt;
    if (r.wait > 0) return;
    r.wait = RIPPLE.again;
    this.runRipples(this.game.route());
  }

  // Double rings, one after the other, from the nose along the way.
  runRipples(route) {
    let walked = 0, next = RIPPLE.gap, i = 0;
    for (let j = 1; j < route.length; j++) {
      walked += dist(route[j - 1], route[j]);
      if (walked < next) continue;
      next += RIPPLE.gap;
      for (const [size, delay] of [[46, 0], [30, 160]]) this.game.rings.drop(route[j], { size, ms: 620, strength: 1, delay: i * RIPPLE.delay + delay });
      if (++i > 7) break;
    }
  }
}
