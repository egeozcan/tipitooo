// Anything with a body: an animal, a loose shadow, Magnus. The sprite says where it is;
// everything the body does there (squash, lean, stretch, its signature move) is one matrix a frame.
import { FEET, drawCritter, drawSilhouette, gooFace } from './critters.js';
import { drawGoo, gooEyes, shadowColour } from './goo-art.js';
import { BEAR_FEET, BEAR_GOO, BOTTLE_TOP } from './magnus-art.js';
import { IDENTITY, Spring, about, apply, attr, chain, clamp, dist, laid, lerp, pulled, rotate, scale, shift, skewX } from './motion.js';
import { pitchOf } from './sounds.js';

const CAST_OPACITY = 0.35;
const { sin, PI } = Math;

const silhouetteGroup = (kit, kind, rolled) =>
  `<g class="cast" pointer-events="none" opacity="${CAST_OPACITY}">${drawSilhouette(kit, kind, shadowColour(kit), rolled)}</g>`;

class Actor {
  constructor(forest, kind, feet = FEET) {
    Object.assign(this, { forest, kind, feet, kit: forest.kit });
    this.sprite = forest.kit.stage.add('');
    this.squish = new Spring(300, 10); // above 0: flat and wide
    this.lean = new Spring(110, 8); // degrees around the feet
    this.hopping = { y: 0, v: 0 };
    this.lift = 0;
    this.show = null;
    this.pose = null;
    this.swings = {};
    this.phase = forest.kit.rand(0, 10);
    forest.actors.push(this);
  }

  get pitch() { return pitchOf(this.kind); }
  get held() { return this.sprite.dragging; }

  draw(markup) {
    this.sprite.art(markup);
    this.body = this.sprite.find('.body-all');
    this.cast = this.sprite.find('.cast');
    this.castShown = null;
    this.joints = {};
    for (const el of this.sprite.findAll('[data-pivot]')) {
      const [x, y] = el.dataset.pivot.split(' ').map(Number);
      const name = el.classList[0];
      (this.joints[name] ||= { x, y, els: [], deg: 0 }).els.push(el);
    }
    this.eyeSockets = this.sprite.findAll('.body-all .tp-eyes').map(el => {
      const [x, y] = el.parentNode.getAttribute('transform').match(/-?[\d.]+/g);
      return { el: el.parentNode, x, y };
    });
    this.eyeSize = 1;
  }

  swing(name, deg) {
    const joint = this.joints[name];
    if (!joint || Math.abs(joint.deg - deg) < 0.1) return;
    joint.deg = deg;
    for (const el of joint.els) el.setAttribute('transform', `rotate(${deg.toFixed(1)} ${joint.x} ${joint.y})`);
  }

  // Startled for a moment.
  gape(ms = 500) { this.startledUntil = this.forest.now + ms; }

  // A small jump with real weight: it lands with a squash.
  bounce(height) { this.hopping.v = -Math.sqrt(2 * 2600 * height); }

  // Hops along the ground: the sprite slides, the body arcs, so a cast shadow stays on the grass.
  async leap(to, ms = 600, height = 110) {
    this.squish.kick(5);
    this.sprite.to(to, ms, 'inOut');
    await this.kit.tween(ms, k => { this.lift = sin(PI * k) * height; }, 'linear');
    this.lift = 0;
    this.squish.kick(6);
  }

  stepBody(dt) {
    const h = this.hopping;
    if (h.v || h.y) {
      h.v += 2.6 * dt;
      h.y += (h.v * dt) / 1000;
      if (h.y >= 0) { h.y = 0; h.v = 0; this.squish.kick(4); }
    }
    this.squish.step(dt);
    this.lean.step(dt);
    const startled = this.forest.now < (this.startledUntil || 0) ? 1.32 : 1;
    if (startled !== this.eyeSize) {
      this.eyeSize = startled;
      for (const s of this.eyeSockets) s.el.setAttribute('transform', `translate(${s.x} ${s.y}) scale(${startled})`);
    }
  }

  // What the body does around its own feet; the cast shadow does the same, lying down.
  footwork() {
    const { feet, pose, squish } = this;
    const s = clamp(squish.x, -0.4, 0.4);
    const flat = scale(1 + s, 1 - s);
    const m = [shift(0, this.hopping.y - this.lift)];
    if (this.lean.x) m.push(about(0, feet, rotate(this.lean.x)));
    m.push(about(0, feet, pose
      ? chain(shift(pose.x || 0, pose.y || 0), rotate(pose.rot || 0), scale(pose.sx ?? 1, pose.sy ?? 1), flat)
      : flat));
    return chain(...m);
  }

