// Twig, Biscuit or Zig: one chipmunk with two rubber cheeks.
import * as art from './art-chipmunks.js';
import { thingArt, thingLump } from './art-things.js';
import { spots } from './layout.js';
import { bounce, planted } from './motion.js';
import { Spring, clamp, lerp } from './spring.js';

const EMPTY = 0.36; // how plump a cheek is with nothing in it
const FOOT = 128; // from the centre of the face down to the seat
const ARM_REST = 46;
// How far each one stretches for a thing it wants.
const REACH = { twig: { sy: 0.09, rot: 0.55 }, biscuit: { sy: 0.07, rot: 0.7 }, zig: { sy: 0.26, rot: 1.25 } };

export class Sibling {
  constructor({ kit, sounds, loud }, who) {
    Object.assign(this, { kit, sounds, loud, who });
    this.shape = art.FAMILY[who];
    this.pitch = this.shape.pitch;
    this.seat = 0;
    this.moving = false;
    this.hungry = false;
    this.warm = false;
    this.blown = 0;
    this.tremble = 0;
    this.sprite = kit.stage.add('');
    this.build();
    this.sprite.breathe(0.016, 2100 + this.pitch * 500);
    this.relax();
    kit.frame((dt, t) => this.update(dt, t));
  }

  build() {
    const { kit, who, shape } = this;
    const part = (markup, at = {}) => kit.stage.add(markup, { ...at, parent: this.sprite });
    this.tail = part(art.tail(kit, who), art.TAIL_AT[who]).sway(who === 'zig' ? 6 : 3.5, 2300);
    this.tail.el.setAttribute('pointer-events', 'none');
    part(art.body(kit, who));
    this.arms = {
      L: part(art.arm(kit, who, -1), { x: -46, y: 84, rot: -ARM_REST }),
      R: part(art.arm(kit, who, 1), { x: 46, y: 84, rot: ARM_REST }),
    };
    const pouch = side => ({
      side, thing: null, full: false, window: 0, lift: 0,
      plump: new Spring(EMPTY, { hz: 3.1, damp: 0.26 }), squash: new Spring(0, { hz: 4.2, damp: 0.2 }),
      sprite: part(art.cheek(kit, who), { x: side * 48, y: art.CHEEK_Y, scale: EMPTY }),
    });
    this.cheeks = { L: pouch(-1), R: pouch(1) };
    this.muzzle = part('', { y: art.MUZZLE_Y });
    this.eyes = part('', { y: art.EYES_Y });
    this.reach = shape.cheekX;
  }

  // --- standing and looking ---
  get spot() {
    const seat = spots(this.kit).seats[this.seat];
    return this.hidden ? { ...seat, y: spots(this.kit).log.y + 58 } : seat;
  }

  place() { if (!this.moving) this.sprite.set(this.spot); }

  get full() { return Object.values(this.cheeks).filter(c => c.full); }
  get mouth() { return this.muzzle.center(); }
  cheekOf(thing) { return Object.values(this.cheeks).find(c => c.full && c.thing === thing); }

  face(mouth, mood) {
    if (mouth !== this.mouthPose) this.muzzle.art(art.muzzle(this.kit, this.who, (this.mouthPose = mouth)));
    if (mood !== this.mood) this.eyes.art(art.eyes(this.kit, 52, 10, (this.mood = mood)));
  }

  // An expression for a while, then back to whatever this chipmunk feels like.
  show(mouth, mood, ms) {
    const mine = (this.expression = {});
    this.face(mouth, mood);
    if (ms) this.kit.after(ms, () => { if (this.expression === mine) this.relax(); });
  }

  relax() {
    this.expression = null;
    const n = this.full.length;
    if (this.breath) this.face('mmf', 'wide');
    else if (n === 2) this.face('mmf', 'shut');
    else if (this.hungry && !n) this.face('open', 'open');
    else if (n) this.face('mmf', 'open');
    else this.face(this.cheerful ? 'laugh' : 'grin', 'open');
  }

  look(dx, dy, ms = 160) { this.eyes.to({ x: dx * 6, y: art.EYES_Y + dy * 5 }, ms); }
  lookAt(p) {
    const d = Math.hypot(p.x - this.sprite.x, p.y - this.sprite.y) || 1;
    this.look((p.x - this.sprite.x) / d, (p.y - this.sprite.y) / d);
  }

