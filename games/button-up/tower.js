// The tower: three guinea pigs on each other's heads and whatever they are wearing.
// Tower units: 0,0 is on the ground in the middle, up is negative.
import { moustache, pig, PIGS } from './art-pigs.js';
import { tiny } from './art-people.js';
import { swimRingFront } from './art-clothes.js';
import { softShadow, oval } from './art-base.js';
import { Spring, pose, addGroup, clamp } from './rig.js';
import { Body, Pig, REST } from './pig.js';
import { Coat } from './coat.js';
import { centred, drawing } from './wardrobe.js';

const BOOT_LIFT = 40;
const TUNE = ['C5', 'E5', 'G5', 'C6'];
const LAYERS = ['lining', 'tinies', 'nutmeg', 'hats', 'nutmeg-arms', 'ring', 'pickle', 'pickle-arms', 'crumb', 'crumb-arms', 'feet', 'cloth', 'boots', 'ring-front', 'sleeves', 'buttons', 'held'];
// Where headgear sits, measured from the middle of the head.
const HEAD = { snorkel: [0, -10], saucepan: [-4, -48], other: [0, -52] };

// Something worn or held: it swings around an anchor on three springs.
class Worn {
  constructor(piece, el, anchor, from = [0, -240]) {
    Object.assign(this, { piece, el, anchor });
    this.x = new Spring(from[0], 4, 0.45);
    this.y = new Spring(from[1], 4, 0.36);
    this.rot = new Spring(from[0] * -0.1, 2.6, 0.22);
    this.size = new Spring(1, 5, 0.3);
    this.x.target = this.y.target = this.rot.target = 0;
  }

  step(s) { [this.x, this.y, this.rot, this.size].forEach(v => v.step(s)); }

  draw() {
    const a = this.anchor();
    this.at = { x: a.x + this.x.value, y: a.y + this.y.value };
    pose(this.el, this.at.x, this.at.y, a.rot + this.rot.value, this.size.value * (a.scale || 1));
  }
}

export class Tower {
  constructor(kit, sounds) {
    this.kit = kit;
    this.sounds = sounds;
    this.sprite = kit.stage.add(`<g fill="transparent"><rect x="-190" y="-450" width="380" height="462"/><rect class="reach" x="-120" y="-620" width="240" height="172"/></g>` +
      softShadow(168, 24, 6) + LAYERS.map(name => `<g class="${name}">${PIGS[name] ? pig(name) : ''}</g>`).join(''));
    this.layer = Object.fromEntries(LAYERS.map(name => [name, this.sprite.find(`.${name}`)]));
    const parts = who => ({ el: this.layer[who], arms: this.layer[`${who}-arms`], feet: this.layer.feet });
    const crumb = new Pig('crumb', parts('crumb'), 88, kit);
    const pickle = new Pig('pickle', parts('pickle'), 154, kit);
    const nutmeg = new Pig('nutmeg', parts('nutmeg'), 142, kit);
    this.pigs = { crumb, pickle, nutmeg };
    this.stack = [crumb, pickle, nutmeg];
    this.moustache = addGroup(nutmeg.el, moustache());
    this.hay = { x: new Spring(0, 5, 0.25), rot: new Spring(0, 4, 0.18), y: 38 };
    this.lift = new Spring(0, 3, 0.3);
    this.lurch = new Spring(0, 2.4, 0.25); // the whole tower, sideways
    this.slide = 0;
    this.worn = { hat: [], coat: [], boots: [] };
    this.hats = [];
    this.held = [];
    this.spot = { x: 0, y: 0, scale: 1 };
    this.now = 0;
    kit.frame((dt, t) => this.frame(dt, t));
  }

  // --- where things are ---
  place(spot) {
    this.spot = { ...this.spot, ...spot };
    this.sprite.set(this.spot);
  }
  toStage(x, y) { const { sprite: s } = this; return { x: s.x + x * s.scale, y: s.y + y * s.scale }; }
  toLocal(pt) { const { sprite: s } = this; return [(pt.x - s.x) / s.scale, (pt.y - s.y) / s.scale]; }
  get top() { return this.stack[this.stack.length - 1]; }

