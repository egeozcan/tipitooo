// Puts the sheet, the brush, the reef and everybody on it together: who hears a finger, and what is drawn when.
import { Brush } from './brush.js';
import { Cells } from './cells.js';
import { PaintedEyes } from './eyes.js';
import { Pinch } from './pinch.js';
import { Reef } from './reef.js';
import { Sheet } from './sheet.js';
import { Skins } from './skins.js';
import { TURN, dist } from './geometry.js';
import { makeSounds } from './sounds.js';
import { Voice } from './voice.js';
import { mixNum } from './rigs.js';
import { biteClip, clothClip, pinchClip } from './art-pinch.js';
import { lidClip, sand, windowClip } from './art-reef.js';
import { Help } from './help.js';
import { LINES } from './lines.js';

const CRAB_R = 100, EYE_R = 80;

export class Game {
  constructor(kit, paints) {
    this.kit = kit;
    this.now = 0;
    kit.stage.defs(pinchClip + clothClip + biteClip + lidClip + windowClip);
    kit.stage.background(sand(kit));
    this.finger = { at: null, down: false };
    this.guests = [];
    this.bits = [];
    this.act = null; // whoever is being painted
    this.gag = null; // the joke with Pinch that is playing
    this.takeover = null; // in the finale the finger does something else
    this.crossedPinch = 0;
    this.slaps = 0;
    this.voice = new Voice(this);
    this.sheet = new Sheet(kit);
    this.sounds = makeSounds(kit);
    this.cells = new Cells();
    this.skins = new Skins(kit, this.sheet);
    this.eyes = new PaintedEyes(this);
    this.brush = new Brush({
      kit, sheet: this.sheet, sounds: this.sounds,
      beforePaint: (a, b, reach) => this.guests.forEach(g => g.before(a, b, reach)),
      onPaint: e => this.painted(e),
    });
    this.reef = new Reef(this, paints);
    this.pinch = new Pinch(this);
    this.help = new Help(this);
    this.listen();
    kit.frame(dt => this.frame(dt));
  }

  // --- touch ---
  listen() {
    const { kit, brush } = this;
    kit.pointer({ down: p => this.down(p), move: p => this.move(p), up: () => this.up() });
    // The kit lets one finger draw. A second one falls on this sheet, which only listens while the first is down.
    const catcher = kit.stage.add('<rect x="-1500" y="-1500" width="4200" height="4200" fill="transparent"/>', { layer: 'front' });
    this.second = kit.tap(catcher, p => { this.secondDown(p); });
    this.second.enabled = false;
    // The sheet has moved under the finger, so its stroke ends here and a new one begins with the next move.
    kit.onLayout(() => brush.end());
  }

  down(stagePoint) {
    const p = this.sheet.fromStage(stagePoint);
    this.second.enabled = true;
    Object.assign(this.finger, { at: p, down: true });
    if (this.takeover) return this.takeover.down(p);
    this.strokeStart = this.now;
    if (this.touchReef(p, stagePoint)) return;
    if (this.finale?.touch(p)) return;
    this.brush.begin(p, { quiet: this.answer(p) });
  }

  move(stagePoint) {
    const p = this.sheet.fromStage(stagePoint), last = this.finger.at;
    this.finger.at = p;
    if (this.takeover) return this.takeover.move(p);
    if (this.finale?.rub(p, dist(p, last))) return;
    if (this.sheet.onReef(p)) return this.brush.end();
    if (!this.brush.touching) this.brush.begin(p, { quiet: true });
    this.gag?.touch(p, true);
    this.guests.forEach(g => g.feel(p));
    this.brush.move(p);
    if (!this.gag && this.pinch.out && dist(p, this.pinch.middle) < 74 && this.now - this.crossedPinch > 1100) this.crossPinch();
  }

  up() {
    this.finger.down = false;
    this.second.enabled = false;
    if (this.takeover) return this.takeover.up();
    const { at } = this.brush;
    this.brush.end();
    this.help.strokeEnded(at, this.act?.waiting[0]?.time - (this.now - this.strokeStart));
  }

