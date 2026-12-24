// Anything goes: four pegs that never run empty, the big coat, and a tower that wears a saucepan on its foot.
import { LINES } from './lines.js';
import { rail } from './art-finale.js';
import { centred, hanging, scaleOf } from './wardrobe.js';

const ROOM = { head: 3, left: 1, right: 1, feet: 2 };

export class Rack {
  // finale: the running finale; stock: pieces in the order in which they come out; coat: the big one.
  constructor(finale, { stock, coat }) {
    Object.assign(this, { finale, game: finale.game, kit: finale.game.kit, stock, coat, pegs: [], worn: [], used: 0, coatOn: false });
    this.dressed = new Promise(resolve => { this.finish = resolve; });
  }

  get others() { return this.worn.length; }

  async rollIn() {
    const { kit, kit: { stage } } = this;
    this.shift = stage.view.w + 60;
    this.rail = stage.add('', { layer: 'front' });
    this.rail.el.setAttribute('pointer-events', 'none');
    this.draw();
    const items = [0, 1, 2, 3].map(i => this.fill(i, false));
    this.coatItem = this.hangCoat();
    this.all = [this.rail, ...items.map(i => i.sprite), this.coatItem.sprite];
    const homes = this.all.map(s => s.x);
    this.all.forEach(s => s.set({ x: s.x + this.shift }));
    kit.sfx('slide', { pitch: 0.5 });
    [0, 1, 2, 3].forEach(i => kit.after(150 + i * 140, () => this.dropButton(i)));
    await kit.tween(700, k => this.all.forEach((s, i) => { if (!s.dragging && !s.removed) s.set({ x: homes[i] + this.shift * (1 - k) }); }), 'back');
    [...items, this.coatItem].forEach(i => { i.ctl.enabled = true; i.ready = true; });
    this.layout(); // the screen may have been turned meanwhile
    this.all.forEach(s => s.wiggle?.());
    kit.sfx('thud', { vol: 0.5, pitch: 1.3 });
    this.nag = kit.every(1800, () => { if (!this.coatOn && this.others >= 2 && !this.coatItem.sprite.dragging) this.coatItem.sprite.wiggle(); });
  }

  dropButton(i) {
    const { kit, game: { sounds } } = this;
    const all = this.coatItem.sprite.findAll('.buttons > g');
    this.coatItem.sprite.find('.buttons').setAttribute('opacity', 1);
    all.forEach((g, j) => { if (j > i) g.setAttribute('visibility', 'hidden'); });
    all[i].setAttribute('visibility', 'visible');
    sounds.ping(i);
    kit.sfx('click');
  }

  draw() {
    const { kit, game: { place } } = this;
    this.rail.art(rail({ pegs: place('railPegs'), coat: place('bigCoat'), portrait: kit.stage.portrait }));
  }

  drag(item, sprite, home, hit) {
    const { kit, game: { place, tower } } = this;
    return kit.drag(sprite, {
      hit: hit / sprite.scale, home, lift: 1.15,
      targets: () => (item.ready ? place('zones') : []),
      onGrab: () => { this.finale.touched(); this.string(item, false); tower.pigs.pickle.face('startled', 500); },
      onDrop: zone => {
        if (kit.near(sprite, item.home(), 60)) return false;
        item.taken = true;
        this.put(item, zone);
        return true;
      },
      onEnd: () => kit.after(400, () => { if (!item.taken && !sprite.dragging) this.string(item, true); }),
    });
  }

  string(item, shown) { item.sprite.find('.hanger')?.setAttribute('visibility', shown ? 'visible' : 'hidden'); }

  hangCoat() {
    const { kit, game: { place } } = this;
    const item = { piece: this.coat, home: () => place('bigCoat') };
    const { x, y, scale } = item.home();
    item.sprite = kit.stage.add(centred(this.coat), { x, y, scale, layer: 'front' });
    item.ctl = this.drag(item, item.sprite, { x, y }, 95);
    item.ctl.enabled = false;
    return item;
  }

  fill(i, drop = true) {
    const { kit, game: { place } } = this;
    const piece = this.stock.shift();
    const item = { piece, i, home: () => place('railPegs')[i], ready: false };
    const { x, y } = item.home(), size = scaleOf(piece, 'peg');
    item.size = size;
    item.sprite = kit.stage.add(hanging(piece), { x, y: drop ? y - 50 : y, scale: drop ? 0 : size, layer: 'front' });
    item.sprite.scale = size;
    item.ctl = this.drag(item, item.sprite, { x, y }, 78);
    item.ctl.enabled = false;
    this.pegs[i] = item;
    if (drop) {
      item.sprite.set({ scale: 0 });
      item.sprite.to({ scale: size }, 220, 'back');
      item.sprite.to({ y }, 240, 'bounce').then(() => { item.ready = item.ctl.enabled = true; });
      kit.sfx('tap', { pitch: 0.9 + i * 0.1 });
    }
    return item;
  }