  // Sideways offset of the tower at a height, for the coat. Heights are those of a tower in boots.
  lean(y) {
    let h = 0, x = 0;
    for (const b of this.stack) {
      const up = h - b.rise - (b === this.stack[0] ? BOOT_LIFT : 0);
      if (y >= up) return x + ((b.x - x) * (h - y)) / (h - up);
      h = up;
      x = b.x;
    }
    return x;
  }

  handSpot(side) {
    const { pickle } = this.pigs;
    return pickle.hand(pickle.arms[side < 0 ? 0 : 1]);
  }
  handOnStage(side) { const h = this.handSpot(side); return this.toStage(h.x, h.y); }

  // --- every frame ---
  frame(dt, t) {
    this.now = t;
    for (let left = Math.min(dt, 200); left > 0; left -= 10) this.step(Math.min(left, 10) / 1000);
    this.render(t);
  }

  step(s) {
    let below = 0;
    for (const b of this.stack) {
      b.step(s, below);
      below = b.sway.value;
    }
    [this.lift, this.lurch, this.hay.x, this.hay.rot].forEach(v => v.step(s));
    [...this.hats, ...this.held, this.ring, this.boots].forEach(w => w?.step(s));
    this.coat?.step(s);
  }

  render(t) {
    const { pigs, coat, stack } = this;
    const { walking } = this;
    let floor = -this.lift.value - (walking ? Math.abs(Math.sin(t / 95)) * 13 : 0), below = null;
    stack.forEach((b, i) => {
      b.stackOn(floor, below, Math.sin(t / 420 - i * 0.7) * 0.014);
      floor = b.y;
      below = b.squashed;
    });
    this.sprite.set({ x: this.spot.x + this.lurch.value + this.slide, rot: walking ? Math.sin(t / 95) * 2.6 : 0 });
    const bare = !coat;
    [pigs.crumb, pigs.pickle].forEach(p => { p.slim.target = coat?.shut ? 0.88 : 1; });
    pigs.nutmeg.drawArms(!bare && coat.shut);
    pigs.pickle.drawArms(!bare);
    pigs.crumb.drawArms(!bare && coat.shut);
    pigs.nutmeg.drawFeet(bare);
    pigs.pickle.drawFeet(bare);
    pigs.crumb.drawFeet(!this.boots);
    const twitch = Math.sin(t / 60) * Math.max(0, Math.sin(t / 900)) ** 12;
    pose(this.moustache, this.hay.x.value, this.hay.y, this.hay.rot.value + twitch * 5);
    [...this.hats, ...this.held, this.ring, this.boots].forEach(w => w?.draw());
    if (this.ring) this.layer['ring-front'].setAttribute('transform', this.ring.el.getAttribute('transform'));
    if (coat) {
      const rest = stack.slice(0, 3).reduce((sum, b) => sum + b.rise, 0);
      coat.render(t, {
        lean: y => this.lean(y), hands: [this.handSpot(-1), this.handSpot(1)], bouncing: this.bouncing,
        stretch: clamp((-pigs.nutmeg.y - this.lift.value) / rest, 0.75, 1.3), down: BOOT_LIFT - this.lift.value,
      });
    }
  }

  // --- putting things on ---
  onHead(piece, level = 0) {
    const [ox, oy] = HEAD[piece.kind] || HEAD.other;
    return () => {
      const b = this.top, small = b.little, up = (small ? oy * 0.62 : oy) - level;
      const a = (b.angle * Math.PI) / 180, y = up * (1 - b.squashed);
      return { x: b.x + ox * Math.cos(a) - y * Math.sin(a), y: b.y + ox * Math.sin(a) + y * Math.cos(a), rot: b.angle, scale: small ? 0.84 : 1 };
    };
  }

  // Puts a piece on with its landing gag and resolves when the gag is over. `from`: where the finger let go.
  async wear(piece, { from, buttons } = {}) {
    this.worn[piece.slot].push(piece);
    const start = from ? this.toLocal(from) : null;
    const landing = piece.slot === 'hat' ? this.wearHat(piece, start) : piece.kind === 'ring' ? this.wearRing(piece) : piece.slot === 'coat' ? this.wearCoat(piece, buttons) : this.wearBoots(piece);
    this.redraw();
    return landing;
  }

