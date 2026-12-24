// The neighbours who queue up: the mole, the frog and the Mayor, who is not quite what a Mayor should be.
import { at } from './art-base.js';
import {
  mole, frog, frogFinger, CROWD_EYES, CROWD_MOUTHS, MAYOR_BUTTONS, mayorBack, mayorFlap, mayorSeam, mayorChain, mayorScarf, mayorGlasses, mayorArm, mayorThread, GRABBERS,
} from './art-people.js';
import { button } from './art-coat.js';
import { hat } from './art-clothes.js';

const ART = { mole, frog };
// Paws, and the top of the head, from the feet up.
const HOLD = { mole: { x: 0, y: -58, scale: 0.8 }, frog: { x: 0, y: -34, scale: 0.68 }, mayor: { x: 14, y: -88, scale: 0.92 } };
const HEAD_TOP = { mole: -196, frog: -132 };
const VOICE = { mole: 0.7, frog: 1.5 };

class Neighbour {
  constructor(kit, queue, kind) {
    Object.assign(this, { kit, queue, kind, place: 2, goods: [] });
    this.sprite = kit.stage.add(this.artwork(), { parent: queue.root });
    this.sprite.breathe(0.018, 2600 + kit.rand(-300, 300));
    kit.tap(this.sprite, () => { this.poked(); });
  }

  artwork() { return ART[this.kind](); }

  face(eyes, mouth = 'shut', ms = 0) {
    this.sprite.find('.eyes').innerHTML = CROWD_EYES[this.kind][eyes]();
    this.sprite.find('.mouth').innerHTML = CROWD_MOUTHS[this.kind][mouth]();
    this.unface?.();
    this.unface = ms ? this.kit.after(ms, () => this.face(...(this.rest || ['open']))) : null;
  }

  poked() {
    const { kit, sprite, kind } = this;
    if (this.onPoke?.()) return;
    sprite.squash();
    if (kind === 'mole') {
      kit.sfx('squeak', { pitch: 0.6 });
      this.slipGlasses();
    } else {
      kit.sfx('giggle', { pitch: 1.4 });
      this.secret();
    }
  }

  async slipGlasses() {
    const g = this.sprite.find('.glasses');
    const slide = (a, b, ms, ease) => this.kit.tween(ms, k => g.setAttribute('transform', `translate(0 ${(a + (b - a) * k).toFixed(1)})`), ease);
    await slide(0, 24, 180, 'bounce');
    await this.kit.wait(350);
    await slide(24, 0, 220, 'back');
  }

  // A finger on the lips: only you and I know.
  secret(ms = 1100) {
    const finger = this.sprite.find('.finger');
    finger.innerHTML = frogFinger();
    this.face('happy', 'oh', ms);
    this.kit.after(ms, () => { finger.innerHTML = ''; });
  }

  set({ x, y }) { this.sprite.set({ x, y }); }

  hold(markup, { rot = 0 } = {}) {
    const g = this.kit.stage.add(markup, { ...HOLD[this.kind], rot, parent: this.sprite });
    this.goods.push(g);
    g.pop();
    return g;
  }

  wearOnHead(markup) {
    const g = this.kit.stage.add(markup, { x: 0, y: HEAD_TOP[this.kind], parent: this.sprite });
    this.goods.push(g);
    g.squash();
    g.sway(5, 1500);
  }

  tidyUp() {
    this.goods.forEach(g => g.to({ scale: 0 }, 250).then(() => g.remove()));
    this.goods = [];
  }

  async walkTo({ x, y }, ms) {
    const from = this.sprite.x;
    if (Math.abs(from - x) < 3) return this.sprite.set({ x, y });
    const steps = Math.max(2, Math.round(Math.abs(from - x) / 55));
    await this.kit.tween(ms, k => {
      const s = Math.sin(k * steps * Math.PI);
      this.sprite.set({ x: from + (x - from) * k, y: y - Math.abs(s) * 13, rot: s * (this.kind === 'mayor' ? 2 : 5) });
    }, 'inOut');
    this.sprite.set({ rot: 0 });
    this.queue.settle(this);
  }

  laugh(ms = 1200) {
    this.sprite.hop(this.sprite.x, this.sprite.y, 260, 34).then(() => this.queue.settle(this));
    this.face('happy', 'open', ms);
    this.kit.sfx('giggle', { pitch: VOICE[this.kind] });
  }
}

// Stiff, silent, and never without hat, scarf and dark glasses. Loose threads where four buttons should be.
class Mayor extends Neighbour {
  constructor(kit, queue, inside, sounds) {
    super(kit, queue, 'mayor');
    Object.assign(this, { inside, sounds, clipped: 0 });
    const { stage } = kit;
    this.arms = [-1, 1].map(side => {
      const holder = stage.add('', { x: side * 58, y: -100, parent: this.sprite });
      const arm = stage.add(at(0, 0, mayorArm(), `scale(${-side * -1} 1)`), { parent: holder });
      arm.side = side;
      return arm;
    });
    this.hat = stage.add(hat('mayor'), { x: 0, y: -178, parent: this.sprite });
  }

  artwork() {
    return `${mayorBack()}<g class="inside"></g><g class="flap-l">${mayorFlap(-1)}</g><g class="flap-r">${mayorFlap(1)}</g><g class="front">${mayorSeam()}${mayorChain()}</g>
      <g class="threads">${MAYOR_BUTTONS.map(y => at(0, y, `<g class="slot">${mayorThread()}</g>`)).join('')}</g><g class="scarf">${mayorScarf()}</g><g class="glasses">${mayorGlasses()}</g>`;
  }

  face() {}