  secondDown(stagePoint) {
    const p = this.sheet.fromStage(stagePoint);
    if (this.takeover) return this.takeover.down(p);
    if (this.touchReef(p, stagePoint)) return;
    if (this.finale?.touch(p)) return;
    // A thumb that lies on the glass must not make the other finger's dabs any smaller.
    this.brush.splat(p, { r: this.brush.resting ? 110 : 70, satellites: 5, quiet: this.answer(p) });
  }

  touchReef(p, stagePoint) {
    if (!this.sheet.onReef(p)) return false;
    if (!this.pinch.home && dist(p, this.pinch.middle) < CRAB_R) this.greetPinch();
    else this.reef.touch(stagePoint);
    return true;
  }

  // Who feels this touch? Whoever it is makes the sound; the paint goes down all the same.
  answer(p) {
    if (this.gag?.touch(p, false)) return true;
    if (this.bits.some(b => b.near(p))) return true;
    if (this.act?.wants(p)) return false;
    if (this.pinch.out && dist(p, this.pinch.middle) < CRAB_R) {
      this.crossPinch();
      return true;
    }
    return !!this.eyes.near(p, EYE_R);
  }

  crossPinch() {
    this.crossedPinch = this.now;
    this.pinch.paintedOver(this.brush.paint);
  }

  greetPinch() {
    this.pinch.bounce();
    this.pinch.clack(true);
  }

  painted(e) {
    this.cells.paint(e.a, e.b, e.reach);
    for (const b of [...this.bits]) b.hear(e);
    for (const g of this.guests) g.hear(e);
    this.act?.hear?.(e);
    this.eyes.hear(e);
    this.help.hear(e);
  }

  // --- paint ---
  // The first clam gives the first paint; later any clam the child touches, or the next one by itself.
  choose(clam) {
    this.reef.clams.forEach(c => { c.chosen = c === clam; if (c.awake) c.rest(); });
    this.brush.setPaint(clam.paint);
  }

  chooseClam(clam) {
    if (!clam.awake) {
      clam.squash.kick(6);
      this.kit.sfx('snore', { pitch: 1.6, vol: 0.5 });
      return;
    }
    if (this.act) this.tellAboutClams({ rest: 300, within: 1200 });
    this.choose(clam);
    const to = this.act?.barePoint?.() || { x: this.kit.rand(-280, 280), y: this.kit.rand(-280, 280) };
    clam.spit(to, 60);
  }

  // Once in the game: when the child first touches one, or else in a quiet moment after the stars have left.
  async tellAboutClams({ fits = () => true, ...when }) {
    if (this.saidClams) return;
    const said = await this.voice.say(LINES.clams, { ...when, fits: () => !this.saidClams && fits() });
    this.saidClams ||= said;
  }

  // A blob flies in an arc over reef and sand, and lands with a splat.
  async throwBlob(from, to, paint, r) {
    const { kit } = this;
    const blob = kit.stage.add(`<path d="${kit.art.blob(30, 7, 3)}" fill="${kit.mix(paint.a, '#2B2350', 0.25)}"/><path d="${kit.art.blob(28, 7, 3)}" transform="translate(-2 -3)" fill="${paint.a}"/><path d="M-18-6Q-16-20-3-21" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/>`, { parent: this.sheet.top, ...from, scale: 0.4 });
    await kit.tween(430, (_, k) => {
      blob.set({ x: mixNum(from.x, to.x, k), y: mixNum(from.y - 20, to.y, k) - Math.sin(k * Math.PI) * 150, scale: 0.5 + Math.sin(k * Math.PI) * 0.7 + k * 0.4, rot: k * 300 });
    }, 'linear');
    blob.remove();
    kit.sfx('splash', { pitch: 1.2, vol: 0.6 });
    if (!this.takeover) this.brush.splat(to, { r, satellites: 6, paint, finger: 0 });
  }

  // --- little effects; points in sheet units unless they say otherwise ---
  puff(p, color) { const s = this.sheet.toStage(p); this.kit.puff(s.x, s.y, { color, n: 6 }); }
  ring(p) { const s = this.sheet.toStage(p); this.kit.ring(s.x, s.y); }

