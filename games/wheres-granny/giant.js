// The rig of a hill that is a hedgehog. All its looks are dials from 0 to 1 that can be turned one by one,
// so the same drawing goes from "just a hill" to Granny sitting up.
import { DAISY, EARS, EYES, NOSE, SPECS, SPIKES, domeTop, giantArt, pinesOf } from './giant-art.js';
import { clamp, lerp, move, show, write } from './paint.js';
import { spring } from './spring.js';

const REST = {
  raise: 0, moss: 1, bristle: 0, spikes: 0, ears: 0, smile: 0, blush: 0, specs: 0,
  lidL: 0, lidR: 0, lookX: 0, lookY: 0, // lids: 0 shut, 1 sly, 1.6 wide open
  joy: 0, squeeze: 0, puff: 0, breath: 0.022, hoo: 0, whiskers: 0, tiptoe: 0, step: 0, jingle: 0, sniff: 0,
};
const FACE_RAISE = 90;
const CALM_FRAMES = 3; // a sleeping hill is redrawn every third frame: enough for its slow breath, and easy on old tablets

export class Giant {
  constructor(kit, { who, look, skipSide = false, parent }) {
    this.kit = kit;
    this.who = who;
    this.sprite = kit.stage.add(giantArt(kit, who, look, skipSide), { layer: 'back', parent });
    this.at = { x: 600, y: 540, scale: 1 };
    this.dials = { ...REST };
    this.turning = {};
    this.lively = 0; // ms for which every frame counts
    this.skipped = Math.floor(kit.rand(0, CALM_FRAMES));
    this.jelly = spring();
    this.bounce = spring({ stiffness: 260, damping: 9 });
    this.phase = kit.rand(0, 6);
    const pines = this.sprite.findAll('.pine');
    this.pines = pinesOf(skipSide).sort((a, b) => b.crest - a.crest)
      .map((p, i) => ({ ...p, y: p.crest ? p.y + 12 : p.y, el: pines[i], flutter: 0 }));
    this.spikes = this.sprite.findAll('.spike').map((el, i) => ({ ...SPIKES[i], el }));
    this.part = Object.fromEntries(['breath', 'face', 'skin', 'moss', 'blush', 'smile', 'lips', 'tongue', 'nose', 'nose-grass', 'specs', 'daisy', 'feet', 'whole']
      .map(name => [name, this.sprite.find(`.${name}`)]));
    this.ears = this.sprite.findAll('.ear');
    this.feet = this.sprite.findAll('.foot');
    this.whiskers = this.sprite.findAll('.whiskers');
    this.eyes = this.sprite.findAll('.eye').map(el => ({
      side: Number(el.dataset.side), el,
      ...Object.fromEntries(['ball', 'slit', 'pupil', 'lid', 'joy'].map(n => [n, el.querySelector(`.${n}`)])),
    }));
  }

  // Turns one dial over time. A newer turn of the same dial takes over.
  dial(name, to, ms = 300, ease = 'inOut') {
    const from = this.dials[name];
    const id = (this.turning[name] = {});
    this.stir(ms);
    return this.kit.tween(ms, k => { if (this.turning[name] === id) this.dials[name] = lerp(from, to, k); }, ease);
  }
  set(dials) {
    for (const name in dials) this.turning[name] = null;
    Object.assign(this.dials, dials);
    this.stir();
  }
  stir(ms = 0) { this.lively = Math.max(this.lively, ms + 100); }

  // --- where things are ---
  get size() {
    const { puff, breath } = this.dials;
    const swell = Math.sin(this.phase) * breath;
    return { sx: 1 + puff * 0.5 - this.bounce.a * 0.5, sy: 1 + puff + swell + this.bounce.a, skew: this.jelly.a * 0.16 };
  }
  // From the hill's own units to stage units, along with every wobble. This is how friends ride on it.
  toStage(p) {
    const { x, y, scale } = this.at;
    const { sx, sy, skew } = this.size;
    const lift = this.dials.tiptoe * 45;
    return { x: x + scale * (p.x * sx - p.y * sy * Math.tan(-skew * Math.PI / 180)), y: y + scale * (p.y * sy - lift) };
  }
  toOwn(pt) {
    const { x, y, scale } = this.at;
    return { x: (pt.x - x) / scale, y: (pt.y - y) / scale };
  }
  contains(pt, margin = 20) {
    const p = this.toOwn(pt);
    return Math.abs(p.x) < 380 + margin && p.y > domeTop(p.x) - margin;
  }
  onFace({ x, y }) { return this.toStage({ x, y: y - FACE_RAISE * this.dials.raise }); }
  noseAt() { return this.onFace(NOSE); }
  eyeAt(side) { return this.onFace({ x: side * EYES.x, y: EYES.y }); }

