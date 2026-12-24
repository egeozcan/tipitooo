// Nine friends come down the line the child drew, one after the other, right way up or not.
import { clamp } from './geometry.js';
import { LINES } from './lines.js';
import { ON_WILF } from './passenger.js';
import { Actor } from './rig.js';

// Two rows in the puddle, with room at the left where Wilf's head comes down.
const ROWS = [[20, -4], [128, -10], [236, -8], [332, 12], [-205, 98], [-98, 94], [8, 88], [114, 92], [220, 84]];
const QUEUE = 330;                       // ms between two sliders
const RIDE = { base: 620, slope: 380, least: 1600, most: 3200 };
const TOSS = { height: 70, ms: 420, push: 140, pushMs: 300, every: 250 };

export class Slide {
  constructor(finale) {
    this.finale = finale;
    this.game = finale.game;
    this.kit = finale.kit;
    this.friends = finale.friends;
    this.line = [];                      // still up in the tree
    this.riders = [];
    this.nextOff = 0;
    this.air = 1;                        // how far through a toss they are, 1 = back on the line
    this.arrivedCount = 0;
    this.lastToss = -Infinity;
    this.clock = 0;
  }

  // How far along the line the first one is.
  get lead() { return Math.max(0, ...this.riders.filter(p => p.state === 'sliding').map(p => p.s)); }

  run() {
    const { game, kit } = this;
    game.talk.now(LINES.sliding);
    this.line = this.friends.slice();
    this.#measureRide();
    return new Promise(resolve => {
      const stop = kit.frame(dt => {
        this.clock += dt;
        this.nextOff -= dt;
        this.air = Math.min(1, this.air + dt / TOSS.ms);
        if (this.nextOff <= 0 && this.line.length) this.#sendNext();
        for (const p of this.riders) this.#ride(p, dt);
        if (this.arrivedCount < this.friends.length) return;
        stop();
        this.#braveRabbit(this.friends[this.friends.length - 1]).then(resolve);
      });
    });
  }

  #speedAt(s) { return RIDE.base + RIDE.slope * this.game.body.at(s).dir.y; }
  #measureRide() {
    const { length } = this.game.trail;
    let ms = 0;
    for (let s = 0; s < length; s += 40) ms += (40 / this.#speedAt(s)) * 1000;
    this.rideScale = ms / clamp(ms, RIDE.least, RIDE.most);
  }

