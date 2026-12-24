// The clothes on their pegs. Each one is a sprite that can be dragged; what a drop means is decided elsewhere.
import { hanging, scaleOf } from './wardrobe.js';

const HIT = [82, 78];
const NOT_A_DROP = 60; // let go this close to its own peg, a piece just goes home

export class Pegs {
  // hooks: { targets(item), onDrop(item, target), onGrab(item), onMove(item, pt, over) }
  constructor(kit, place, hooks) {
    Object.assign(this, { kit, place, hooks, items: [] });
  }

  spot(i) { return this.place(this.items.length > 3 ? 'pegs6' : 'pegs3')[i]; }

  // Held upright there are two rows close together, so the long coats hang a little smaller.
  sizeOf(piece) { return scaleOf(piece, 'peg') * (piece.slot === 'coat' && this.kit.stage.portrait ? 0.88 : 1); }

  hang(pieces, gap) {
    this.clear();
    this.items = pieces.map((piece, i) => ({ piece, i, state: 'coming' }));
    return Promise.all(this.items.map(item => this.drop(item, item.i * gap)));
  }

  async drop(item, delay) {
    const { kit } = this;
    const { x, y } = this.spot(item.i);
    item.size = this.sizeOf(item.piece);
    item.sprite = kit.stage.add(hanging(item.piece), { x, y: y - 60, scale: 0, layer: 'front' });
    item.ctl = kit.drag(item.sprite, {
      hit: HIT[kit.stage.portrait ? 1 : 0] / item.size, home: { x, y }, lift: 1.22,
      targets: () => (item.state === 'held' ? this.hooks.targets(item) : []),
      onGrab: () => { item.state = 'held'; this.string(item, false); this.hooks.onGrab(item); },
      onMove: (pt, over) => this.hooks.onMove(item, pt, over),
      onDrop: target => this.letGo(item, target),
      onEnd: () => this.released(item),
    });
    item.ctl.enabled = false;
    await kit.wait(delay);
    if (item.sprite.removed) return;
    item.sprite.to({ scale: item.size }, 240, 'back');
    kit.sfx('tap', { pitch: 0.8 + item.i * 0.08, vol: 0.6 });
    await item.sprite.to({ y }, 260, 'bounce');
    if (item.state !== 'coming') return;
    item.ctl.enabled = true;
    item.state = 'peg';
    this.layoutItem(item); // the screen may have been turned meanwhile
  }

  letGo(item, target) {
    const home = this.spot(item.i);
    if (this.kit.near(item.sprite, home, NOT_A_DROP)) return false;
    item.state = 'worn';
    this.hooks.onDrop(item, target);
    return true;
  }

  // The finger is gone, whatever comes next: a drop, a glide home, or nothing at all after a mere tap.
  released(item) {
    item.state = 'peg';
    this.kit.after(300, () => { if (item.state === 'peg') this.string(item, true); });
    this.hooks.onRelease?.(item);
  }

  // Off the peg there is no hanger and no string.
  string(item, shown) { item.sprite.find('.hanger')?.setAttribute('visibility', shown ? 'visible' : 'hidden'); }

  hide(item) { item.sprite.el.setAttribute('visibility', 'hidden'); }
  reveal(item, at) {
    item.sprite.el.setAttribute('visibility', 'visible');
    if (at) item.sprite.set(at);
  }

  // Back to its own peg, ready to be taken again.
  async sendHome(item, ms = 380) {
    if (item.sprite.removed) return;
    this.reveal(item);
    item.state = 'peg';
    item.ctl.enabled = true;
    item.sprite.to({ scale: item.size * (item.shy ? 0.85 : 1), rot: 0 }, ms);
    const { x, y } = (item.ctl.home = this.spot(item.i));
    await item.sprite.hop(x, y, ms, 90);
    if (item.state === 'peg') this.string(item, true);
    this.layoutItem(item);
  }

  layoutItem(item) {
    const home = this.spot(item.i);
    if (!item.ctl) return;
    item.ctl.home = { ...home };
    item.size = this.sizeOf(item.piece);
    if (item.state === 'peg' && !item.sprite.dragging) item.sprite.set({ ...home, scale: item.size * (item.shy ? 0.85 : 1) });
  }
  layout() { this.items.forEach(item => this.layoutItem(item)); }

  hop(item) {
    if (item?.state !== 'peg' || item.sprite.dragging) return;
    item.sprite.nod();
    item.sprite.pop();
  }

  // Leftovers ride up with the shutter and vanish under the awning.
  rollUp(distance, top, ms) {
    this.items.filter(i => i.state === 'peg').forEach(item => {
      item.state = 'gone';
      item.ctl.off();
      const from = item.sprite.y;
      this.kit.tween(ms, k => {
        const y = from - distance * k;
        item.sprite.set({ y, opacity: Math.max(0, Math.min(1, (y - top) / 70)) });
      }, 'inOut').then(() => item.sprite.remove());
    });
  }

  clear() {
    this.items.forEach(i => i.sprite?.remove());
    this.items = [];
  }
}
