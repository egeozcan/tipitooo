// Flop, a starfish, Shush and Tiny: what each of them does that nobody else does.
import { Cells } from './cells.js';
import { Guest } from './guest.js';
import { TURN, dist } from './geometry.js';
import { EEL, eelV } from './outlines.js';
import { Spring, eyesOf, place } from './rigs.js';
import { FIVE } from './sounds.js';
import { pointsAlong } from './walk.js';
import { eelFace, eelHat, flopFace, flopHat, paintBody, starFace, starHat, tinyFace, tinyFin, tinyHat, tinyPeek } from './art-guests.js';

// ---------------------------------------------------------------- Flop
const FIN = { rest: [0, 0, 0], hush: [76, 62, -18], pat: [-20, 26, 10] };

export class Flop extends Guest {
  constructor(game) {
    super(game, 'flop', { at: { x: -195, y: -255 }, box: { left: -194, top: -130, w: 374, h: 260 }, slices: 12, covers: { from: 0.32, to: 0.85, half: 105 }, need: { count: 2000 } });
    this.addRider(flopHat(this.kit), { at: 34, shift: [0, -90], rot: -30, name: 'hat' });
    this.addFace(flopFace(), { at: 90, r: 60 });
    this.fin = { el: this.face.el.querySelector('.fin'), x: new Spring(0, 3.5, 0.35), y: new Spring(0, 3.5, 0.35), rot: new Spring(0, 3.5, 0.3) };
    this.nextPeek = 2500;
  }

  async enter() {
    const { kit, game } = this;
    this.startComing();
    this.ripple = this.calm = 24;
    this.lift = 1;
    const glide = k => this.spine.lay(s => { const p = this.home(s); return { x: p.x - (1 - k) * 760, y: p.y - Math.sin(k * Math.PI) * 30 }; });
    glide(0);
    await kit.tween(680, glide, 'out');
    this.calm = 10;
    kit.tween(220, (_, k) => { this.grow = 1 + Math.sin(k * Math.PI) * 0.13; this.lift = 1 - k; });
    await kit.wait(220);
    this.flap();
    this.lieDown();
    this.pointFin('hush');
    kit.after(1500, () => this.pointFin('rest'));
    game.sounds.fff();
  }

  // Lands like a wet towel.
  flap() {
    this.ripple = 16;
    this.calm = 1.8;
    this.kit.sfx('thud', { vol: 0.8 });
    this.hats().forEach(r => r.swing.kick(-300));
    for (const [x, y] of [[-330, -160], [-60, -170], [-20, -290]]) this.game.puff({ x, y }, '#FBF6E0');
  }

  pointFin(where) {
    const [x, y, rot] = FIN[where];
    this.fin.x.target = x;
    this.fin.y.target = y;
    this.fin.rot.target = rot;
  }

  // Shows a child who paints elsewhere what he is waiting for.
  patBelly() {
    this.pointFin('pat');
    for (let i = 0; i < 4; i++) this.kit.after(500 + i * 260, () => { this.fin.y.kick(260); this.kit.sfx('tap', { pitch: 0.8, vol: 0.5 }); });
    this.kit.after(1800, () => this.pointFin('rest'));
  }

  wriggle() {
    if (this.face.mood === 'open') this.face.mouth('laugh');
    this.fin.rot.kick(60);
  }

  onGiggle(step) {
    this.game.sounds.giggle(step - 1);
    this.face.mouth('laugh');
    this.face.set('shut');
    this.bulge.grow(step);
    this.hats().forEach(r => r.swing.kick(200 + step * 60));
  }

  // Whenever he squeezes his eyes shut the small one has to look all the same. It gives him away, all game
  // long, also when he is nothing but paint.
  step(dt) {
    super.step(dt);
    this.fin.el.setAttribute('transform', `translate(${this.fin.x.step(dt).toFixed(1)} ${this.fin.y.step(dt).toFixed(1)}) rotate(${this.fin.rot.step(dt).toFixed(1)} 20 0)`);
    if (this.state === 'lying' && !this.face.isShut) this.nextPeek = 450;
    if (this.busy || (this.nextPeek -= dt) > 0) return;
    if (this.state === 'hidden') {
      this.nextPeek = this.kit.rand(5200, 9000);
      this.peekOut(900, 1);
    } else if (this.state === 'lying') {
      this.nextPeek = this.kit.rand(1500, 2400);
      this.face.peekFor(700, 1);
      this.game.sounds.eep(0.1);
    }
  }

