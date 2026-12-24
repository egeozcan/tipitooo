// The things on the pavement: each lies in a puddle, gives way under a foot and answers a tap.
import { GIVE, thing, TOP } from './art-things.js';

const HIT = '<circle cx="0" cy="-40" r="75" fill="transparent"/>';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// How deep the foot goes: down in 60 ms, a held breath, then back up with a wobble.
function pressed(t, slow) {
  if (t < 60) return Math.sin((Math.PI / 2) * (t / 60));
  if (t < 150) return 1;
  const k = (t - 150) / (slow ? 620 : 340);
  return k > 1 ? 0 : (1 - k) * (slow ? 1 : Math.cos(k * Math.PI * 2.5));
}

// What moves besides the squash: the skin dips, the wing flaps, foam spills, the flap flutters.
const PART = {
  drum: (p, t) => `translate(0 ${(p * 9 + Math.sin(t / 18) * p * 2).toFixed(2)})`,
  duck: (p, t) => `rotate(${(Math.sin(t / 45) * 16 * p).toFixed(2)} -30 -34)`,
  mattress: p => `scale(1 ${(1 - p * 0.35).toFixed(3)})`,
  washtub: (p, t) => `translate(0 ${(p * -10).toFixed(2)}) scale(${(1 + p * 0.12).toFixed(3)} ${(1 + Math.abs(Math.sin(t / 60)) * 0.18 * p).toFixed(3)})`,
  cushion: (p, t) => `rotate(${(Math.sin(t / 16) * 14 * p).toFixed(2)} 54 -30)`,
};

export class Step {
  constructor(g, i, kind, { x = 150 * i, y = 0, scale = 1 } = {}) {
    this.g = g;
    this.i = i;
    this.kind = kind;
    this.press = 0;
    this.hitAt = -1e9;
    this.force = 1;
    this.sprite = g.kit.stage.add(thing(g.kit, kind) + HIT, { parent: g.world.lane('laneBack'), x, y, scale });
    this.squash = this.sprite.find('.squash');
    this.part = this.sprite.find('.part');
    g.on(this.sprite, () => this.tapped());
  }

  // Up from the pavement, a little later for each one further on.
  async popUp(delay = 0) {
    this.sprite.set({ scale: 0 });
    await this.g.kit.wait(delay);
    if (!this.sprite.removed) await this.sprite.to({ scale: 1 }, 380, 'back');
  }

  hit(force = 1) {
    this.hitAt = this.g.now;
    this.force = force;
  }

  tapped() {
    this.hit();
    this.g.sound.trick(this.kind, { vol: 0.8, tuned: true });
    if (this.kind === 'mat') this.sprite.pop();
    this.g.walkers.find(w => w.on === this.i && !w.hop)?.poke(this.kind);
  }

  frame(t) {
    const since = t - this.hitAt;
    const p = since > 900 ? 0 : pressed(since, this.kind === 'cushion') * this.force;
    if (p === 0 && this.press === 0) return;
    this.press = p;
    const give = GIVE[this.kind] * p;
    this.squash.setAttribute('transform', `scale(${(1 + give * 0.36).toFixed(3)} ${(1 - give).toFixed(3)})`);
    this.part?.setAttribute('transform', PART[this.kind](clamp(Math.abs(p)), t));
  }

  // Where feet land right now.
  get top() { return TOP[this.kind] * (1 - GIVE[this.kind] * this.press) * Math.min(1, this.sprite.scale); }

  remove() { this.sprite.remove(); }
}

