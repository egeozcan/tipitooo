// The passengers: who they are this time, and how each one waits, waves, sleeps, flies and rides.
import { DRAW, PIVOTS } from './art-guests.js';
import { Faces, Spring, clamp, place, visible } from './rig.js';
import { bubble } from './house.js';
import { lerp } from './layout.js';

const CAST = [['seal', 'turtle'], ['lobster', 'octopus'], ['puffin', 'cat']];
const VISITS = ['000', '111', '001', '110', '101', '010', '100', '011']; // eight plays in a row all differ
export function castFor(visit) {
  return [...VISITS[visit % VISITS.length]].map((c, i) => CAST[i][c]);
}

// Arm angles for each pose. Positive lifts the arm outwards.
const ARMS = {
  seal: { rest: [12, 4], wave: [60, 96], up: [96, 92], lean: [30, 112] },
  turtle: { rest: [0, 0], wave: [0, 74], up: [0, 60], lean: [0, 88] },
  lobster: { rest: [-42, -42], wave: [-24, 0], up: [0, 0], lean: [-60, -20] },
  octopus: { rest: [0, 0], wave: [118, 24], up: [112, 40], lean: [30, 90] },
  puffin: { rest: [6, 8], wave: [18, 100], up: [30, 84], lean: [10, 118] },
  cat: { rest: [8, 6], wave: [118, 30], up: [116, 52], lean: [30, 78] },
};
const LEGS = { x: 0, y: 0, rot: 0, scale: 1 };

export class Guest {
  constructor(g, kind, el) {
    Object.assign(this, { g, kit: g.kit, kind, el, place: 'wait', at: { ...LEGS }, facing: 1, asleep: false, hiding: 0, tilt: 0 });
    el.innerHTML = DRAW[kind]();
    const q = s => el.querySelector(s);
    this.parts = { left: q('.arm-left'), right: q('.arm-right'), face: q('.face'), hat: q('.hat'), lantern: q('.lantern'), beak: q('.beak-low') };
    this.eyes = new Faces(el, 'eyes');
    this.mouth = new Faces(el, 'mouth');
    this.springs = { hop: new Spring(0, 260, 9), squash: new Spring(1, 280, 11), lean: new Spring(0, 90, 7), left: new Spring(0, 150, 9), right: new Spring(0, 150, 9), gape: new Spring(0, 260, 16) };
    this.phase = g.kit.rand(0, 6);
    this.stance('rest');
    this.feel('smile');
  }
  stance(name) { this.stands = name; }
  // smile, happy, oh or asleep; ms: for how long
  feel(name, ms) {
    this.feeling = name;
    this.eyes.show({ smile: 'open', oh: 'open' }[name] || name);
    this.mouth.show({ smile: 'smile', happy: 'laugh', asleep: 'smile', oh: 'oh' }[name]);
    this.springs.gape.to = name === 'happy' || name === 'oh' ? 1 : 0;
    if (ms) this.kit.after(ms, () => { if (this.feeling === name) this.feel('smile'); });
  }
  hop(power = 1) {
    this.springs.hop.kick(-300 * power);
    this.springs.squash.kick(-3 * power);
  }
  answer() {
    this.g.sounds.guest(this.kind);
    this.hop();
    this.feel('happy', 700);
  }
  // A snore bubble grows and shrinks with every breath, and bursts when somebody pokes the sleeper.
  snore(dt, t) {
    if (!this.asleep && !this.bubble) return;
    if (this.parts.lantern) visible(this.parts.lantern, !this.asleep); // it stands behind the logs
    if (!this.asleep) { this.bubble.remove(); this.bubble = null; return; }
    if (!this.bubble) {
      const [x, y] = this.kind === 'puffin' ? [66 * this.facing, -56] : [16, -56];
      this.el.insertAdjacentHTML('beforeend', `<g transform="translate(${x} ${y})"><g>${bubble(17)}</g></g>`);
      this.bubble = this.el.lastChild;
      this.blown = 0;
    }
    this.blown = Math.min(1, this.blown + dt * 0.5);
    const size = this.blown * (0.62 + 0.38 * Math.sin(t * 1.5 + this.phase));
    place(this.bubble.firstChild, { x: 15 * size * this.facing, y: -13 * size, sx: size, sy: size });
  }
  burst() {
    const p = this.at;
    this.kit.sfx('pop', { pitch: 1.4, vol: 0.5 });
    this.kit.sparkle(p.x + 40 * p.scale * this.facing, p.y - 65 * p.scale, { n: 4, color: '#C9F1F4' });
    this.blown = 0;
  }
  shake() { this.springs.lean.kick(130); this.springs.lean.v *= this.kit.chance(0.5) ? 1 : -1; }

  // p: where the feet are, in the units of the group this guest stands in.
  pose(p, dt, t, motion = { vx: 0, vy: 0 }) {
    const { springs: s, parts } = this, angles = ARMS[this.kind][this.stands];
    const wag = this.stands === 'wave' ? Math.sin(t * 9 + this.phase) * 20 : this.stands === 'up' ? Math.sin(t * 6 + this.phase) * 9 : Math.sin(t * 2 + this.phase) * 3;
    s.left.to = angles[0] + wag * (this.stands === 'wave' && angles[1] > angles[0] ? 0.2 : 1);
    s.right.to = angles[1] + wag;
    s.lean.to = clamp(-motion.vx * 0.05, -14, 14) + this.tilt;
    s.hop.to = clamp(-motion.vy * 0.012, -7, 7);
    for (const k in s) s[k].step(dt);
    if (s.hop.x > 0 && this.place !== 'fly') { s.hop.x = 0; if (s.hop.v > 90) { s.squash.kick(-s.hop.v / 160); s.hop.v = 0; } }
    this.at = p;
    this.snore(dt, t);
    const breath = 1 + Math.sin(t * (this.asleep ? 1.5 : 2.6) + this.phase) * (this.asleep ? 0.035 : 0.018), sq = clamp(s.squash.x, 0.7, 1.35);
    place(this.el, { x: p.x, y: p.y + s.hop.x, rot: (p.rot || 0) + s.lean.x, sx: p.scale * (2 - sq), sy: p.scale * sq * breath });
    const { left, right } = PIVOTS[this.kind];
    place(parts.left, { rot: s.left.x, pivot: left });
    place(parts.right, { rot: -s.right.x, pivot: right });
    if (parts.beak) place(parts.beak, { rot: Math.max(0, s.gape.x) * 16, pivot: [22, -58] });
    place(parts.face, { x: (this.gazeX || 0) * 2.5, sx: this.facing });
    if (this.kind === 'cat') place(parts.hat, { y: this.asleep ? 12 : -4 });
  }

  // In world units, aiming at where the seat is now, so the bus may bob and drift meanwhile.
  async leap(target, ms, height, { spin = 0, side = 0 } = {}) {
    this.place = 'fly';
    this.flight = null;
    this.springs.squash.kick(-4);
    await this.kit.wait(110);
    const from = { ...this.at };
    this.kit.sfx('boing', { pitch: this.kit.rand(0.95, 1.2) });
    this.springs.squash.kick(5);
    this.stance('up');
    await this.kit.tween(ms, k => {
      const to = target();
      const arc = Math.sin(Math.PI * k);
      this.flight = { x: lerp(from.x, to.x, k) + arc * side, y: lerp(from.y, to.y, k) - arc * height, scale: lerp(from.scale, to.scale, k), rot: lerp(from.rot || 0, to.rot || 0, k) + spin * k };
    }, 'linear');
  }
}
