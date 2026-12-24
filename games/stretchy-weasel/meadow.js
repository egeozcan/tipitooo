// After the big splash: rain, a rainbow, flowers wherever a finger touches, and one last joke.
import * as draw from './art-finale.js';
import { clamp, dist } from './geometry.js';
import { Actor, Joint } from './rig.js';
import { Trail } from './trail.js';

const MOST_FLOWERS = 20;
const LINGER = { least: 5000, most: 12000, afterTouch: 2500 };
const RAIN = { drops: 34, ms: 2600 };
const FIRST_FLOWERS = [[-300, -70], [400, 120], [140, -104], [392, 14], [262, -100], [44, -112]];   // seen from the middle of the moss
// Where the hand shows how to plant: around the friends, never in front of their faces.
const FREE_GRASS = {
  landscape: [[700, 700], [775, 660], [850, 705], [920, 655], [1000, 690], [740, 590], [830, 600]],
  portrait: [[690, 1090], [720, 990], [630, 925], [540, 905], [450, 915], [725, 1130], [370, 900]],
};
const HORIZON = -140;                  // above this, seen from the middle of the moss, there is only sky

const raindrop = ({ color, mix }, more = '') => `<path d="M0-16C6-4 9 2 9 8A9 9 0 0 1-9 8C-9 2-6-4 0-16Z" fill="${mix(color.lagoon.light, '#ffffff', 0.3)}" ${more}/>`;

export class Meadow {
  constructor(game, finale) {
    this.game = game;
    this.finale = finale;
    this.kit = game.kit;
    this.flowers = [];
    this.lastTouch = -Infinity;
    this.planted = 0;
    this.headSpot = null;               // where the head is while no trail leads it
  }

  // Wilf's halves sit at the back of the moss, his friends in front of him.
  get wilf() { return { x: this.finale.pond.x - 112, y: this.finale.pond.y - 104 }; }
  get rainbowPlace() { return this.kit.pos({ x: 610, y: 600, r: 470 }, { x: 400, y: 950, r: 380 }); }

