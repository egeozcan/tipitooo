// Nub: a very small chipmunk holding on to a very big secret.
import * as art from './art-chipmunks.js';
import { steam } from './art-things.js';
import { spots } from './layout.js';
import { bounce, planted, turned } from './motion.js';
import { Spring, clamp, lerp } from './spring.js';

const { NUB } = art;
const FOOT = 98;
const LIGHT = [ // how much gets out, round by round, and in the finale
  { glow: 0.25, halo: 150 }, { glow: 0.45, halo: 210 }, { glow: 0.65, halo: 280 }, { glow: 0.85, halo: 360 }, { glow: 1, halo: 360 },
];

export class Nub {
  constructor(game) {
    const { kit } = game;
    Object.assign(this, { kit, game, sounds: game.sounds });
    this.r = new Spring(NUB.r0, { hz: 2.7, damp: 0.24 });
    this.squash = new Spring(0, { hz: 3.6, damp: 0.16 });
    this.clamped = new Spring(0, { hz: 4, damp: 0.5 });
    this.halo = new Spring(LIGHT[0].halo, { hz: 2, damp: 0.4 });
    this.glow = LIGHT[0].glow;
    this.flare = 0; // a pulse of light, 1 fading to 0
    this.warmth = 0;
    this.turn = 0;
    this.next = 0;
    this.pointing = null;
    this.skinny = false;
    this.guard = null; // where the paws are while they cover the other cheek

    this.haloSprite = kit.stage.add('<circle r="100" fill="url(#cheeky-chipmunks-halo)"/>', { layer: 'back' });
    this.haloSprite.el.setAttribute('pointer-events', 'none');
    this.sprite = kit.stage.add('');
    const part = (markup, at = {}) => kit.stage.add(markup, { ...at, parent: this.sprite });
    this.tail = part(art.nubTail(kit), { x: -40, y: 96 }).sway(5, 1900);
    this.tail.el.setAttribute('pointer-events', 'none');
    part(art.nubBody(kit));
    this.cheek = part(art.nubCheek(kit));
    this.rays = this.cheek.find('.rays');
    this.core = this.cheek.find('.glow');
    this.muzzle = part('');
    this.eyes = part('');
    this.limbs = part(`<g fill="none" stroke="${kit.color.cocoa.shade}" stroke-width="22" stroke-linecap="round"><path/><path/></g>`);
    this.pawL = part(art.mitten(kit, 1));
    this.pawR = part(art.mitten(kit, -1));
    this.slide = { x: 0, y: 0 };
    this.relax();
    kit.frame((dt, t) => this.update(dt, t));
  }

  place() {
    const { x, y, scale } = spots(this.kit).nub;
    this.sprite.set({ x, y, scale });
  }

  setRound(i) {
    this.warmth = i;
    this.glow = LIGHT[i].glow;
    this.halo.target = LIGHT[i].halo;
  }

  get cheekSpot() { return this.inWorld(NUB.cheekAt(this.r.value)); }
  get mouthSpot() { return this.inWorld({ x: this.muzzle.x, y: this.muzzle.y + 6 }); }

  inWorld(p) {
    const s = this.sprite;
    const q = turned(p.x * s.scale, p.y * s.scale, s.rot);
    return { x: s.x + q.x, y: s.y + q.y };
  }