  peekOut(ms, eye = 0) {
    if (this.state !== 'hidden') return;
    this.face.only(eye);
    this.face.set('open');
    this.faceRider.size.jump(0.6);
    this.faceRider.size.target = 1;
    this.game.sounds.eep(0.1);
    this.kit.after(ms, () => { if (this.state === 'hidden') this.faceRider.size.target = 0; });
  }

  async leave({ upsideDown = false } = {}) {
    const { kit, game } = this;
    this.busy = true;
    this.peekOut(5000);
    await kit.wait(380);
    this.cutLoose();
    game.sounds.peel();
    this.face.only(null);
    this.face.set('open');
    this.face.mouth('smile');
    this.showHats(true);
    this.calm = 9;
    await kit.tween(480, k => { this.lift = k; this.grow = 1 + 0.06 * k; });
    this.face.mouth('laugh');
    const nose = this.home(this.spine.length);
    await this.swim(upsideDown ? 1750 : 2100, k => {
      const a = k * TURN;
      return this.lure({ x: nose.x + 235 * Math.sin(a) - 95 * (1 - Math.cos(a)), y: nose.y + 265 * (1 - Math.cos(a)) }, k);
    }, 0.7);
    if (upsideDown) await this.tryUpsideDown();
    await kit.tween(110, k => { this.grow = 1.06 - 0.06 * k; this.lift = 0.3 * (1 - k); });
    this.fitIn();
    this.busy = false;
  }

  // The first time he comes home he has to find out which way round he goes.
  async tryUpsideDown() {
    const { kit } = this;
    this.lift = 0.9;
    this.calm = 4;
    await kit.tween(170, k => { this.flip = Math.cos(k * Math.PI); }, 'linear');
    await kit.tween(110, k => { this.lift = 0.9 - 0.7 * k; }, 'in');
    kit.sfx('thud', { pitch: 1.5, vol: 0.6 });
    kit.sfx('boing', { vol: 0.4 });
    this.face.set('wide');
    this.ripple = 14;
    await kit.tween(200, k => { this.lift = 0.2 + 0.7 * k; });
    await kit.tween(170, k => { this.flip = -Math.cos(k * Math.PI); }, 'linear');
    this.flip = 1;
    this.face.set('open');
  }
}

// ---------------------------------------------------------------- a starfish
export class Star extends Guest {
  constructor(game, index, at, rowAt) {
    super(game, 'star', { at, box: { left: -84, top: -84, w: 168, h: 168 }, slices: 1, stretch: 40, covers: { from: 0, to: 1, half: 40 } });
    this.index = index;
    this.rowAt = rowAt;
    this.centre = { ...rowAt };
    this.angle = 0;
    this.leap = new Spring(0, 1.7, 0.3);
    this.addRider(starHat(this.kit, index), { at: 0, shift: [0, -54], name: 'hat' });
    this.addFace(starFace(), { at: 0, r: 26 });
  }

  sing(vol = 0.45) { this.kit.note(FIVE[this.index], { type: 'marimba', vol }); }

  put(centre, angle) {
    this.centre = centre;
    this.angle = angle;
    this.spine.lay(s => ({ x: centre.x + Math.cos(angle) * (s - 84), y: centre.y + Math.sin(angle) * (s - 84) }));
  }

  // Cartwheels from where it is to somewhere else.
  async wheel(to, ms, turns, height = 60) {
    const from = { ...this.centre }, start = this.angle % TURN;
    this.lift = 0.8;
    await this.kit.tween(ms, (_, k) => {
      const e = 1 - (1 - k) ** 2, up = Math.sin(k * Math.PI);
      this.put({ x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e - up * height }, start + (turns * TURN - start) * e);
      this.lift = 0.2 + up * 0.8;
      this.grow = 1 + up * 0.12;
    }, 'linear');
    this.put(to, 0);
    this.lift = 0;
    this.grow = 1;
    this.hats().forEach(r => r.swing.kick(340));
  }

  async enter() {
    this.startComing();
    const from = { x: this.rowAt.x - 620, y: this.rowAt.y + 40 };
    this.put(from, 0);
    await this.wheel(this.rowAt, 460, 2, 90);
    this.sing();
    this.kit.sfx('tap', { vol: 0.5 });
    this.state = 'row';
  }