  // A point of the artwork in stage units, wherever the body has got to.
  point(local) {
    const { x, y, rot, scale: size } = this.sprite;
    return apply(chain(shift(x, y), rotate(rot), scale(size), this.matrix || IDENTITY), local);
  }

  remove() {
    this.forest.actors.splice(this.forest.actors.indexOf(this), 1);
    this.show = null;
    this.sprite.remove();
  }
}

// --- animals ---
// status: grass (standing, its shadow on it) · air (floating, can be dragged) · falling (hauled home) · log
// carry: in round 5 somebody else decides where it is.
export class Critter extends Actor {
  constructor(forest, kind, feet) {
    super(forest, kind, feet);
    Object.assign(this, { status: 'grass', slot: null, spot: null, seat: null, tie: null, tether: 110, carry: null, dangling: false, called: 0, castShows: 1 });
    this.redraw();
  }

  redraw(rolled = false) {
    this.rolled = rolled;
    this.draw(silhouetteGroup(this.kit, this.kind, rolled) + `<g class="body-all">${drawCritter(this.kit, this.kind, rolled)}</g>`);
  }

  // Where it belongs right now.
  home() {
    const { layout, roomy } = this.forest;
    if (this.carry) return this.carry();
    if (this.status === 'log') {
      const size = layout.seatScale(roomy);
      const seat = layout.seat(this.seat, roomy);
      return { x: seat.x, y: seat.y - this.feet * size, scale: size };
    }
    if (this.status !== 'air') return { ...layout.spot(this.spot), scale: 1 };
    const slot = layout.slot(this.slot);
    return { x: slot.x, y: slot.y + (this.tie ? this.tether : 0) + this.called, scale: this.floatScale ?? 1 };
  }

  // What the goo gets hold of.
  anchor() { return this.point({ x: 0, y: this.feet }); }

  tick(dt, now) {
    this.stepBody(dt);
    const floating = this.dangling || now < (this.wriggleUntil || 0) || this.status === 'air' || this.status === 'falling';
    const t = now / 1000 + this.phase;
    const slow = this.show?.move.slow ? 0.15 : 1;
    this.paddleClock = (this.paddleClock || 0) + (dt / 1000) * slow * (this.held ? 3 : now < (this.hurryUntil || 0) ? 2 : 1);
    const paddle = floating ? 20 * sin(this.paddleClock * 7) : 0;
    const p = this.pose || {};
    this.swing('legA', p.legA ?? paddle);
    this.swing('legB', p.legB ?? -paddle);
    this.swing('tail', (p.tail ?? 0) + 4 * sin(t * 2.1));
    this.swing('head', 2.5 * sin(t * 1.3));
    this.swing('arms', p.armR ?? (floating ? 10 * sin(this.paddleClock * 7 + 1) : 0));
    this.swing('feature', this.rolled && this.show ? 12 * sin(now / 60) : this.rolled ? 3 * sin(t * 2) : 0);

    const steps = this.footwork();
    const breath = 0.018 * sin(t * 2.6);
    const shiver = now < (this.coldUntil || 0) ? 3 * sin(now / 18) : 0;
    let m = chain(shift(shiver, 0), about(0, this.feet, scale(1 - breath * 0.6, 1 + breath)));
    if (this.status === 'air') {
      m = chain(shift(0, 12 * sin(t * 2.4)), rotate(5 * sin(t * 2.2)), m);
      m = chain(this.tug(0.15), m);
    }
    this.matrix = chain(m, steps);
    this.body.setAttribute('transform', attr(this.matrix));
    this.drawCast(steps);
  }

  drawCast(steps) {
    const shows = this.castShows;
    if (shows > 0) {
      const { flip, slant } = this.forest.castOf(this);
      this.cast.setAttribute('transform', attr(chain(laid(this.feet, -flip, slant), steps)));
    }
    if (this.castShown === shows) return;
    this.castShown = shows;
    this.cast.setAttribute('opacity', CAST_OPACITY * shows);
    this.cast.setAttribute('display', shows ? 'inline' : 'none');
  }

