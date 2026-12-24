// One guinea pig (or duckling) in the tower: a springy body that follows whoever it stands on, a face and two arms.
import { PIGS, pigFace, fur, paw, pigFeet } from './art-pigs.js';
import { Spring, pose, addGroup, armBend } from './rig.js';

const LIMIT = 46; // how far the tower may sway

export class Body {
  constructor(el, rise) {
    this.el = el;
    this.rise = rise; // from the middle of the one below to the middle of this one
    this.sway = new Spring(0, 1.6, 0.18);
    this.squash = new Spring(0, 3.4, 0.22);
    this.tilt = new Spring(0, 3, 0.35);
    this.dip = new Spring(0, 3, 0.35);
    this.slim = new Spring(1, 3, 0.6); // everybody draws their tummy in when the coat is shut
    this.x = this.y = 0;
  }

  step(s, below) {
    this.sway.target = below;
    this.sway.step(s);
    if (Math.abs(this.sway.value) > LIMIT) {
      this.sway.value = Math.sign(this.sway.value) * LIMIT;
      this.sway.speed *= -0.4;
    }
    this.squash.step(s);
    this.tilt.step(s);
    this.dip.step(s);
    this.slim.step(s);
  }

  // Heights shrink with every squash, so a bounce travels up through the whole tower.
  stackOn(floor, squashBelow, breath) {
    const sq = this.squashed = Math.max(-0.3, Math.min(0.38, this.squash.value + breath));
    this.x = this.sway.value;
    this.y = floor - this.rise * (1 - (sq + (squashBelow ?? sq)) / 2) + this.dip.value;
    this.angle = this.tilt.value + this.x * 0.25;
    pose(this.el, this.x, this.y, this.angle, (1 + sq * 0.8) * this.slim.value, 1 - sq);
  }
}

// Paw positions around the middle of the pig, for its right side.
export const REST = { nutmeg: [74, 62], pickle: [132, 62], crumb: [88, 70] };

export class Pig extends Body {
  constructor(who, { el, arms, feet }, rise, kit) {
    super(el, rise);
    this.who = who;
    this.kit = kit;
    this.size = PIGS[who];
    this.mood = 'open';
    this.faceEl = el.querySelector('.face');
    this.arms = [-1, 1].map(side => ({
      side,
      x: new Spring(side * REST[who][0], 3.6, 0.32),
      y: new Spring(REST[who][1], 3.6, 0.32),
      strokes: [addStroke(arms, fur(who).shade, 31), addStroke(arms, fur(who).base, 24)],
      paw: addGroup(arms, paw(who)),
    }));
    this.feet = addGroup(feet, pigFeet(who));
    this.home = REST[who];
  }

  face(mood, ms = 0) {
    this.unface?.();
    this.unface = null;
    if (mood !== this.shown) {
      this.shown = mood;
      this.faceEl.innerHTML = pigFace(this.who, mood);
    }
    if (ms) this.unface = this.kit.after(ms, () => this.face(this.mood));
  }

  feel(mood) {
    this.mood = mood;
    if (!this.unface) this.face(mood);
  }

  rest(side) { this.reach(...this.home, side); }

  // Both paws (or one: side -1 or 1) go to a spot around the middle of the pig.
  reach(x, y, side = 0) {
    for (const a of this.arms) {
      if (side && a.side !== side) continue;
      a.x.target = a.side * x;
      a.y.target = y;
    }
  }

  step(s, below) {
    super.step(s, below);
    for (const a of this.arms) { a.x.step(s); a.y.step(s); }
  }

  hand(a) { return { x: this.x + a.x.value, y: this.y + a.y.value }; }

  drawArms(hidden) {
    const { w, h } = this.size;
    for (const a of this.arms) {
      const x0 = this.x + a.side * w * 0.84, y0 = this.y + h * 0.4;
      const { x, y } = this.hand(a);
      const bend = armBend(x0, y0, x, y, a.side);
      const d = hidden ? '' : `M${x0.toFixed(1)} ${y0.toFixed(1)}Q${bend.x.toFixed(1)} ${bend.y.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
      a.strokes.forEach(el => el.setAttribute('d', d));
      a.angle = bend.angle;
      if (!hidden) pose(a.paw, x, y, bend.angle);
      a.paw.setAttribute('visibility', hidden ? 'hidden' : 'visible');
    }
  }

  drawFeet(shown) {
    this.feet.setAttribute('visibility', shown ? 'visible' : 'hidden');
    if (shown) pose(this.feet, this.x, this.y + this.size.h * 0.95 * (1 - this.squashed), this.angle);
  }
}

function addStroke(parent, stroke, width) {
  parent.insertAdjacentHTML('beforeend', `<path fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round"/>`);
  return parent.lastElementChild;
}
