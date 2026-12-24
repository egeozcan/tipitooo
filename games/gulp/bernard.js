// Bernard's body: one sprite whose whole shape follows from the numbers in REST.
import { Puppet } from './puppet.js';
import { bernardArt, eyesArt } from './bernard-art.js';
import { move, show, OFFSTAGE } from './shapes.js';
import { lerp } from './motion.js';

export const REST = {
  leg: 14, size: 1, lift: 0, roll: 0, lean: 0, sqx: 1, sqy: 1, dx: 0,
  wingL: 12, wingR: 12, wingLen: 1,
  stride: 0, phase: 0, kink: 0, reach: 0, bow: 0,
  puff: 0, swallow: -1, jaw: 0, turn: 0, nod: 0, lookX: 0, lookY: 0,
  cap: 0, tilt: 9, sock: 0, bag: 1, bagUp: 0, bagX: -72, float: 0, buzz: 0,
};
const HIP = 70;
const SOCK_TOP = 50;

const mixPoint = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const at = p => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;

export class Bernard extends Puppet {
  constructor(kit, layout) {
    super(kit, REST);
    this.layout = layout;
    this.shadow = kit.stage.add(kit.art.shadow(74, 13), { x: OFFSTAGE });
    this.shadow.el.setAttribute('pointer-events', 'none');
    this.sprite = kit.stage.add(bernardArt(kit), { x: OFFSTAGE });
    this.anchor = () => layout.entryX();
    this.k = () => layout.k;
    this.ground = () => layout.ground;
    this.now = 0;
    this.parts = Object.fromEntries(['root', 'back', 'leg-l', 'leg-r', 'foot-l', 'foot-r', 'front', 'gulp', 'gulp-blob', 'cheeks', 'face', 'eyes', 'goggles-slot', 'beak-at', 'jaw', 'mouth', 'sock', 'sock-stripes', 'sock-shade', 'cuff', 'hook', 'wing-l', 'wing-r', 'cap-at', 'bow']
      .map(name => [name, this.sprite.find(`.b-${name}`)]));
    this.puffs = this.sprite.findAll('.b-puff');
    this.mood('hopeful');
    kit.frame((dt, t) => this.render(t));
  }

  mood(name) {
    if (this.face === name) return;
    this.face = name;
    this.parts.eyes.innerHTML = eyesArt(this.kit, name, [0, 0]);
  }

  wear(souvenir) {
    show(this.sprite.find(`.b-${souvenir}`), true);
  }

  // Behind the glass his eyes look even bigger.
  putGogglesOn() {
    this.goggled = true;
    show(this.parts['goggles-slot'], true);
  }

  // Where the middle of his body is, in stage units.
  middle() {
    const p = this.pose, k = this.k();
    const lift = p.lift + p.float * Math.sin(this.now / 330) * 12;
    const tall = (p.leg + 85) * p.size * p.sqy * k;
    const lean = p.lean * Math.PI / 180;
    return {
      x: this.anchor() + p.dx * k + Math.sin(lean) * tall,
      y: this.ground() - lift * k - Math.cos(lean) * tall,
    };
  }

  // The lift that takes all of him out of the picture, however tall the screen is.
  get outOfSight() { return (this.ground() - this.kit.stage.view.y) / this.k() + 140; }

  // Turns a spot on his body into stage units.
  spot(x, y) {
    const p = this.pose, m = this.middle();
    const a = (p.lean + p.roll) * Math.PI / 180;
    const sx = x * p.size * p.sqx * this.k(), sy = y * p.size * p.sqy * this.k();
    return { x: m.x + sx * Math.cos(a) - sy * Math.sin(a), y: m.y + sx * Math.sin(a) + sy * Math.cos(a) };
  }

  render(t) {
    this.now = t;
    const { parts, pose: p, sprite } = this;
    const k = this.k();
    const m = this.middle();
    const breath = Math.sin(t / 420) * 0.012;
    sprite.set({ x: m.x, y: m.y });
    const s = p.size * k;
    const sway = Math.sin(t / 260) * 3 * Math.max(0, (p.leg - 60) / 195);
    move(parts.root, 0, 0, p.roll + p.lean + sway + Math.sin(p.phase) * p.stride * 6, s * p.sqx * (1 - breath), s * p.sqy * (1 + breath));
    this.renderShadow(m, k);
    this.renderLegs();
    this.renderFace();
    const flutter = Math.sin(t / 14) * p.buzz * 24;
    const wing = (part, x, mirror, angle) => part.setAttribute('transform', `translate(${x} -14) scale(${mirror} 1) rotate(${(-angle - flutter).toFixed(1)}) scale(${(0.6 + p.wingLen * 0.4).toFixed(2)} ${p.wingLen.toFixed(2)})`);
    wing(parts['wing-l'], -64, -1, p.wingL);
    wing(parts['wing-r'], 64, 1, p.wingR);
    move(parts['cap-at'], 3 + p.turn * 5, -86 - p.cap, p.tilt);
    // While the bag flies off his back it keeps its own shape, whatever happens to him.
    const free = Math.min(1, p.bagUp * 4);
    move(parts.back, p.bagX - p.turn * 4 + p.bagUp * 60, 4 + (1 - p.bag) * 46 - p.bagUp * 210, p.bagUp * 14, (0.7 + p.bag * 0.3) * (1 + free * (1 / p.sqx - 1)), p.bag * (1 + free * (1 / p.sqy - 1)));
  }