  // --- small reactions ---
  flutterNear(pt) {
    this.stir(700);
    const p = this.toOwn(pt);
    for (const pine of this.pines) if (Math.hypot(pine.x - p.x, pine.y - 70 - p.y) < 130) pine.flutter = 1;
  }
  flutterAll() {
    this.stir(700);
    this.pines.forEach(p => { p.flutter = 1; });
  }

  lookAt(pt, ms = 160) {
    const eye = this.eyeAt(1);
    const d = Math.hypot(pt.x - eye.x, pt.y - eye.y) || 1;
    this.dial('lookX', (pt.x - eye.x) / d, ms);
    this.dial('lookY', (pt.y - eye.y) / d, ms);
  }
  lookAhead(ms = 160) { this.dial('lookX', 0, ms); this.dial('lookY', 0.15, ms); }

  // Opens one eye, looks at the child, winks, and glances at `target` before it closes again.
  async wink(target) {
    if (this.winking || this.dials.raise) return;
    const mine = (this.winking = {});
    const { kit } = this;
    const step = async (ms, fn) => {
      if (this.winking !== mine) return;
      fn();
      await kit.wait(ms);
    };
    this.set({ lookX: 0, lookY: 0.15 });
    await step(250, () => { kit.sfx('hum', { pitch: 1.4, vol: 0.4 }); this.dial('lidR', 1.15, 250, 'back'); });
    await step(500, () => {});
    await step(160, () => this.dial('lidR', 0, 130, 'in'));
    await step(160, () => {
      this.dial('lidR', 1.15, 150, 'out');
      kit.sfx('ding', { pitch: 1.5 });
      const eye = this.eyeAt(1);
      kit.sparkle(eye.x + 30 * this.at.scale, eye.y - 30 * this.at.scale, { n: 5 });
    });
    await step(500, () => target && this.lookAt(target));
    await step(250, () => this.dial('lidR', 0, 250));
    if (this.winking === mine) this.winking = null;
  }
  // Caught! The eye is shut before anybody can turn round.
  snapShut() {
    if (!this.winking) return;
    this.winking = null;
    this.dial('lidR', 0, 80, 'in');
    this.kit.sfx('click');
  }

  sniff() {
    this.dials.sniff = 1;
    this.dial('sniff', 0, 520, 'linear');
  }

  // --- drawing ---
  update(dt, t) {
    this.phase += (dt / 4200) * Math.PI * 2;
    this.bounce.step(dt);
    if (this.isCalm(dt)) return;
    const { at, dials: d } = this;
    this.sprite.set(at);
    const { sx, sy, skew } = this.size;
    write(this.part.breath, 'transform', `translate(0 ${(-45 * d.tiptoe).toFixed(1)}) skewX(${skew.toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)})`);
    this.drawPines(dt, t);
    this.drawFace(t);
    this.drawFeet(t);
  }

  // Calm: nothing moves but its own breath. Then most frames can be left out.
  isCalm(dt) {
    const { x, y, scale } = this.at;
    const place = `${x} ${y} ${scale}`;
    const moved = place !== this.place;
    this.place = place;
    this.lively -= dt;
    if (moved || this.lively > 0 || Math.abs(this.jelly.a) > 0.2 || Math.abs(this.bounce.a) > 0.002) this.skipped = CALM_FRAMES;
    if (++this.skipped < CALM_FRAMES) return true;
    this.skipped = 0;
    return false;
  }

  drawPines(dt, t) {
    const { bristle, spikes } = this.dials;
    for (const p of this.pines) {
      p.flutter = Math.max(0, p.flutter - dt / 700);
      const wave = Math.sin(t / 900 - p.x / 140) * 3 * (1 - bristle * 0.6) + Math.sin(t / 38 + p.x) * 9 * p.flutter;
      move(p.el, p.x, p.y, p.angle * lerp(0.35, 1, bristle) + wave, p.crest ? 1 : 0.9);
    }
    this.spikes.forEach((p, i) => {
      const grown = clamp(spikes * this.spikes.length - i, 0, 1);
      show(p.el, grown > 0);
      if (grown) move(p.el, p.x, p.y, p.angle, this.kit.ease.back(grown));
    });
  }

