// The piles of things on the road in front of the kerb.
import { thing, TOP } from './art-things.js';

const PLACES = {
  landscape: { 1: [[600, 712]], 2: [[430, 712], [770, 712]], 3: [[330, 712], [600, 712], [870, 712]], 5: [[160, 712], [380, 712], [600, 712], [820, 712], [1040, 712]] },
  portrait: { 1: [[400, 1010]], 2: [[230, 1010], [570, 1010]], 3: [[150, 1010], [400, 1010], [650, 1010]], 5: [[150, 960], [400, 960], [650, 960], [275, 1110], [525, 1110]] },
};
const SHADE = '<ellipse cx="0" cy="0" rx="76" ry="13" fill="#1B1538" opacity=".3"/>';

export class Kerb {
  constructor(g) {
    this.g = g;
    this.piles = [];
    this.doomed = [];
    this.held = null;
    this.teaseAt = 0;
    this.teaseI = -1;
    this.onLay = null;
    this.picked = null; // the pile the child last touched, for the hint hand
    this.pickedUntil = 0;
  }

  scaleFor(n) { return this.g.kit.pos(1.2, n === 5 ? 1.15 : 1.3); }
  place(i, n) {
    const [x, y] = PLACES[this.g.kit.pos('landscape', 'portrait')][n][i];
    return { x, y, scale: this.scaleFor(n) };
  }

  pile(kind) { return this.piles.find(p => p.kind === kind); }
  // Where a thing of this kind flies back to, also when its pile has just gone.
  homeOf(kind) { return this.pile(kind)?.home || this.place(0, 1); }

  show(kinds, stagger = 90) {
    this.hide();
    this.piles = kinds.map((kind, i) => this.addPile(kind, i, kinds.length, i * stagger));
  }

  addPile(kind, i, n, delay) {
    const { g } = this;
    const home = this.place(i, n);
    const mid = TOP[kind] / 2;
    const art = `<g class="flop"><g transform="translate(0 ${mid})">${SHADE}${thing(g.kit, kind)}</g></g>`;
    const back = g.kit.stage.add(`<g transform="translate(16 ${mid - 14})">${SHADE}<g opacity=".8">${thing(g.kit, kind)}</g></g>`, { ...home, scale: 0, layer: 'front' });
    back.el.setAttribute('pointer-events', 'none');
    const pile = { kind, i, n, home, art, back, front: null, ctl: null, flop: 0 };
    pile.front = this.addFront(pile, 0);
    g.kit.after(delay, () => {
      if (this.doomed.includes(pile)) return;
      back.to({ scale: home.scale }, 320, 'back');
      pile.front.to({ scale: home.scale }, 320, 'back');
      g.kit.sfx('pop', { pitch: 0.8 + i * 0.12, vol: 0.6 });
    });
    return pile;
  }

  addFront(pile, scale) {
    const { g } = this;
    const front = g.kit.stage.add(pile.art, { ...pile.home, scale, layer: 'front' });
    pile.flopEl = front.find('.flop');
    pile.ctl = g.kit.drag(front, {
      hit: g.kit.pos(85, pile.n === 5 ? 80 : 88) / pile.home.scale,
      lift: 1.1,
      home: { x: pile.home.x, y: pile.home.y },
      targets: () => (this.doomed.includes(pile) ? [] : g.path.targets()),
      onGrab: () => this.grab(pile),
      onMove: (pt, near) => this.carry(pile, pt, near),
      onDrop: target => this.drop(pile, target),
    });
    return front;
  }

  grab(pile) {
    const { g } = this;
    g.touched();
    this.held = pile;
    this.picked = pile.kind;
    pile.x = pile.front.x;
    pile.front.still();
    g.sound.trick(pile.kind, { vol: 0.35, tuned: true });
    const gap = g.path.gap();
    if (gap?.ghost) g.path.pulseGhost(gap);
  }