  // Everything hangs on the size of the cheek: the lean, the paws, the face pushed aside.
  update(dt, t) {
    const r = this.r.step(dt);
    const q = clamp(this.squash.step(dt), -0.4, 0.4);
    const hold = clamp(this.clamped.step(dt), -0.1, 1.15);
    this.flare = Math.max(0, this.flare - dt / 500);
    const c = NUB.cheekAt(r);
    if (this.skinny) {
      const swing = lag => Math.sin(t / 420 + lag) * 2;
      this.setPaws(this.guard?.l ?? { x: -46, y: 84 + swing(0) }, this.guard?.r ?? { x: 48, y: 84 + swing(1) }, 0.8);
    } else {
      this.sprite.set({ rot: NUB.lean(r) });
      const breath = Math.sin(t / 430) * 0.012;
      this.cheek.fx = { x: 0, y: 0, rot: 0, sx: 1 + q + breath, sy: 1 - q + breath };
      this.cheek.set({ x: c.x, y: c.y, scale: r / 100 });
      this.core.setAttribute('opacity', clamp(this.glow * (0.86 + 0.08 * Math.sin(t / 600)) + this.flare * 0.5, 0, 1));
      this.rays.setAttribute('opacity', clamp(Math.max(hold * this.flare * 1.6, this.leak || 0), 0, 1));
      this.rays.setAttribute('transform', `rotate(${Math.sin(t / 300) * 5}) scale(${0.9 + 0.16 * this.flare})`);
      const at = (ax, ay, bx, by) => ({ x: c.x + r * lerp(ax, bx, hold) * (1 + q * 0.5), y: c.y + r * lerp(ay, by, hold) * (1 - q) });
      this.setPaws(this.pointing || at(-0.45, 0.8, -0.35, 0.35), at(0.35, 0.85, 0.45, 0.05), 1);
    }
    const push = this.skinny ? 0 : NUB.slide(r);
    this.muzzle.set({ x: NUB.mouth.x - push + this.slide.x, y: NUB.mouth.y + this.slide.y * 0.5 });
    this.eyes.set({ x: NUB.eyes.x - push + this.slide.x * 1.15, y: NUB.eyes.y + this.slide.y });

    const spot = this.cheekSpot;
    this.haloSprite.set({ ...spot, scale: (this.halo.step(dt) * (1 + this.flare * (this.flareSize || 0.5))) / 100, opacity: this.skinny ? 0 : clamp(0.35 + this.glow * 0.5 + this.flare * 0.3, 0, 1) });
  }

