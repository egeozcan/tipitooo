// What the sleeper dreams: a cloud with the shopkeeper at work, or, in the last round, bubbles with one thing in each.
import { art, color, at, oval } from './art-base.js';
import { dreamCloud, bubble } from './art-street.js';
import { head } from './art-people.js';
import { drawing, centred, scaleOf } from './wardrobe.js';
import { KEEPER } from './street.js';

const HANDS = { bear: '#B9845C', badger: '#6B6480', giraffe: '#FFCF5E', rooster: '#FFF3E0' };
// Heights above the soles, which stand 178 below the middle of the cloud.
const FEET = 178;
const PART_Y = { boots: 0, coat: -26, hat: -280 };
const DOTS = [[[414, 262, 17], [444, 240, 12], [464, 220, 8]], [[402, 176, 17], [446, 158, 12], [482, 146, 8]]];

export class Dream {
  constructor(kit, place) {
    Object.assign(this, { kit, place, parts: {}, found: new Set() });
    this.root = kit.stage.add('', { layer: 'back', scale: 0 });
    this.cloud = kit.stage.add(dreamCloud(), { parent: this.root }).breathe(0.012, 3400);
    this.figure = kit.stage.add('', { y: FEET, parent: this.root }).sway(1.1, 3000);
    this.dots = kit.stage.add('', { layer: 'back', opacity: 0 });
    kit.tap(this.root, () => { this.jelly(); this.bow(); });
  }

  layout() {
    const { x, y } = this.place('dream');
    this.root.set({ x, y });
    this.dots.art(DOTS[this.kit.stage.portrait ? 1 : 0].map(([dx, dy, r]) => oval(dx + 1, dy + 3, r, r, '#C9D9F2') + oval(dx, dy, r, r, '#fff')).join(''));
  }

  show(kind, pieces) {
    const { kit, figure } = this;
    this.found.clear();
    Object.values(this.parts).forEach(p => p.remove());
    const keeper = KEEPER[kind];
    const add = (markup, opts) => kit.stage.add(markup, { parent: figure, ...opts });
    const bySlot = Object.fromEntries(pieces.map(p => [p.slot, p]));
    this.pieces = bySlot;
    // In a dream the body is a little shorter than life.
    const part = slot => add(slot === 'coat' ? at(0, 0, drawing(bySlot.coat), 'scale(1 .9)') : drawing(bySlot[slot]), { y: PART_Y[slot], scale: scaleOf(bySlot[slot], 'dream') });
    this.parts = {};
    this.parts.boots = part('boots');
    this.parts.paws = add([-1, 1].map(s => oval(s * 108, -98, 15, 17, HANDS[keeper])).join(''));
    this.parts.head = add(head(keeper, true), { y: -232, scale: 0.98 });
    this.parts.coat = part('coat');
    this.parts.hat = part('hat');
    this.appear();
  }

  // An empty cloud: the backdrop for a side by side when the dream comes in bubbles.
  blank() {
    Object.values(this.parts).forEach(p => p.remove());
    this.parts = {};
    this.appear();
  }

  appear() {
    this.root.to({ scale: 1 }, 450, 'back');
    this.dots.to({ opacity: 1 }, 400);
    this.fade(1);
    this.visible = true;
  }

  hide() {
    this.visible = false;
    this.dots.to({ opacity: 0 }, 250);
    return this.root.to({ scale: 0 }, 300, 'in');
  }

  fade(opacity) { this.figure.to({ opacity }, 250); }

  // "This one!" The same beat as the hop on the peg.
  pulse(slot) {
    const p = this.parts[slot];
    if (!p) return;
    const base = scaleOf(this.pieces[slot], 'dream');
    p.to({ scale: base * 1.17 }, 170, 'out').then(() => p.to({ scale: base }, 420, 'elastic'));
  }

  // Found: a twinkle and a small star beside it, for as long as the dream lasts.
  mark(slot) {
    if (!this.parts[slot] || this.found.has(slot)) return;
    this.found.add(slot);
    this.pulse(slot);
    const y = { hat: -318, coat: -150, boots: -22 }[slot];
    const star = this.kit.stage.add(art.star(20), { x: 146, y, scale: 0, parent: this.figure });
    this.parts[`star-${slot}`] = star;
    star.to({ scale: 1 }, 450, 'back');
    star.sway(12, 2200);
    const c = star.center();
    this.kit.sparkle(c.x, c.y, { n: 7, color: color.sun.base });
  }

