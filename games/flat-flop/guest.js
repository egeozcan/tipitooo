// A guest lies down flat, is painted over, vanishes into the picture, and later peels off again as a
// piece of it. This is everything the guests have in common; guests.js has what makes each one special.
import { Cells } from './cells.js';
import { Bulge } from './bulge.js';
import { Face } from './face.js';
import { PaperEdge, along, normalAt } from './edge.js';
import { dist, segmentDistance } from './geometry.js';
import { pointsAlong } from './walk.js';
import { OUTLINE } from './outlines.js';
import { paintBody } from './art-guests.js';
import { RIM, Spine } from './skins.js';
import { Spring, mixNum, place, show } from './rigs.js';

const CLOSE = 60; // this near to his outline still counts as painting him
const CUP = 240, CUP_FLOW = 0.4; // units, units per ms: how fast painting can count
const STEP = 300; // counted units from one giggle to the next, bigger one
const CALM_AFTER = 3000;
const PASS = 90;
const TAIL_SLICES = 4; // only Tiny ever goes without his

export class Guest {
  constructor(game, kind, { at, box, slices, need, stretch = 60, bend }) {
    Object.assign(this, { game, kind, at, box, bend, need: { inside: 0.8, edge: 0.6, count: 0, ...need }, stretch });
    this.kit = game.kit;
    this.spine = new Spine(slices, box.w);
    this.slot = game.skins.slot(box.w, box.h);
    this.outline = new Path2D();
    this.outline.addPath(new Path2D(OUTLINE[kind]), new DOMMatrix([1, 0, 0, 1, at.x, at.y]));
    this.points = pointsAlong(OUTLINE[kind]).map(p => ({ x: p.x + at.x, y: p.y + at.y }));
    this.inside = Cells.where(this.frame, c => this.contains(c));
    this.zone = new Set(this.inside);
    for (const p of this.points) for (const i of Cells.around(p, p, CLOSE)) this.zone.add(i);
    this.state = 'away';
    this.riders = [];
    this.group = game.sheet.addGroupTo(game.sheet.groups.guests);
    show(this.group, false);
    Object.assign(this, { ripple: 0, calm: 1.6, lift: 0, grow: 1, fatness: 1, flip: 1, time: 0, wasUnder: false });
    Object.assign(this, { stamped: false, count: 0, cup: 0, metAt: null, unitsSinceMet: 0, asking: false, covered: false, giggles: 0, coveredCount: 0, quietFor: 0, ticks: [], ticked: 0 });
    this.whenHidden = new Promise(resolve => { this.hiddenNow = resolve; });
    this.bulge = new Bulge(this);
    this.shy = false; // painted eyes keep away from him until he peels
    this.spine.lay(s => this.home(s));
    // His outline with its white rim, measured along his body, so that it bends when he does.
    this.rim = this.points.map((p, i) => this.spine.measure(along({ ...p, normal: normalAt(this.points, i, q => this.contains(q)) }, RIM / 2)));
  }

  // --- geometry ---
  // Where the point s units from his tail lies when he is flat on the sand.
  home(s) { return this.bend ? this.bend(s) : { x: this.at.x + this.box.left + s, y: this.at.y }; }
  // The rectangle of the sheet that he covers.
  get frame() { return { x: this.at.x + this.box.left, y: this.at.y + this.box.top, w: this.box.w, h: this.box.h }; }
  contains(p) { return this.game.skins.ctx.isPointInPath(this.outline, p.x, p.y); }
  isClose(p) { return this.zone.has(Cells.index(p.x, p.y)); }
  get flying() { return this.state === 'loose' || this.state === 'coming' || (this.state === 'lying' && !this.stamped); }
  get share() { return this.game.cells.share(this.inside); }
  get inPicture() { return this.stamped && !this.flying; }
  get giggling() { return this.state === 'lying' && this.covered; }

  // --- hats, faces and fins ride on the spine ---
  // at: which point of his body it is fixed to, in his own units; shift: from there to the art's 0,0.
  addRider(art, { at, shift = [0, 0], rot = 0, name }) {
    this.group.insertAdjacentHTML('beforeend', `<g><g>${art}</g></g>`);
    const el = this.group.lastElementChild;
    const rider = { el, inner: el.firstElementChild, s: at - this.box.left, shift, rot, name, size: new Spring(1, 4.5, 0.32), swing: new Spring(0, 3, 0.18) };
    this.riders.push(rider);
    return rider;
  }

  addFace(art, { at, shift = [-at, 0] }) {
    this.faceRider = this.addRider(art, { at, shift, name: 'face' });
    this.face = new Face(this.faceRider.el);
    this.faceSpot = shift[0] ? { x: this.at.x + at, y: this.at.y } : null;
    return this.face;
  }