  // Pulled away from where it wants to be, the body stretches along the way.
  tug(most) {
    const home = this.home();
    const dx = this.sprite.x - home.x, dy = this.sprite.y - home.y;
    const d = Math.hypot(dx, dy);
    return d < 30 ? IDENTITY : pulled((Math.atan2(dy, dx) * 180) / PI - this.sprite.rot, Math.min(most, d / 1600));
  }
}

// --- loose shadows ---
// status: flying (out of the sneeze) · loose (on its spot, also while tied) · homing (joining its owner)
const LONG = { slant: -25, height: 1.4 };
const GIANT_LONG = { slant: -13, height: 0.82 }; // any longer and it would not fit the clearing

export class Goo extends Actor {
  constructor(forest, owner, spot) {
    super(forest, owner.kind, owner.feet);
    Object.assign(this, {
      owner, spot, status: 'flying', wearer: null, rolled: owner.rolled,
      long: 0, tall: 1, flop: 0, puddle: 0, reach: 0, reachFor: null, look: [0, 0], wide: false,
    });
    this.draw(`<g class="body-all">${owner.kind === 'bear' ? forest.bearGoo() : drawGoo(this.kit, this.kind, this.rolled)}</g>`);
    this.eyeSockets = [];
    this.eyesEl = this.sprite.find('.goo-eyes');
    this.trail = forest.strands.add();
  }

  home() { return { ...this.forest.layout.spot(this.spot), scale: 1 }; }

  shape() {
    if (!this.long) return IDENTITY;
    const { slant, height } = this.kind === 'bear' ? GIANT_LONG : LONG;
    return chain(skewX(slant * this.long), scale(1, lerp(1, height, this.long)));
  }

  // The feet, before any move: this is where the goo grows out of the ground.
  root(at = this.sprite) {
    const p = apply(this.shape(), { x: 0, y: this.feet });
    return { x: at.x + p.x, y: at.y + p.y };
  }

  tick(dt, now) {
    this.stepBody(dt);
    const t = now / 1000 + this.phase;
    const p = this.pose || {};
    this.swing('legB', p.legB ?? 0);
    this.swing('legA', p.legA ?? 0);
    this.swing('tail', (p.tail ?? 0) + 5 * sin(t * 2.6));
    this.swing('arms', p.armR ?? 0);
    this.swing('feature', this.rolled && this.show ? 12 * sin(now / 60) : 0);

    const home = this.home();
    const away = this.status === 'flying' ? 0 : dist(this.sprite, home);
    const m = [];
    if (this.flop) {
      const { flip, slant } = this.forest.castOf(this);
      m.push(laid(this.feet, lerp(1, -flip, this.flop), slant * this.flop));
    }
    if (away > 12) m.push(pulled((Math.atan2(this.sprite.y - home.y, this.sprite.x - home.x) * 180) / PI, Math.min(0.28, away / 1600)));
    m.push(this.shape());
    const jelly = 0.022 * sin(t * 3.1);
    m.push(about(0, this.feet, scale(1 - jelly, (1 + jelly) * this.tall)), this.footwork());
    this.matrix = chain(...m);
    this.body.setAttribute('transform', attr(this.matrix));
    this.watch(home, away);
    this.trail.draw(dt, this, home, away);
  }

  // Eyes follow whatever is going on.
  watch(home, away) {
    let look = [0, 0], wide = this.forest.now < (this.startledUntil || 0);
    const target = this.held ? null : this.forest.heldCritter() || this.wearer || this.reachFor;
    if (away > 30) {
      look = [(this.sprite.x - home.x) / away, (this.sprite.y - home.y) / away];
      wide = true;
    } else if (target) {
      const d = dist(target.sprite, this.sprite) || 1;
      look = [(target.sprite.x - this.sprite.x) / d, (target.sprite.y - this.sprite.y) / d];
    }
    const key = `${look.map(v => Math.round(v * 3)).join()}${wide}${this.asleep || ''}`;
    if (key === this.eyeKey) return;
    this.eyeKey = key;
    this.eyesEl.innerHTML = gooEyes(this.kit, this.kind === 'bear' ? BEAR_GOO : gooFace(this.kind, this.rolled), { look, wide, shut: this.asleep });
  }

  remove() {
    this.trail.remove();
    this.forest.goos = this.forest.goos.filter(g => g !== this);
    super.remove();
  }
}

export { BEAR_FEET, BOTTLE_TOP };