  renderShadow(m, k) {
    const p = this.pose;
    const near = 1 / (1 + p.lift / 160);
    this.shadow.set({ x: m.x, y: this.ground() + 4 * k, scale: k * near * (0.45 + 0.55 * p.size) * Math.min(1.5, p.sqx), opacity: 0.4 + near * 0.6 });
  }

  renderFace() {
    const { parts, pose: p } = this;
    parts.front.setAttribute('transform', `translate(${(p.turn * 9).toFixed(1)} 0)`);
    move(parts.face, p.turn * 13, p.nod);
    move(parts.eyes, p.lookX * 4, -42 + p.lookY * 3.5, 0, this.goggled ? 1.22 : 1);
    move(parts['beak-at'], p.turn * 4, -20, 0, 1 - p.puff * 0.25);
    move(parts.jaw, 0, p.jaw * 9, 0, 1, 0.4 + p.jaw * 0.8);
    move(parts.mouth, 0, p.jaw * 6, 0, 1, p.jaw);
    show(parts.cheeks, p.puff > 0.02);
    this.puffs.forEach(el => move(el, el.dataset.side * (24 + p.puff * 18), -13, 0, 0.35 + p.puff * 0.75));
    show(parts.gulp, p.swallow >= 0);
    if (p.swallow >= 0) move(parts.gulp, 0, -8 + p.swallow * 62, 0, 1 + Math.sin(p.swallow * Math.PI) * 0.5, 1 - p.swallow * 0.2);
  }

  renderLegs() {
    const { parts, pose: p } = this;
    const step = side => ({ x: Math.sin(p.phase + side) * p.stride * 15, y: Math.max(0, Math.cos(p.phase + side)) * p.stride * 13 });
    const leg = (x, side) => {
      const s = step(side);
      const ankle = [x + p.reach + s.x, 85 + p.leg - 9 - s.y];
      return { hip: [x, HIP], ankle, knee: [lerp((x + ankle[0]) / 2 + p.kink, -(x + ankle[0]) / 2, p.bow), (HIP + ankle[1]) / 2] };
    };
    const left = leg(-27, 0), right = leg(27, Math.PI);
    const curve = l => `M${at(l.hip)}Q${at(l.knee)} ${at(l.ankle)}`;
    parts['leg-l'].setAttribute('d', curve(left));
    parts['leg-r'].setAttribute('d', curve(right));
    move(parts['foot-l'], left.ankle[0] - 2, left.ankle[1], 0);
    move(parts['foot-r'], right.ankle[0] + 2, right.ankle[1] + 1, 0);
    move(parts.hook, left.ankle[0] - 2, left.ankle[1] - 4, 180);
    this.renderSock(right);
    show(parts.bow, p.bow > 0.02);
    if (p.bow > 0.02) move(parts.bow, 0, (HIP + right.ankle[1]) / 2, 0, p.bow);
  }

  // The sock covers his leg from wherever its top has slid down to.
  renderSock({ hip, knee, ankle }) {
    const { parts, pose: p } = this;
    const top = SOCK_TOP + (ankle[1] - 13 - SOCK_TOP) * p.sock;
    const t = Math.max(0, Math.min(0.96, (top - HIP) / Math.max(1, ankle[1] - HIP)));
    const a = mixPoint(hip, knee, t), b = mixPoint(knee, ankle, t);
    const start = mixPoint(a, b, t);
    const d = `M${at(start)}Q${at(b)} ${at(ankle)}`;
    const above = top < HIP ? `M${hip[0]} ${top.toFixed(1)}V${HIP}` : '';
    const path = above ? above + d.replace(/^M[^Q]+/, '') : d;
    const width = 30 + p.sock * 7;
    for (const name of ['sock', 'sock-stripes', 'sock-shade']) parts[name].setAttribute('d', path);
    parts.sock.setAttribute('stroke-width', width);
    parts['sock-stripes'].setAttribute('stroke-width', width);
    move(parts.cuff, above ? hip[0] : start[0], above ? top : start[1], (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI - 90, width / 31);
  }
}
