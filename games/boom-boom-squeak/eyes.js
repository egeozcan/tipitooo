// Eyes in the dark. Nobody in this game opens them until the light goes off.
import { stare } from './art-room.js';
import { HEAP } from './bed.js';

// One pair for every head in the heap, at the place where its lids are.
export function openHeapEyes(g, parent) {
  const { bed } = g;
  return HEAP.map(kind => {
    const { x, y, rot, eyes: [ex, ey, gap, r], centre: [cx, cy] } = bed.heads[kind];
    return new Eyes(g, kind, { x, y, rot }, stare(ex - cx, ey - cy, gap, r, g.kit), parent);
  });
}

export class Eyes {
  constructor({ kit, bed }, kind, { x, y, rot }, art, parent) {
    this.kit = kit;
    this.bed = bed;
    this.kind = kind;
    this.spot = { x, y };
    this.sprite = kit.stage.add(art, { parent, x: bed.x + x, y, rot });
    this.lids = this.sprite.find('.lids');
    this.pupils = this.sprite.find('.pupils');
    this.right = [...this.lids.querySelectorAll('circle')].filter(c => Number(c.getAttribute('cx')) > 0);
    this.set(0);
  }

  // Where to touch it, in stage units.
  get at() { return this.bed.point(this.spot.x, -this.spot.y); }

  // Both lids are one squash of the pair: 0 shut, 1 wide open.
  set(k) {
    this.k = k;
    this.lids.setAttribute('transform', `scale(1 ${Math.max(0.001, k).toFixed(3)})`);
  }

  to(k, ms, ease = 'linear') {
    const from = this.k;
    return this.kit.tween(ms, q => this.set(from + (k - from) * q), ease);
  }

  open(ms = 90) { return this.to(1, ms, 'back'); }
  shut(ms = 50) { return this.to(0, ms); }

  async blink() {
    await this.to(0.08, 55);
    await this.kit.wait(60);
    await this.to(1, 80);
  }

  async droop() {
    await this.to(0.45, 200);
    await this.kit.wait(100);
    await this.shut(200);
  }

  look(x, y) {
    return this.kit.tween(200, k => this.pupils.setAttribute('transform', `translate(${(x * 9 * k).toFixed(1)} ${(y * 9 * k).toFixed(1)})`));
  }

  async wink(ms) {
    const sizes = this.right.map(c => c.getAttribute('r'));
    this.right.forEach(c => c.setAttribute('r', 0));
    await this.kit.wait(ms);
    this.right.forEach((c, i) => c.setAttribute('r', sizes[i]));
  }
}
