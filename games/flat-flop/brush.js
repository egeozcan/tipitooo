// The toy: paint so fat it plops. A glossy blob rides under the finger, lays a ribbon, and the pattern
// jumps up in a wave behind it.
import { Box, dist, turnTowards } from './geometry.js';
import { Spring, clamp, mixNum } from './rigs.js';
import { SPACING, drawMark, splatMarks, splatPath } from './paints.js';
import { SHADE } from './sheet.js';

const RIBBON = 124;
const BLOB = 150;
const REACH = 58; // how far from the finger's path a cell counts as painted
const SHADOW = [5, 7];
const TURN_EVERY = 900; // the paper turns over: base and marks swap
const FAST = 1.4; // units per ms
const REST_MS = 350;
const FILL_MS = 900;
const MAX_MARKS = 70, MAX_DROPS = 12;

const BLOB_SHAPE = 'M-74-6C-76-44-46-73-6-75C36-78 73-50 75-8C77 36 48 73 4 75C-40 77-72 42-74-6Z';
const blobArt = () => `<path d="${BLOB_SHAPE}" fill="#2B2350" opacity=".2" transform="translate(7 11)"/>
  <path class="deep" d="${BLOB_SHAPE}"/><path class="base" d="${BLOB_SHAPE}" transform="translate(-4 -6) scale(.93)"/>
  <path d="M-52-14C-50-40-30-56-8-56C-20-46-36-32-40-10C-42 2-54 0-52-14Z" fill="#fff" opacity=".9"/><circle cx="-40" cy="18" r="6.5" fill="#fff" opacity=".85"/>
  <path d="M40 34C28 52 8 58-6 56" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".28"/>`;

export class Brush {
  // beforePaint(a, b, reach) is told what is about to be painted, onPaint({ a, b, length, reach, splat, echo, finger })
  // what has been. echo is paint that isn't the child's own.
  constructor({ kit, sheet, sounds, beforePaint, onPaint }) {
    Object.assign(this, { kit, sheet, sounds, beforePaint, onPaint });
    this.now = 0;
    this.big = 1; // more for the whale
    this.boost = 1; // more for a child who needs help
    this.paint = null;
    this.stroke = null;
    this.box = new Box(); // what is wet right now
    this.segment = {}; // marks remember it, so they land on the right paper after the wet one has dried
    this.marks = [];
    this.splats = [];
    this.drops = [];
    this.speed = 0;
    this.lastNote = 0;
    this.blob = kit.stage.add(blobArt(), { parent: sheet.addGroup(sheet.top) });
    this.blobSize = new Spring(0, 5.5, 0.38);
    this.stretch = new Spring(0, 5, 0.4);
    this.hop = new Spring(0, 6, 0.3);
    this.heading = 0;
  }

  get touching() { return !!this.stroke; }
  get resting() { return (this.stroke?.rest || 0) > 200; }
  get at() { return this.stroke?.at || null; }
  get size() { return this.big * this.boost; }
  get ribbon() { return RIBBON * this.size; }
  get reach() { return REACH * (1 + (this.size - 1) * 0.97); }

  setPaint(paint) {
    this.paint = paint;
    this.colourBlob();
  }

  colours() { return this.stroke?.flipped ? [this.paint.turned, this.paint.a] : [this.paint.a, this.paint.b]; }

  colourBlob() {
    const [a] = this.colours();
    this.blob.find('.base').setAttribute('fill', a);
    this.blob.find('.deep').setAttribute('fill', this.kit.mix(a, '#2B2350', 0.26));
  }

  // --- the finger ---
  begin(p, { splat = true, quiet = false } = {}) {
    this.stroke = { at: p, last: p, angle: 0, length: 0, turnAt: TURN_EVERY, nextMark: 20, nextDrop: 0, side: 1, flipped: false, moved: 0, rest: 0, fills: 0, restAt: p };
    this.colourBlob();
    this.blobSize.jump(40 / BLOB);
    this.blobSize.target = this.size;
    this.blobSize.kick(16);
    this.kit.sfx('bubble', { vol: 0.8, pitch: this.size > 1.2 ? 0.7 : 1 });
    this.wet = this.kit.steady({ type: 'sine', pitch: 90, vol: 0 });
    if (splat) this.splat(p, { r: 70 * mixNum(1, this.size, 0.7), satellites: 5, quiet });
  }

  move(p) {
    const s = this.stroke;
    if (!s) return;
    const d = dist(p, s.at);
    if (d < 0.5) return;
    s.moved += d;
    if (dist(p, s.restAt) > (s.fills >= 2 ? 40 : 10)) this.wake(p);
    this.lay(s.at, p, d);
    s.at = p;
  }

