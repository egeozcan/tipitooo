// The last shadow. It comes as a rabbit (or a dog, or a bird) and turns out to be the child's own hand.
import { POSES, drawHand, fingertip, poseHand } from './hand-art.js';
import { gooEyes } from './goo-art.js';
import { Spring, about, apply, attr, chain, rotate, scale, shift } from './motion.js';

const { sin, PI } = Math;
const FOLLOW = { stiffness: 900, damping: 52 };
const GLIDE = { stiffness: 190, damping: 25 };
const OPACITY = 0.85;

export class Hand {
  constructor(forest, puppet, at) {
    const { kit } = forest;
    Object.assign(this, { forest, kit, puppet, form: puppet });
    this.sprite = kit.stage.add(drawHand(kit), { layer: 'front', opacity: 0, ...at });
    this.sprite.el.setAttribute('pointer-events', 'none');
    this.body = this.sprite.find('.hand-all');
    this.paths = this.sprite.findAll('.finger');
    this.eyesEl = this.sprite.find('.goo-eyes');
    this.fingers = POSES[puppet].map(f => f.map(v => new Spring(300, 15, v)));
    this.at = { x: new Spring(GLIDE.stiffness, GLIDE.damping, at.x), y: new Spring(GLIDE.stiffness, GLIDE.damping, at.y) };
    this.eyesY = new Spring(120, 13, 36);
    this.squish = new Spring(280, 10);
    this.tilt = new Spring(90, 9);
    this.dip = new Spring(200, 12); // up and down on the spot
    this.turn = new Spring(120, 14); // lying on its side to pat
    this.waveAt = -1e4;
    this.flapUntil = 0;
    this.wiggling = false;
    this.pose = this.current(0);
  }

  get point() { return { x: this.at.x.x, y: this.at.y.x }; }
  // Where it is on its way to.
  get goal() { return { x: this.at.x.to, y: this.at.y.to }; }

  // --- shape ---
  finger(i, name) { POSES[name][i].forEach((v, j) => { this.fingers[i][j].to = v; }); }

  take(name) {
    this.form = name;
    POSES[name].forEach((_, i) => this.finger(i, name));
    this.eyesY.to = POSES[this.puppet] === POSES[name] ? 36 : 4;
  }

  // One finger after the other, thumb to little finger.
  wave() { this.waveAt = this.forest.now; }

  // What the puppet does when it is being itself.
  act() {
    const { kit } = this;
    this.flapUntil = this.forest.now + 620;
    if (this.puppet === 'dog') {
      this.forest.sounds.woof();
      kit.after(260, () => this.forest.sounds.woof());
    } else if (this.puppet === 'bird') {
      kit.sfx('whoosh', { pitch: 1.5, vol: 0.4 });
      for (const [i, pitch] of ['A6', 'D7'].entries()) kit.note(pitch, { type: 'flute', ms: 90, vol: 0.25, delay: i * 170 });
    } else {
      kit.sfx('boing', { pitch: 1.5, vol: 0.4 });
    }
    this.hop(this.puppet === 'dog' ? 24 : 55);
    if (this.puppet === 'rabbit') kit.after(330, () => this.hop(40));
  }

  async hop(height) {
    this.squish.kick(4);
    await this.kit.tween(300, k => { this.up = sin(PI * k) * height; }, 'linear');
    this.up = 0;
    this.squish.kick(5);
  }

  // --- place ---
  steer({ stiffness, damping }, to) {
    for (const k of ['x', 'y']) Object.assign(this.at[k], { stiffness, damping, to: to[k] });
  }
  follow(pt) { this.steer(FOLLOW, pt); }
  glide(pt) { this.steer(GLIDE, pt); }

  // --- every frame ---
  current(now) {
    const waving = now - this.waveAt;
    const flap = now < this.flapUntil ? 14 * sin(now / 55) : 0;
    return this.fingers.map((f, i) => {
      const [x, y, a, l, w] = f.map(s => s.x);
      const k = (waving - i * 110) / 300;
      let extra = k > 0 && k < 1 ? -20 * sin(PI * k) : 0;
      if (this.wiggling) extra += 8 * sin(now / 95 + i * 1.3);
      if (flap && this.puppet === 'dog' && i === 4) extra += flap;
      if (flap && this.puppet === 'bird') extra += i > 1 ? flap : Math.max(0, flap) * (i ? 1 : -1); // the wing beats, the beak opens
      if (flap && this.puppet === 'rabbit' && (i === 1 || i === 2)) extra += flap * 0.5;
      return [x, y, a + extra, l, w];
    });
  }

  tip(i, beyond) { return apply(chain(shift(this.sprite.x, this.sprite.y), this.matrix || shift(0, 0)), fingertip(this.pose[i], beyond)); }
  lean(i) { return this.pose[i][2] + this.tilt.x; }

  tick(dt, now) {
    for (const f of this.fingers) for (const s of f) s.step(dt);
    for (const s of [this.at.x, this.at.y, this.eyesY, this.squish, this.dip, this.turn]) s.step(dt);
    this.tilt.to = Math.max(-16, Math.min(16, this.at.x.v * 0.016));
    this.tilt.step(dt);
    this.pose = this.current(now);
    poseHand(this.paths, this.pose);

    const s = Math.max(-0.35, Math.min(0.35, this.squish.x)) + 0.012 * sin(now / 260);
    this.matrix = chain(shift(0, this.dip.x - (this.up || 0)), about(20, 140, chain(rotate(this.tilt.x), scale(1 + s, 1 - s))), about(20, 10, rotate(this.turn.x)));
    this.body.setAttribute('transform', attr(this.matrix));
    this.sprite.set(this.point);
    this.eyesEl.setAttribute('transform', `translate(0 ${this.eyesY.x.toFixed(1)})`);
    this.look(now);
  }

  look(now) {
    const wide = now < (this.startledUntil || 0);
    const v = Math.hypot(this.at.x.v, this.at.y.v);
    const dir = v > 160 ? [this.at.x.v / v, this.at.y.v / v] : [0, 0];
    const key = `${wide}${dir.map(d => Math.round(d * 2))}`;
    if (key === this.eyeKey) return;
    this.eyeKey = key;
    this.eyesEl.innerHTML = gooEyes(this.kit, { eyes: [0, 0], gap: 36, r: 11 }, { look: dir, wide });
  }

  gape(ms) { this.startledUntil = this.forest.now + ms; }
  appear() { this.sprite.to({ opacity: OPACITY }, 250); }
  // Over the log the animals' toes show through.
  seeThrough(on) {
    if (on === this.thin) return;
    this.thin = on;
    this.sprite.to({ opacity: on ? 0.6 : OPACITY }, 200);
  }
}
