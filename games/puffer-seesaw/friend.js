// A friend: sits, looks, waves, shows the sign for "let go", and does tricks in the air.
import { eyesRig } from './eyes.js';
import { KINDS } from './kinds.js';
import { Rider } from './rider.js';
import { clamp, spring } from './spring.js';

const TALL = 187; // the drawings are made for size 100
const MIDDLE = 93;
const EYES = 120;

export class Friend extends Rider {
  constructor(game, kind, layer) {
    const spec = KINDS[kind];
    super(spec.S);
    this.game = game;
    this.kind = kind;
    this.spec = spec;
    this.name = spec.name;
    this.sprite = game.kit.stage.add(this.drawing(), { parent: layer, x: -9000 }); // out of sight until it is first drawn
    this.sprite.set({ scale: this.scale });
    this.area = this.sprite.find('.area');
    this.figure = this.sprite.find('.figure');
    this.eyes = eyesRig(game.kit, this.figure);
    this.mouths = Object.fromEntries(['smile', 'open', 'oh', 'snug'].map(k => [k, this.figure.querySelector(`.mouth .${k}, .beak .${k}`)]));
    this.shownMouth = 'smile';
    this.arms = [...this.figure.querySelectorAll('.arm')].map(el => ({
      side: Number(el.dataset.side),
      upper: { el: el.querySelector('.upper'), at: spring({ stiffness: 230, damping: 15 }) },
      lower: { el: el.querySelector('.lower'), at: spring({ stiffness: 190, damping: 12 }) },
    }));
    this.rot = 0;
    this.flip = 1;
    this.crouch = spring({ stiffness: 200, damping: 18 }); // 1: half as tall
    this.sway = spring({ stiffness: 90, damping: 6 }); // whiskers, tufts and leaves trail behind
    this.face = null; // a passing { mouth, eyes }, until faceUntil
    this.mood = { mouth: 'smile', eyes: 'open' };
    this.pose = 'rest';
    this.attention = null; // a function returning the point to look at; null: the child
    this.clock = game.kit.rand(0, 5000);
    this.gestureIn = game.kit.rand(900, 2600);
    this.calm = true; // may fidget
    this.waving = false;
    game.kit.tap(this.sprite, () => game.touchFriend(this));
    this.takePose('rest', true);
    this.chooseTricks();
  }

  drawing() {
    const { kit } = this.game;
    return `<rect class="area" fill="transparent" pointer-events="all"/><g class="figure">${this.spec.art(kit.color)}</g>`;
  }

  get scale() { return this.S / 100; }
  get height() { return (TALL * this.S) / 100; }
  get rx() { return 1.07 * this.S; }
  get ry() { return this.height / 2; }
  get top() { return this.y - this.height * this.stretch * (1 - 0.5 * this.crouch.value); }
  get eyePoint() { return { x: this.x, y: this.y - EYES * this.scale * this.stretch * (1 - 0.5 * this.crouch.value) }; }
  get middle() { return { x: this.x, y: this.y - MIDDLE * this.scale }; }

  // Big enough for a small finger, however small the friend or the picture is.
  resizeTouchArea(zoom) {
    const least = 130 / (zoom * this.scale);
    const w = Math.max(214, least);
    const h = Math.max(TALL, least);
    for (const [k, v] of Object.entries({ x: -w / 2, y: -MIDDLE - h / 2, width: w, height: h })) this.area.setAttribute(k, v.toFixed(1));
  }

  takePose(name, now = false) {
    this.pose = name;
    const [upper, lower = 0] = this.spec.poses[name] || this.spec.poses.rest;
    for (const arm of this.arms) {
      if (now) {
        arm.upper.at.set(upper);
        arm.lower.at.set(lower);
      }
      arm.upper.at.goal = upper;
      arm.lower.at.goal = lower;
    }
  }

  // For a moment, then back to rest.
  gesture(name, ms) {
    this.takePose(name);
    const mine = (this.gesturing = {});
    this.game.kit.after(ms, () => { if (this.gesturing === mine && this.pose === name) this.takePose('rest'); });
  }

  react(face, ms = 700) {
    this.face = { ...this.mood, ...face };
    this.faceFor = ms;
  }