  setHungry(on) {
    this.hungry = on;
    this.look(0, on ? -1 : 0);
    this.relax();
  }

  update(dt, t) {
    for (const c of Object.values(this.cheeks)) {
      if (c.plump.resting && c.squash.resting && c.lift === c.lifted) continue;
      const k = Math.max(0.06, c.plump.step(dt));
      const q = clamp(c.squash.step(dt), -0.45, 0.45);
      c.lifted = c.lift;
      c.sprite.fx = { x: 0, y: -c.lift, rot: 0, sx: 1 + q, sy: 1 - q };
      c.sprite.set({ scale: k, x: c.side * lerp(48, this.reach, (k - EMPTY) / (1 - EMPTY)) });
    }
    // Set after breathing has run, so the shiver rides on top of it.
    if (this.breath) this.sprite.idle.rot = Math.sin(t * 0.055) * this.tremble;
  }

  bend(ms, shape) { return this.sprite.react(ms, k => planted(FOOT, shape(k)), 'settle'); }
  hop(height = 24) { return bounce(this.sprite, height, 420, FOOT); }
  wobble(deg = 9, ms = 620) { return this.bend(ms, k => ({ rot: Math.sin(k * Math.PI * 4) * deg * (1 - k) })); }
  jiggle(cheek, speed = 4) { cheek.squash.kick(speed); }
  // "Me! In here!"
  hopCheek(cheek, height = 24) {
    cheek.squash.kick(4);
    return this.kit.tween(460, k => { cheek.lift = Math.abs(Math.sin(k * Math.PI * 1.5)) * height * (1 - k * 0.5) * (k < 1 ? 1 : 0); }, 'linear');
  }

  // --- what is in there? ---
  fill(cheek, thing) {
    cheek.thing = thing;
    cheek.full = true;
    cheek.sprite.find('.inside').innerHTML = thingArt(this.kit, thing.id);
  }

  // The skin goes thin and the picture shows through; then it fades to cheek.window.
  reveal(cheek, ms = 500, level = 1) {
    const pic = cheek.sprite.find('.pic');
    const mine = (cheek.showing = {});
    const fade = (to, time) => {
      const from = Number(pic.getAttribute('opacity'));
      this.kit.tween(time, k => { if (cheek.showing === mine) pic.setAttribute('opacity', lerp(from, to, k)); });
    };
    fade(level, 90);
    this.kit.after(ms, () => { if (cheek.showing === mine) fade(cheek.full ? cheek.window : 0, 260); });
  }

  // In the first round there is nothing to remember yet: the picture stays.
  stayClear(cheek) {
    cheek.window = 0.8;
    this.reveal(cheek, 900);
  }

  hidePicture(cheek) {
    cheek.showing = null;
    cheek.window = 0;
    cheek.sprite.find('.pic').setAttribute('opacity', 0);
    this.smooth(cheek);
  }

  // The skin pulls tight round the thing, like a cat under a blanket.
  bulge(cheek, { ms = 400, colour = false } = {}) {
    const { kit } = this;
    const f = art.fur(kit, this.who);
    const lump = cheek.sprite.find('.lump'), skin = cheek.sprite.find('.skin');
    lump.innerHTML = colour ? thingArt(kit, cheek.thing.id) : thingLump(kit, cheek.thing.id, f.skin, f.shade);
    const mine = (cheek.bulging = {});
    const draw = k => {
      lump.setAttribute('opacity', clamp(k * 3, 0, 1));
      lump.setAttribute('transform', `translate(${cheek.side * 8 * k} 0) scale(${lerp(0.5, 1, k)})`);
      skin.setAttribute('transform', `scale(${lerp(1, 0.6, k)})`);
    };
    const step = (time, from, to, ease) => kit.tween(time, k => { if (cheek.bulging === mine) draw(lerp(from, to, k)); }, ease);
    step(130, 0, 1, 'back');
    if (ms) kit.after(130 + ms, () => { if (cheek.bulging === mine) step(320, 1, 0, 'back').then(() => { if (cheek.bulging === mine) this.smooth(cheek); }); });
  }

  smooth(cheek) {
    cheek.bulging = null;
    cheek.sprite.find('.lump').setAttribute('opacity', 0);
    cheek.sprite.find('.skin').removeAttribute('transform');
  }

