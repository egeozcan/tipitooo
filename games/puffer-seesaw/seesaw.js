// The log is a real springy scale. tilt 1: Poff's end is on the sand, -1: the friend's end is, 0: level.
import { logArt, pearlArt, rockArt, starfishArt } from './log-art.js';
import { clamp } from './spring.js';

const RAD = Math.PI / 180;
const LEVEL_DEGREES = 1.5;
const PEARL = 20;
const REMEMBERED = 300; // ms

export class Seesaw {
  constructor(game, layer) {
    this.game = game;
    const { kit } = game;
    this.rock = kit.stage.add('', { parent: layer });
    this.log = kit.stage.add('', { parent: layer });
    this.pearl = kit.stage.add(pearlArt(kit.color), { parent: layer });
    this.star = kit.stage.add(starfishArt(kit.color), { parent: layer });
    this.tilt = 0;
    this.speed = 0;
    this.goal = 0;
    this.heavy = false;
    this.touched = { '-1': true, 1: true }; // which ends have hit the sand in this swing
    this.roll = 0;
    this.rollSpeed = 0;
    this.levelFor = 0;
    this.home = true; // the pearl lies in its dish
    this.reach = [-150, 150]; // how far it can roll before it bumps into somebody
    this.past = []; // how it lay a moment ago: { at, tilt }, oldest first
    this.time = 0;
    this.onSand = () => {};
    this.onTing = () => {};
  }

  layout(L) {
    const c = this.game.kit.color;
    this.rock.art(rockArt(c, L.ground - L.pivot.y)).set({ x: L.pivot.x, y: L.ground });
    this.log.art(logArt(c, L)).set(L.pivot);
    this.star.set({ x: L.pivot.x, y: L.pivot.y + 3 });
  }

  // From now on the first touch of each end counts again.
  swingTo(goal) {
    this.goal = goal;
    this.touched = { '-1': false, 1: false };
  }

  push(speed) { this.speed += speed; }

  step(ms) {
    const s = ms / 1000;
    const [pull, drag] = this.heavy ? [40, 7] : [90, 9];
    this.speed += (pull * (this.goal - this.tilt) - drag * this.speed) * s;
    this.tilt += this.speed * s;
    if (Math.abs(this.tilt) >= 1) {
      const side = Math.sign(this.tilt);
      const hit = Math.abs(this.speed);
      this.tilt = side;
      this.speed *= -0.25;
      if (!this.touched[side]) {
        this.touched[side] = true;
        this.onSand(side, hit);
      }
    }
    this.time += ms;
    this.past.push({ at: this.time, tilt: this.tilt });
    while (this.time - this.past[0].at > REMEMBERED) this.past.shift();
    this.stepPearl(ms, s);
  }

  tiltAgo(ms) { return this.past.find(p => p.at >= this.time - ms)?.tilt ?? this.tilt; }

  stepPearl(ms, s) {
    const degrees = this.tilt * this.game.L.tilt;
    this.levelFor = Math.abs(degrees) < LEVEL_DEGREES ? this.levelFor + ms : 0;
    if (this.home && Math.abs(degrees) < 3) return;
    if (this.levelFor > 200) {
      this.roll *= Math.exp(-ms / 70);
      this.rollSpeed = 0;
      if (Math.abs(this.roll) < 1.5) {
        this.roll = 0;
        this.home = true;
        this.onTing();
      }
      return;
    }
    this.home = false;
    this.rollSpeed += (-1300 * Math.sin(degrees * RAD) - 1.2 * this.rollSpeed) * s;
    this.roll += this.rollSpeed * s;
    const [from, to] = this.reach;
    if (this.roll < from || this.roll > to) {
      const hit = Math.abs(this.rollSpeed);
      this.roll = clamp(this.roll, from, to);
      this.rollSpeed *= -0.35;
      if (hit > 60) this.game.kit.sfx('tap', { pitch: 1.5, vol: Math.min(0.6, hit / 400) });
    }
  }

  hopPearl() { this.pearl.react(320, k => ({ y: -46 * Math.sin(Math.PI * k) })); }

  draw() {
    const { L } = this.game;
    const a = -this.tilt * L.tilt * RAD;
    const up = L.thick / 2 + PEARL - 4;
    this.log.set({ rot: -this.tilt * L.tilt });
    this.star.set({ rot: -this.tilt * L.tilt * 1.6 });
    this.pearl.set({
      x: L.pivot.x + this.roll * Math.cos(a) + up * Math.sin(a),
      y: L.pivot.y + this.roll * Math.sin(a) - up * Math.cos(a),
      rot: (this.roll / PEARL) / RAD,
    });
  }
}