  poseRiders(dt, points) {
    for (const r of this.riders) {
      const p = this.spine.at(r.s, points), size = Math.max(0, r.size.step(dt));
      show(r.el, size > 0.03);
      place(r.el, p.x, p.y, (p.angle * 180) / Math.PI, this.grow, this.grow * this.flip);
      place(r.inner, r.shift[0], r.shift[1], r.rot + r.swing.step(dt), size);
    }
  }

  // Shows a rider at this size, or hides it with 0; with ms it hides again by itself after that. The latest word
  // counts: a peek that is over must not take the face away from somebody who has long been doing something else.
  showRider(rider, size, ms = 0) {
    rider.forget?.();
    rider.forget = ms ? this.kit.after(ms, () => this.showRider(rider, 0)) : null;
    rider.size.target = size;
  }

  showFace(size = 1, ms) { if (this.face) this.showRider(this.faceRider, size, ms); }

  hats() { return this.riders.filter(r => r.name === 'hat'); }

  showHats(visible) {
    this.hats().forEach((r, i) => this.kit.after(i * 90, () => {
      this.showRider(r, visible ? 1 : 0);
      this.kit.sfx('pop', { pitch: (visible ? 1.2 : 0.8) + i * 0.15, vol: 0.5 });
    }));
  }

  jumpHats() {
    this.hats().forEach(r => { r.size.jump(0.4); this.showRider(r, 1, 520); r.swing.kick(260); });
  }

  // --- coming and lying down ---
  // Paper-white again, with nothing on him.
  putOnPlainSkin() {
    this.game.skins.into(this.slot, this.box.left, this.box.top, ctx => {
      ctx.clearRect(this.box.left, this.box.top, this.box.w, this.box.h);
      paintBody(ctx, this.kind);
    });
  }

  startComing() {
    this.putOnPlainSkin();
    this.state = 'coming';
    this.shy = true;
  }

  // From now on he can be painted. Until the first paint he is still a breathing sheet of paper.
  lieDown() {
    this.state = 'lying';
    this.lift = 0;
    this.grow = 1;
    this.game.cells.set(this.inside, 0);
    this.liesSince = this.time;
    this.lastProgress = 0;
    this.game.eyes.makeRoomFor(this);
  }

  // The first paint is about to touch him: he becomes part of the sheet.
  stamp() {
    if (this.stamped) return;
    this.stamped = true;
    this.game.brush.dry();
    this.spine.lay(s => this.home(s));
    const { ctx } = this.game.sheet.papers.painting;
    ctx.save();
    ctx.translate(this.at.x, this.at.y);
    paintBody(ctx, this.kind);
    ctx.restore();
    this.edge = new PaperEdge({ group: this.game.sheet.groups.edges, points: this.points, length: this.stretch, contains: p => this.contains(p) });
  }

  // --- being painted ---
  // Called before paint goes down, so that his body lies under it.
  before(a, b, reach) {
    if (this.state !== 'lying' || this.stamped) return;
    if (this.contains(b) || this.points.some(p => segmentDistance(p, a, b) < reach)) this.stamp();
  }

  // Called after paint has gone down. echo: paint that isn't the child's own.
  hear({ a, b, length, reach, splat, echo, finger }) {
    if (this.state !== 'lying' || !this.stamped) return;
    const { cells } = this.game;
    this.edge.finished(cells).forEach(s => this.close(s));
    if (echo) return;
    const near = splat ? (this.isClose(b) ? 1 : 0) : this.portionClose(a, b, length);
    if (near) {
      this.quietFor = 0;
      this.cup = Math.min(CUP, this.cup + (splat ? 120 : length * near));
      this.wriggle(0.4);
    }
    if (this.metAt === null) this.checkMet();
    else {
      this.unitsSinceMet += length;
      if (this.unitsSinceMet > 180 || (splat && finger)) this.startAsking();
    }
    if (this.asking) {
      const passed = this.edge.passed(a, b, Math.max(PASS, reach + 30));
      passed.forEach(s => this.close(s));
      passed.forEach(s => this.game.brush.echo(s.outer, 45));
    }
  }

  portionClose(a, b, length) {
    const n = Math.max(1, Math.ceil(length / 20));
    let close = 0;
    for (let i = 0; i < n; i++) if (this.isClose({ x: mixNum(a.x, b.x, (i + 0.5) / n), y: mixNum(a.y, b.y, (i + 0.5) / n) })) close++;
    return close / n;
  }

  // An edge stretch is done; its TICK follows in its turn, so that ten of them sound like a run.
  close(s) {
    s.open = false;
    this.ticks.push(s);
    this.lastProgress = this.time;
  }

  tickNext(dt) {
    this.tickWait = Math.max(0, (this.tickWait || 0) - dt);
    if (this.tickWait || !this.ticks.length) return;
    this.edge.sink(this.ticks.shift());
    this.game.sounds.tick(this.ticked++);
    this.tickWait = 42;
  }