  layout() {
    this.flowers.forEach(f => f.sprite.set(this.#onMoss(f)));
    const { x, y, r } = this.rainbowPlace;
    this.finale.rainbow.set({ x, y, scale: r / draw.RAINBOW.radius });
    if (this.trail) {
      // His line has to start where his bottom sits now.
      const start = this.game.space.toPuddle(this.game.bottom.stage);
      const by = { x: start.x - this.trail.points[0].x, y: start.y - this.trail.points[0].y };
      for (const p of [...this.trail.points, this.trail.nose]) { p.x += by.x; p.y += by.y; }
      this.trail.changedFrom = 0;
    }
  }
  #onMoss(f) { return { x: this.finale.pond.x + f.dx, y: this.finale.pond.y + f.dy }; }

  // Both halves and the bed tumble out of the water sheet, back into one small weasel.
  gather(bottom) {
    const { game, kit, finale } = this;
    const { space, bed, head } = game;
    bottom.carry([]);
    bottom.leaveBehind('asleep', 'bed');
    bottom.sprite.to({ scale: 0.82 }, 300);
    const seat = () => ({ x: this.wilf.x, y: this.wilf.y + 54 });
    bottom.leap(space.toPuddle(seat()), { shift: { x: 0, y: 0 }, ms: 900, height: 230, turns: 1, crouch: 0 }).then(() => {
      finale.rest(bottom, seat);
      bottom.startle();
      kit.sfx('thud', { pitch: 1.2, vol: 0.6 });
    });
    const corner = () => ({ x: this.wilf.x + 300, y: this.wilf.y + 14 });
    bed.stand(space.toPuddle(corner()));
    bed.actor.tilt = 0;
    finale.rest(bed.actor, corner);
    const from = { ...head.at };
    this.headSpot = () => from;
    kit.tween(900, k => {
      const { x, y } = this.wilf;
      this.headSpot = () => ({ x: from.x + (x - from.x) * k, y: from.y + (y - from.y) * k - Math.sin(Math.PI * k) * 200 });
      if (k === 1) this.headSpot = () => this.wilf;
    }, 'linear').then(() => { head.jiggle(2); head.pose('calm'); });
  }

  async play() {
    const { game, kit } = this;
    this.#rain();
    kit.sfx('sparkle');
    this.#drawRainbow();
    const began = game.now + 500;
    kit.after(500, () => game.talk.task(game.lines.flowers));
    this.finale.friends.forEach((p, i) => kit.after(200 + i * 70, () => { p.flashMood('glee', 1500); p.waveArms(2); }));
    FIRST_FLOWERS.forEach(([dx, dy], i) => kit.after(300 + i * 170, () => this.#open(dx, dy)));
    await new Promise(resolve => {
      let hinted = false;
      const stop = kit.frame(() => {
        const t = game.now - began, quiet = game.now - this.lastTouch;
        if (!hinted && this.planted === 0 && t > 2000) { hinted = true; kit.showHint(); }
        if (t < LINGER.least || (t < LINGER.most && quiet < LINGER.afterTouch)) return;
        stop();
        resolve();
      });
    });
    await this.#lastJoke();
  }

  // --- flowers ---

  plant(at) {
    const { pond } = this.finale;
    this.lastTouch = this.game.now;
    this.planted++;
    const spot = { x: at.x - pond.x, y: at.y - pond.y + 34 };
    if (spot.y > HORIZON) this.#open(spot.x, spot.y);
    else this.#raindrop(at, spot.x);
  }
  // Nothing grows in the sky: a touch up there lets one drop fall, and a flower comes up where it lands.
  async #raindrop(at, dx) {
    const { kit, finale } = this;
    const dy = kit.rand(HORIZON + 40, 110);
    const drop = kit.stage.add(raindrop(kit), { ...at, scale: 0 });
    kit.sfx('bubble', { pitch: 1.5, vol: 0.5 });
    await drop.to({ scale: 1.6 }, 140, 'back');
    await drop.to({ y: finale.pond.y + dy }, 320, 'in');
    drop.remove();
    kit.sfx('splash', { pitch: 1.8, vol: 0.25 });
    this.#open(dx, dy);
  }
  #open(dx, dy) {
    const { kit, game } = this;
    const f = { dx, dy };
    f.sprite = kit.stage.add(draw.flower(kit, kit.int(0, draw.flowerKinds - 1)), { ...this.#onMoss(f), scale: 0, rot: kit.rand(-8, 8) });
    f.sprite.to({ scale: kit.rand(0.95, 1.25) }, 460, 'elastic');
    f.sprite.sway(4, 2400 + kit.rand(0, 900));
    game.sounds.flowerNote();
    this.flowers.push(f);
    if (this.flowers.length > MOST_FLOWERS) {
      const { sprite } = this.flowers.shift();
      sprite.to({ scale: 0 }, 260, 'in').then(() => sprite.remove());
    }
  }

  move() {
    const beds = this.kit.pos(FREE_GRASS.landscape, FREE_GRASS.portrait);
    const [x, y] = beds[(this.planted * 3) % beds.length];
    return { tap: { x, y } };
  }

  // --- weather ---

  #rain() {
    const { kit, game } = this;
    const { curtain } = game;
    curtain.art(raindrop(kit, 'opacity="0"').repeat(RAIN.drops)).set({ x: 0, y: 0 });
    const drops = [...curtain.artEl.children].map(el => ({ el, x: kit.rand(0, 1), start: kit.rand(0, RAIN.ms - 700), floor: kit.rand(0.62, 1) }));
    let shaken = -1;
    kit.tween(RAIN.ms, k => {
      const { view } = kit.stage;
      const t = k * RAIN.ms;
      for (const d of drops) {
        const fall = (t - d.start) / 700;
        const on = fall > 0 && fall < 1;
        d.el.setAttribute('opacity', on ? 0.9 : 0);
        if (on) d.el.setAttribute('transform', `translate(${(view.x + d.x * view.w).toFixed(1)} ${(view.y - 30 + fall * d.floor * view.h).toFixed(1)})`);
      }
      if (Math.floor(t / 150) > shaken) { shaken = Math.floor(t / 150); kit.sfx('shaker', { vol: 0.15, pitch: kit.rand(0.85, 1.1) }); }
    }, 'linear').then(() => curtain.art(''));
  }

  #drawRainbow() {
    const bands = this.finale.rainbow.findAll('.band');
    this.finale.rainbow.set({ opacity: 0.9 });
    this.kit.tween(1400, k => bands.forEach((band, i) => band.setAttribute('stroke-dashoffset', (100 * (1 - clamp(k * 1.3 - i * 0.06, 0, 1))).toFixed(1))), 'inOut');
  }

  // --- the last joke ---

  async #lastJoke() {
    const { game, kit } = this;
    const { head, bottom, talk } = game;
    talk.now(game.lines.right);
    // The two halves sniff each other, politely.
    head.peer = { x: 0, y: 160 };
    head.pose('proud');
    head.squash.kick(4);
    kit.after(250, () => { bottom.wag.kick(260); kit.sfx('squeak', { pitch: 1.3, vol: 0.3 }); });
    kit.after(600, () => head.squash.kick(4));
    const visitor = new Actor(game, draw.butterfly(kit), { spot: { x: 0, y: 0 }, scale: 1.4, layer: 'front' });
    const wings = [new Joint(visitor.sprite, 'wing-l'), new Joint(visitor.sprite, 'wing-r')];
    const place = p => { visitor.spot = game.space.toPuddle(p); };
    let flapping = 1;
    const flaps = kit.frame((dt, t) => wings.forEach(w => w.set({ sx: 0.55 + 0.45 * Math.sin(t / (flapping ? 55 : 190)) })));
    const { view } = kit.stage;
    const sky = { x: view.x - 40, y: this.wilf.y - 260 };
    const perch = () => ({ x: this.wilf.x, y: this.wilf.y + 12 });
    visitor.sprite.to({ scale: 0.85 }, 1100, 'in');
    await kit.tween(1100, k => place({ x: sky.x + (perch().x - sky.x) * k, y: sky.y + (perch().y - sky.y) * k + Math.sin(k * 14) * 34 * (1 - k) }), 'out');
    flapping = 0;
    head.peer = null;
    head.pose('squint');
    kit.note('A5', { type: 'bell', vol: 0.35 });
    await kit.wait(620);
    flapping = 1;
    visitor.sprite.to({ scale: 1.3 }, 500);
    await this.#followButterfly(place);
    flaps();
    visitor.remove();
  }

  // His front half goes after it, and creeeak: everything starts again.
  async #followButterfly(place) {
    const { game, kit } = this;
    const { head, bottom, space, body, sounds } = game;
    const start = space.toPuddle(bottom.stage);
    this.trail = new Trail({ start, mouth: space.toPuddle(this.wilf) });
    this.trail.on = { grew: () => sounds.creak(this.trail.length + 900) };
    game.trail = this.trail;
    body.follow(this.trail);
    head.pose('held');
    this.headSpot = null;
    const { view } = kit.stage;
    const from = { ...this.wilf };
    const flight = k => ({ x: from.x + (view.x + view.w * 0.62 - from.x) * k, y: from.y + (view.y - 260 - from.y) * k ** 1.5 + Math.sin(k * 11) * 46 * Math.min(1, k * 4) * (1 - k) });
    kit.after(700, () => {
      bottom.carry(['coverlet']);
      bottom.sprite.squash();
      bottom.startle();
      kit.sfx('hum', { pitch: 0.5 });
    });
    await kit.tween(1700, k => {
      place(flight(Math.min(1.1, k * 1.12 + 0.03)));
      const goal = space.toPuddle(flight(Math.max(0, k - 0.1) / 0.9));
      if (dist(goal, this.trail.nose) > 1) this.trail.moveNose(goal);
    }, k => k * k * 0.5 + k * 0.5);
    bottom.lump.kick(3);
    kit.sfx('snore', { vol: 0.3 });
    await kit.wait(350);
  }
}