  peek(cheek) {
    cheek.squash.kick(5);
    this.reveal(cheek, 500);
    this.show('mmf', 'wide', 520);
    this.sounds.mmf(this.pitch);
    this.kit.sfx('squeak', { pitch: this.pitch, vol: 0.5 });
    this.kit.after(150, () => cheek.thing?.noise({ muffled: true }));
  }

  // --- in and out ---
  // Resolves when the mouth has snapped shut; `settled` follows when the cheek has ballooned.
  async slurp(thing, cheek, { ms = 450, height = 140, spin = 200, quick = false } = {}) {
    const { kit } = this;
    cheek.thing = thing;
    const from = thing.sprite.rides ? thing.sprite.center() : thing.sprite;
    this.lookAt(from);
    this.show('gape', 'wide');
    this.gape(quick ? 100 : 150);
    this.stretchFor(from, ms + (quick ? 100 : 150));
    if (this.who === 'twig') this.arms.R.to({ rot: -150 }, 200, 'back');
    await kit.wait(quick ? 80 : 150);
    this.sounds.slurp(this.pitch);
    thing.lift();
    await thing.fly(() => ({ ...this.mouth, scale: 0.25 }), { ms, height, spin, grow: k => k * k });
    thing.goInside();
    this.shut(cheek, thing);
  }

  gape(ms) {
    this.kit.tween(ms, k => {
      const jaw = this.mouthPose === 'gape' && this.muzzle.find('.jaw');
      if (jaw) jaw.setAttribute('transform', `scale(${1 + 0.35 * k} ${1 + 0.75 * k})`);
    }, 'back');
  }

  stretchFor(p, ms) {
    const { sy, rot } = REACH[this.who];
    const lean = clamp((p.x - this.sprite.x) / 24, -13, 13) * rot;
    this.bend(ms, k => {
      const wind = k < 0.2 ? Math.sin((k / 0.2) * Math.PI) * 0.09 : 0;
      const pull = k < 0.2 ? 0 : Math.sin(((k - 0.2) / 0.8) * Math.PI * 0.62) / 0.93;
      return { sy: 1 - wind + sy * pull, sx: 1 + wind - sy * 0.45 * pull, rot: lean * pull };
    });
  }

  shut(cheek, thing) {
    const { kit } = this;
    this.look(0, this.hungry ? -1 : 0);
    this.restArms();
    this.fill(cheek, thing);
    this.show('mmf', 'shut', 420);
    const heavy = this.who === 'biscuit' ? 0.2 : 0.12;
    this.bend(420, k => { const a = Math.sin(k * Math.PI * 2.5) * (1 - k) * heavy; return { sx: 1 + a, sy: 1 - a }; });
    if (this.who === 'biscuit') kit.sfx('chomp', { pitch: 0.7, vol: 0.6 });
    cheek.plump.target = 1;
    cheek.plump.kick(3);
    this.sounds.stretch(this.pitch);
    kit.after(250, () => kit.sfx('pop', { pitch: this.pitch }));
  }

  // PTOO! `goal` is where the thing lands.
  async ptoo(cheek, goal, { ms = 600, height = 260 } = {}) {
    const { kit } = this;
    const { thing } = cheek;
    this.letGo(cheek);
    cheek.squash.kick(9);
    cheek.plump.target = 0.8;
    this.show('pursed', 'crossed');
    this.bend(120, k => ({ sy: 1 - 0.14 * k, sx: 1 + 0.1 * k, rot: 5 * k }));
    await kit.wait(120);
    this.hidePicture(cheek);
    cheek.plump.target = EMPTY;
    cheek.plump.kick(-7);
    cheek.squash.kick(-4);
    this.sounds.ptoo(this.pitch);
    this.loud();
    const mouth = this.mouth;
    const aim = Math.sign(goal().x - mouth.x);
    kit.puff(mouth.x + aim * 44, mouth.y - 62, { n: 4 });
    thing.appear({ ...mouth, scale: 0.25, rot: 0 });
    this.show('oh', 'wide', 320);
    this.recoil();
    await thing.fly(goal, { ms, height, spin: 360, grow: k => Math.min(1, k * 2.2) });
  }

  recoil() {
    this.bend(820, k => ({ rot: -14 * Math.exp(-4.2 * k) * Math.cos(k * Math.PI * 5) * Math.min(1, k * 12), sy: 1 + 0.08 * Math.sin(k * Math.PI * 4) * (1 - k) }));
    this.kit.after(330, () => { if (!this.expression) this.show('laugh', 'happy', 700); });
  }