  carry(pile, pt, near) {
    const { g } = this;
    g.touched();
    g.path.aim(near ? g.path.goesTo(near.slot, pile.kind) : null);
    const gap = g.path.gap();
    const foot = gap && g.world.point(gap.i, 40);
    g.hugo.toesOut = !!foot && Math.hypot(foot.x - pile.front.x, foot.y - pile.front.y) < 220;
  }

  // Also reached by a plain tap, which the kit reports neither as a drop nor as a miss.
  release(pile) {
    if (this.held !== pile) return;
    this.held = null;
    this.pickedUntil = this.g.now + 3000;
    this.g.path.aim(null);
    this.g.hugo.toesOut = false;
    this.g.touched();
    pile.front.to({ scale: pile.home.scale }, 200);
  }

  drop(pile, target) {
    const { g } = this;
    this.release(pile);
    const s = target.slot && g.path.isOpen(target.slot) ? g.path.goesTo(target.slot, pile.kind) : g.path.gap();
    // The same wrong thing twice just glides back.
    if (!s || s.holds === pile.kind) return false;
    this.picked = null;
    g.path.lay(pile.kind, s, { x: pile.front.x, y: pile.front.y + (TOP[pile.kind] / 2) * pile.home.scale }, pile.home.scale, s === target.slot);
    pile.front.remove();
    pile.front = this.addFront(pile, pile.home.scale);
    pile.front.set({ x: pile.home.x + 16 * pile.home.scale, y: pile.home.y - 14 * pile.home.scale });
    pile.front.to({ x: pile.home.x, y: pile.home.y }, 220, 'back');
    pile.back.set({ scale: 0 }).to({ scale: pile.home.scale }, 300, 'back');
    this.onLay?.();
    return true;
  }

  // Piles duck away. One that is still in the child's hand goes once it is let go.
  hide() {
    const { piles } = this;
    this.piles = [];
    this.doomed.push(...piles);
    piles.forEach(p => this.sink(p));
  }

  async sink(pile) {
    pile.back.to({ scale: 0 }, 220, 'in').then(() => pile.back.remove());
    if (pile.front.dragging) {
      while (pile.front.dragging) await this.g.kit.wait(80);
      await this.g.kit.wait(430);
    }
    pile.ctl.off();
    await pile.front.to({ scale: 0 }, 220, 'in');
    pile.front.remove();
    this.doomed.splice(this.doomed.indexOf(pile), 1);
  }

  // A single pile can hardly wait: it hops on the beat.
  beat() { if (this.piles.length === 1 && !this.held) this.piles[0].front.nod(); }

  // Puddles that take anything: the piles offer themselves one after the other.
  tease(t) {
    if (this.held || !this.piles.length || t < this.teaseAt) return;
    const n = this.piles.length;
    this.teaseI = (this.teaseI + 1) % n;
    this.teaseAt = t + (this.teaseI === n - 1 ? 3600 : 420);
    const { front, kind } = this.piles[this.teaseI];
    front.nod();
    this.g.sound.trick(kind, { vol: 0.22, tuned: true });
  }

  layout() {
    for (const pile of this.piles) {
      pile.home = this.place(pile.i, pile.n);
      pile.ctl.home = { x: pile.home.x, y: pile.home.y };
      pile.back.set(pile.home);
      if (!pile.front.dragging) pile.front.set(pile.home);
    }
  }

  // Things flop behind the finger.
  frame(dt) {
    if (this.held && !this.held.front.dragging) this.release(this.held);
    for (const pile of [...this.piles, ...this.doomed]) {
      if (pile.front.removed) continue;
      const v = pile.front.dragging ? (pile.front.x - (pile.x ?? pile.front.x)) / Math.max(dt, 8) : 0;
      pile.x = pile.front.x;
      pile.flop += (Math.max(-12, Math.min(12, v * 9)) - pile.flop) * (1 - Math.exp(-dt / 70));
      if (Math.abs(pile.flop - (pile.flopShown || 0)) > 0.05) pile.flopEl.setAttribute('transform', `skewX(${(pile.flopShown = pile.flop).toFixed(2)})`);
    }
  }

  gapPoint() {
    const gap = this.g.path.gap();
    return gap && this.g.world.point(gap.i, 40);
  }
}
