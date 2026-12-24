// Mr. Crumpet: host, table, and the last to notice anything.
import * as art from './art-crumpet.js';
import { spots } from './layout.js';
import { MISCHIEF, USES } from './uses.js';
import { turned } from './motion.js';
import { Spring } from './spring.js';

const LATE = 1000;

export class Crumpet {
  constructor(game) {
    const { kit } = game;
    Object.assign(this, { kit, game, sounds: game.sounds });
    this.body = kit.stage.add(`<ellipse cx="0" cy="186" rx="290" ry="20" fill="${kit.color.ink.base}" opacity=".16"/>
      <g transform="translate(-108 150) scale(.92)">${art.leg(kit, true)}</g><g transform="translate(92 150) scale(.92)">${art.leg(kit, true)}</g>
      <g transform="translate(-284 84)">${art.tail(kit)}</g><g class="neck"></g>`, { layer: 'back' });
    const part = (markup, at) => kit.stage.add(markup, { ...at, parent: this.body });
    const at = ({ x, y, rot = 0 }) => `translate(${x} ${y}) rotate(${rot})`;
    this.head = part(`<g class="flip"><g class="behind"></g>
      <g transform="${at(art.FLOWER_AT)}"><g class="flower"><g class="flower-in">${art.foxglove(kit)}</g></g></g>
      ${art.skull(kit)}<g class="jaw"></g><g class="eyes"></g>
      <g transform="${at(art.SPECS_AT)}"><g class="specs"><g class="specs-in">${art.spectacles(kit)}</g></g></g>
      <g class="brows">${art.brows(kit)}</g><g class="held"></g></g>`, art.HEAD);
    this.head.float(4, 3400);
    part(`<g transform="translate(-190 160)">${art.leg(kit)}</g>`, {});
    this.thigh = part('');
    this.leg = part(art.leg(kit), art.LEG);
    this.shell = part(art.shell(kit), {});
    this.cloth = part(art.cloth(kit), {});
    this.neck = this.body.find('.neck');
    this.springs = {
      specs: new Spring(0, { hz: 2.6, damp: 0.35 }), specsIn: new Spring(0, { hz: 4, damp: 0.3 }), crooked: new Spring(0, { hz: 3, damp: 0.4 }),
      flower: new Spring(1, { hz: 2.6, damp: 0.22 }), flowerIn: new Spring(1, { hz: 4.5, damp: 0.25 }),
    };
    this.act = {};
    this.miming = null;
    this.worn = [];
    this.look('smile', 'old');
    kit.frame(dt => this.update(dt));
  }

  place() { this.body.set(spots(this.kit).crumpet); }

  // --- parts ---
  look(jaw, eyes) {
    if (jaw && jaw !== this.jawPose) this.head.find('.jaw').innerHTML = art.jaw(this.kit, (this.jawPose = jaw));
    if (eyes && eyes !== this.eyePose) this.head.find('.eyes').innerHTML = art.eyes(this.kit, (this.eyePose = eyes));
  }

  update(dt) {
    const { specs, specsIn, crooked, flower, flowerIn } = this.springs;
    const set = (name, transform) => this.head.find(name).setAttribute('transform', transform);
    if (!specs.resting || !crooked.resting) set('.specs', `translate(0 ${specs.step(dt).toFixed(1)}) rotate(${crooked.step(dt).toFixed(1)} 24 0)`);
    if (!specsIn.resting) set('.specs-in', `translate(0 ${specsIn.step(dt).toFixed(1)})`);
    if (!flower.resting) set('.flower', `scale(${flower.step(dt).toFixed(3)})`);
    if (!flowerIn.resting) set('.flower-in', `scale(${flowerIn.step(dt).toFixed(3)})`);
    this.stretchLeg();
    const { head } = this;
    const x = head.x + head.fx.x, y = head.y + head.fx.y + head.idle.y;
    if (Math.hypot(x - this.neckX, y - this.neckY) < 0.4) return;
    this.neckX = x;
    this.neckY = y;
    this.neck.innerHTML = art.neck(this.kit, x, y);
  }

  // The thigh only shows while the foot is off the ground.
  stretchLeg() {
    const { leg } = this;
    const key = `${leg.x.toFixed()} ${leg.y.toFixed()} ${leg.rot.toFixed()}`;
    if (key === this.legAt) return;
    this.legAt = key;
    const top = turned(0, -56 * leg.scale, leg.rot);
    this.thigh.art(leg.y > art.LEG.y - 6 ? '' : art.thigh(this.kit, { x: leg.x + top.x, y: leg.y + top.y }));
  }

