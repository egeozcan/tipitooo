// The toad sleeps at the end of the dead end. Whoever wakes him gets him on the head: heads are soft,
// but too wobbly, so he points the way back and goes home as soon as Wilf leaves.
import { toad as drawToad } from './art-animals.js';
import { dist, segmentsCross, unit } from './geometry.js';
import { Actor, Joint } from './rig.js';
import { show } from './paint.js';

const SIGHT = 170, FAR_ENOUGH = 230;
const ON_HEAD = { x: 6, y: -118 };
const TOP_MARGIN = 55;                      // he stays this far below the top of the picture
const FACES = ['asleep', 'sit', 'yawn', 'peek'];

export class Toad extends Actor {
  constructor(world) {
    super(world, drawToad(world.kit), { spot: { x: -3000, y: 0 }, layer: 'front' });
    this.world = world;
    this.state = 'away';                    // away | asleep | leaping | riding | leaving
    this.arm = new Joint(this.sprite, 'arm');
    this.sprite.breathe(0.05, 2900);
    this.clock = 0;
    world.kit.frame(dt => { this.clock += dt; });
    this.place();
  }

  look(face) { for (const f of FACES) show(this.sprite.find(`.${f}`), f === face); }

  settleIn(spot) {
    this.halt();
    this.bed = { ...spot };
    this.spot = { ...spot };
    this.shift = { x: 0, y: -20 };
    this.raise = 0;
    this.state = 'asleep';
    this.visits = 0;
    this.look('asleep');
    this.place();
    show(this.sprite.find('.ground-shadow'), true);
    this.sprite.set({ scale: 0 });
    this.sprite.to({ scale: 1 }, 400, 'back');
  }
  vanish() {
    this.halt();
    this.state = 'away';
    this.spot = { x: -3000, y: 0 };
    this.place();
  }

  // Is the nose close to his place, with no reed wall in between?
  sees(nose, walls) {
    return dist(nose, this.bed) < SIGHT && !walls.some(w => segmentsCross(nose, this.bed, w.a, w.b));
  }

  touched() {
    this.kit.sfx('hum', { pitch: 0.6 });
    this.sprite.squash();
    if (this.state !== 'asleep') return;
    this.look('peek');
    this.kit.after(700, () => { if (this.state === 'asleep') this.look('asleep'); });
  }

  // One leap onto the head, wherever it is by then; a yawn that Wilf catches; and a thumb.
  async rideOn(head) {
    const { kit } = this;
    this.state = 'leaping';
    this.visits++;
    this.closest = Infinity;
    this.repeated = false;
    this.look('sit');
    show(this.sprite.find('.ground-shadow'), false);
    const from = { ...this.spot };
    await kit.tween(350, k => {
      if (this.state !== 'leaping') return;
      const goal = this.space.toPuddle(this.#seat(head));
      this.spot = { x: from.x + (goal.x - from.x) * k, y: from.y + (goal.y - from.y) * k };
      this.shift = { x: 0, y: -20 * (1 - k) };
      this.raise = Math.sin(Math.PI * k) * 90;
    }, 'linear');
    if (this.state !== 'leaping') return false;
    this.state = 'riding';
    this.raise = 0;
    this.shift = { x: 0, y: 0 };
    this.sprite.squash();
    head.jiggle(1.2);
    head.squash.kick(4);
    kit.sfx('boing', { pitch: 1.3, vol: 0.4 });
    return true;
  }

  #seat(head) {
    const top = this.kit.stage.view.y + TOP_MARGIN + 62;
    return { x: head.at.x + ON_HEAD.x, y: Math.max(top, head.at.y + ON_HEAD.y) };
  }

  async yawn(ms = 620) {
    this.look('yawn');
    this.kit.sfx('hum', { pitch: 0.5 });
    await this.kit.wait(ms);
    if (this.state === 'riding') this.look('sit');
  }

  ride(head, finger, route) {
    if (this.state !== 'riding') return;
    this.spot = this.space.toPuddle(this.#seat(head));
    this.tilt = head.lean.value;
    if (finger) this.closest = Math.min(this.closest, dist(finger, this.stage));
    if (this.pointing) this.#pointAlong(route);
  }

  point(on) {
    this.pointing = on;
    show(this.sprite.find('.arm'), on);
  }
  #pointAlong(route) {
    const from = this.space.toStage(route[0]), to = this.space.toStage(route[Math.min(route.length - 1, 4)]);
    const dir = unit(from, to);
    const side = dir.x < 0 ? -1 : 1;
    const beat = Math.sin(this.clock / 130) * 5;
    const angle = (Math.atan2(dir.y, dir.x) * 180) / Math.PI;
    this.arm.el.setAttribute('transform', `translate(${side * 46 + dir.x * beat} ${2 + dir.y * beat}) rotate(${angle.toFixed(1)}) scale(1 ${side})`);
  }

  shouldLeave(nose) { return this.state === 'riding' && dist(nose, this.bed) > FAR_ENOUGH; }

  async hopHome() {
    this.state = 'leaving';
    this.point(false);
    this.look('sit');
    this.kit.sfx('boing', { pitch: 0.9, vol: 0.35 });
    await this.leap(this.bed, { shift: { x: 0, y: -20 }, ms: 520, height: 110 });
    if (this.state !== 'leaving') return;
    this.state = 'asleep';
    this.look('asleep');
    show(this.sprite.find('.ground-shadow'), true);
  }
}