  // Tummy covered with both gloves: nothing to see here.
  poked() {
    if (this.onPoke?.()) return;
    this.cover();
    this.sprite.wiggle();
    this.clue();
  }

  clue(up = 1.9) { this.sounds.little(this.inside, up); }

  cover(ms = 900) {
    this.arms.forEach(a => a.to({ rot: a.side * 52 }, 160, 'back'));
    this.kit.after(ms, () => this.armsDown());
  }
  holdOut() { this.arms[1].to({ rot: -84 }, 220, 'back'); }
  armsDown() { this.arms.forEach(a => a.to({ rot: 0 }, 320, 'back')); }
  glance() { return this.kit.tween(560, k => this.sprite.find('.glasses').setAttribute('transform', `translate(${(Math.sin(k * Math.PI * 2) * -9).toFixed(1)} 0)`), 'linear'); }

  gloveSpot() { const { x, y } = this.sprite; const s = this.queue.scale; return { x: this.queue.root.x + (x + 58 + 62) * s, y: this.queue.root.y + (y - 112) * s }; }

  // The button goes onto the Mayor's own coat. Now why would a Mayor need that?
  clip() {
    const slot = this.sprite.findAll('.slot')[this.clipped++];
    if (slot) slot.innerHTML = button(14);
    this.sprite.pop();
    this.sounds.clack('C4');
  }

  // The bun does not go to the mouth. It slides in between two buttons.
  async tuckIn(goods) {
    const { kit } = this;
    this.cover(700);
    await goods.to({ x: 0, y: -52, scale: 0.55 }, 260);
    await goods.to({ scale: 0 }, 160);
    this.goods = this.goods.filter(g => g !== goods);
    goods.remove();
    for (let i = 0; i < 4; i++) {
      kit.sfx('munch', { pitch: 1.6 + i * 0.12, vol: 0.45 });
      this.sprite.squash();
      await kit.wait(130);
    }
  }

  // Something small in the coat pulls the lettuce in.
  async snatch(goods) {
    const { kit } = this;
    const grab = kit.stage.add(GRABBERS[this.inside](), { x: 0, y: -60, scale: 0, parent: this.sprite });
    await grab.to({ scale: 1.15 }, 180, 'back');
    this.clue();
    await Promise.all([grab.to({ x: goods.x, y: goods.y + 20 }, 140)]);
    grab.to({ x: 0, y: -52, scale: 0 }, 260, 'in');
    await goods.to({ x: 0, y: -52, scale: 0 }, 280, 'in');
    this.goods = this.goods.filter(g => g !== goods);
    goods.remove();
    grab.remove();
    this.sprite.squash();
    kit.sfx('munch', { pitch: 1.7, vol: 0.5 });
  }

  laugh() {}
}

export class Queue {
  constructor(kit, place, inside, sounds) {
    Object.assign(this, { kit, place, scale: 1 });
    this.root = kit.stage.add('', { layer: 'back' });
    this.mayor = new Mayor(kit, this, inside, sounds);
    this.mole = new Neighbour(kit, this, 'mole');
    this.frog = new Neighbour(kit, this, 'frog');
    this.order = [];
    this.all = [this.mole, this.frog, this.mayor];
    this.all.forEach(n => { n.off = true; });
  }

  spot(i) { const p = this.place('queue')[i]; return { x: p.x / this.scale, y: p.y / this.scale }; }
  // Beyond the edge of the screen, however wide it is.
  get away() { return { x: Math.min(-320, this.kit.stage.view.x - 120) / this.scale, y: this.spot(0).y }; }

  layout() {
    this.scale = this.place('queueScale');
    this.root.set({ scale: this.scale });
    this.all.forEach(n => this.settle(n));
  }

  // Where somebody belongs. Called after every walk and hop too: the screen may have been turned on the way.
  settle(n) { n.set(n.off ? this.away : n.post ? this.postOf(n) : this.spot(n.place)); }

  // Somewhere outside the queue, given as the name of a layout entry and an index: the bandstand, or beside the tower.
  postOf({ post: [name, i] }) { const p = this.place(name)[i]; return { x: p.x / this.scale, y: p.y / this.scale }; }
  async sendTo(n, name, i, ms = 550) {
    n.post = [name, i];
    const { x, y } = this.postOf(n);
    await n.sprite.hop(x, y, ms, 150);
    this.settle(n);
  }

  stand(n, place) { Object.assign(n, { place, off: false }); n.set(this.spot(place)); }

  // Everybody goes to the place they have in the queue; whoever was missing trots in.
  line(order, ms = 800, firstPlace = 0) {
    this.order = order;
    return Promise.all(order.map((n, i) => {
      if (n.off) n.set(this.away);
      Object.assign(n, { place: i + firstPlace, off: false });
      return n.walkTo(this.spot(n.place), ms);
    }));
  }

  // Served: a happy hop behind the others to the end of the queue. Everybody else moves up.
  async served() {
    const [n, ...rest] = this.order;
    this.order = [...rest, n];
    n.place = this.order.length - 1;
    n.sprite.back();
    rest.forEach((r, i) => { r.place = i; this.kit.after(120, () => r.walkTo(this.spot(i), 460)); });
    const to = this.spot(n.place);
    await n.sprite.hop(to.x, to.y, 480, 110);
    this.settle(n);
  }

  handsOf(n) {
    const h = HOLD[n.kind];
    return { x: this.root.x + (n.sprite.x + h.x) * this.scale, y: this.root.y + (n.sprite.y + h.y) * this.scale };
  }
  topOf(n) { return { x: n.sprite.x * this.scale, y: (n.sprite.y + (HEAD_TOP[n.kind] || -170)) * this.scale }; }

  everyone(fn) { this.all.filter(n => !n.off).forEach(fn); }
}