  bubbles(stagePoint, n) {
    const { kit } = this;
    for (let i = 0; i < n; i++) {
      kit.after(i * 110, () => {
        kit.sfx('bubble', { pitch: 1.1 + i * 0.25, vol: 0.6 });
        this.bubble(stagePoint, { x: stagePoint.x + kit.rand(-26, 26), y: stagePoint.y - kit.rand(90, 150) }, kit.rand(9, 17), 900);
      });
    }
  }

  bubble(from, to, r, ms) {
    const s = this.kit.stage.add(`<circle r="${r}" fill="#7FE0E4" opacity=".45"/><circle r="${r}" fill="none" stroke="#fff" stroke-width="3.5"/><path d="M${-r * 0.5}-${r * 0.2}Q${-r * 0.4}-${r * 0.55} 0-${r * 0.6}" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/>`, { ...from, scale: 0.3, layer: 'front' });
    s.to({ scale: 1 }, 160, 'back');
    s.to({ x: to.x, y: to.y }, ms, 'out').then(() => s.to({ scale: 1.5, opacity: 0 }, 90)).then(() => s.remove());
  }

  // Shush's breath: bubbles in all directions.
  jet(from) {
    const { kit } = this, at = this.sheet.toStage(from);
    for (let i = 0; i < 16; i++) {
      kit.after(i * 45, () => {
        const a = kit.rand(0, TURN), far = kit.rand(110, 240);
        this.bubble(at, { x: at.x + Math.cos(a) * far, y: at.y + Math.sin(a) * far }, kit.rand(8, 20), 520);
      });
    }
  }

  everyoneGlares(at) {
    this.eyes.allLookAt(at, 1500);
    for (const g of this.guests) if (g.state === 'hidden') g.peekOut?.(1300);
  }

  // Everybody who is already part of the picture jumps in it.
  friendsHop(power, hats = false) {
    for (const g of this.guests) {
      if (g.state !== 'hidden') continue;
      g.bulge.nudge(power);
      if (hats) g.jumpHats();
    }
  }

  // Tiny's giggle shakes the whole picture: first a little, then his tail slaps, and then everything at once.
  whaleGiggles(count) {
    if (count >= 3000) this.friendsHop(0.35);
    const slaps = count >= 6000 ? 2 : count >= 4500 ? 1 : 0;
    if (slaps <= this.slaps) return;
    this.slaps = slaps;
    this.slapOfTheTail();
    if (slaps === 2) this.friendsHop(1.3, true);
  }

  slapOfTheTail() {
    const { kit, brush } = this;
    kit.sfx('splash', { pitch: 0.7 });
    kit.sfx('thud', { pitch: 0.7 });
    for (let i = 0; i < 12; i++) {
      const to = { x: kit.rand(-370, 370), y: kit.rand(-370, 370) }, from = { x: -330, y: 200 };
      brush.throwDrop(from, Math.atan2(to.y - from.y, to.x - from.x), dist(from, to), kit.rand(12, 24), brush.colours()[i % 2], { ms: 420, delay: i * 35, sound: true });
    }
  }

  // --- every frame ---
  frame(dt) {
    this.now += dt;
    this.voice.step();
    const { sheet, eyes, brush, guests } = this, { ctx } = sheet.papers.live;
    sheet.wipeLive();
    brush.step(dt);
    eyes.step(dt);
    guests.forEach(g => g.step(dt));
    this.act?.step?.(dt);
    this.bits.forEach(b => b.step(dt));
    this.help.step(dt);
    this.pinch.step(dt);
    this.reef.step(dt);
    eyes.draw(ctx);
    guests.forEach(g => g.drawBulge(ctx));
    brush.draw();
    const swimmers = guests.filter(g => g.swimming);
    guests.filter(g => !g.swimming).forEach(g => g.draw(ctx, dt));
    swimmers.forEach(g => g.draw(ctx, dt));
    sheet.putOnDecks(swimmers);
    this.finale?.frame(ctx, dt);
  }
}
