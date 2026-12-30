// One animal in bed (or the rooster on his post): where its head is, how it feels, and its prints.
// Numbers are changed from outside or by step(); draw() puts them on the screen.
import { SLOTS, eyesSvg, headSvg, mouthSvg, pawSvg } from './art-faces.js';
import { chestSvg, gluedStraws } from './art-rooster.js';
import { LIPS, cleanSvg, dimpleSvg, printSvg } from './art-print.js';
import { REACT } from './reactions.js';
import { add, clamp, dough, ease, f1, turn } from './shapes.js';

export const LIFT = 115, LIFT_LONG = 150;
let ids = 0;

export class Sleeper {
  // mount: {base(): offset of its parent in stage units, body, head, front: <g> elements to draw into}
  constructor(world, { who, mount, place, scale, onPost = false }) {
    const { kit } = world;
    Object.assign(this, { world, kit, who, mount, scale, onPost, id: ids++ });
    this.r = world.recipes[who];
    this.reach = this.r.reach || 80;
    this.place = { ...place };
    this.n = 0; // counted at finger-down, decides everything
    this.shown = 0; // the prints that can be seen
    this.mode = 'rest';
    this.lift = 0; this.liftV = 0; this.liftGoal = LIFT;
    this.steer = { x: 0, y: 0 };
    this.swing = null; // the twang after letting go
    this.nudge = { x: 0, y: 0 }; // a bonk from the neighbour
    this.away = { x: 0, y: 0, rot: 0 }; // where the story sends the head
    this.lean = 0; this.hop = 0; this.sink = 0; this.roll = 0; this.duck = 0; this.tremble = 0; this.push = 0; this.rise = 0;
    this.cheek = 0; this.cheekNow = 0; // -1: left cheek up, 1: right
    this.squash = 0; this.squashV = 0;
    this.tall = 0; // 1 while the rooster sits up to show his plastered chest
    this.earNow = 0; this.lastX = null;
    this.feet = 0; this.pat = 0; this.pop = 1; this.shoulders = 0;
    this.cover = null; // the quilt over the head
    this.part = null;
    this.phase = kit.rand(0, 6);
    this.prints = SLOTS.map(() => null);

    const make = (parent, html) => { const g = this.svg('g'); g.innerHTML = html; parent.append(g); return g; };
    this.bodyEl = this.svg('path');
    this.bodyEl.setAttribute('fill', this.r.body || this.r.fur);
    this.neckShade = this.svg('path');
    this.neckShade.setAttribute('fill', kit.color.cocoa.shade);
    this.neckShade.setAttribute('opacity', '.14');
    mount.body.append(this.bodyEl, this.neckShade);
    if (this.r.big) this.chest = make(mount.body, chestSvg(kit));
    this.head = make(mount.head, headSvg(kit, this.r));
    this.eyesEl = this.head.querySelector('.eyes');
    this.mouthEl = this.head.querySelector('.mouth');
    this.pawEl = this.head.querySelector('.paw');
    this.pawEl.innerHTML = pawSvg(kit, this.r);
    this.ears = [...this.head.querySelectorAll('.ear')].map(el => ({ el, x: +el.dataset.x, y: +el.dataset.y, rot: +el.dataset.rot, side: +el.dataset.side }));
    this.slotsHead = this.head.querySelector('.slots');
    this.slotsHead.setAttribute('clip-path', 'url(#jammy-kisses-head)');
    this.slotsChest = this.chest?.querySelector('.slots');
    this.setMood('awake');
    if (this.chest && !onPost) this.chest.querySelectorAll('.legs').forEach(e => e.remove());
  }

  svg(tag) { return this.world.svg(tag); }