  // New artwork has no place until it has been drawn once; without this it would flash up at 0,0.
  redraw() { this.render(this.now); }

  async wearHat(piece, start) {
    const { kit, pigs: { nutmeg } } = this;
    const anchor = this.onHead(piece, this.hats.length * 66);
    const at = anchor();
    const hat = new Worn(piece, addGroup(this.layer.hats, drawing(piece)), anchor, start ? [start[0] - at.x, clamp(start[1] - at.y, -320, -60)] : undefined);
    this.hats.push(hat);
    kit.sfx('whoosh', { vol: 0.5 });
    const blind = piece.kind === 'snorkel' ? 0 : 44;
    hat.y.target = blind;
    await kit.wait(190);
    nutmeg.squash.kick(3.4);
    nutmeg.face('mmf');
    kit.sfx('drop', { pitch: 0.9 });
    if (blind) {
      this.fumble(420);
      await kit.wait(440);
      hat.y.target = 0;
      hat.y.kick(-620);
      hat.rot.kick(kit.pick([-190, 190]));
      nutmeg.squash.kick(-3);
      kit.sfx('boing', { pitch: 1.4, vol: 0.7 });
    } else await kit.wait(160);
    nutmeg.rest();
    nutmeg.face('giggle', 800);
    await this.react(hat);
  }

  // Nutmeg feels about blindly with both paws.
  async fumble(ms) {
    const { nutmeg } = this.pigs;
    for (let i = 0; i < ms / 105; i++) {
      nutmeg.reach(50 + (i % 2) * 26, -34, i % 2 ? 1 : -1);
      nutmeg.reach(72, -6, i % 2 ? -1 : 1);
      await this.kit.wait(105);
    }
  }

  async wearRing(piece) {
    const { kit, pigs: { pickle } } = this;
    const anchor = () => ({ x: pickle.x, y: pickle.y + 34, rot: pickle.angle });
    this.ring = new Worn(piece, addGroup(this.layer.ring, drawing(piece)), anchor, [0, -330]);
    this.ring.y.tune(1.7, 0.5);
    this.layer['ring-front'].innerHTML = swimRingFront();
    for (const [i, p] of [this.pigs.nutmeg, pickle, this.pigs.crumb].entries()) {
      await kit.wait(130);
      p.squash.kick(-3);
      p.face('startled', 500);
      kit.sfx('pop', { pitch: 1.3 - i * 0.2 });
    }
    await this.hula();
  }

  async hula() {
    const { kit, ring, pigs: { pickle } } = this;
    pickle.face('giggle', 900);
    for (let i = 0; i < 6 && this.ring; i++) {
      const s = i % 2 ? 1 : -1;
      ring.rot.kick(s * 260);
      ring.x.kick(s * 380);
      pickle.sway.kick(-s * 170);
      kit.sfx('squeak', { pitch: 0.7 + i * 0.07, vol: 0.5 });
      await kit.wait(130);
    }
  }

  async wearCoat(piece, buttons = [0, 0, 0, 0]) {
    const { kit, sounds, pigs: { nutmeg, pickle, crumb } } = this;
    const coat = this.showCoat(piece, buttons);
    const { shoulder, rest } = coat.spec;
    const fromPickle = y => y + BOOT_LIFT + crumb.rise + pickle.rise;
    pickle.arms.forEach(a => { a.x.jump(a.side * shoulder.x); a.y.jump(fromPickle(shoulder.y)); });
    pickle.home = [rest.x, fromPickle(rest.y)];
    coat.rise.value = coat.rise.target = this.stack.length > 3 ? 160 : 190;
    this.hats.forEach(h => { h.y.target = -coat.rise.target - 40; h.y.kick(-900); });
    kit.sfx('whoosh', { pitch: 0.7 });
    await kit.wait(300);
    if (this.coat !== coat) return;
    kit.sfx('rustle');
    [crumb, pickle, nutmeg].forEach(p => p.squash.kick(2.2));
    coat.wriggle(3, 380);
    sounds.wheek(0.8, { vol: 0.12 });
    sounds.wheek(1.2, { vol: 0.12, delay: 140 });
    await kit.wait(140);
    for (const side of [-1, 1]) {
      pickle.rest(side);
      kit.sfx('pop', { pitch: side < 0 ? 1 : 1.2 });
      await kit.wait(100);
    }
    this.popOut(coat);
    await kit.wait(260);
  }

