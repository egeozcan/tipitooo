// A neighbour's body. What it wants to express is an attitude, looked up every frame, so it can
// change its mind at any moment; a scripted act takes over the body until it is done.
import { Puppet } from './puppet.js';
import { FIGURES } from './figure-art.js';
import { line, move } from './shapes.js';

const REST = { hx: 0, hy: 0, hrot: 0, lx: 0, ly: 0, rx: 0, ry: 0, px: 0, py: 0, prot: 0, legs: 0, spin: 0, x: 0, y: 0, sqx: 1, sqy: 1, lookX: 0, lookY: 0 };
const MOUTHS = {
  smile: (art, w) => art.smile(0, 0, w),
  open: (art, w) => art.smile(0, -w * 0.15, w * 1.15, { open: true }),
  oh: (art, w, color) => `<ellipse rx="${w * 0.32}" ry="${w * 0.4}" cy="${w * 0.2}" fill="${color.ink.shade}"/><ellipse rx="${w * 0.18}" ry="${w * 0.14}" cy="${w * 0.42}" fill="${color.coral.base}"/>`,
  flat: (art, w, color) => line(`M${-w * 0.36} ${w * 0.15}H${w * 0.36}`, color.ink.base, Math.max(3, w * 0.14)),
};

export class Neighbour extends Puppet {
  constructor(kit, kind, host, frontHost) {
    const spec = FIGURES[kind];
    const rest = { ...REST, lx: spec.rest[0][0], ly: spec.rest[0][1], rx: spec.rest[1][0], ry: spec.rest[1][1] };
    super(kit, rest);
    Object.assign(this, { kind, spec, host, scale: spec.scale || 1, attitude: 'rest', acting: null });
    host.innerHTML = `<g>${spec.art(kit)}</g>`;
    this.body = host.firstChild;
    this.home = host.getAttribute('transform') || '';
    const find = cls => host.querySelector(`.${cls}`);
    this.parts = { head: find('n-head'), eyes: find('n-eyes'), mouth: find('n-mouth'), prop: find('n-prop'), legs: find('n-legs'), armL: find('n-arm-l'), armR: find('n-arm-r') };
    this.propHome = this.parts.prop?.getAttribute('transform') || '';
    // The cat's paws lie on the sill, in front of the window he sits behind.
    if (frontHost) {
      frontHost.innerHTML = '<g></g>';
      this.front = frontHost.firstChild;
      this.front.append(this.parts.armL, this.parts.armR);
    }
    const { width, sleeve, hand, r, tone = 'base' } = spec.arm;
    const { color } = kit;
    for (const arm of [this.parts.armL, this.parts.armR]) {
      arm.innerHTML = `${line('', color[sleeve][tone === 'light' ? 'light' : 'base'], width)}<circle r="${r}" fill="${color[hand][tone]}"/><circle r="${r * 0.4}" cx="${-r * 0.3}" cy="${-r * 0.35}" fill="${color[hand].light}" opacity=".7"/>`;
    }
    this.mood();
  }

  // eyes: any kit eye option; mouth: smile, open, oh, flat
  mood(eyes = {}, mouth = 'smile') {
    const key = JSON.stringify(eyes) + mouth;
    if (this.moodKey === key) return;
    this.moodKey = key;
    const { art, color } = this.kit;
    const { x, y, gap, r, white } = this.spec.eyes;
    const m = this.spec.mouth;
    this.parts.eyes.innerHTML = this.kind === 'cat' && !Object.keys(eyes).length ? this.sleepyEyes() : art.eyes(x, y, gap, eyes.big ? r * 1.3 : r, { white, ...eyes });
    this.parts.mouth.innerHTML = `<g transform="translate(${m.x} ${m.y})">${MOUTHS[mouth](art, m.w, color)}</g>`;
  }

  // The cat finds most of this beneath him.
  sleepyEyes() {
    const { art, color } = this.kit;
    const { x, y, gap, r } = this.spec.eyes;
    const lid = side => `<path d="M${side * (gap / 2 - 15)} ${y + 1}C${side * (gap / 2 - 15)} ${y - 17} ${side * (gap / 2 + 15)} ${y - 17} ${side * (gap / 2 + 15)} ${y + 3}Z" fill="${color.tangerine.light}"/>${line(`M${side * (gap / 2 - 15)} ${y + 1}L${side * (gap / 2 + 16)} ${y + 3.5}`, color.ink.base, 3.4)}`;
    return art.eyes(x, y + 1, gap, r) + lid(-1) + lid(1);
  }