  end() {
    const s = this.stroke;
    if (!s) return;
    this.burstBalloon();
    this.stroke = null;
    this.lastAt = s.at;
    this.speed = 0;
    this.wet?.stop();
    this.blobSize.target = 0;
    this.dry();
  }

  // --- laying the ribbon ---
  lay(from, to, d) {
    this.beforePaint(from, to, this.ribbon / 2);
    const s = this.stroke;
    const wanted = Math.atan2(to.y - from.y, to.x - from.x);
    s.angle = s.length < 6 ? wanted : turnTowards(s.angle, wanted, Math.min(1, d / 30));
    for (let done = 0; done < d;) {
      const step = Math.min(6, d - done);
      done += step;
      s.length += step;
      const p = { x: from.x + ((to.x - from.x) * done) / d, y: from.y + ((to.y - from.y) * done) / d };
      this.layDisc(p, s.length);
      if (s.length >= s.nextMark) this.addMark(p);
      if (this.speed > FAST && s.length >= s.nextDrop) this.flick(p);
      if (s.length >= s.turnAt) this.turnPaper();
    }
    this.onPaint({ a: from, b: to, length: d, reach: this.reach, splat: false, echo: false, finger: 1 });
  }

  layDisc(p, length) {
    const r = ((RIBBON + 8 * Math.sin(length / 37) + 5 * Math.sin(length / 13)) / 2) * this.size;
    const { wet, shade } = this.sheet.papers;
    this.disc(wet.ctx, p.x, p.y, r, this.colours()[0]);
    this.disc(shade.ctx, p.x + SHADOW[0], p.y + SHADOW[1], r, SHADE.colour);
    this.box.add(p.x, p.y, r + 10);
  }

  disc(ctx, x, y, r, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.fill();
  }

  addMark(p) {
    const { kit } = this;
    const s = this.stroke, { kind } = this.paint, { gap, side } = SPACING[kind];
    s.nextMark += gap * this.size;
    s.side = -s.side;
    if (this.marks.length > MAX_MARKS) this.land(this.marks.shift());
    const off = side * s.side * this.size;
    const wild = this.speed > FAST ? 1.3 : 1;
    this.marks.push({
      kind, colour: this.colours()[1], segment: this.segment, born: this.now + 110,
      x: p.x - Math.sin(s.angle) * off, y: p.y + Math.cos(s.angle) * off,
      angle: s.angle + (kind === 'stripes' ? kit.rand(-0.1, 0.1) : kit.rand(-0.5, 0.5)),
      size: this.size * wild * (kind === 'spots' ? kit.rand(0.84, 1.2) : kit.rand(0.92, 1.08)),
    });
    if (this.now - this.lastNote > 90) {
      this.lastNote = this.now;
      this.sounds.mark(kind, p.y, { big: this.size > 1.3 });
    }
  }

  turnPaper() {
    this.dry();
    this.stroke.turnAt += TURN_EVERY;
    this.stroke.flipped = !this.stroke.flipped;
    this.colourBlob();
    this.kit.sfx('click', { vol: 0.8 });
  }

  // --- splats ---
  splat(p, { r = 70, satellites = 0, drips = false, quiet = false, echo = false, finger = 1, paint = this.paint, delay = 0 } = {}) {
    const { kit } = this;
    this.beforePaint(p, p, r);
    const seed = kit.rand(0, 6);
    const [a, b] = this.stroke?.flipped && finger ? this.colours() : [paint.a, paint.b];
    this.splats.push({ x: p.x, y: p.y, r, drips, seed, kind: paint.kind, a, b, segment: this.segment, born: this.now + delay });
    for (let i = 0; i < satellites && this.drops.length < 40; i++) {
      const angle = seed + (i / satellites) * Math.PI * 2 + kit.rand(-0.35, 0.35);
      this.throwDrop(p, angle, r * kit.rand(1.25, 1.75), kit.rand(6, r > 100 ? 20 : 13), a, { ms: 170, delay });
    }
    if (!quiet) this.sounds.dab(paint.kind, p.y, this.size > 1.3);
    this.onPaint({ a: p, b: p, length: 0, reach: r * 0.85, splat: true, echo, finger });
  }

  // Paint that helps along: no sound, no count.
  echo(p, r) { this.splat(p, { r, quiet: true, echo: true, finger: 0 }); }

  flick(p) {
    const s = this.stroke;
    s.nextDrop = s.length + 90;
    if (this.drops.length >= MAX_DROPS) return;
    const side = this.kit.chance(0.5) ? 1 : -1;
    this.throwDrop(p, s.angle + side * this.kit.rand(0.5, 1.2), this.kit.rand(90, 170), this.kit.rand(12, 22), this.colours()[this.kit.int(0, 1)], { ms: 260, sound: true });
  }