  // The head comes out of the collar and the coat opens like curtains.
  popOut(coat) {
    const { kit, pigs: { nutmeg } } = this;
    if (this.coat !== coat) return;
    coat.rise.target = 0;
    coat.wrapped = false;
    this.hats.forEach(h => { h.y.target = 0; });
    this.top.squash.kick(-5);
    nutmeg.face('giggle', 700);
    kit.sfx('pop', { pitch: 1.5 });
  }

  showCoat(piece, buttons) {
    this.coat?.remove();
    const { lining, cloth, sleeves, buttons: slot } = this.layer;
    this.coat = new Coat(this.kit, { lining, cloth, sleeves, buttons: slot }, piece, buttons);
    return this.coat;
  }

  async wearBoots(piece) {
    const { kit, sounds, pigs: { crumb } } = this;
    this.showBoots(piece);
    this.boots.y.jump(-150);
    this.boots.y.target = 0;
    crumb.squash.kick(-3);
    crumb.dip.kick(-520);
    this.lift.target = BOOT_LIFT;
    kit.sfx('whoosh', { vol: 0.4, pitch: 1.3 });
    await kit.wait(230);
    crumb.squash.kick(4);
    crumb.face('startled', 420);
    if (piece.kind === 'skates') return this.rollAway();
    await this.stomp();
    sounds.giggle(0.8);
    crumb.face('giggle', 700);
  }

  showBoots(piece) {
    const { crumb } = this.pigs;
    this.layer.boots.innerHTML = '';
    const el = addGroup(this.layer.boots, drawing(piece));
    this.boots = new Worn(piece, el, () => ({ x: crumb.x * 0.12, y: 2, rot: 0 }), [0, 0]);
    this.boots.feet = [...el.querySelectorAll('.foot')];
  }

  async stomp() {
    const { kit, boots } = this;
    const sound = { baker: ['click', 0.6], driver: ['thud', 1], short: ['splash', 1.6], long: ['splash', 1.1], band: ['click', 1.3], skates: ['shaker', 0.8] }[boots?.piece.kind];
    for (const i of [0, 1]) {
      const foot = boots?.feet[i];
      if (!foot) return;
      const flop = boots.piece.kind === 'long' ? 26 : 12;
      await kit.tween(110, k => pose(foot, 0, -34 * k, -flop * k), 'out');
      await kit.tween(90, k => pose(foot, 0, -34 * (1 - k), -flop * (1 - k * 0.6)), 'in');
      kit.tween(120, k => pose(foot, 0, 0, -flop * 0.4 * (1 - k)), 'bounce');
      kit.sfx(sound[0], { pitch: sound[1] * (1 + i * 0.12), vol: 0.8 });
      if (boots.piece.kind !== 'driver') kit.sfx('thud', { pitch: 1.5, vol: 0.35 });
      this.pigs.crumb.squash.kick(1.6);
      this.pigs.crumb.sway.kick(i ? 70 : -70);
    }
  }