  // His inside is covered, but the paper edge still gives him away: it flutters and asks for the rest.
  startAsking() {
    if (this.asking || this.edge.gone >= this.need.edge) return;
    this.asking = true;
    this.edge.fluttering = true;
    this.game.sounds.eep(0.4);
    this.face?.squeeze(400);
  }

  wriggle() {}
  checkMet() { if (this.share >= this.need.inside) this.metAt = this.time; }

  // --- every frame ---
  step(dt) {
    this.time += dt;
    this.bulge.step(dt);
    this.ripple += (this.calm - this.ripple) * Math.min(1, dt / 160);
    this.edge?.step(dt);
    if (this.stamped) this.tickNext(dt);
    if (this.state === 'lying') this.coverStep(dt);
    this.faceStep(dt);
  }

  coverStep(dt) {
    if (!this.stamped) return;
    const flow = Math.min(this.cup, CUP_FLOW * dt);
    this.cup -= flow;
    this.count += flow;
    const share = this.share;
    if (share !== this.lastShare) this.lastProgress = this.time;
    this.lastShare = share;
    if (this.metAt === null) this.checkMet();
    else if (this.time - this.metAt > 500) this.startAsking();
    if (!this.covered && this.isCovered(share)) this.becomeCovered();
    if (this.covered) this.giggleStep(dt);
  }

  isCovered(share) { return share >= this.need.inside && this.edge.gone >= this.need.edge && !this.ticks.length; }

  becomeCovered() {
    this.covered = true;
    this.coveredCount = this.count;
    this.quietFor = 0;
  }

  // Too ticklish to lie still, until there has been enough painting or the child has gone elsewhere.
  giggleStep(dt) {
    this.quietFor += dt;
    if (this.count >= this.need.count || this.quietFor > CALM_AFTER) {
      this.hide();
      return;
    }
    const step = 1 + Math.floor((this.count - this.coveredCount) / STEP);
    if (step > this.giggles) {
      this.giggles = step;
      this.onGiggle(step);
    }
  }

  onGiggle() {}

  // --- hiding ---
  async hide() {
    this.state = 'hiding';
    this.hideMouth();
    await this.tidyUp();
    this.showHats(false);
    this.showFace(0);
    this.kit.sfx('pop', { pitch: 0.7, vol: 0.6 });
    this.edge.remove();
    this.edge = null;
    this.state = 'hidden';
    this.hiddenNow();
  }

  hideMouth() {
    this.face?.set('shut');
    this.face?.mouth('bite');
  }

  // What still shows gets one small splat each, in a run of rising plips.
  async tidyUp() {
    const { cells, brush, sounds } = this.game;
    this.ticks.splice(0).forEach(s => this.edge.sink(s));
    let n = 0;
    for (const s of this.edge.open) {
      this.edge.sink(s);
      brush.echo(s.mid, 40);
      sounds.plip(n++);
      await this.kit.wait(45);
    }
    for (;;) {
      const bare = cells.bare(this.inside);
      if (!bare.length) return;
      brush.echo(Cells.centre(bare[0]), 48);
      cells.set([bare[0]], 1);
      if (n < 24) {
        sounds.plip(n++);
        await this.kit.wait(30);
      }
    }
  }

  // --- faces ---
  faceStep(dt) {
    if (!this.face) return;
    this.face.step(dt);
    const { finger } = this.game;
    const from = this.spine.at(this.faceRider.s);
    if (finger.at) this.face.look(...this.turnedToFace(finger.at.x - from.x, finger.at.y - from.y, from.angle));
  }

  turnedToFace(dx, dy, angle) {
    const c = Math.cos(-angle), s = Math.sin(-angle);
    return [dx * c - dy * s, (dx * s + dy * c) * this.flip];
  }

  // The finger can feel him under the paint, and his face doesn't like it.
  feel(p) {
    const under = (this.state === 'lying' || this.state === 'hidden') && this.contains(p);
    if (under !== this.wasUnder && this.stamped) this.game.brush.bump();
    this.wasUnder = under;
    if (this.state !== 'lying' || !this.faceSpot || !under) return;
    if (dist(p, this.faceSpot) < 85 && this.face.squeeze()) this.kit.sfx('squeak', { vol: 0.8 });
  }

  // --- cutting loose, swimming and coming back ---
  // Nose first along nose(k), and from `settle` on back into his own shape on the sand.
  swim(ms, nose, settle = 0.74) {
    const rope = new Spine(this.spine.points.length - 1, this.spine.length);
    rope.points = this.spine.copy();
    return this.kit.tween(ms, (_, k) => {
      rope.follow(nose(k));
      const back = k > settle ? (k - settle) / (1 - settle) : 0, soft = back * back * (3 - 2 * back);
      this.spine.blend(rope.points, s => this.home(s), soft);
      this.lift = Math.min(1, (1 - back) * 1.6);
      this.calm = 13 * (1 - soft);
    }, 'linear');
  }