  lookAt(point) { this.attention = point; }
  leanTo(degrees, ms) {
    this.lean.goal = degrees;
    this.game.kit.after(ms, () => { this.lean.goal = 0; });
  }

  play(vol = 0.5) { this.game.kit.note(this.spec.note, { type: this.spec.voice || 'marimba', vol }); }

  bounce() {
    this.squash.push(-4.5);
    if (this.grounded) this.hop(24);
    this.react({ mouth: 'open' }, 500);
  }

  // Leaves the seat, does a trick and comes down again. Resolves on landing.
  async trick(index, { height, ms = this.spec.airTime || 700, to }) {
    const trick = this.spec.tricks[index];
    this.calm = false;
    this.react({ mouth: 'open', eyes: 'wide' }, ms + 60);
    trick.start?.(this);
    await this.fly({ to, height, ms: ms + (trick.longer || 0), bend: trick.bend, tick: (k, dt) => trick.tick(this, k, dt) });
    this.rot = 0;
    this.flip = 1;
    this.takePose('rest');
    trick.land?.(this);
    this.calm = true;
  }

  // Two tricks each: one for the rides of this play, the other for pings and for the tower. Next time they swap.
  chooseTricks() {
    const { kit } = this.game;
    this.rideTrick = 1 - kit.load(`trick-${this.kind}`, 1);
    kit.save(`trick-${this.kind}`, this.rideTrick);
  }
  // Shot up by a Poff who has become too heavy. force: 0…1
  ping(force) { return this.trick(1 - this.rideTrick, { height: 160 + 260 * force, ms: 900 }); }

  step(ms) {
    super.step(ms);
    this.sway.goal = clamp(this.speed / 900, -1, 1);
    this.sway.step(ms);
    this.crouch.step(ms);
    for (const arm of this.arms) {
      arm.upper.at.step(ms);
      arm.lower.at.step(ms);
    }
  }

  fidget(dt) {
    if (!this.calm || this.flight || (this.gestureIn -= dt) > 0) return;
    this.gestureIn = this.game.kit.rand(2400, 4600);
    this.spec.fidget?.(this);
  }

  draw(dt) {
    this.clock += dt;
    this.fidget(dt);
    this.drawFace(dt);
    this.arms.forEach(({ upper, lower, side }, i) => {
      const wave = this.waving ? Math.sin(this.clock / 90 + i * 2) * 22 : this.flapping ? Math.sin(this.clock / 75) * 20 : Math.sin(this.clock / 420 + i) * 2;
      upper.el.setAttribute('transform', `rotate(${(-upper.at.value - wave).toFixed(1)})`);
      lower.el?.setAttribute('transform', `rotate(${(-lower.at.value - wave * 0.6).toFixed(1)})`);
    });
    this.spec.draw?.(this, dt);
    const breath = Math.sin(this.clock / 520) * 0.012;
    const sy = (this.stretch + breath) * (1 - 0.5 * this.crouch.value);
    const sx = (1 - this.squash.value * 0.8) * (1 + 0.14 * this.crouch.value);
    this.figure.setAttribute('transform',
      `translate(0 ${-MIDDLE}) rotate(${(this.rot + this.lean.value).toFixed(2)}) scale(${this.flip.toFixed(3)} 1) translate(0 ${MIDDLE}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);
    this.sprite.set({ x: this.x, y: this.y });
  }

  drawFace(dt) {
    if (this.face && (this.faceFor -= dt) <= 0) this.face = null;
    const { mouth, eyes } = this.face || this.mood;
    this.eyes.mode = eyes;
    const seen = this.attention?.();
    const from = this.eyePoint;
    this.eyes.look = seen ? { x: (seen.x - from.x) / 90, y: (seen.y - from.y) / 90 } : { x: 0, y: 0.15 };
    this.eyes.step(dt);
    if (mouth === this.shownMouth) return;
    this.mouths[this.shownMouth].setAttribute('display', 'none');
    this.mouths[mouth].removeAttribute('display');
    this.shownMouth = mouth;
  }

  moveTo(layer) { layer.artEl.append(this.sprite.el); }
  remove() {
    this.gone = true;
    this.sprite.remove();
  }
}
