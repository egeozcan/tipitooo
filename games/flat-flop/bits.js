// Something plain that sticks out of the paint again: rub it and it whips back under.
import { looseBit, starArm } from './art-guests.js';
import { dist, segmentDistance } from './geometry.js';
import { LINES } from './lines.js';
import { rub } from './moves.js';
import { Spring, mixNum, place } from './rigs.js';

const TOUCH_R = 85;
const WORK = 70, TOUCHES = 2; // units of rubbing, or dabs, until it is gone
const ART = { fin: looseBit, arm: starArm };

export class Bit {
  // big: how large it gets when it begs to be found
  constructor(game, { x, y, rot = 0, kind = 'fin', size = 1.15 }) {
    Object.assign(this, { game, x, y, rot, size, work: 0, touches: 0, time: 0, wagging: true, begging: false });
    this.el = game.sheet.addGroupTo(game.sheet.groups.bits);
    this.el.innerHTML = ART[kind]();
    this.out = new Spring(0, 4, 0.28);
    this.out.target = 1;
    this.wag = new Spring(0, 3.2, 0.2);
    this.whenGone = new Promise(resolve => { this.gone = resolve; });
    game.bits.push(this);
    game.sounds.eep(0.4);
  }

  near(p) { return !this.hidden && dist(this, p) < TOUCH_R; }

  hear({ a, b, length, splat, echo }) {
    if (echo || this.hidden || segmentDistance(this, a, b) > TOUCH_R) return;
    if (splat) this.touches++;
    else this.work += length;
    this.wag.kick(400);
    if (this.touches >= TOUCHES || this.work >= WORK) this.hide();
  }

  move() { return rub(this); }

  // For a child who is busy elsewhere, see Help.
  get leftOver() {
    return { at: this, progress: this.work + this.touches, line: LINES.stillShows, call: () => this.call(), rolled: () => { this.work = Math.max(this.work, WORK * 0.6); } };
  }

  // Wags once and squeaks.
  call() {
    this.wag.kick(700);
    this.out.kick(3);
    this.game.sounds.eep(0.3);
  }

  async hide() {
    const { game } = this;
    if (this.hidden) return;
    this.hidden = true;
    this.gone(this);
    this.out.target = 0;
    game.kit.sfx('pop', { pitch: 1.3 });
    game.brush.echo(this, 62);
    await game.kit.wait(170);
    game.bits = game.bits.filter(b => b !== this);
    this.el.remove();
  }

  step(dt) {
    this.time += dt;
    this.wag.target = this.wagging || this.begging ? Math.sin(this.time / 90) * 24 : Math.sin(this.time / 900) * 3;
    const size = Math.max(0, this.out.step(dt)) * this.size * (this.begging ? 1.5 : 1);
    this.shown = mixNum(this.shown ?? size, size, 0.4);
    place(this.el, this.x, this.y, this.rot + this.wag.step(dt), this.shown);
  }
}