  // Bends a lap towards the finger, but keeps 200 away from it so that he never covers what is being painted.
  lure(p, k) {
    const { finger } = this.game;
    if (!finger.down || !finger.at) return p;
    const dx = p.x - finger.at.x, dy = p.y - finger.at.y, d = Math.hypot(dx, dy) || 1;
    const wanted = { x: finger.at.x + (dx / d) * 200, y: finger.at.y + (dy / d) * 200 };
    const pull = (this.pull = mixNum(this.pull || 0, Math.sin(Math.PI * k) * 0.6, 0.06));
    return { x: mixNum(p.x, wanted.x, pull), y: mixNum(p.y, wanted.y, pull) };
  }

  // Whatever he was up to in the picture, he swims off with his whole face and all his hats.
  cutLoose() {
    const { game, frame } = this;
    game.brush.settle();
    this.cutSkin();
    const { ctx } = game.sheet.papers.painting;
    ctx.save();
    ctx.clip(this.outline);
    ctx.clearRect(frame.x, frame.y, frame.w, frame.h);
    this.shadeHole(ctx);
    ctx.restore();
    this.state = 'loose';
    this.shy = false;
    this.spine.lay(s => this.home(s));
    this.wholeFace();
    this.showHats(true);
    // The hole is there at once, so he has to be too, or the sand would flash up for a frame.
    this.draw(game.sheet.papers.live.ctx, 0);
  }

  wholeFace() {
    this.showFace();
    this.face?.only(null);
    this.face?.set('open');
  }

  cutSkin() { this.game.skins.cut(this.slot, this.outline, this.frame.x, this.frame.y); }

  // The rim of the picture throws a shadow into the hole, along its upper left.
  shadeHole(ctx) {
    const rest = new Path2D();
    rest.rect(-900, -900, 1800, 1800);
    rest.addPath(this.outline, new DOMMatrix([1, 0, 0, 1, 8, 11]));
    ctx.fillStyle = 'rgba(43,35,80,.2)';
    ctx.fill(rest, 'evenodd');
  }

  fitIn() {
    const { game } = this;
    game.brush.settle();
    this.pasteSkin();
    game.cells.set(this.inside, 1);
    this.state = 'hidden';
    game.sheet.groups.guests.append(this.group);
    this.showHats(false);
    this.showFace(0);
    game.sounds.fit();
  }

  pasteSkin() { this.game.skins.paste(this.slot, this.outline, this.frame.x, this.frame.y); }

  // --- drawing ---
  // The piece of painting he is, swelling; drawn under the marks of the brush.
  drawBulge(ctx) { this.bulge.draw(ctx); }

  draw(ctx, dt) {
    if (this.state === 'away' || this.free) return;
    show(this.group, true);
    if (this.flying) this.drawAsSwimmer(ctx, dt);
    else this.poseRiders(dt, this.spine.points);
  }

  drawAsSwimmer(ctx, dt) {
    let points = this.spine.rippled(this.ripple, this.time);
    if (this.grow !== 1) points = this.grown(points);
    this.shown = points;
    this.game.skins.swim(ctx, this.slot, points, { flip: this.flip, fat: this.grow * this.fatness, shadow: this.lift + (this.state === 'lying' ? 0.25 : 0), skip: this.tailless ? TAIL_SLICES : 0 });
    this.poseRiders(dt, points);
  }

  // He is on his lap over the sheet. In the finale everybody swims, and nobody lies below them any more.
  get swimming() { return this.state === 'loose' && !this.free; }

  // His outline, rim and all, the way he was drawn just now.
  get silhouette() {
    const fat = this.grow * this.fatness * this.flip;
    return this.rim.map(({ s, side }) => {
      const p = this.spine.at(s, this.shown);
      return { x: p.x - Math.sin(p.angle) * side * fat, y: p.y + Math.cos(p.angle) * side * fat };
    });
  }

  // In the finale the shoal draws him, and everything he has shows again.
  setFree() {
    this.free = true;
    show(this.group, true);
    this.showHats(true);
    this.wholeFace();
    this.face?.mouth('laugh');
  }

  // As part of a giant he is only a shape.
  showExtras(visible) { this.riders.forEach(r => this.showRider(r, visible && r.name !== 'peek' ? 1 : 0)); }

  grown(points) {
    const m = this.spine.middle;
    return points.map(p => ({ x: m.x + (p.x - m.x) * this.grow, y: m.y + (p.y - m.y) * this.grow }));
  }
}