  // "Wheeeeek!" Off one side of the screen and back in from the other.
  async rollAway(distance = 0) {
    const { kit, sounds, sprite } = this;
    const { view } = kit.stage;
    this.rolling = true;
    sounds.wheek(1, { long: 4 });
    sounds.wheek(1.4, { long: 4, delay: 60, vol: 0.14 });
    Object.values(this.pigs).forEach(p => p.face('startled', 1300));
    const spin = k => this.boots?.el.querySelectorAll('.wheel').forEach(w => w.setAttribute('transform', `rotate(${k})`));
    const lean = v => this.stack.forEach((b, i) => { b.sway.kick(v * (i + 1)); });
    if (distance) {
      for (const d of [distance, -distance, 0]) { lean(d * -1.4); const s = this.slide; await kit.tween(260, k => { this.slide = s + (d - s) * k; spin(this.slide * 3); }, 'inOut'); }
    } else {
      const out = view.x + view.w + 260 - sprite.x, back = view.x - 260 - sprite.x;
      lean(-130);
      await kit.tween(640, k => { this.slide = out * k; spin(this.slide * 2); }, 'in');
      lean(120);
      await kit.tween(720, k => { this.slide = back * (1 - k); spin(this.slide * 2); }, 'back');
    }
    this.slide = 0;
    this.rolling = false;
    kit.sfx('thud', { vol: 0.4, pitch: 1.4 });
  }

  // --- taking things off ---
  // Returns where the piece was, in stage units. Whatever was under it is there again.
  takeOff(piece) {
    const pile = this.worn[piece.slot];
    this.worn[piece.slot] = pile.filter(p => p !== piece);
    const under = this.worn[piece.slot].filter(p => p.kind !== 'ring').pop();
    const spot = this.spotOf(piece);
    if (piece.slot === 'hat') {
      this.hats = this.hats.filter(h => h.piece !== piece || h.el.remove());
      this.hats.forEach((h, i) => { h.anchor = this.onHead(h.piece, i * 66); });
    } else if (piece.kind === 'ring') {
      this.layer.ring.innerHTML = this.layer['ring-front'].innerHTML = '';
      this.ring = null;
    } else if (piece.slot === 'coat') this.takeOffCoat(under);
    else if (under) this.showBoots(under);
    else {
      this.layer.boots.innerHTML = '';
      this.boots = null;
      this.lift.target = 0;
    }
    this.redraw();
    return spot;
  }

  takeOffCoat(under) {
    const { coat, pigs: { pickle } } = this;
    this.hats.forEach(h => { h.y.target = 0; });
    if (under) {
      const states = coat.buttons.map(b => b.state !== 'gone');
      this.showCoat(under, states);
      Object.assign(this.coat, { wrapped: false });
      [this.coat.fall, this.coat.rise].forEach(s => s.jump(0));
      this.coat.puff.jump(1);
      return;
    }
    coat.remove();
    this.coat = null;
    pickle.home = REST.pickle;
    pickle.arms.forEach(a => { a.x.jump(a.side * REST.pickle[0]); a.y.jump(REST.pickle[1]); });
  }

  spotOf(piece) {
    const middle = { hat: [this.top.x, this.top.y - 90], coat: [this.pigs.pickle.x, -180], boots: [this.pigs.crumb.x, -46] }[piece.slot];
    return this.toStage(...middle);
  }

  takeAllOff() {
    const pieces = Object.values(this.worn).flat();
    const spots = pieces.map(p => ({ piece: p, ...this.spotOf(p) }));
    pieces.reverse().forEach(p => this.takeOff(p));
    this.boots = null;
    this.lift.target = 0;
    return spots;
  }

  // --- what clothes do when they are poked (and once when they land) ---
  async react(w) {
    if (!w) return;
    const { kit, sounds } = this;
    const { kind } = w.piece;
    const spot = w.at ? this.toStage(w.at.x, w.at.y) : this.toStage(0, -480);
    w.size.kick(2.6);
    if (kind === 'baker' && w.piece.slot === 'hat') { kit.puff(spot.x, spot.y - 40, { n: 14 }); kit.sfx('whoosh', { pitch: 1.8, vol: 0.5 }); }
    else if (kind === 'driver' && w.piece.slot === 'hat') { w.rot.kick(-420); w.y.kick(-260); kit.sfx('toot', { pitch: 1.5, vol: 0.7 }); }
    else if (kind === 'straw') { this.spinDetails(w.el, 360, 800); [0, 1, 2].forEach(i => kit.note(['E6', 'G6', 'C7'][i], { delay: i * 90, vol: 0.2 })); }
    else if (kind === 'band' && w.piece.slot === 'hat') { this.spinDetails(w.el, w.piece.options.top === 'feather' ? 40 : 360, 700); kit.sfx('squeak', { pitch: 0.8 }); }
    else if (kind === 'snorkel') await this.blub();
    else if (kind === 'saucepan') await this.dong(w);
    else if (kind === 'mayor') { w.y.kick(-520); kit.sfx('pop', { pitch: 0.7 }); }
    else if (kind === 'ring') await this.hula();
    else if (w === this.boots) await (kind === 'skates' ? this.rollAway(60) : this.stomp());
    else { w.rot.kick(kit.pick([-300, 300])); kit.sfx('squeak', { pitch: kit.rand(0.8, 1.2) }); }
  }