  // Over here!
  beckon() {
    if (this.state !== 'row') return;
    this.leap.kick(13);
    this.sing(0.5);
    this.kit.sfx('squeak', { pitch: 1.1 + this.index * 0.08, vol: 0.4 });
    this.hats().forEach(r => r.swing.kick(260));
  }

  // Far too ticklish: at the first dab it squeaks its note and tumbles up to its own place.
  async tumble() {
    this.state = 'coming';
    this.sing(0.6);
    this.kit.sfx('squeak', { pitch: 0.9 + this.index * 0.08, vol: 0.7 });
    this.face.set('shut');
    this.face.mouth('laugh');
    await this.wheel(this.at, 350, 1, 70);
    this.kit.sfx('tap', { pitch: 0.8 });
    this.face.set('open');
    this.face.mouth('smile');
    this.lieDown();
  }

  // One eye opens in the middle of the paint, and shuts again with blinkOut().
  peekOut(ms) {
    if (this.state !== 'hidden') return;
    this.face.only(this.index % 2);
    this.face.set('open');
    this.faceRider.size.target = 1.25;
    if (ms) this.kit.after(ms, () => this.blinkOut());
  }

  blinkOut() { if (this.state === 'hidden') this.faceRider.size.target = 0; }

  draw(ctx, dt) {
    if (this.state === 'row') {
      // Impatient little hops, one after the other.
      const hop = Math.max(0, Math.sin(this.time / 260 - this.index * 0.9)) ** 6, leap = Math.max(0, this.leap.step(dt));
      this.put({ x: this.rowAt.x, y: this.rowAt.y - hop * 14 - leap * 70 }, Math.sin(this.time / 520 + this.index) * 0.09 + Math.sin(this.time / 50) * leap * 0.35);
      this.lift = hop * 0.5 + leap;
    }
    super.draw(ctx, dt);
  }

  get flying() { return super.flying || this.state === 'row'; }

  cutLoose() {
    super.cutLoose();
    this.put({ ...this.at }, 0);
    this.face.set('open');
    this.face.mouth('laugh');
    this.faceRider.size.target = 1;
    this.showHats(true);
  }
}

// ---------------------------------------------------------------- Shush the eel
// His middle line by length instead of by u, going on beyond nose and tail so that he can slide along it.
const LINE = (() => {
  const points = [];
  let last = null, s = 0;
  for (let u = -410; u <= 1700; u += 2) {
    const p = { x: u, y: eelV(u) };
    if (last) s += dist(p, last);
    points.push({ ...p, s });
    last = p;
  }
  return points;
})();
function lineAt(s) {
  let lo = 0, hi = LINE.length - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (LINE[m].s <= s) lo = m;
    else hi = m;
  }
  const a = LINE[lo], b = LINE[hi], k = Math.max(0, Math.min(1, (s - a.s) / (b.s - a.s)));
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
}
const lengthAt = u => LINE.find(p => p.x >= u).s;
const HEAD = { x: EEL.to, y: eelV(EEL.to) };
const FACE_R = 62;

export class Eel extends Guest {
  constructor(game) {
    super(game, 'eel', { at: { x: 0, y: 0 }, box: { left: 0, top: -66, w: lengthAt(EEL.to + EEL.head + 10), h: 132 }, slices: 40, bend: lineAt, covers: { from: 0.1, to: 1, half: 46 } });
    this.curveSlot = game.skins.slot(this.frame.w, this.frame.h);
    [-215, -45, 130].forEach((u, i) => this.addRider(eelHat(this.kit, i), { at: lengthAt(u), shift: [0, -42], name: 'hat' }));
    this.addFace(eelFace(), { at: lengthAt(EEL.to), r: 50, shift: [0, 0] });
    this.faceSpot = HEAD;
    this.faceCells = this.inside.filter(i => dist(Cells.centre(i), HEAD) < 50);
    this.inside = this.inside.filter(i => dist(Cells.centre(i), HEAD) >= FACE_R - 6);
    this.puffs = ['left', 'right'].map(side => this.face.el.querySelector(`.puff-${side}`));
    this.cheeks = new Spring(1, 3.2, 0.3);
    this.blows = 0;
  }

  get frame() { return { x: -412, y: -132, w: 812, h: 232 }; }

  putOnPlainSkin() {
    const { skins } = this.game, { x, y, w, h } = this.frame;
    skins.into(this.curveSlot, x, y, ctx => {
      ctx.clearRect(x, y, w, h);
      paintBody(ctx, 'eel');
    });
    this.straighten();
  }