  // --- mood ---
  setMood(mood, look) {
    const l = look || (this.mood === mood ? this.look : null) || [0, 0];
    const key = mood + l;
    this.mood = mood;
    this.look = l;
    if (key === this.moodKey) return this;
    this.moodKey = key;
    this.eyesEl.innerHTML = eyesSvg(this.kit, this.r, mood, l);
    this.eyesEl.querySelectorAll('.tp-eyes').forEach(e => { e.style.animationDelay = `${-((this.id * 1.37) % 5)}s`; });
    this.mouthEl.innerHTML = mouthSvg(this.kit, this.r, mood);
    return this;
  }

  // Looks towards a point of the stage.
  lookAt(p, mood = this.mood) {
    const c = this.centre(), dx = p.x - c.x, dy = p.y - c.y, d = Math.hypot(dx, dy) || 1;
    return this.setMood(mood, [Math.round((dx / d) * 3) / 3 * 1.6, Math.round((dy / d) * 3) / 3 * 1.4]);
  }

  // The face it wears when nothing happens.
  calm() {
    const { world } = this;
    if (this.n > 2 && this.chest) return this.setMood('glum');
    if (world.pretending?.(this)) return this.setMood('pretend');
    return this.setMood(this.n >= 2 ? 'bliss' : 'eager');
  }

  // --- places, in stage units ---
  base() { return this.mount.base(); }
  rest() { return add(this.base(), this.place); }
  offset() {
    const s = this.swing ? this.swing.now : this.steer;
    return {
      x: s.x + this.nudge.x + this.away.x + this.tremble,
      y: s.y - this.lift + this.nudge.y + this.away.y + this.sink * 25 + this.duck - this.hop - 45 * this.tall * this.scale - this.rise - this.push * 12,
    };
  }
  centre() { return add(this.rest(), this.offset()); }
  tilt() { return this.cheekNow * -30 + this.lean + this.roll + this.away.rot + clamp((this.swing ? this.swing.now.x : this.steer.x) * 0.2, -16, 16) + (this.spin || 0); }
  slot(i) {
    const q = SLOTS[i];
    if (i < 3) return add(this.centre(), turn(q, this.tilt(), this.scale));
    return add(this.chestAt(), turn(q, 0, this.scale));
  }
  chestAt() {
    const o = this.offset(), k = this.onPost ? 1 : 0.1;
    return add(this.rest(), { x: (this.onPost ? o.x : 0) * k + (this.leanBody || 0), y: this.onPost ? o.y : -45 * this.tall * this.scale - this.hop });
  }
  // Where the lips touch cheek i, and which way they pull it.
  cheekOut(i, stretch = 0) {
    const side = SLOTS[i].x < 0 ? -1 : 1, q = SLOTS[Math.min(i, 1)];
    const at = add(this.centre(), turn({ x: side * 72, y: q.y - 8 }, this.tilt(), this.scale));
    return { ...at, x: at.x + side * 0.42 * stretch, y: at.y - 0.9 * stretch, side };
  }

