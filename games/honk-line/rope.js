// The string behind Gerda: a chain of nodes in the wind. Pure physics, no drawing.
// Node 0 is Gerda (moved by gerda.js), the last node is the bell, and in between are the places for members.
import { clamp, distance } from './rig.js';

export const STEP = 0.008; // seconds

const LINK = { normal: 125, first: 160, cow: 150, bell: 60 };
const DRAG = 0.985;
const WALL = 80;

// give: how far the string towards the one ahead may be off its proper length. It always comes back to 1.
const place = (x, y) => ({ x, y, px: x, py: y, vx: 0, vy: 0, speed: 0, give: 1, member: null });

// One wind for the whole game: anticlockwise round an ellipse in the middle of the picture, and always back towards it.
export function wind(p, { middle, wind: { a, b } }) {
  const ex = (p.x - middle.x) / a;
  const ey = (p.y - middle.y) / b;
  const r = Math.hypot(ex, ey);
  const round = 500 * Math.min(1, 2 * r);
  const l1 = Math.hypot(ey * a, ex * b) || 1;
  const home = 1500 * (1 - r);
  const l2 = Math.hypot(p.x - middle.x, p.y - middle.y) || 1;
  return {
    x: (round * ey * a) / l1 + (home * (p.x - middle.x)) / l2,
    y: (-round * ex * b) / l1 + (home * (p.y - middle.y)) / l2,
  };
}

export class Rope {
  constructor(head, places, count = 3) {
    this.places = places;
    this.head = head;
    this.nodes = [head, ...Array.from({ length: count }, (_, i) => place(head.x - 70 * (i + 1), head.y + 10 * i)), place(head.x - 70 * (count + 1), head.y + 40)];
    this.guide = null; // (index, node) => {x, y}: members fly to these places instead of hanging on the rope
    this.shyOf = null; // {x, y, r}: members rise out of the way of this
  }

  get seats() { return this.nodes.slice(1, -1); }
  get bell() { return this.nodes[this.nodes.length - 1]; }

  addSeat() {
    const { bell } = this;
    const seat = place(bell.x, bell.y);
    this.nodes.splice(-1, 0, seat);
    return seat;
  }

  link(i) {
    const [a, b] = [this.nodes[i - 1], this.nodes[i]];
    if (i === this.nodes.length - 1) return LINK.bell;
    if (a.member?.heavy || b.member?.heavy) return LINK.cow;
    const slack = a.member?.stretchy || b.member?.stretchy ? this.stretchOf(a, b) : 1;
    return (i === 1 ? LINK.first : LINK.normal) * slack;
  }

  stretchOf(a, b) {
    const sock = a.member?.stretchy ? a : b;
    return 1 + 0.35 * clamp((sock.speed - 350) / 500, 0, 1);
  }

  // How far along the string node i hangs when everything is taut.
  lengthTo(i) {
    let sum = 0;
    for (let k = 1; k <= i; k++) sum += this.link(k);
    return sum;
  }

  push(node, vx, vy) {
    node.px = node.x - vx * STEP;
    node.py = node.y - vy * STEP;
  }

  settle(map) {
    for (const n of this.nodes.slice(1)) { // Gerda settles by herself
      Object.assign(n, map(n));
      n.px = n.x;
      n.py = n.y;
    }
    this.easeIn();
  }

  // Back from a formation to a free rope.
  letGo() {
    this.guide = null;
    this.easeIn();
  }

  // Wherever everybody is right now: the string pulls itself together from there without a jerk.
  easeIn() {
    this.nodes.forEach((n, i) => { if (i) n.give = distance(n, this.nodes[i - 1]) / this.link(i); });
  }

  step(ms) {
    const { nodes } = this;
    const before = nodes.map(n => ({ x: n.x, y: n.y }));
    if (this.guide) this.followGuide();
    else this.swing(ms);
    nodes.forEach((n, i) => {
      if (!i) return;
      n.vx = (n.x - before[i].x) / STEP;
      n.vy = (n.y - before[i].y) / STEP;
      n.speed = Math.hypot(n.vx, n.vy);
    });
  }

  followGuide() {
    const targets = this.nodes.map((n, i) => i && this.guide(i, n));
    this.nodes.forEach((n, i) => {
      if (!i) return;
      const vx = (n.x - n.px) / STEP;
      const vy = (n.y - n.py) / STEP;
      n.px = n.x;
      n.py = n.y;
      n.x += (vx + (160 * (targets[i].x - n.x) - 20 * vx) * STEP) * STEP;
      n.y += (vy + (160 * (targets[i].y - n.y) - 20 * vy) * STEP) * STEP;
    });
  }

  swing(ms) {
    const forces = this.nodes.map((n, i) => (i ? this.forceOn(n, i, ms) : { x: 0, y: 0 }));
    this.keepApart(forces);
    this.nodes.forEach((n, i) => {
      if (!i) return;
      const drag = n.member?.drag || DRAG;
      const vx = (n.x - n.px) * drag;
      const vy = (n.y - n.py) * drag;
      n.px = n.x;
      n.py = n.y;
      n.x += vx + forces[i].x * STEP * STEP;
      n.y += vy + forces[i].y * STEP * STEP;
      n.give += (1 - n.give) * 0.025;
    });
    for (let pass = 0; pass < 4; pass++) this.holdTogether();
  }

  forceOn(n, i, ms) {
    const { w, h } = this.places.at;
    const f = wind(n, this.places.at);
    if (n.x < WALL) f.x += 40 * (WALL - n.x);
    if (n.x > w - WALL) f.x -= 40 * (n.x - w + WALL);
    if (n.y < WALL) f.y += 40 * (WALL - n.y);
    if (n.y > h - WALL) f.y -= 40 * (n.y - h + WALL);
    f.y += 260 * Math.sin(ms / 143 - i * 0.9) + (n.member?.weight || 0);
    if (this.shyOf && Math.hypot(n.x - this.shyOf.x, n.y - this.shyOf.y) < this.shyOf.r) f.y -= 2500;
    return f;
  }

  keepApart(forces) {
    const { nodes } = this;
    const last = nodes.length - 1; // the bell may touch anyone
    for (let i = 0; i < last; i++) {
      for (let j = i + 2; j < last; j++) {
        const [a, b] = [nodes[i], nodes[j]];
        const room = a.member?.heavy || b.member?.heavy ? 165 : 140;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d >= room) continue;
        const f = (30 * (room - d)) / d;
        forces[j].x += f * dx;
        forces[j].y += f * dy;
        forces[i].x -= f * dx;
        forces[i].y -= f * dy;
      }
    }
  }

  holdTogether() {
    const { nodes } = this;
    const lightness = i => {
      if (!i) return 0;
      if (i === nodes.length - 1) return 2.5;
      return nodes[i].member?.heavy ? 1 / 3 : 1;
    };
    for (let i = 1; i < nodes.length; i++) {
      const [a, b] = [nodes[i - 1], nodes[i]];
      const length = this.link(i);
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 1;
      const wanted = clamp(d, Math.min(0.85, b.give) * length, Math.max(1, b.give) * length);
      if (wanted === d) continue;
      const share = (d - wanted) / d / (lightness(i - 1) + lightness(i));
      a.x += dx * share * lightness(i - 1);
      a.y += dy * share * lightness(i - 1);
      b.x -= dx * share * lightness(i);
      b.y -= dy * share * lightness(i);
    }
  }
}