  straighten() {
    this.spine.lay(s => this.home(s));
    this.game.skins.straighten(this.curveSlot, this.frame.x, this.frame.y, this.slot, this.spine);
  }

  cutSkin() {
    this.game.skins.cut(this.curveSlot, this.outline, this.frame.x, this.frame.y);
    this.straighten();
  }

  pasteSkin() { this.game.skins.paste(this.curveSlot, this.outline, this.frame.x, this.frame.y); }

  // Slides along his own wave, tail first, like spaghetti out of a pot.
  pour(ms, easing) {
    const slide = k => this.spine.lay(s => lineAt(s + (1 - k) * 900));
    slide(0);
    return this.kit.tween(ms, slide, easing);
  }

  async enter() {
    this.startComing();
    this.ripple = this.calm = 7;
    this.lift = 0.6;
    this.kit.sfx('slide', { pitch: 0.6, vol: 0.7 });
    await this.pour(850, 'out');
    this.calm = 1.4;
    this.ripple = 9;
    this.kit.sfx('thud', { pitch: 1.3, vol: 0.6 });
    this.hats().forEach((r, i) => r.swing.kick(300 - i * 60));
    this.lieDown();
  }

  isCovered(share) { return this.held && super.isCovered(share); }

  step(dt) {
    super.step(dt);
    const size = this.cheeks.step(dt);
    this.puffs.forEach((el, i) => place(el, (i ? 1 : -1) * (size - 1) * 16, 0, 0, size));
    if (this.state !== 'lying' || !this.stamped || this.blowing || this.held) return;
    if (this.game.cells.share(this.faceCells) >= 0.8) this.blow();
  }

  // He can't keep quiet: whatever covers his face gets blown away. Twice. Then he holds his breath.
  async blow() {
    const { kit, game } = this;
    this.blowing = true;
    this.cheeks.target = 1.9;
    this.face.set('shut');
    this.face.mouth('bite');
    if (this.blows === 2) {
      this.held = true;
      this.face.set('wide');
      kit.sfx('hum', { pitch: 1.6 });
      await kit.wait(500);
      this.blowing = false;
      return;
    }
    this.blows++;
    await kit.wait(260);
    this.face.set('open');
    this.face.mouth('laugh');
    this.cheeks.target = 1.25;
    game.hush = true;
    game.sounds.shhh();
    game.brush.settle();
    this.blowClean();
    game.jet(HEAD);
    game.everyoneGlares(HEAD);
    await kit.wait(900);
    game.hush = false;
    this.cheeks.target = 1;
    this.face.set('open');
    this.face.mouth('smile');
    this.blowing = false;
  }

  blowClean() {
    const { game, kit } = this;
    const { ctx } = game.sheet.papers.painting;
    ctx.save();
    ctx.beginPath();
    ctx.arc(HEAD.x, HEAD.y, FACE_R, 0, 7);
    ctx.fillStyle = '#E9CC98';
    ctx.fill();
    ctx.clip();
    ctx.beginPath();
    ctx.arc(HEAD.x - 5, HEAD.y - 7, FACE_R, 0, 7);
    ctx.fillStyle = '#FEF8EC';
    ctx.fill();
    ctx.restore();
    game.cells.set(this.faceCells, 0);
    for (let i = 0; i < 12; i++) game.brush.throwDrop(HEAD, (i / 12) * TURN + kit.rand(-0.2, 0.2), kit.rand(100, 190), kit.rand(10, 19), game.brush.colours()[i % 2], { ms: 380 });
  }

  hideMouth() {}

  // Everything but his cross face is hidden.
  get onlyFace() { return this.state === 'lying' && this.stamped && this.share >= this.need.inside && this.edge.gone >= this.need.edge; }

  // Somebody do something about this face! The whole picture glares at it.
  beckon() {
    this.cheeks.kick(12);
    this.faceRider.swing.kick(320);
    this.kit.sfx('squeak', { pitch: 0.8, vol: 0.7 });
    this.game.everyoneGlares(HEAD);
  }

  // Under the paint, but about to burst: only his cheeks and his cross eyes show.
  holdBreath(i) {
    this.face.set(i ? 'wide' : 'open');
    this.face.mouth('bite');
    this.cheeks.target = 1.4 + i * 0.4;
    this.faceRider.size.target = 1;
    this.game.sounds.eep(0.15);
  }