  // Every act takes over from the one before; `alive` tells an old one to stop.
  begin() {
    const mine = (this.act = {});
    this.miming = null;
    this.unturn();
    return () => this.act === mine;
  }

  pose({ x = 0, y = 0, rot = 0 } = {}, ms = 220, ease = 'back') {
    this.hiding = false;
    return this.head.to({ x: art.HEAD.x + x, y: art.HEAD.y + y, rot, scale: 1 }, ms, ease);
  }

  // A leg that wears something stays up.
  liftLeg(up, ms = 220) {
    if (!up && this.worn.some(t => t.onFoot)) return null;
    return this.leg.to(up ? { ...art.LEG_UP, scale: 0.92 } : { ...art.LEG, rot: 0, scale: 1 }, ms, 'back');
  }

  rest(ms = 260) {
    this.begin();
    this.look('smile', 'old');
    this.liftLeg(false);
    return this.pose({}, ms);
  }

  happyEight(alive, base = {}) {
    this.look('laugh', 'happy');
    return this.kit.tween(450, k => {
      if (!alive()) return;
      this.head.set({ x: art.HEAD.x + (base.x || 0) + Math.sin(k * Math.PI * 2) * 24, y: art.HEAD.y + (base.y || 0) - Math.abs(Math.sin(k * Math.PI * 2)) * 16, rot: (base.rot || 0) * (1 - k) + Math.sin(k * Math.PI * 2) * 8 });
    }, 'inOut');
  }

  // --- holding things ---
  // Where a thing for this use will be, once he has struck the pose.
  grip(use) {
    const { slot, pose = {}, foot } = USES[use];
    return () => {
      const { x, y, scale } = spots(this.kit).crumpet;
      const host = foot ? { ...art.LEG_UP } : { x: art.HEAD.x + (pose.x || 0), y: art.HEAD.y + (pose.y || 0), rot: pose.rot || 0 };
      const q = turned(slot.x, slot.y, host.rot);
      return { x: x + (host.x + q.x) * scale, y: y + (host.y + q.y) * scale, scale, rot: host.rot + (slot.rot || 0) };
    };
  }

  // Gets ready while the thing is still in the air.
  prepare(use) {
    const alive = this.begin();
    const { pose, foot } = USES[use];
    this.look(use === 'cup' || use === 'cake' ? 'laugh' : 'smile', 'open');
    this.pose(pose, 320);
    if (foot) this.liftLeg(true);
    return alive;
  }

  take(thing, use) {
    const { slot, foot, behind } = USES[use];
    const host = foot ? this.leg.artEl : this.head.find(behind ? '.behind' : '.held');
    thing.ride(host, slot, 'crumpet');
    thing.onFoot = !!foot;
    this.worn.push(thing);
    thing.sprite.squash();
  }

  drop(thing) { this.worn = this.worn.filter(t => t !== thing); }

  use(use, thing, { quick = false } = {}) {
    const alive = this.prepare(use);
    return USES[use].act({ c: this, kit: this.kit, sounds: this.sounds, thing, alive, quick });
  }

  misbehave(thing, use) {
    const mine = this.act;
    const { foot, behind } = USES[use];
    this.look('oh', 'wide');
    return MISCHIEF[thing.id]({ c: this, kit: this.kit, sounds: this.sounds, thing, foot, onFace: !foot && !behind, alive: () => this.act === mine });
  }

  // Two things on at once, and very proud of it.
  async doubleAct([first, second], use) {
    const alive = this.prepare(use);
    this.look('laugh', 'happy');
    const { pose = {} } = USES[use];
    second.noise();
    this.kit.after(300, () => first.noise());
    first.sprite.wiggle();
    await this.kit.tween(900, k => {
      if (!alive()) return;
      const s = Math.sin(k * Math.PI * 4);
      this.head.set({ x: art.HEAD.x + (pose.x || 0) + s * 20, y: art.HEAD.y + (pose.y || 0) * (1 - k * 0.6) - Math.abs(s) * 14, rot: (pose.rot || 0) * (1 - k) + s * 9 });
    }, 'linear');
  }

