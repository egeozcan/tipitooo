// Bubble the balloon: how full he is, how he wobbles, where he looks, and his holes and patches.
import { bubbleFace, bubbleSvg, inflate, sag } from './art-bubble.js';
import { Hole } from './hole.js';
import { clamp, distance, lerp, locate, Mood, Mover, soften, Spring } from './tools.js';

const SPOTS = {
  home: [{ x: 350, y: 350 }, { x: 400, y: 290 }],
  coda: [{ x: 540, y: 355 }, { x: 400, y: 560 }],
  blanket: [{ x: 925, y: 300 }, { x: 400, y: 790 }], // on top of Pim
};
// Where finished patches sit on his head, so they stay clear of his face and of new holes.
const BADGES = [[-172, -192], [172, -192], [-234, -104], [234, -104], [-256, -4], [256, -4]];
const HEART_BADGE = [0, -262];
const TUCK = 0.05; // how much of himself he can pull in per notch

export class Bubble {
  constructor(kit, sounds) {
    Object.assign(this, { kit, sounds, holes: [], gazeAt: null, gaze: { x: 0, y: 0 }, gust: 1, leaking: false, hissIn: 0, shownAir: null });
    this.sprite = kit.stage.add(bubbleSvg(kit)).breathe(0.016, 2700);
    this.body = this.sprite.find('.body');
    this.face = this.sprite.find('.face');
    this.lid = this.sprite.find('.lid');
    this.mood = new Mood(kit, this.face, (_, name) => `<g class="gaze">${bubbleFace(kit, name)}</g>`, 'full');
    this.mover = new Mover(kit, this.sprite, at => kit.pos(...SPOTS[at]), 'home');
    this.springs = {
      air: new Spring(1, 110, 8),
      sway: new Spring(0, 150, 6),
      bounce: new Spring(0, 260, 8),
      tuck: new Spring(0, 220, 13),
      leanX: new Spring(0, 160, 14),
      leanY: new Spring(0, 160, 14),
    };
    kit.tap(this.sprite, pt => this.poke(pt));
    kit.frame((dt, t) => this.step(dt, t));
  }

  get size() { return this.kit.pos(1, 0.92); }
  get air() { return this.springs.air.value; }
  get center() { return { x: this.sprite.x, y: this.sprite.y }; }
  get openHoles() { return this.holes.filter(h => h.missing.length); }

  place() {
    if (this.mover.trip) return;
    this.sprite.set({ scale: this.size });
    this.mover.settle();
  }

  // A point of his cloth in stage units.
  at(x, y) { return locate(this.kit, this.body, x, y); }

  // ---- air ----

  // One breath in: he swells with a wobble.
  fillTo(share) {
    this.springs.air.target = share;
    this.springs.bounce.kick(-2.2);
    this.mood.set(this.feeling(share));
  }

  setAir(share) { this.springs.air.jump(share); }

  feeling(share) {
    if (share > 0.95) return 'full';
    if (share > 0.55) return 'glad';
    return share > 0.2 ? 'hopeful' : 'flat';
  }

  tuckIn(notches) { this.springs.tuck.target = notches; }

  // ---- touch ----

  poke(pt) {
    const { kit, sprite, springs } = this;
    const x = (pt.x - sprite.x) / sprite.scale;
    const y = (pt.y - sprite.y) / sprite.scale;
    springs.sway.kick(clamp(x, -260, 260) * 0.5);
    springs.bounce.kick(4.2);
    this.dent(x, y);
    this.mood.flash('laughing', 520);
    kit.sfx('giggle', { pitch: 0.7 + 0.6 * clamp(this.air, 0, 1), vol: 0.9 });
    if (this.openHoles.length) this.whoopee();
    this.onPoke?.();
  }

  // A finger mark that springs back out.
  async dent(x, y) {
    const { kit } = this;
    const { lagoon } = kit.color;
    const mark = kit.stage.add(`<ellipse rx="58" ry="50" fill="${lagoon.shade}" opacity=".55"/><path d="M-46 22C-26 46 26 46 46 22" fill="none" stroke="${lagoon.light}" stroke-width="9" stroke-linecap="round" opacity=".8"/>`, { parent: this.sprite.find('.dents'), x, y, scale: 0.7 });
    await mark.to({ scale: 1 }, 70);
    await mark.to({ scale: 0, opacity: 0 }, 330, 'back');
    mark.remove();
  }