  async #sendNext() {
    const { game } = this;
    const p = this.line.shift();
    this.nextOff = QUEUE;
    this.finale.leave(p);
    p.s = 40;
    p.state = 'boarding';
    p.mood(p === this.friends[8] ? 'shy' : 'glee');
    p.setArms(p === this.friends[8] ? 150 : 165);
    p.sprite.to({ scale: 1 }, 260);
    this.riders.push(p);
    const { x, y } = game.trail.at(p.s);
    await p.leap({ x, y }, { shift: ON_WILF, ms: 230, height: 70, crouch: 0 });
    p.squeal();
    p.state = 'sliding';
    p.push = 0;
    p.angle = null;
  }

  #ride(p, dt) {
    if (p.state !== 'sliding') return;
    const { game } = this;
    const { length } = game.trail;
    const shove = Math.min(p.push, (TOSS.push / TOSS.pushMs) * dt);
    p.push -= shove;
    p.s += (this.#speedAt(p.s) * this.rideScale * dt) / 1000 + shove;
    if (p.s >= length - 10) { this.#flyOff(p); return; }
    const spot = game.body.at(p.s);
    const up = this.air < 1 ? Math.sin(Math.PI * this.air) * TOSS.height : 0;
    // Upright while sliding to the left; the line turns them from there, upside down in a loop.
    const wanted = (Math.atan2(spot.dir.y, spot.dir.x) * 180) / Math.PI - 180;
    p.angle = p.angle === null ? near(wanted, 0) : near(wanted, p.angle);
    const a = (p.angle * Math.PI) / 180;
    const height = 62 + up;
    const ground = game.space.toStage(spot.puddle);
    p.spot = spot.puddle;
    p.shift = { x: spot.x - ground.x + Math.sin(a) * height, y: spot.y - ground.y - Math.cos(a) * height };
    p.raise = 0;
    p.tilt = p.angle;
    p.setLegs(-50, true);
    game.head.ticklish = 0.6;
  }

  async #flyOff(p) {
    const { game, kit } = this;
    p.state = 'flying';
    const [x, y] = ROWS[this.friends.indexOf(p)];
    const where = () => ({ x: this.finale.pond.x + x, y: this.finale.pond.y + y - 30 });
    game.head.squash.kick(4);
    kit.sfx('boing', { pitch: 1.4, vol: 0.35 });
    p.tilt = 0;
    await p.leap(game.space.toPuddle(where()), { shift: { x: 0, y: 0 }, ms: 460, height: 170, turns: 1, crouch: 0 });
    this.finale.rest(p, where);
    this.#splash(p, 1.5 - this.arrivedCount * 0.06);
    kit.note(game.sounds.scale[this.arrivedCount], { type: 'bell', vol: 0.45 });
    p.state = 'swimming';
    p.swim(true);
    p.setLegs(0);
    p.moveArms(110, -110);
    p.sprite.float(6, 1900 + x);
    this.arrivedCount++;
    if (this.arrivedCount === this.friends.length) game.head.ticklish = 0;
  }

  #splash(p, pitch) {
    const { kit, game } = this;
    const at = p.stage;
    kit.sfx('splash', { pitch, vol: 0.6 });
    kit.puff(at.x, at.y + 20, { n: 7, color: kit.mix(kit.color.lagoon.light, '#ffffff', 0.5) });
    game.rings.drop(p.spot, { size: 120 });
  }

  // The one who hates wet ears: a pause, a blink, and back in for more.
  async #braveRabbit(p) {
    const { kit } = this;
    p.mood('shy');
    p.sprite.shake();
    kit.puff(p.stage.x, p.stage.y - 60, { n: 4, color: kit.color.lagoon.light });
    await kit.wait(350);
    p.mood('calm');
    await kit.wait(450);
    if (p.kind === 'rabbit') this.#throwUmbrella(p);
    p.mood('glee');
    p.speak();
    p.swim(false);
    p.groundShadow(false);
    await p.leap(p.spot, { ms: 560, height: 190, turns: 2, crouch: 60 });
    p.swim(true);
    this.#splash(p, 1.1);
    kit.sfx('giggle', { pitch: 1.2 });
    this.friends.forEach((f, i) => kit.after(i * 30, () => f.waveArms(1)));
    await kit.wait(250);
  }
  #throwUmbrella(p) {
    const { kit, game } = this;
    const umbrella = p.sprite.find('.umbrella')?.cloneNode(true);
    if (!umbrella) return;
    p.dropUmbrella();
    const flying = new Actor(game, '', { spot: p.spot });
    flying.sprite.artEl.append(umbrella);
    kit.sfx('whoosh', { pitch: 1.4, vol: 0.5 });
    flying.leap({ x: p.spot.x + 420, y: p.spot.y - 60 }, { shift: { x: 60, y: -700 }, ms: 1100, height: 260, turns: 3, crouch: 0 }).then(() => flying.remove());
  }

  toss() {
    const { kit, game } = this;
    game.head.flash('giggle', 400);
    kit.sfx('giggle', { vol: 0.7 });
    if (this.clock - this.lastToss < TOSS.every) return;
    this.lastToss = this.clock;
    this.nextOff = 0;
    this.air = this.air < 1 ? Math.min(this.air, 1 - this.air) : 0;
    kit.sfx('boing', { pitch: 1.2, vol: 0.5 });
    for (const p of this.riders.filter(r => r.state === 'sliding')) { p.push += TOSS.push; p.squeal(); }
  }
}

// The same angle, written so that it is close to another one.
const near = (angle, other) => angle + 360 * Math.round((other - angle) / 360);