  // --- prints ---
  setPrint(i, on, { clean = false } = {}) {
    const old = this.prints[i];
    if (old) { old.el.remove(); this.prints[i] = null; }
    if (!on) return clean ? this.leaveClean(i) : null;
    const el = this.svg('g');
    el.innerHTML = `<g class="halo" opacity="0"><path d="${LIPS}" fill="none" stroke="${this.kit.color.sun.light}" stroke-width="26" stroke-linejoin="round"/></g><g class="mark">${printSvg(this.kit)}</g>`;
    (i < 3 ? this.slotsHead : this.slotsChest).append(el);
    this.prints[i] = { el, halo: el.querySelector('.halo'), mark: el.querySelector('.mark'), glow: 0, size: 0.4, wob: 0 };
    this.world.glide(this.prints[i], { size: 1 }, 260, 'back');
    return this.prints[i];
  }
  show(n) { for (let i = 0; i < 8; i++) if ((i < n) !== !!this.prints[i]) this.setPrint(i, i < n); this.shown = n; }
  leaveClean(i) {
    const el = this.svg('g'), q = SLOTS[i];
    el.innerHTML = cleanSvg(this.kit, this.r.fur);
    el.setAttribute('transform', `translate(${q.x} ${q.y}) rotate(${q.rot}) scale(${q.s})`);
    (i < 3 ? this.slotsHead : this.slotsChest).prepend(el);
    const spot = { el, k: 1 };
    this.kit.after(2600, () => this.kit.tween(1200, k => el.setAttribute('opacity', 1 - k)).then(() => el.remove()));
    return spot;
  }
  light(i, ms = 420) {
    const p = this.prints[i];
    if (!p) return;
    p.glow = 1;
    this.world.glide(p, { glow: 0 }, ms, 'in');
  }
  dimple(ms = 600) {
    const i = this.shown;
    if (i > 1 || this.dimpled) return;
    const q = SLOTS[i], el = this.svg('g');
    this.dimpled = el;
    el.innerHTML = dimpleSvg(this.kit, this.r.fur);
    this.slotsHead.append(el);
    this.patting = i === 0 ? -1 : 1;
    this.world.glide(this, { pat: 1 }, 120);
    this.kit.tween(ms, k => {
      const s = Math.min(1, k * 5, (1 - k) * 5);
      el.setAttribute('transform', `translate(${q.x} ${q.y}) rotate(${q.rot}) scale(${f1(s * 1.02)})`);
      if (k > 0.8) this.pat = Math.min(this.pat, (1 - k) * 5);
    }, 'linear').then(() => { el.remove(); this.dimpled = null; });
  }

  // --- being kissed ---
  offer(i) {
    this.cheek = SLOTS[i].x < 0 ? -1 : 1;
    if (this.world.pretending?.(this)) this.setMood('pretend'); else this.setMood('scrunch');
    this.sink = 0; this.roll = 0;
  }
  stick() {
    this.mode = 'stuck';
    this.liftGoal = LIFT;
    this.swing = null;
    this.mount.front?.(this);
  }
  letGo() {
    const from = { x: this.steer.x + this.nudge.x, y: this.steer.y };
    this.nudge.x = 0;
    this.mode = 'hang';
    this.modeT = 0;
    this.cheek = 0;
    this.squashV = 7;
    this.swing = { from, now: { ...from }, t: 0, long: this.reach > 100 };
    this.steer = { x: 0, y: 0 };
    return Math.abs(from.x);
  }
  react() {
    const rule = REACT[this.r.voice];
    this.part = { t: 0, rule };
    this.world.sound.voice(this.r.voice);
  }
  bonkedFrom(dx, dy) { // hop over to meet a swinging head
    const { glide } = this.world;
    glide(this.nudge, { x: dx, y: dy }, 60).then(() => glide(this.nudge, { x: 0, y: 0 }, 250, 'back'));
  }
  crossEyes() {
    const was = this.mood;
    this.setMood('crossed');
    this.kit.after(260, () => { if (this.mood === 'crossed') was === 'scrunch' || this.mode === 'stuck' ? this.setMood('delighted') : this.calmOrAsleep(was); });
  }
  calmOrAsleep(was) { if (was === 'asleep') this.setMood('asleep'); else this.calm(); }

  // --- every frame ---
  step(dt, t) {
    for (let left = Math.min(dt, 60); left > 0; left -= 8) this.spring(Math.min(left, 8) / 1000);
    if (this.mode === 'hang' && (this.modeT += dt) > 300) this.mode = 'drop';
    const sw = this.swing;
    if (sw) {
      sw.t += dt;
      const f = sw.long ? Math.cos((sw.t / 250) * 2 * Math.PI) * Math.exp(-sw.t / 230) : Math.cos((sw.t / 225) * 2 * Math.PI) * Math.exp(-sw.t / 150);
      sw.now = { x: sw.from.x * f, y: sw.from.y * f };
      if (sw.t > (sw.long ? 900 : 600)) this.swing = null;
    }
    this.cheekNow += (this.cheek - this.cheekNow) * ease(dt, 90);
    this.feet += ((this.mode === 'stuck' || this.mode === 'hang' ? 1 : 0) - this.feet) * ease(dt, 110);
    if (this.part) {
      this.part.t += dt;
      if (this.part.t >= this.part.rule.ms) this.part = null;
    }
    const x = this.offset().x;
    const v = this.lastX === null || !dt ? 0 : (x - this.lastX) / dt;
    this.lastX = x;
    this.earNow += (clamp(-v * 32, -55, 55) - this.earNow) * ease(dt, 160);
    this.breath = Math.sin(t / 620 + this.phase);
    this.draw();
  }