  spinDetails(el, degrees, ms) {
    const spots = [...el.querySelectorAll('.detail')];
    this.kit.tween(ms, k => {
      const turn = degrees >= 360 ? degrees * k : Math.sin(k * Math.PI * 4) * degrees * (1 - k);
      spots.forEach(d => d.setAttribute('transform', `rotate(${turn.toFixed(1)}) scale(${(1 + Math.sin(k * Math.PI) * 0.18).toFixed(3)})`));
    }, 'out');
  }

  async blub() {
    const { kit, kit: { stage } } = this;
    this.pigs.nutmeg.face('mmf', 1000);
    this.pigs.pickle.face('mmf', 900);
    for (let i = 0; i < 6; i++) {
      const from = this.toStage(108 + kit.rand(-10, 10), -560);
      const r = kit.rand(10, 22);
      const b = stage.add(`<circle r="${r}" fill="none" stroke="#fff" stroke-width="5"/>${oval(-r * 0.3, -r * 0.35, r * 0.2, r * 0.2, '#fff')}`, { ...from, scale: 0.3, layer: 'front' });
      b.el.setAttribute('pointer-events', 'none');
      b.to({ scale: 1 }, 300);
      b.to({ x: from.x + kit.rand(-50, 70), y: from.y - kit.rand(130, 220), opacity: 0 }, 1300, 'out').then(() => b.remove());
      kit.sfx('bubble', { pitch: kit.rand(0.8, 1.5), vol: 0.7 });
      this.stack.forEach((p, j) => p.sway.kick((i % 2 ? 1 : -1) * 60 * (j + 1)));
      await kit.wait(120);
    }
  }

  async dong(w) {
    const { kit, sounds } = this;
    sounds.dong();
    Object.values(this.pigs).forEach(p => p.face('startled', 900));
    w.y.kick(300);
    await kit.tween(800, k => { this.slide = Math.sin(k * 800 * 0.04 * Math.PI) * 6 * (1 - k); }, 'linear');
    this.slide = 0;
  }

  // --- buttons ---
  // Does up the next button from the bottom and returns how many are still loose.
  buttonUp() {
    const { coat, kit, sounds } = this;
    const b = coat.nextButton;
    if (!b) return 0;
    coat.doUp(b);
    const left = coat.buttons.filter(x => x.state === 'loose').length;
    sounds.clack(TUNE[TUNE.length - 1 - left]);
    sounds.mmf();
    kit.sfx('whoosh', { pitch: 2, vol: 0.25 });
    const squeezed = b.y > -120 ? 'crumb' : b.y > -300 ? 'pickle' : 'nutmeg';
    this.pigs[squeezed].face('mmf', 500);
    this.pigs[squeezed].squash.kick(2.4);
    this.pigs.nutmeg.squash.kick(-1.4);
    const at = this.toStage(this.lean(b.y), b.y);
    kit.ring(at.x, at.y, { color: '#FFE08A' });
    return left;
  }

  // Three pigs stop being three: one perfectly normal grown-up.
  standUp() {
    this.bouncing = false;
    this.stack.forEach((b, i) => { b.sway.kick(-b.sway.value * 6); b.squash.kick(-2.4 - i * 0.3); });
    this.pigs.nutmeg.feel('proud');
    this.pigs.nutmeg.face('proud');
    this.hay.rot.kick(160);
    this.sounds.mmHmm();
    this.pigs.pickle.reach(120, 90);
    this.kit.after(260, () => this.pigs.pickle.reach(120, 170));
    this.kit.after(520, () => this.pigs.pickle.rest());
  }