  shout() {
    this.face.set('shut');
    this.face.mouth('laugh');
    this.cheeks.target = 1;
    this.bulge.nudge(1.4);
    this.kit.after(950, () => { if (this.state === 'hidden') this.faceRider.size.target = 0; });
  }

  // Ripples off as a long ribbon and is sucked back into his hole tail first.
  async leave() {
    const { kit, game } = this;
    this.peekHead();
    await kit.wait(420);
    this.cutLoose();
    game.sounds.peel();
    this.showHats(true);
    this.face.set('open');
    this.face.mouth('smile');
    this.calm = 8;
    await kit.tween(430, k => { this.lift = k * 0.9; });
    const nose = this.home(this.spine.length);
    const path = pointsAlong(`M${nose.x} ${nose.y}C480-160 420-330 160-330C-200-330-420-240-360 0C-300 240-40 330 240 300C520 270 760 160 1500 90`, 12);
    await this.swim(1650, k => this.lure(path[Math.min(path.length - 1, Math.floor(k * path.length))], k), 1);
    kit.sfx('slide', { pitch: 1.5, vol: 0.7 });
    game.sounds.fff();
    this.calm = 3;
    await this.pour(480, 'in');
    this.lift = 0;
    this.fitIn();
  }

  peekHead() {
    this.face.set('wide');
    this.faceRider.size.target = 1;
    this.game.sounds.eep(0.3);
  }
}

// ---------------------------------------------------------------- Tiny the whale
const EYES = [200, 290];

export class Tiny extends Guest {
  constructor(game) {
    super(game, 'tiny', { at: { x: 0, y: 238 }, box: { left: -384, top: -164, w: 758, h: 328 }, slices: 18, covers: { from: 0.3, to: 0.9, half: 130 }, need: { inside: 0.9, count: 6000 } });
    this.addRider(tinyHat(this.kit), { at: 96, shift: [0, -145], rot: 8, name: 'hat' });
    this.addFace(tinyFace(), { at: 245, r: 95 });
    this.fins = EYES.map((at, i) => {
      const r = this.addRider(tinyFin(), { at, shift: [0, 78], rot: i ? -24 : 24, name: 'fin', r: 95 });
      return { r, up: new Spring(0, 3, 0.35), side: i ? 1 : -1 };
    });
    this.bulge.strength = 0.7;
    this.peek = this.addRider(tinyPeek(), { at: 245, shift: [0, -8], name: 'peek', r: 95 });
    this.peek.size.jump(0);
    this.peekEye = eyesOf(this.peek.el)[0];
  }

  fall() {
    this.startComing();
    this.lift = 2;
    this.grow = 1.7;
    return this.kit.tween(170, k => { this.grow = 1.7 - 0.7 * k; this.lift = 2 * (1 - k); }, 'in');
  }

  land() {
    this.grow = 1;
    this.ripple = 12;
    this.calm = 1.6;
    this.lieDown();
  }

  // Certain that nobody can see him now.
  coverEyes(covered = true) { this.fins.forEach(f => { f.up.target = covered ? 1 : 0; }); }

  // Is he still invisible? He has to look.
  showPeek(visible) { this.peek.size.target = visible ? 1 : 0; }

  beckon() {
    this.peek.swing.kick(260);
    this.peek.size.kick(3);
    this.game.sounds.eep(0.4);
    this.kit.sfx('hum', { pitch: 0.7, vol: 0.6 });
  }

  onGiggle(step) {
    this.game.sounds.giggle(Math.min(8, step - 1), true);
    this.face.mouth('laugh');
    this.bulge.grow(Math.min(5, 1 + step * 0.45));
    this.fins.forEach(f => f.r.swing.kick(f.side * 160));
    this.game.whaleGiggles(this.count);
  }

  hideMouth() {
    super.hideMouth();
    if (this.count >= this.need.count) this.game.whaleGiggles(this.count);
  }

  step(dt) {
    super.step(dt);
    const { finger } = this.game;
    if (finger.at) this.peekEye.look(finger.at.x - 245, finger.at.y - 230);
    for (const f of this.fins) f.r.shift = [f.side * (1 - f.up.value) * 16, 78 - f.up.step(dt) * 92];
  }

  showHats(visible) {
    super.showHats(visible);
    this.fins.forEach(f => { f.r.size.target = visible ? 1 : 0; });
  }
}