  // Runs a scripted act. A newer act, or none, ends it: the script asks still() after each wait.
  async act(script) {
    const id = (this.acting = {});
    const still = () => this.acting === id;
    await script(still);
    if (still()) {
      this.acting = null;
      this.mood();
    }
  }

  // Holds still for a scripted scene, until an act or release() ends it.
  seize() { this.acting = {}; }
  release() {
    this.acting = null;
    this.to({ x: this.neutral.x, y: this.neutral.y, sqx: 1, sqy: 1, px: 0, py: 0, prot: 0 }, 200);
  }

  // Where the limbs would like to be right now.
  wish(t) {
    const n = this.neutral;
    const base = { ...n, hrot: Math.sin(t / 900 + this.scale) * 2 };
    const beat = Math.sin(t / 105);
    switch (this.attitude) {
      case 'wave': return { ...base, rx: this.spec.wave[0] + beat * 17, ry: this.spec.wave[1] - Math.abs(beat) * 6, hrot: 5 + beat * 2, hy: -Math.abs(Math.sin(t / 210)) * 5 };
      case 'open': return { ...base, lx: -92, ly: -34 + beat * 5, rx: 92, ry: -34 - beat * 5, hy: -8 + beat * 2, sqy: 1.03 };
      case 'lean': return { ...base, hx: this.toward * 14, hrot: this.toward * 11, lookX: this.toward };
      case 'point': return { ...base, ...this.pointing(t), hx: this.toward * 8, hrot: this.toward * 8, lookX: this.toward };
      case 'up': return { ...base, lookY: -1, hy: -6, hrot: 0 };
      default: return base;
    }
  }

  pointing(t) {
    const reach = 98 + Math.sin(t / 90) * 8, dy = this.pointDy ?? -10;
    return this.toward < 0 ? { lx: -reach, ly: dy } : { rx: reach, ry: dy };
  }

  step(dt, t) {
    if (!this.acting) {
      const target = this.wish(t);
      const k = 1 - Math.exp(-dt / 85);
      for (const key of ['hx', 'hy', 'hrot', 'lx', 'ly', 'rx', 'ry', 'lookX', 'lookY', 'sqy']) this.pose[key] += (target[key] - this.pose[key]) * k;
      const glad = this.attitude === 'wave' || this.attitude === 'open';
      this.mood(this.attitude === 'up' ? { big: true } : {}, glad ? 'open' : this.attitude === 'up' ? 'oh' : 'smile');
    }
    this.render();
  }

  render() {
    const { parts, pose: p, scale: s } = this;
    const placed = `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.spin.toFixed(1)}) scale(${(s * p.sqx).toFixed(3)} ${(s * p.sqy).toFixed(3)})`;
    this.body.setAttribute('transform', placed);
    this.front?.setAttribute('transform', placed);
    move(parts.head, p.hx, p.hy, p.hrot);
    move(parts.eyes, p.lookX * 4, p.lookY * 4);
    this.arm(parts.armL, this.spec.shoulders[0], p.lx, p.ly);
    this.arm(parts.armR, this.spec.shoulders[1], p.rx, p.ry);
    parts.prop?.setAttribute('transform', `translate(${p.px.toFixed(1)} ${p.py.toFixed(1)}) rotate(${p.prot.toFixed(1)}) ${this.propHome}`);
    parts.legs?.setAttribute('transform', `translate(0 ${(-p.legs * 26).toFixed(1)})`);
  }

  arm(el, [sx, sy], x, y) {
    const up = y < sy - 20 ? -0.4 : 1;
    const mx = (sx + x) / 2 + Math.sign(sx) * this.spec.bend * 0.6, my = (sy + y) / 2 + this.spec.bend * up;
    const [sleeve, hand, shine] = el.children;
    sleeve.setAttribute('d', `M${sx} ${sy}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`);
    const at = `translate(${x.toFixed(1)} ${y.toFixed(1)})`;
    hand.setAttribute('transform', at);
    shine.setAttribute('transform', at);
  }
}