  chuckle() {
    this.look('laugh', 'happy');
    this.kit.sfx('giggle', { pitch: 0.42, vol: 0.9 });
    return this.head.nod();
  }

  // --- wishing ---
  // Acts it out with nothing in his grip, again and again, until something else happens.
  async mime(use) {
    const alive = this.begin();
    this.miming = use;
    for (;;) {
      const { pose, foot } = USES[use];
      this.look(use === 'cup' || use === 'cake' ? 'oh' : 'smile', use === 'pillow' ? 'asleep' : 'open');
      if (foot) this.liftLeg(true);
      await this.pose(pose, 340);
      if (!alive()) return;
      await USES[use].mime({ c: this, kit: this.kit, sounds: this.sounds, alive });
      if (!alive()) return;
      this.look('smile', 'old');
      if (foot) this.liftLeg(false);
      await this.pose({}, 320);
      await this.kit.wait(1500);
      if (!alive()) return;
    }
  }

  // Looks round at the row of cheeks: "well? who has it?"
  async turnRound() {
    if (!this.miming || this.turning) return;
    const use = this.miming;
    const alive = this.begin();
    const flip = this.head.find('.flip');
    this.turning = true;
    this.miming = use;
    this.look('oh', 'open');
    this.liftLeg(false);
    this.pose({ x: -14, y: 6, rot: -25 }, 200, 'out');
    await this.kit.wait(100);
    if (!alive()) return;
    flip.setAttribute('transform', 'scale(-1 1)');
    this.kit.sfx('whoosh', { pitch: 0.7, vol: 0.3 });
    await this.kit.wait(620);
    if (!alive()) return;
    this.unturn();
    await this.pose({}, 200);
    await this.kit.wait(700);
    if (alive()) this.mime(use);
  }

  unturn() {
    this.turning = false;
    this.head.find('.flip').removeAttribute('transform');
  }

  // --- pokes and noises ---
  twitch() {
    this.springs.specsIn.kick(-420);
    this.springs.flowerIn.kick(7);
    this.sounds.mumble(0.5);
  }

  // Into the shell, and out again with his spectacles crooked.
  async duck() {
    if (this.hiding) {
      this.shell.wiggle();
      this.kit.sfx('thud', { pitch: 1.5, vol: 0.4 });
      return;
    }
    const alive = this.begin();
    this.hiding = true;
    this.look('oh', 'wide');
    this.kit.sfx('boing', { pitch: 1.4, vol: 0.5 });
    await this.head.to({ x: 170, y: 40, rot: 20, scale: 0.6 }, 130, 'in');
    this.shell.squash();
    await this.kit.wait(450);
    if (!alive()) return;
    this.springs.crooked.jump(18);
    this.springs.specs.kick(-260);
    this.kit.sfx('pop', { pitch: 0.6 });
    this.look('oh', 'open');
    await this.pose({}, 320);
    if (!alive()) return;
    this.sounds.mumble();
    await this.kit.wait(500);
    this.springs.crooked.target = 0;
    this.springs.crooked.kick(1);
    if (alive()) this.look('smile', 'old');
  }

  // Loud noises reach him through a flower, one second late.
  hear() {
    this.kit.after(LATE, () => {
      this.springs.flower.kick(9);
      this.springs.specs.kick(-300);
      this.head.nod();
    });
  }

  // Up, left, right... still grey.
  async peer() {
    const alive = this.begin();
    this.look('smile', 'open');
    await this.pose({ y: -26, rot: -16 }, 220);
    if (!alive()) return;
    await this.pose({ x: -26, y: -22, rot: -22 }, 200, 'inOut');
    if (!alive()) return;
    this.look('oh', 'old');
    this.sounds.aaah();
    await this.pose({ x: 20, y: -18, rot: -4 }, 240, 'inOut');
  }

  async whipCloth() {
    const alive = this.begin();
    this.look('laugh', 'happy');
    this.pose({ x: 14, y: -20, rot: -10 }, 180);
    this.kit.sfx('whoosh', { pitch: 0.8 });
    await this.cloth.to({ x: -90, y: -60, rot: -12, opacity: 0 }, 170, 'in');
    await this.kit.wait(180);
    this.cloth.set({ x: 0, y: -170, rot: 0 });
    await this.cloth.to({ y: 0, opacity: 1 }, 240, 'in');
    this.cloth.squash();
    if (alive()) this.rest();
  }
}