  drawFace(t) {
    const { part, dials: d } = this;
    move(part.face, 0, -FACE_RAISE * d.raise);
    write(part.moss, 'fill-opacity', d.moss.toFixed(2)); // cheaper than fading the group
    show(part.moss, d.moss > 0.01);
    show(part.skin, d.moss < 0.99); // its edge would shine through as a hairline
    write(part.blush, 'opacity', d.blush.toFixed(2));
    this.ears.forEach((el, i) => {
      show(el, d.ears > 0);
      move(el, (i ? 1 : -1) * EARS.x, EARS.y, Math.sin(t / 420 + i) * 4 * d.ears, d.ears);
    });
    const twitch = Math.sin(d.sniff * Math.PI * 4) * d.sniff;
    move(part.nose, 0, -6 * Math.abs(twitch) - 8 * d.hoo, twitch * 4, 1 + Math.abs(twitch) * 0.07);
    write(part['nose-grass'], 'opacity', (1 - d.raise).toFixed(2));
    this.whiskers.forEach((el, i) => write(el, 'transform',
      `scale(${i ? 1 : -1} 1) translate(8 -30) rotate(${(-22 * d.whiskers + Math.sin(t / 600) * 1.5).toFixed(1)}) translate(-8 30)`));
    this.drawMouth();
    this.eyes.forEach(e => this.drawEye(e, t));
    if (part.specs) this.drawTreasures(t);
  }

  // The sandy path at the foot of the hill bends into a smile.
  drawMouth() {
    const { smile, hoo } = this.dials;
    const w = 100 - 6 * hoo, top = -14 - 8 * smile, deep = lerp(8, 62 + 34 * hoo, smile);
    write(this.part.lips, 'd', `M${-w} ${top}Q0 ${top + 6 + 12 * smile} ${w} ${top}C${w * lerp(1, 0.86, smile)} ${top + deep * 1.1} ${-w * lerp(1, 0.86, smile)} ${top + deep * 1.1} ${-w} ${top}Z`);
    const tint = this.kit.mix(this.kit.color.sand.shade, this.kit.color.ink.shade, clamp(smile * 1.6, 0, 1));
    write(this.part.lips, 'fill', tint);
    write(this.part.lips, 'stroke', tint);
    show(this.part.tongue, smile > 0.5);
    if (smile > 0.5) write(this.part.tongue, 'd', `M-46 ${top + deep * 0.66}Q0 ${top + deep * 0.36} 46 ${top + deep * 0.66}Q0 ${top + deep * 0.98}-46 ${top + deep * 0.66}Z`);
  }

  drawEye({ side, ball, slit, pupil, lid, joy }, t) {
    const d = this.dials;
    const open = d.joy > 0.5 ? 0 : d[side < 0 ? 'lidL' : 'lidR'];
    const edge = 34 - 46 * open;
    write(slit, 'y', edge.toFixed(1));
    write(slit, 'height', Math.max(0, 42 - edge).toFixed(1));
    show(ball, open > 0.02);
    move(pupil, d.lookX * 13, d.lookY * 13);
    const tight = d.squeeze * (1 + 0.5 * Math.sin(t / 45 + side));
    move(lid, 0, -46 * open + 5 * tight, side * 6 * tight, 1 + 0.06 * tight, 1 - 0.22 * tight);
    show(lid, d.joy <= 0.5);
    show(joy, d.joy > 0.5);
  }

  drawTreasures(t) {
    const { specs, raise, jingle } = this.dials;
    const { hang, worn } = SPECS;
    const small = this.at.scale < 0.8 ? 0.6 : hang.scale;
    const swing = Math.sin(t / 700) * 3 * (1 - specs) + Math.sin(t / 60) * 14 * jingle;
    move(this.part.specs, lerp(hang.x, worn.x, specs), lerp(hang.y, worn.y, specs) + FACE_RAISE * (1 - raise) * specs, lerp(hang.rot, 0, specs) + swing, lerp(small, 1, specs));
    move(this.part.daisy, lerp(DAISY.rest.x, DAISY.up.x, raise), lerp(DAISY.rest.y, DAISY.up.y, raise), Math.sin(t / 800) * 6);
  }

  drawFeet(t) {
    const { tiptoe, step } = this.dials;
    show(this.part.feet, tiptoe > 0);
    move(this.part.feet, 0, -45 * tiptoe);
    write(this.part.whole, 'clip-path', tiptoe > 0 ? this.part.whole.dataset.cut : 'none'); // cut off above the feet
    if (tiptoe) this.feet.forEach((el, i) => move(el, (i ? 1 : -1) * 120, -20 * clamp(Math.sin(step * Math.PI + i * Math.PI), 0, 1) * tiptoe));
  }
}