  jelly() {
    this.kit.sfx('bubble');
    this.root.squash();
  }

  bow() {
    const { figure } = this;
    figure.to({ rot: 15 }, 180).then(() => figure.to({ rot: 0 }, 420, 'back'));
  }

  // Where a pictured piece is, for lifting a copy of it out of the dream.
  spotOf(slot) {
    const { x, y } = this.root;
    return { x, y: y + FEET + { hat: -318, coat: -140, boots: -36 }[slot] };
  }
}

const LIFE = 6000;

// Every snore blows one bubble with a missing piece in it; it drifts along and pops, then comes the next.
export class Bubbles {
  // held(): should the bubble on show stop where it can be seen well? It never keeps the next one from coming.
  constructor(kit, place, { missing, held, onTap }) {
    Object.assign(this, { kit, place, missing, held, onTap, piece: null, sprite: null, age: 0, sticky: 0 });
    this.stop = kit.frame(dt => this.drift(dt));
    this.wait = 0;
  }

  get center() { return () => ({ x: this.sprite.x, y: this.sprite.y }); }

  // The next missing piece after the one that was shown last.
  following() {
    const left = this.missing();
    if (!left.length) return null;
    const i = left.findIndex(p => p.slot === this.piece?.slot);
    return left[(i + 1) % left.length];
  }

  blow(piece = this.following()) {
    if (!piece || this.over) return;
    this.pop(true);
    this.hidden = false;
    const { kit } = this;
    this.piece = piece;
    this.age = 0;
    const [start] = this.place('bubblePath');
    this.sprite = kit.stage.add(`${bubble(125)}<g transform="scale(${scaleOf(piece, 'dream') * (piece.slot === 'coat' ? 0.96 : 0.92)})">${centred(piece)}</g>`, { ...start, scale: 0.05, layer: 'front' });
    kit.tap(this.sprite, () => { this.onTap(); });
    kit.sfx('snore', { pitch: 1.1, vol: 0.8 });
    kit.sfx('slide', { pitch: 0.7, vol: 0.4 });
  }

  pop(quiet = false) {
    const s = this.sprite;
    if (!s) return;
    this.sprite = null;
    this.kit.sfx('pop', { pitch: 1.4, vol: quiet ? 0.4 : 0.8 });
    this.kit.puff(s.x, s.y, { n: 8, color: '#E4FBFC' });
    s.remove();
  }

  pulse() { this.sprite?.pop(); }

  // Out of the way while two pieces are shown side by side; time stands still for it.
  hide(hidden) {
    this.hidden = hidden;
    this.sprite?.el.setAttribute('visibility', hidden ? 'hidden' : 'visible');
  }

  drift(dt) {
    if (this.over || this.hidden) return;
    if (!this.sprite) {
      this.wait -= dt;
      if (this.wait <= 0) this.blow();
      return;
    }
    if (!this.missing().some(p => p.slot === this.piece.slot)) return this.vanish(300);
    const stop = this.age > 1500 && this.age < 4500;
    if (stop && this.sticky > 0) this.sticky -= dt;
    else if (!stop || !this.held()) this.age += dt;
    const path = this.place('bubblePath'), k = Math.min(1, this.age / LIFE);
    const s = k < 0.18 ? k / 0.18 : 1 + ((k - 0.18) / 0.82) * 2;
    const i = Math.min(2, Math.floor(s)), q = s - i;
    const a = path[i], b = path[i + 1];
    const wobble = this.age > LIFE - 1500 ? Math.sin(this.age / 45) * 4 : 0;
    this.sprite.set({ x: a.x + (b.x - a.x) * q + wobble, y: a.y + (b.y - a.y) * q + Math.sin(this.age / 420) * 7, scale: Math.min(1, 0.08 + s) });
    if (k >= 1) this.vanish(500);
  }

  vanish(wait) { this.pop(); this.wait = wait; this.sticky = 0; }
  next() { if (this.hidden) return; this.pop(); this.blow(); }
  // The bubble with this very piece, unless that is the one on show.
  show(piece) { if (!this.sprite || this.piece.slot !== piece.slot) this.blow(piece); }
  end() { this.over = true; this.pop(); this.stop(); }
}
