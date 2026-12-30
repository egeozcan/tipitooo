// The centipede: a tower of beads under a top hat, and one huge pair of boots at the very end.
// Moves and answers like any other guest. x, y is the middle of the tower.
import { THINGS, ON_HEAD, TOP } from './art-things.js';
import { bead, bootedBead, pedHead } from './art-guests.js';
import { AWAY } from './guest.js';
import { color as C } from './house.js';
import { clamp, lerp } from './layout.js';
import { boot, f1, move, put, show } from './shapes.js';

const HEAD = 170;                       // above the middle
const BEADS = [85, 10, -65];            // from the top; the last bead sits on the huge boots
const BRIM = 224;                       // where his hat sits, above the middle
const BOOT = { h: 170, w: 92, apart: 58 };

export class Ped {
  constructor(world) {
    Object.assign(this, { world, kit: world.kit, who: 'ped' });
    this.boots = BOOT;
    this.LEG = this.SIT = 300;
    this.x = this.rot = 0;
    this.y = AWAY;
    this.k = 1;
    this.feet = { x: 0, y: AWAY, rot: 0 };
    this.ears = 0.5;
    this.wave = this.kick = this.squash = this.barefoot = this.loose = 0;
    this.mood = 'happy';
    this.bend = BEADS.map(() => 0);     // how far each bead trails behind the head, sideways
    this.dance = 0;
    const { layers } = world;
    this.low = this.kit.stage.add('', { parent: layers.well, y: AWAY });
    this.top = this.kit.stage.add('', { parent: layers.air, y: AWAY });
    const L = C.lagoon;
    this.low.art(`<path class="sockWhite" fill="none" stroke="#fff" stroke-width="46"/><path class="sockStripes" fill="none" stroke="${C.berry.base}" stroke-width="46" stroke-dasharray="15 15"/>` +
      `<g class="tail">${[-1, 1].map(s => `<path d="M${s * 24} -150L${s * BOOT.apart} -164" stroke="${C.leaf.shade}" stroke-width="26" stroke-linecap="round"/>`).join('')}</g>` +
      [-1, 1].map(s => `<g class="boot">${boot(BOOT.h, L, { w: BOOT.w, flip: s, muddy: 0.1 })}</g>`).join('') + `<g class="tail2"><g transform="translate(0 -176)">${bead(4)}</g></g><g class="rider"></g>`);
    this.top.art(`<g class="bare">${[-1, 1].map(s => `<g class="kicker"><path d="M0-14V46" stroke="${C.leaf.shade}" stroke-width="26" stroke-linecap="round"/><g transform="translate(0 52)">${pedSole(s)}</g></g>`).join('')}</g>` +
      [2, 1, 0].map(i => `<g class="bead">${bootedBead(i)}</g>`).join('') + `<g class="head">${pedHead()}<g class="onHead"></g></g>`);
    this.beads = this.top.findAll('.bead').reverse();
    this.bootEls = this.low.findAll('.boot');
    this.parts = Object.fromEntries(['head', 'hat', 'onHead', 'bare'].map(c => [c, this.top.find(`.${c}`)]));
    this.kickers = this.top.findAll('.kicker');
    this.sock = ['sockWhite', 'sockStripes'].map(c => this.low.find(`.${c}`));
    this.tail = ['tail', 'tail2'].map(c => this.low.find(`.${c}`));
    this.kicks = this.top.findAll('.kick');
    this.moods = this.top.findAll('.mood');
  }

  live(low, top = low) {
    const { layers } = this.world;
    layers[low].artEl.append(this.low.el);
    layers[top].artEl.append(this.top.el);
    return this;
  }
  size(L) { return L.size.ped; }
  stand({ x, y, k }, lift = 0) {
    this.k = k;
    this.feet = { x, y: y - lift, rot: 0 };
    this.x = x;
    this.y = y - lift - this.SIT * k;
  }
  wear(thing) {
    this.thing = thing;
    this.parts.onHead.innerHTML = thing ? `<g transform="translate(4 ${-128 + ON_HEAD[thing]}) rotate(-8)">${THINGS[thing]()}</g>` : '';
  }
  // The middle of him, when only his hat stands in the lip.
  hiding(L) { return L.S + 6 + BRIM * this.size(L); }
  tall() { return 298 + (this.thing ? TOP[this.thing] - ON_HEAD[this.thing] : 0); }
  headTop() { return { x: this.x, y: this.y - 294 * this.k }; }
  // Where bead i is on the stage; the one that pops out of the lip next is asked for this.
  beadAt(i) { return { x: this.x + this.bend[i] * this.k, y: this.y - BEADS[i] * this.k }; }