  throwDrop(p, angle, far, r, colour, { ms, delay = 0, sound = false }) {
    this.drops.push({ x: p.x, y: p.y, tx: p.x + Math.cos(angle) * far, ty: p.y + Math.sin(angle) * far, r, colour, born: this.now + delay, ms, sound });
  }

  // A fat drop that leaves the end of a stroke and rolls to where it is needed. r: how big it lands there.
  async roll(from, to, r = 80) {
    const { kit } = this, paint = this.paint;
    const ms = 380 + dist(from, to) * 1.1;
    const ball = kit.stage.add(blobArt(), { parent: this.sheet.top, ...from, scale: 0 });
    ball.find('.base').setAttribute('fill', paint.a);
    ball.find('.deep').setAttribute('fill', kit.mix(paint.a, '#2B2350', 0.26));
    kit.sfx('bubble', { pitch: 0.7 });
    await ball.to({ scale: 0.62 }, 220, 'back');
    const { ctx } = this.sheet.papers.painting;
    let last = from;
    await kit.tween(ms, k => {
      const p = { x: mixNum(from.x, to.x, k), y: mixNum(from.y, to.y, k) };
      ball.set({ ...p, scale: 0.62 + Math.sin(k * 22) * 0.05 });
      this.beforePaint(last, p, 30);
      this.disc(ctx, p.x, p.y, 30, paint.a);
      this.onPaint({ a: last, b: p, length: dist(last, p), reach: 28, splat: false, echo: true, finger: 0 });
      last = p;
    }, 'inOut');
    ball.remove();
    kit.sfx('splash', { pitch: 1.1, vol: 0.6 });
    this.splat(to, { r, satellites: 6, quiet: true, echo: true, finger: 0 });
  }

  // --- resting: the blob fills up like a balloon ---
  wake(p) {
    const s = this.stroke;
    if (s.balloon) this.burstBalloon();
    s.rest = 0;
    s.fills = 0;
    s.restAt = p;
    this.blobSize.target = this.size;
  }

  restStep(dt) {
    const s = this.stroke;
    s.rest += dt;
    if (s.fills >= 2 || s.rest < REST_MS) return;
    s.balloon ||= { k: 0, hum: this.kit.steady({ type: 'sine', pitch: 130, vol: 0.22 }) };
    s.balloon.k = Math.min(1, s.balloon.k + dt / FILL_MS);
    const { k, hum } = s.balloon;
    hum.set({ pitch: 130 + 130 * k });
    this.blobSize.target = this.size * (1 + 0.8 * k) + (k > 0.7 ? Math.sin(this.now / 14) * 0.07 : 0);
    if (k === 1) {
      this.burstBalloon();
      s.fills += 1;
      s.rest = REST_MS - 500;
      this.blobSize.target = s.fills >= 2 ? 0.16 : this.size;
    }
  }

  burstBalloon() {
    const s = this.stroke, b = s.balloon;
    if (!b) return;
    b.hum.stop();
    s.balloon = null;
    if (b.k < 0.15) return;
    const r = mixNum(80, 135, b.k) * mixNum(1, this.size, 0.5);
    this.kit.sfx('splash', { pitch: 0.7, vol: 0.4 + b.k * 0.5 });
    this.splat(s.at, { r, drips: true, satellites: 9, quiet: true });
    this.blobSize.kick(-6);
  }

  // Everything that is wet dries on to the painting. Marks still in the air land there on their own.
  dry() {
    if (!this.box.empty) this.sheet.dry(this.box);
    this.box.clear();
    this.segment = {};
  }

  // Dries everything at once, also what is still in the air: before the scissors come.
  settle() {
    this.dry();
    for (const list of [this.splats, this.marks]) list.splice(0).forEach(m => this.land(m));
    this.drops.splice(0).forEach(d => this.landDrop(d));
  }

  bump() {
    this.hop.kick(9);
    this.kit.sfx('click', { pitch: 0.7, vol: 0.25 });
  }

  // --- every frame ---
  step(dt) {
    this.now += dt;
    const s = this.stroke;
    if (s) {
      const v = s.moved / dt;
      s.moved = 0;
      this.speed = mixNum(this.speed, v, 0.35);
      this.wet?.set({ pitch: 90 + Math.min(1, this.speed / 2) * 70, vol: Math.min(0.09, 0.06 * this.speed) });
      if (v < 0.02) this.restStep(dt);
    }
    this.poseBlob(dt);
  }