  // --- moods ---
  // Which body is at this height?
  bodyAt(y) {
    return this.stack.reduce((best, b) => (Math.abs(b.y - y) < Math.abs(best.y - y) ? b : best));
  }

  // A poke pushes that pig and everybody on its head away from the finger.
  poke([x, y]) {
    const body = this.bodyAt(y);
    const from = this.stack.indexOf(body);
    const push = (x > body.x ? -1 : 1) * 260;
    this.stack.slice(from).forEach(b => b.sway.kick(push));
    body.squash.kick(5);
    this.quiet();
    if (body.little) this.sounds.little(body.little, this.kit.rand(1.7, 2.3));
    else {
      this.sounds.wheek(body.size.w && PIGS[body.who].squeak);
      body.face(this.kit.pick(['startled', 'giggle', 'mmf']), 620);
      body.reach(this.kit.rand(70, 120), -40);
      this.kit.after(320, () => body.rest());
    }
    return body;
  }

  // A giggle that travels up the tower.
  async giggle({ strength = 1, sound = true } = {}) {
    const { kit, sounds } = this;
    for (const [i, b] of this.stack.entries()) {
      b.squash.kick(3.2 * strength);
      b.face?.('giggle', 900);
      if (sound) sounds.giggle(0.75 + i * 0.3);
      if (i === 2) this.hay.rot.kick(kit.pick([-260, 260]));
      await kit.wait(120);
    }
  }

  // Three pigs in a coat have no room for anything more: whatever comes along bounces off, and the loose buttons say what is next.
  bounceOff(piece, from) {
    const { kit, sounds, coat } = this;
    const body = this.bodyAt(this.toLocal(from)[1]);
    body.squash.kick(5);
    body.face('startled', 500);
    this.stack.forEach((b, i) => b.sway.kick(-60 * (i + 1)));
    coat.puff.kick(2.4);
    coat.wriggle(2, 380);
    coat.buttons.filter(b => b.state === 'loose').forEach(b => b.size.kick(8));
    kit.sfx('boing', { pitch: 1.2 });
    if (piece.kind === 'saucepan') sounds.dong();
    sounds.giggle(1);
  }

  quiet() {
    this.whispering = null;
    if (!this.coat) this.stack.forEach(b => { b.tilt.target = 0; b.dip.target = 0; b.rest?.(); });
  }

  // Nutmeg tells Pickle, Pickle tells Crumb, Crumb cannot keep a straight face.
  async whisper() {
    const { kit, sounds, coat, pigs: { nutmeg, pickle, crumb } } = this;
    const mine = (this.whispering = {});
    const over = () => this.whispering !== mine;
    for (const p of [nutmeg, pickle]) {
      const free = !coat || p === nutmeg; // in the coat Pickle's paws may be holding the goods out
      p.tilt.target = 13;
      p.dip.target = 12;
      p.face('whisper', 520);
      if (free) p.reach(30, 34, 1);
      sounds.whisper();
      await kit.wait(460);
      p.tilt.target = p.dip.target = 0;
      if (free) p.rest();
      if (over()) return;
    }
    crumb.face('startled', 380);
    await kit.wait(360);
    if (over()) return;
    if (coat?.shut) coat.lump([[-20, -80], [30, -170], [-10, -270]], 420);
    await this.giggle({ strength: 0.8 });
  }

  // --- the finale: more bodies on top, and things worn wherever they were dropped ---
  // Moves the whole tower to another spot and size.
  glide(spot, ms, easing = 'inOut') {
    const from = { ...this.spot };
    const mine = (this.gliding = {});
    return this.kit.tween(ms, k => {
      if (this.gliding !== mine) return;
      this.place({ x: from.x + (spot.x - from.x) * k, y: from.y + (spot.y - from.y) * k, scale: from.scale + (spot.scale - from.scale) * k });
    }, easing);
  }