  draw(now) {
    const { k, feet, parts } = this;
    const sq = this.squash + Math.sin(now / 400) * 0.008;
    this.low.set({ x: feet.x, y: feet.y, scale: k });
    this.top.set({ x: this.x, y: this.y, scale: k });
    const r = (this.rot * Math.PI) / 180;
    const wave = i => (Math.sin(now / 130 + i) * this.dance * 14);
    BEADS.forEach((h, i) => move(this.beads[i], this.bend[i] + Math.sin(r) * (h - HEAD) * 0.4 + wave(i + 1), -h * (1 - sq), this.rot * 0.5 + (this.bend[Math.max(0, i - 1)] - this.bend[i]) * 0.25));
    move(parts.head, wave(0), -HEAD * (1 - sq), this.rot + Math.sin(now / 900) * 2);
    move(parts.hat, 0, -Math.max(0, this.ears - 0.6) * 60, (this.ears - 0.5) * 14 * Math.sin(now / 90));
    this.kicks.forEach((el, i) => move(el, 0, Math.abs(Math.sin(now / 110 + i)) * -6 * (this.kick + this.dance), 0));
    for (const m of this.moods) show(m, m.classList.contains(this.mood));

    const flying = this.barefoot > 0;
    const spin = (feet.rot * Math.PI) / 180;
    this.bootEls.forEach((el, i) => {
      const side = i ? 1 : -1;
      move(el, side * BOOT.apart * Math.cos(spin), side * BOOT.apart * Math.sin(spin), feet.rot + side * this.loose * 15 + Math.sin(now / 28 + i) * 5 * this.loose);
    });
    this.tail.forEach(el => { put(el, 'transform', `rotate(${feet.rot.toFixed(1)}) translate(0 ${(-45 * this.loose).toFixed(1)})`); show(el, !flying); });
    // the sock runs from the lowest bead down to the tail
    const last = this.beadAt(2), tail = 176 + 45 * this.loose;
    const from = [Math.sin(spin) * tail, -Math.cos(spin) * tail], to = [(last.x - feet.x) / k, (last.y - feet.y) / k];
    this.sock.forEach(el => { show(el, !flying); put(el, 'd', `M${f1(from[0])} ${f1(from[1])}L${f1(to[0])} ${f1(to[1])}`); });
    show(parts.bare, flying);
    if (flying) this.kickers.forEach((el, i) => {
      const s = i ? 1 : -1, swing = Math.sin(now / 55 + i * Math.PI) * this.kick;
      move(el, s * 26 + this.bend[2], 100, -s * 22 + swing * 34);
    });
  }

  // The tower follows its head like a rope.
  trail(dt, vx) {
    this.bend.forEach((b, i) => {
      const goal = clamp(-vx * 0.05 * (i + 1), -46 * (i + 1), 46 * (i + 1));
      this.bend[i] = lerp(goal, b, Math.exp(-dt * (13 - i * 3)));
    });
  }
  straighten() { this.bend = BEADS.map(() => 0); }

  contains(pt) {
    return Math.abs(pt.x - this.x) < Math.max(65, 90 * this.k) && pt.y > this.y - 300 * this.k && pt.y < Math.max(this.feet.y, this.y) + 20;
  }
}
const pedSole = () => `<path d="M-24-4C-30 28-28 46-16 50C2 58 24 54 30 40C36 26 28 0 22-10C12-24-16-22-24-4Z" fill="${C.lime.shade}"/><path d="M-24-4C-30 28-28 44-16 48C0 54 18 50 24 38C28 26 20 0 14-10C4-22-16-20-24-4Z" fill="${C.lime.base}"/>` +
  [[-20, 58, 12], [-2, 64, 10], [14, 62, 9], [27, 55, 8]].map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${C.lime.base}"/><circle cx="${x}" cy="${y}" r="${q * 0.5}" fill="${C.coral.light}"/>`).join('');