  // Things are worn where they are dropped.
  async put(item, { zone }) {
    const { kit, game: { tower }, finale } = this;
    const from = { x: item.sprite.x, y: item.sprite.y };
    item.sprite.remove();
    if (item === this.coatItem) {
      this.coatOn = true;
      tower.wear(this.coat, { from, buttons: [1, 1, 1, 1] }).then(() => this.ready());
      return;
    }
    kit.after(500, () => { if (finale.step === 'dress') this.fill(item.i); });
    const place = this.placeFor(zone);
    const full = this.worn.filter(w => w.place === place);
    if (full.length >= ROOM[place] || (place === 'feet' && (item.piece.slot === 'boots' || full.some(w => w.piece.slot === 'boots')))) {
      (place === 'feet' ? full : full.slice(0, 1)).forEach(w => this.back(w));
    }
    const w = { piece: item.piece, place };
    this.worn.push(w);
    w.on = tower.puts(item.piece, place, from, this.worn.filter(o => o.place === place).indexOf(w));
    kit.sfx('drop');
    if (this.others === 2 && !this.coatOn) this.coatItem.sprite.wiggle();
    await kit.wait(260);
    tower.react(w.on);
    this.ready();
  }

  // The middle and the belly go to the emptier hand.
  placeFor(zone) {
    if (zone !== 'hands') return zone;
    const busy = side => this.worn.some(w => w.place === side);
    return !busy('left') ? 'left' : !busy('right') ? 'right' : this.kit.pick(['left', 'right']);
  }

  // Too many: the oldest hops back behind the rail and comes round again.
  back(w) {
    const { kit, game: { tower, place, shop } } = this;
    this.worn = this.worn.filter(o => o !== w);
    this.stock.push(w.piece);
    const at = tower.letGo(w.on);
    const s = kit.stage.add(centred(w.piece), { ...at, scale: 0.6, layer: 'front' });
    s.to({ scale: 0.2 }, 500, 'in');
    shop.fly(s, { x: place('bigCoat').x, y: place('bigCoat').y + 220 }, 520, 160, 1).then(() => s.remove());
  }

  // Coat and two other things: now the buttons bounce.
  ready() {
    const { game, game: { tower }, finale } = this;
    if (!this.coatOn || this.others < 2 || this.buttoning) return;
    this.buttoning = true;
    tower.bouncing = true;
    game.instruct(LINES.finale.buttons, () => finale.step === 'dress');
  }

  // A poke on the front of the coat does up a button; everything else toots, puffs and stomps.
  poke(pt) {
    const { game: { place, tower } } = this;
    const { x0, x1, y0, y1 } = place('coatFront');
    if (this.buttoning && pt.x > x0 && pt.x < x1 && pt.y > y0 && pt.y < y1) {
      if (tower.buttonUp() === 0) this.close();
      return true;
    }
    const [x, y] = tower.toLocal(pt);
    const near = this.worn.map(w => ({ w, d: Math.hypot(w.on.at.x - x, w.on.at.y - 30 - y) })).sort((a, b) => a.d - b.d)[0];
    if (!near || near.d > 150) return false;
    tower.react(near.w.on);
    return true;
  }

  close() {
    const { kit, game: { tower, queue } } = this;
    this.finale.step = 'shut';
    this.nag();
    tower.bouncing = false;
    this.pegs.forEach(p => { p.ctl.enabled = false; });
    // The rail rolls away, so everybody can see how tall they are.
    const all = [this.rail, ...this.pegs.map(p => p.sprite)].filter(s => !s.removed);
    all.forEach(s => s.to({ x: s.x + kit.stage.view.w }, 900, 'in').then(() => s.remove()));
    kit.after(700, () => queue.sendTo(queue.frog, 'frogAtLast', 0, 800));
    this.gone = true;
    this.finish();
  }

  move() {
    const { game: { place } } = this;
    if (this.buttoning) { const c = place('coatFront'); return { tap: { x: (c.x0 + c.x1) / 2, y: (c.y0 + c.y1) / 2 + 60 } }; }
    const zones = place('zones');
    const peg = this.pegs.find(p => p.ready && !p.taken && !p.sprite.dragging);
    if (this.others < 2) return peg ? { drag: [peg.sprite, zones.find(z => z.zone === (this.others ? 'feet' : 'head'))] } : null;
    if (this.coatOn || !this.coatItem.ready || this.coatItem.sprite.dragging) return null;
    return { drag: [this.coatItem.sprite, zones[4]] };
  }

  layout() {
    if (this.gone) return;
    this.draw();
    this.rail.set({ x: 0 });
    [...this.pegs, this.coatItem].forEach(item => {
      if (item.taken || item.sprite.removed) return;
      const { x, y, scale } = item.home();
      item.ctl.home = { x, y };
      if (!item.sprite.dragging) item.sprite.set({ x, y, scale: scale || item.size });
    });
  }
}
