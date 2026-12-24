// A hole in Bubble: one shape, or a picture made of two. It leaks until every part is filled,
// and then it is a patch that rides along on him for the rest of the story.
import { cloth, curl, finishingTouch, halo, hole as holeArt, sewn, SHAPES, stitches } from './art-shapes.js';
import { lerp, locate } from './tools.js';

const CURLS = 4;
const REST = { length: 110, spread: 26 };

export class Hole {
  // parts: [{ shape, fabric, x, y }], placed around the hole's own centre.
  constructor(kit, parent, { x, y, parts, picture }) {
    Object.assign(this, { kit, x, y, picture, seam: false, glow: false, length: 0, spread: REST.spread, breath: null, jets: null });
    this.slots = parts.map(part => ({ ...part, hole: this, state: 'closed' }));
    this.sprite = kit.stage.add(`
      <g class="glow" opacity="0"></g><g class="gap"></g><g class="placed"></g>
      ${this.slots.map(s => `<g class="slot" transform="translate(${s.x} ${s.y})"></g>`).join('')}
      <g class="air" pointer-events="none">${curl(kit).repeat(CURLS)}</g>`, { parent, x, y });
    this.gap = this.sprite.find('.gap');
    this.halo = this.sprite.find('.glow');
    this.curls = this.sprite.findAll('.curl');
    this.sprite.findAll('.slot').forEach((el, i) => { this.slots[i].el = el; });
    this.draw();
  }

  get missing() { return this.slots.filter(s => s.state === 'open'); }
  get done() { return this.slots.every(s => s.state === 'filled'); }
  // Which way the air blows: away from the middle of Bubble.
  get outward() { return (Math.atan2(this.y + 10, this.x) * 180) / Math.PI; }

  draw() {
    const { missing } = this;
    this.gap.innerHTML = missing.length
      ? holeArt(this.kit, missing, { picture: this.picture, seam: this.seam })
      : '';
    this.halo.innerHTML = halo(this.kit, missing);
  }

  point(slot) { return locate(this.kit, slot.el); }

  tear(slot) {
    slot.state = 'open';
    this.draw();
    this.sprite.pop();
  }

  showSeam() {
    this.seam = true;
    this.draw();
  }

  // Sews a piece into its slot; returns when the seam is closed.
  async fill(slot) {
    const { kit } = this;
    slot.state = 'filled';
    this.jets = null;
    this.breath = null;
    this.draw();
    const patch = kit.stage.add(cloth(kit, slot.shape, slot.fabric) + stitches(kit, slot.shape), { parent: this.sprite.find('.placed'), x: slot.x, y: slot.y });
    patch.react(460, k => {
      const give = Math.sin(k * Math.PI * 2.5 + 1.57) * (1 - k) * 0.17;
      return { sx: 1 + give, sy: 1 - give };
    });
    const thread = patch.find('.stitches');
    await kit.tween(280, k => thread.setAttribute('stroke-dasharray', sewn(k)), 'linear');
    if (this.done && this.picture) this.complete();
  }

  complete() {
    const { kit } = this;
    const touch = kit.stage.add(finishingTouch(kit, this.picture, this.slots), { parent: this.sprite.find('.placed'), scale: 0 });
    touch.to({ scale: 1 }, 420, 'back');
    this.sprite.pop();
  }

  // Lets the air react to a piece held near: `length` and `spread` override the resting fan.
  blow(breath) { this.breath = breath; }

  step(dt, t, gust) {
    const { missing } = this;
    const rest = { length: REST.length * (missing.length / this.slots.length) ** 0.5, spread: REST.spread };
    const want = missing.length ? { ...rest, ...this.breath } : { length: 0, spread: this.spread };
    const ease = 1 - Math.exp(-dt / 90);
    this.length = lerp(this.length, want.length * gust, ease);
    this.spread = lerp(this.spread, want.spread, ease);
    this.pulse(t, missing.length > 0);
    if (missing.length) this.from = this.source(missing);
    if (this.from) this.moveCurls(t);
  }

  source(missing) {
    const mean = key => missing.reduce((sum, s) => sum + s[key], 0) / missing.length;
    return { x: mean('x'), y: mean('y') };
  }

  moveCurls(t) {
    const jets = this.jets || [-1, 0, 1].map(i => ({ ...this.from, angle: this.outward + i * this.spread }));
    const start = this.jets ? 4 : 34;
    this.curls.forEach((el, i) => {
      const jet = jets[i];
      if (!jet || this.length < 7) return el.setAttribute('opacity', 0);
      const k = (t / 700 + i * 0.37) % 1;
      const size = (this.length / 112) * (0.65 + 0.5 * k);
      el.setAttribute('opacity', (Math.sin(Math.PI * k) * 0.95).toFixed(2));
      el.setAttribute('transform', `translate(${jet.x} ${jet.y}) rotate(${jet.angle.toFixed(1)}) translate(${(start + k * this.length * 0.8).toFixed(1)} 0) scale(${size.toFixed(2)})`);
    });
  }

  // A hole that is being pointed out lights up and breathes in and out.
  pulse(t, open) {
    const on = this.glow && open;
    if (!on && !this.pulsing) return;
    this.pulsing = on;
    const beat = 0.5 + 0.5 * Math.sin((t / 600) * Math.PI * 2);
    const size = on ? 1.02 + 0.08 * beat : 1;
    this.halo.setAttribute('opacity', on ? (0.55 + 0.45 * beat).toFixed(2) : 0);
    for (const el of [this.halo, this.gap]) el.setAttribute('transform', `scale(${size.toFixed(3)})`);
  }
}

// How a piece must lie so that its weight sits in the middle of a hole it doesn't fit.
export const misfitOffset = (holeShape, pieceShape) => SHAPES[holeShape].middle - SHAPES[pieceShape].middle;