  setPaws(l, r, scale) {
    this.pawL.set({ ...l, scale });
    this.pawR.set({ ...r, scale });
    const [left, right] = this.limbs.findAll('path');
    const limb = (x, y, p) => `M${x} ${y}Q${((x + p.x) / 2 - 6).toFixed(1)} ${(Math.max(y, p.y) + 14).toFixed(1)} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
    left.setAttribute('d', limb(-20, 62, l));
    right.setAttribute('d', limb(20, 62, r));
  }

  face(mouth, mood, big = false) {
    const key = `${mouth} ${mood} ${big}`;
    if (key === this.looks) return;
    this.looks = key;
    this.muzzle.art(art.muzzle(this.kit, 'nub', mouth));
    this.eyes.art(art.eyes(this.kit, NUB.eyes.gap, big ? 14 : NUB.eyes.r, mood));
  }

  relax() {
    this.slide = { x: 0, y: 0 };
    this.clamped.target = 0;
    this.pointing = null;
    this.pawL.set({ rot: 0 });
    this.face(this.skinny ? 'laugh' : 'grin', 'open');
  }

  bend(ms, shape) { return this.sprite.react(ms, k => planted(FOOT, shape(k)), 'settle'); }

  // Warm light spills out for a moment: the best button on a grey day.
  pulse(size = 0.5) {
    this.flare = 1;
    this.flareSize = size;
    this.sounds.hum(this.warmth);
    this.game.warmLight(this.cheekSpot);
  }

  grow() {
    this.r.target += 3.5;
    this.r.kick(60);
    this.pulse();
  }

  // --- "mm-mm!" ---
  // One of four ways to refuse. `then` runs when it is over, unless a new poke came first.
  refuse(which = this.next++ % 4, { size, then } = {}) {
    const mine = (this.act = {});
    const over = () => { if (this.act === mine) { this.relax(); then?.(); } };
    this.relax();
    this.squash.kick(5);
    this.pulse(size);
    [this.clampDown, this.turnAway, this.whistle, this.hiccup][which].call(this, () => this.act === mine);
    this.kit.after(720, over);
  }

  clampDown() {
    this.clamped.target = 1;
    this.face('mmf', 'shut');
    this.sounds.mmmm();
    this.bend(640, k => ({ rot: Math.sin(k * Math.PI * 6) * 12 * (1 - k * 0.5) }));
  }

  turnAway(alive) {
    this.face('mmf', 'half');
    this.slide = { x: -15, y: 1 };
    this.sounds.mmmm(1.12);
    this.bend(700, k => ({ rot: -8 * Math.sin(k * Math.PI) }));
    this.kit.after(330, () => { if (alive()) { this.face('mmf', 'open'); this.slide = { x: -6, y: 0 }; } });
  }

  whistle(alive) {
    this.face('pursed', 'open');
    this.slide = { x: -4, y: -9 };
    [80, 360].forEach(ms => this.kit.after(ms, () => {
      if (!alive()) return;
      this.kit.sfx('whoosh', { pitch: 1.8, vol: 0.3 });
      const p = this.mouthSpot;
      const puff = this.kit.stage.add(steam(this.kit), { x: p.x - 14, y: p.y - 14, scale: 0.5, rot: -20, layer: 'front' });
      puff.el.setAttribute('pointer-events', 'none');
      puff.to({ x: p.x - 40, y: p.y - 100, scale: 1.1, opacity: 0 }, 640).then(() => puff.remove());
    }));
  }

  hiccup(alive) {
    this.face('oh', 'wide');
    this.sounds.hic();
    this.bounce(18, 300);
    this.game.everyoneLook(this.sprite);
    const { kit } = this;
    const spark = kit.stage.add(kit.art.star(17), { ...this.mouthSpot, scale: 0.4, layer: 'front' });
    spark.el.setAttribute('pointer-events', 'none');
    kit.sfx('sparkle', { vol: 0.5 });
    const from = this.mouthSpot;
    kit.tween(560, k => {
      const out = Math.sin(k * Math.PI), to = this.mouthSpot;
      spark.set({ x: lerp(from.x, to.x, k) - out * 34, y: lerp(from.y, to.y, k) - out * 76, scale: 0.4 + out, rot: k * 300 });
    }, 'linear').then(() => {
      spark.remove();
      if (!alive()) return;
      kit.sfx('pop', { pitch: 1.4, vol: 0.6 });
      this.clamped.target = 1;
      this.face('mmf', 'shut');
    });
  }

  bounce(height, ms = 380) { return bounce(this.sprite, height, ms, FOOT); }

  // "Not me. Them!"
  pointTo(p) {
    const mine = (this.act = {});
    const s = this.sprite;
    this.pointing = { x: -58, y: -88 };
    const dx = p.x - s.x, dy = p.y - (s.y - 88);
    this.pawL.set({ rot: clamp((Math.atan2(dy, dx) * 180) / Math.PI + 180, -40, 60) });
    this.pawL.el.setAttribute('pointer-events', 'none');
    this.slide = { x: -9, y: -3 };
    this.face('grin', 'open');
    this.kit.after(520, () => { if (this.act === mine) this.relax(); });
  }

  // Darting eyes, for a child who is in on the secret.
  glance() {
    [-10, 8, -10, 0].forEach((x, i) => this.kit.after(i * 260, () => { if (!this.pointing) this.slide = { x, y: -2 }; }));
  }

  // The cheek has let go of everything: a thin face and a loose flap.
  deflate() {
    const { kit } = this;
    this.skinny = true;
    this.cheek.el.style.display = 'none';
    this.flap = kit.stage.add(art.saggyCheek(kit), { x: 44, y: 8, parent: this.sprite });
    this.sprite.artEl.insertBefore(this.flap.el, this.muzzle.el);
    this.sprite.set({ rot: 0 });
    this.relax();
  }
}