  whoopee() {
    this.gust = 1.6;
    this.kit.after(300, () => { this.gust = 1; });
    this.sounds.raspberry({ hz: 170, to: 80, ms: 260, vol: 0.2 });
  }

  // ---- holes and patches ----

  addHole(spec) {
    const hole = new Hole(this.kit, this.sprite.find('.holes'), spec);
    this.holes.push(hole);
    return hole;
  }

  // Sends the finished patches up to his head, where they stay as badges.
  async parkPatches() {
    const { kit } = this;
    const fresh = this.holes.filter(h => h.done && !h.badge);
    await Promise.all(fresh.map(async (hole, i) => {
      const heart = hole.slots[0].shape === 'heart';
      const taken = this.holes.filter(h => h.badge && !h.isHeart).length;
      hole.isHeart = heart;
      hole.badge = heart ? HEART_BADGE : BADGES[taken];
      hole.badgeSize = hole.picture ? 0.42 : 0.5;
      hole.travel = 0;
      await kit.wait(i * 130);
      kit.sfx('whoosh', { pitch: 1.4 + i * 0.2, vol: 0.5 });
      await kit.tween(480, k => { hole.travel = k; }, 'inOut');
      kit.sfx('pop', { pitch: 1.2 + i * 0.15, vol: 0.6 });
      hole.sprite.pop();
    }));
  }

  carryBadges() {
    for (const hole of this.holes) {
      if (!hole.badge || hole.sprite.removed) continue;
      const [x, y] = sag(...hole.badge, clamp(this.air, 0, 1.1));
      const k = hole.travel;
      hole.sprite.set({
        x: lerp(hole.x, x, k),
        y: lerp(hole.y, y, k) - Math.sin(Math.PI * k) * 60,
        scale: lerp(1, hole.badgeSize, k),
      });
    }
  }

  // ---- every frame ----

  step(dt, t) {
    const { springs } = this;
    for (const spring of Object.values(springs)) spring.step(dt);
    const air = clamp(springs.air.value, -0.06, 1.12);
    if (this.shownAir === null || Math.abs(air - this.shownAir) > 0.002) {
      this.shownAir = air;
      inflate(this.body, air);
    }
    this.carryBadges();
    this.bend();
    this.look(dt);
    for (const hole of this.holes) hole.step(dt, t, this.leaking ? this.gust : 0);
    this.hissAlong(dt);
  }

  bend() {
    const { sway, bounce, tuck, leanX, leanY } = this.springs;
    const pull = Math.max(0, 1 - TUCK * tuck.value);
    // He pulls in the side that Pim is coming from.
    const tucked = this.kit.stage.portrait
      ? `translate(0 -300) scale(1 ${pull}) translate(0 300)`
      : `translate(-300 0) scale(${pull} 1) translate(300 0)`;
    const give = soften(bounce.value, 0.26);
    this.body.setAttribute('transform', `translate(${leanX.value} ${leanY.value}) ${tucked} translate(0 312) skewX(${soften(sway.value, 15)}) scale(${1 + give * 0.7} ${1 - give}) translate(0 -312)`);
  }

  look(dt) {
    const want = this.gazeAt ? this.gazeAt() : null;
    const from = { x: this.sprite.x, y: this.sprite.y - 130 * this.sprite.scale };
    const far = want ? Math.max(1, distance(want, from)) : 1;
    const reach = want ? Math.min(1, far / 160) : 0;
    const ease = 1 - Math.exp(-dt / 70);
    this.gaze.x = lerp(this.gaze.x, want ? ((want.x - from.x) / far) * reach : 0, ease);
    this.gaze.y = lerp(this.gaze.y, want ? ((want.y - from.y) / far) * reach : 0, ease);
    const { x, y } = this.gaze;
    this.face.firstChild.setAttribute('transform', `translate(${(x * 12).toFixed(1)} ${(y * 7).toFixed(1)})`);
    for (const pupil of this.mood.pupils) pupil.setAttribute('transform', `translate(${(x * 13).toFixed(1)} ${(y * 13).toFixed(1)})`);
  }

  // Every open hole has a voice; each one that is mended falls silent.
  hissAlong(dt) {
    this.hissIn -= dt;
    if (!this.leaking || this.hissIn > 0) return;
    this.hissIn = 400;
    for (const hole of this.openHoles) {
      const loose = hole.breath?.loose ?? 1;
      this.sounds.hiss(hole.picture || hole.missing[0].shape, 0.06 * loose * (hole.missing.length / hole.slots.length));
    }
  }
}