  // The cheek is empty from this moment on, whatever is still flying.
  letGo(cheek) {
    cheek.full = false;
    this.breath = null;
    this.tremble = 0;
    this.sprite.idle.rot = 0;
  }

  holdBreath(cheek) {
    this.breath = cheek;
    this.tremble = Math.min(4.5, this.tremble + 1.4);
    cheek.plump.target = 1.15;
    cheek.squash.kick(3);
    this.sounds.stretch(this.pitch * 1.2);
    this.relax();
  }

  raspberry(tired = false) {
    this.blown++;
    this.show('raspberry', 'shut', tired ? 720 : 460);
    this.sounds.raspberry(0.8 + this.pitch * 0.2, tired);
    const tongue = this.muzzle.find('.tongue');
    this.kit.tween(tired ? 700 : 420, k => tongue.setAttribute('transform', `translate(0 8) scale(${1 + Math.sin(k * 40) * 0.12} ${0.75 + Math.abs(Math.sin(k * 34)) * 0.6}) translate(0 -8)`), 'linear');
    for (const c of Object.values(this.cheeks)) if (!c.full) c.squash.kick(4);
    this.bend(420, k => ({ rot: Math.sin(k * 40) * 1.6, sy: 1 - 0.05 * Math.sin(k * Math.PI) }));
    if (this.blown % 3 === 0) this.kit.after(440, () => { this.sounds.hic(this.pitch); this.hop(20); });
  }

  // A worn-out cheek swells halfway and gives up.
  flop() {
    const { R } = this.cheeks;
    R.plump.target = 0.72;
    this.show('mmf', 'shut');
    this.sounds.stretch(this.pitch * 0.8);
    this.kit.after(320, () => { R.plump.target = EMPTY; this.raspberry(true); });
  }

  // "Mmf!" There is no room left.
  strain() {
    for (const c of this.full) { c.plump.kick(4); c.squash.kick(4); }
    this.show('mmf', 'shut', 620);
    this.sounds.mmf(this.pitch);
    this.bend(500, k => ({ sy: 1 + 0.1 * Math.sin(k * Math.PI), rot: Math.sin(k * 30) * 2 * (1 - k) }));
  }

  pointAt(p, ms = 0) {
    const s = this.arms.R.center();
    const to = (Math.atan2(p.y - s.y, p.x - s.x) * 180) / Math.PI - 90;
    this.arms.R.to({ rot: to }, 220, 'back');
    if (ms) this.kit.after(ms, () => this.restArms());
  }

  // Paws on the tummy, or held out to something warm.
  restArms() { this.arms.R.to({ rot: this.warm ? -100 : ARM_REST }, 260, 'back'); }

  // Leaps or shuffles to wherever `seat` now is; the cheeks lag behind.
  async travel({ ms, height, delay = 0 }) {
    this.moving = true;
    await this.kit.wait(delay);
    const from = { x: this.sprite.x, y: this.sprite.y };
    const hops = height < 60 ? 3 : 1;
    this.sprite.react(ms, k => ({ sy: 1 + Math.sin(k * hops * Math.PI) * 0.1, sx: 1 - Math.sin(k * hops * Math.PI) * 0.06, rot: hops === 1 ? Math.sin(k * Math.PI * 2) * 7 : Math.sin(k * hops * Math.PI) * 5 }), 'settle');
    let beat = 0;
    await this.kit.tween(ms, k => {
      const to = this.spot;
      this.sprite.set({ x: lerp(from.x, to.x, k), y: lerp(from.y, to.y, k) - Math.abs(Math.sin(k * hops * Math.PI)) * height, scale: to.scale });
      if (Math.floor(k * hops * 2) > beat) {
        beat++;
        for (const c of this.full) c.squash.kick(beat % 2 ? 5 : -5);
        if (hops > 1) this.kit.sfx('tap', { pitch: this.pitch, vol: 0.4 });
      }
    }, 'linear');
    this.moving = false;
    this.place();
    this.bend(420, k => { const a = Math.sin(k * Math.PI * 2.5) * (1 - k) * 0.16; return { sx: 1 + a, sy: 1 - a }; });
    this.kit.sfx('thud', { pitch: 1.3 * this.pitch, vol: 0.5 });
    for (const c of this.full) c.squash.kick(6);
  }
}