  spring(s) {
    if (this.mode === 'stuck') {
      this.liftV += ((this.liftGoal - this.lift) * 560 - this.liftV * 30) * s;
      this.lift += this.liftV * s;
    } else if (this.mode === 'hang') {
      this.liftV += ((LIFT - this.lift) * 420 - this.liftV * 16) * s;
      this.lift += this.liftV * s;
    } else if (this.mode === 'drop') {
      this.liftV -= 6200 * s;
      this.lift += this.liftV * s;
      if (this.lift <= 0) {
        this.lift = 0; this.liftV = 0; this.mode = 'rest'; this.squashV = 9;
        this.world.landed(this);
      }
    }
    this.squashV += (-this.squash * 900 - this.squashV * 17) * s;
    this.squash += this.squashV * s;
  }

  draw() {
    const s = this.scale, o = this.offset(), px = this.place.x + o.x, py = this.place.y + o.y;
    const part = this.part ? this.part.rule.at(this.part.t / this.part.rule.ms) : {};
    this.spin = part.spin || 0;
    const live = 1 + 0.008 * this.breath;
    const sx = s * (1 + this.squash * 0.5) * this.pop, sy = s * (1 - this.squash * 0.5) * live * this.pop * (1 - 0.55 * (part.flat || 0));
    this.head.setAttribute('transform', `translate(${f1(px)} ${f1(py + (part.flat || 0) * 34 * s)}) rotate(${f1(this.tilt())}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);
    // neck and tummy
    const p = this.place, dent = { x: p.x + (this.leanBody || 0) * 0.3, y: p.y + 112 * s }, chin = { x: px, y: py + 48 * s };
    const len = Math.hypot(chin.x - dent.x, chin.y - dent.y);
    if (this.chest) {
      const c = this.onPost ? { x: px, y: py } : { x: p.x + (this.leanBody || 0), y: p.y - 45 * this.tall * s - this.hop };
      const swing = this.onPost ? clamp(o.x * -0.12, -14, 14) + Math.min(1, this.lift / 100) * 8 * Math.sin(this.world.t / 70) : 0;
      this.chest.setAttribute('transform', `translate(${f1(c.x)} ${f1(c.y)}) rotate(${f1(swing)} 0 60) scale(${(s * this.pop).toFixed(3)} ${(s * this.pop * (1 + 0.012 * this.breath)).toFixed(3)})`);
      const legs = this.legs ??= this.chest.querySelector('.legs');
      legs?.setAttribute('transform', this.lift > 20 ? `rotate(${f1(18 * Math.sin(this.world.t / 60))} 0 226)` : '');
      // His neck comes out from behind his chest, and only when the head has left it.
      const root = { x: c.x, y: c.y + 112 * s }, out = Math.hypot(chin.x - root.x, chin.y - root.y);
      if (!this.onPost && out > 90 * s) this.drawNeck(root, chin, out, 128);
      else if (this.neckKey) { this.neckKey = ''; for (const e of [this.bodyEl, this.neckShade]) e.setAttribute('d', ''); }
    } else this.drawNeck(dent, chin, len, 146);
    // ears and other parts
    for (const e of this.ears) {
      const turnBy = e.rot + this.earNow * e.side * -1 + (part.ear || 0) + (this.sink ? 8 * this.sink : 0) + 3 * this.breath * (1 - this.sink) + this.shoulders * 6 * Math.sin(this.world.t / 42);
      e.el.setAttribute('transform', `translate(${e.x} ${e.y}) rotate(${f1(turnBy)}) scale(1 ${(part.earLong ?? 1).toFixed(2)})`);
    }
    const moved = part.parts || {};
    for (const sel of this.movedParts || []) if (!moved[sel]) this.head.querySelector(sel)?.setAttribute('transform', '');
    for (const sel in moved) this.head.querySelector(sel)?.setAttribute('transform', moved[sel]);
    this.movedParts = Object.keys(moved);
    if (this.who === 'bunny' && this.straight !== !!part.straight) {
      this.straight = !!part.straight;
      this.head.querySelector('.bent').setAttribute('display', this.straight ? 'none' : '');
      this.head.querySelector('.straight').setAttribute('display', this.straight ? '' : 'none');
    }
    this.mouthEl.setAttribute('transform', part.chew ? `translate(${f1(part.chew)} ${f1(Math.abs(part.chew) * 0.6)})` : '');
    if (this.pat > 0.01) {
      const side = this.patting, k = this.pat;
      this.pawEl.setAttribute('opacity', '1');
      this.pawEl.setAttribute('transform', `translate(${side * 74} ${f1(150 - 74 * k)}) rotate(${side * -16}) scale(${side * 0.95} .95)`);
    } else this.pawEl.setAttribute('opacity', '0');
    // prints
    this.prints.forEach((q, i) => {
      if (!q) return;
      const at = SLOTS[i], g = q.glow, k = at.s * q.size * (1 + 0.24 * g) * (q.lifted ? 0 : 1);
      const flap = q.wob;
      const key = `${k.toFixed(3)}|${flap.toFixed(2)}`;
      if (key === q.key) return;
      q.key = key;
      q.el.setAttribute('transform', `translate(${at.x} ${f1(at.y - flap * 9)}) rotate(${f1(at.rot + flap * 13)}) scale(${k.toFixed(3)} ${(k * (1 - 0.24 * flap)).toFixed(3)})`);
      q.halo.setAttribute('opacity', (g * 0.9).toFixed(2));
    });
    this.world.drawExtras?.(this);
  }

  // A rubber neck from the body to the chin: wide at the foot, thinner the longer it gets.
  drawNeck(dent, chin, len, foot) {
    const key = `${f1(chin.x)},${f1(chin.y)},${f1(dent.x)},${f1(dent.y)}`;
    if (key === this.neckKey) return;
    this.neckKey = key;
    const s = this.scale, w = Math.max(40, 112 - 0.26 * Math.max(0, len - 72 * s)) * s;
    const width = t => w + (Math.max(foot * s, w) - w) * Math.max(0, 1 - t * 3.2) ** 1.5 + 18 * s * Math.max(0, t - 0.75) * 4;
    const bend = (chin.x - dent.x) * 0.5;
    const c1 = { x: dent.x - bend * 0.25, y: dent.y - len * 0.45 }, c2 = { x: chin.x - bend * 0.5, y: chin.y + len * 0.42 };
    this.bodyEl.setAttribute('d', dough(dent, c1, c2, chin, width));
    this.neckShade.setAttribute('d', dough({ x: dent.x + w * 0.3, y: dent.y }, { x: c1.x + w * 0.3, y: c1.y }, { x: c2.x + w * 0.3, y: c2.y }, { x: chin.x + w * 0.3, y: chin.y }, t => width(t) * 0.38));
  }

  straws(n) {
    const g = this.chest.querySelector('.straws');
    if (!this.strawed) { g.innerHTML = gluedStraws(this.kit); this.strawed = true; }
    [...g.children].forEach((el, i) => el.setAttribute('display', i < n ? '' : 'none'));
  }

  remove() {
    this.removed = true;
    for (const e of [this.bodyEl, this.neckShade, this.chest, this.head]) e?.remove();
  }
}