  async loseMoustache() {
    this.hay.rot.target = 70;
    await this.kit.tween(620, k => { this.hay.y = 38 + 420 * k; this.moustache.setAttribute('opacity', (1 - k ** 5).toFixed(2)); }, 'in');
    this.moustache.setAttribute('visibility', 'hidden');
  }

  // Pickle holds both arms out, ready to carry things.
  armsOut() {
    const { pickle, crumb } = this.pigs;
    pickle.home = [205, crumb.rise + pickle.rise + BOOT_LIFT - 300];
    pickle.rest();
  }

  // Puts a piece on the head pile, into a hand or on a foot. Everything does its own gag there.
  puts(piece, where, from, level) {
    if (where === 'feet' && piece.slot === 'boots') {
      this.worn.boots.push(piece);
      this.showBoots(piece);
      this.lift.target = BOOT_LIFT;
      this.boots.y.jump(-120);
      this.boots.y.target = 0;
      this.pigs.crumb.squash.kick(3);
      this.redraw();
      return this.boots;
    }
    const anchor = { head: this.pileSpot(piece, () => this.hats.findIndex(h => h.piece === piece)), left: this.handAnchor(-1), right: this.handAnchor(1), feet: this.footAnchor(level) }[where];
    const at = anchor(), [x, y] = this.toLocal(from);
    const layer = where === 'head' ? this.layer.hats : this.layer.held;
    const art = where === 'head' && piece.slot === 'hat' && piece.kind !== 'snorkel' ? drawing(piece) : centred(piece);
    const w = new Worn(piece, addGroup(layer, art), anchor, [x - at.x, y - at.y]);
    (where === 'head' ? this.hats : this.held).push(w);
    (where === 'head' ? this.top : where === 'feet' ? this.pigs.crumb : this.pigs.pickle).squash.kick(4);
    this.redraw();
    return w;
  }

  // On the head pile everything is 35 above the last; boots stand up like rabbit ears.
  pileSpot(piece, level) {
    return () => {
      const b = this.top, up = 34 + Math.max(0, level()) * 38;
      const [dy, flip] = piece.slot === 'boots' ? [34, 180] : piece.kind === 'ring' ? [10, 0] : piece.kind === 'snorkel' ? [16, 0] : [0, 0];
      return { x: b.x, y: b.y - (up + dy) * (1 - b.squashed), rot: b.angle + flip, scale: piece.kind === 'ring' ? 0.55 : 0.78 };
    };
  }
  handAnchor(side) {
    return () => { const h = this.handSpot(side); return { x: h.x + side * 8, y: h.y + 26, rot: side * 4, scale: 0.72 }; };
  }
  footAnchor(level) {
    return () => ({ x: (level ? 1 : -1) * 70 + this.pigs.crumb.x * 0.2, y: -22, rot: level ? 6 : -6, scale: 0.6 });
  }

  // Lets go of something from the pile, a hand or a foot, and says where it was.
  letGo(w) {
    const at = this.toStage(w.at.x, w.at.y);
    w.el.remove();
    this.hats = this.hats.filter(h => h !== w);
    this.held = this.held.filter(h => h !== w);
    if (w === this.boots) { this.boots = null; this.worn.boots = []; this.lift.target = 0; }
    return at;
  }

  // The tallest grown-up in the world draws itself up.
  standTall() {
    this.stack.forEach(b => { b.sway.kick(-b.sway.value * 6); b.squash.kick(-3); });
    this.pigs.pickle.reach(this.pigs.pickle.home[0], this.pigs.pickle.home[1] - 90);
    this.kit.after(700, () => this.pigs.pickle.rest());
    this.sounds.mmHmm();
  }

  addLittle(kind, mood = 'laugh') {
    const rise = this.stack.length > 3 ? 76 : 122;
    const el = addGroup(this.layer.tinies, tiny(kind, mood));
    this.layer.tinies.prepend(el);
    const body = Object.assign(new Body(el, rise), { little: kind });
    body.sway.value = this.top.x;
    this.stack.push(body);
    this.sprite.find('.reach').setAttribute('y', -900);
    this.sprite.find('.reach').setAttribute('height', 452);
    this.redraw();
    return body;
  }
}