  poseBlob(dt) {
    const s = this.stroke;
    if (s) {
      this.blob.x = s.at.x;
      this.blob.y = s.at.y;
      if (this.speed > 0.05) this.heading = turnTowards(this.heading, s.angle, 0.4);
    }
    this.stretch.target = s ? clamp(this.speed / 2.2, 0, 1) : 0;
    const k = this.stretch.step(dt), hop = this.hop.step(dt);
    const size = Math.max(0, this.blobSize.step(dt)) * (1 + hop * 0.4);
    const turn = (this.heading * 180) / Math.PI;
    this.blob.el.setAttribute('transform', size < 0.02 ? 'scale(0)' :
      `translate(${this.blob.x.toFixed(1)} ${(this.blob.y - hop * 20).toFixed(1)}) rotate(${turn.toFixed(1)}) scale(${(size * (1 + 0.35 * k)).toFixed(3)} ${(size * (1 - 0.2 * k)).toFixed(3)}) rotate(${(-turn).toFixed(1)})`);
  }

  // Splats swell and marks jump on the live canvas until they land.
  draw() {
    const { ctx } = this.sheet.papers.live;
    this.splats = this.splats.filter(m => this.animate(ctx, m, 150));
    this.marks = this.marks.filter(m => this.animate(ctx, m, 140));
    this.drops = this.drops.filter(d => this.animateDrop(ctx, d));
    this.sheet.unitSpace(ctx);
  }

  animate(ctx, m, ms) {
    const k = (this.now - m.born) / ms;
    if (k < 0) return true;
    if (k >= 1) {
      this.land(m);
      return false;
    }
    const grow = k < 0.6 ? mixNum(m.r ? 0.5 : 0, 1.25, k / 0.6) : mixNum(1.25, 1, (k - 0.6) / 0.4);
    this.drawThing(ctx, m, m.r ? mixNum(1, grow, 0.75) : grow, m.kind === 'stars' && !m.r ? (1 - k) * -1.57 : 0);
    this.sheet.touched(m.x, m.y, (m.r ? m.r * 1.7 : 90 * m.size) + 8);
    return true;
  }

  drawThing(ctx, m, scale, spin = 0) {
    if (!m.r) {
      this.sheet.turnedSpace(ctx, m.x, m.y, m.angle + spin, scale);
      drawMark(ctx, m.kind, m.colour, { size: m.size, half: this.markHalf(m) });
      return;
    }
    this.sheet.turnedSpace(ctx, m.x, m.y, 0, scale);
    this.splatShape(ctx, m);
    ctx.fillStyle = m.a;
    ctx.fill();
    splatMarks(ctx, m.kind, m.b, m.r, m.seed);
  }

  markHalf(m) { return (RIBBON / 2 - 2) * Math.min(m.size, this.size); }
  splatShape(ctx, m) { splatPath(ctx, m.r, { lobes: m.drips ? 9 : 7, drips: m.drips, seed: m.seed }); }

  land(m) {
    const { wet, shade, painting } = this.sheet.papers;
    const stillWet = m.segment === this.segment && this.stroke;
    const paper = stillWet ? wet : painting;
    if (m.r) {
      const shadow = stillWet ? shade.ctx : painting.ctx;
      this.sheet.turnedSpace(shadow, m.x + SHADOW[0], m.y + SHADOW[1], 0);
      this.splatShape(shadow, m);
      shadow.fillStyle = stillWet ? SHADE.colour : SHADE.faint;
      shadow.fill();
      this.sheet.unitSpace(shadow);
    }
    this.drawThing(paper.ctx, m, 1);
    this.sheet.unitSpace(paper.ctx);
    if (stillWet) this.box.add(m.x, m.y, m.r ? m.r * 1.5 + 12 : 80 * m.size);
  }

  animateDrop(ctx, d) {
    const k = (this.now - d.born) / d.ms;
    if (k < 0) return true;
    if (k >= 1) {
      this.landDrop(d);
      return false;
    }
    const x = mixNum(d.x, d.tx, k), y = mixNum(d.y, d.ty, k), up = Math.sin(Math.PI * k);
    this.sheet.unitSpace(ctx);
    this.disc(ctx, x + 6 + up * 10, y + 8 + up * 18, d.r * 0.9, 'rgba(43,35,80,.12)');
    this.disc(ctx, x, y - up * 22, d.r * (1 + up * 0.35), d.colour);
    this.sheet.touched(x, y, d.r * 2 + 40);
    return true;
  }

  landDrop(d) {
    const { ctx } = this.sheet.papers.painting;
    this.disc(ctx, d.tx + 3, d.ty + 4, d.r, SHADE.faint);
    this.disc(ctx, d.tx, d.ty, d.r, d.colour);
    if (d.sound) this.kit.sfx('tap', { pitch: 1.6, vol: 0.5 });
  }
}
