// The big Oskar that everybody draws together: noodles in everybody's colours, lines that overshoot and leave gaps.
import { TAU, clamp, path, plot, r1, resample, smooth, through } from './geometry.js';
import { noodleSvg } from './noodle.js';
import { makeFace } from './face.js';
import { Leg } from './legs.js';

const ring = (cx, cy, rx, ry, a = 0, k = 0.98) => plot(60, t => [cx + (rx + 5 * Math.sin(t * 17 + a)) * Math.cos(a + t * TAU * k), cy + (ry + 5 * Math.cos(t * 13 + a)) * Math.sin(a + t * TAU * k)]);
const LINES = {
  body: plot(80, t => [(60 + 7 * Math.sin(t * 19)) * Math.cos(-1 + t * TAU * 1.13) * (1 + 0.1 * t), -122 + (43 + 5 * Math.cos(t * 23)) * Math.sin(-1 + t * TAU * 1.13) * (1 + 0.12 * t)]),
  head: plot(60, t => [44 + (31 + 9 * t) * Math.cos(2.4 + t * TAU * 1.16), -188 + (29 + 9 * t) * Math.sin(2.4 + t * TAU * 1.16)]),
  neck: through([[10, -148], [20, -160], [16, -172], [24, -182]]),
  throat: through([[52, -130], [44, -142], [54, -152], [50, -164]]),
  beak: through([[70, -206], [98, -208], [130, -188], [150, -160], [158, -124], [148, -120], [142, -146], [122, -168], [96, -172], [66, -178]]),
  wing: through([[26, -132], [2, -146], [-30, -146], [-66, -132], [-88, -108], [-58, -112], [-66, -94], [-36, -102], [-30, -88], [2, -100], [26, -118]]),
  tail: through([[-44, -112], [-72, -110], [-108, -116], [-92, -130], [-66, -134], [-62, -118], [-80, -100]]),
  crest: [[[30, -216], [20, -234], [2, -240], [-4, -254]], [[42, -220], [36, -238], [46, -250], [38, -272]], [[54, -216], [62, -232], [78, -234], [86, -250]]].map(p => through(p)),
};
export const PARTS = ['body', 'tail', 'wing', 'head', 'beak', 'crest'];
const UNDER = 73; // the underside of the belly in the numbers above

export class BigBird {
  // colours: { body, tail, wing, head } by name; legs get one that nothing else on it has.
  constructor(w, colours, legColour) {
    this.w = w;
    const { kit } = w, C = kit.color;
    this.kit = kit;
    this.legColour = legColour;
    this.big = true;
    const s = (this.scale = w.L().big.scale), q = ps => ps.map(p => [p[0] * s, (p[1] + UNDER) * s]);
    const wide = 45 / 1.8 * s;
    const draw = (ps, name, ww = wide) => noodleSvg(smooth(resample(q(ps), 9), 1), C[name], ww);
    const fill = (ps, c) => `<path d="${path(q(ps))}Z" fill="${c}"/>`;
    const part = {
      tail: draw(LINES.tail, colours.tail),
      crest: LINES.crest.map(c => draw(c, 'tangerine', wide * 1.05)).join(''),
      body: fill(ring(-2, -122, 58, 42, -1, 1), '#fff') + draw(LINES.neck, colours.body) + draw(LINES.throat, colours.body) + draw(LINES.body, colours.body),
      beak: fill(LINES.beak, C.tangerine.base) + draw(LINES.beak, 'tangerine'),
      head: fill(ring(44, -188, 32, 30, 0, 1), '#fff') + draw(LINES.head, colours.head),
      wing: fill(LINES.wing, C[colours.wing].light) + draw(LINES.wing, colours.wing, wide * 0.88),
    };
    w.slots.actors.insertAdjacentHTML('beforeend', `<g><ellipse class="shade" ry="16" fill="${C.ink.base}" opacity=".15"/><g class="legs"></g><g class="top">${['tail', 'crest', 'body', 'beak', 'head', 'wing'].map(p => `<g class="p-${p}" transform="scale(0)">${part[p]}</g>`).join('')}</g></g>`);
    this.el = w.slots.actors.lastElementChild;
    this.shade = this.el.firstElementChild;
    this.legHost = this.el.querySelector('.legs');
    this.top = this.el.querySelector('.top');
    this.face = makeFace(kit, this.el.querySelector('.p-head'), { r: 25 * s * 0.62, mouth: 'none' });
    this.face.el.setAttribute('transform', `translate(${r1(47 * s)} ${r1((-190 + UNDER) * s)})`);
    this.wingEl = this.el.querySelector('.p-wing');
    Object.assign(this, { x: 0, y: 0, legs: [], tilt: 0, squash: 0, squashV: 0, stamp: [0, 0], stare: [-0.5, 0.5], complete: false, flap: 0 });
    w.things.add(this);
  }
  get z() { return this.y; }
  hip(i) { return (i ? 34 : -34) * this.scale; }
  // How high its underside is above the ground: on the longer leg.
  height() { return this.legs.length ? Math.max(...this.legs.map(l => l.now)) : 0; }
  reachHeight() { return this.legs.length ? Math.max(...this.legs.map(l => l.len)) : 0; }
  under() { return this.y - this.height() + this.squash * 40; }

  async show(name) {
    const g = this.el.querySelector(`.p-${name}`);
    const at = { body: [0, -122], tail: [-70, -115], wing: [-30, -120], head: [44, -188], beak: [70, -190], crest: [42, -220] }[name].map((v, i) => (v + (i ? UNDER : 0)) * this.scale);
    await this.kit.tween(300, k => g.setAttribute('transform', `translate(${r1(at[0])} ${r1(at[1])}) scale(${k.toFixed(3)}) translate(${r1(-at[0])} ${r1(-at[1])})`), 'back');
  }

  // The first two lines are its legs. Every other one clicks in under the shorter leg.
  addLeg(stroke, colour = this.legColour) {
    const { kit } = this;
    if (this.legs.length < 2) {
      const taken = this.legs[0]?.side, xs = stroke.p.map(p => p[0]);
      const side = taken === undefined ? ((Math.min(...xs) + Math.max(...xs)) / 2 < this.x ? 0 : 1) : 1 - taken;
      const leg = new Leg(kit, this.legHost, stroke, { x: this.hip(side), colour, wide: 48 });
      leg.side = side;
      this.legs.push(leg);
      kit.sfx('boing', { pitch: clamp(150 / leg.len, 0.6, 1.5), vol: 0.8 });
    } else {
      const short = this.legs.reduce((a, l) => (l.len < a.len ? l : a));
      short.longer(new Leg(kit, this.legHost, stroke, { x: 0, colour }).len, 200);
      this.legHost.lastElementChild.remove();
      kit.sfx('click', { pitch: 0.7 });
      kit.sfx('boing', { pitch: 0.9, vol: 0.6 });
      kit.ring(this.x + short.x, this.y - 30, { color: '#ffffff' });
    }
    // Nearly long enough looks like it: clearly wet or clearly dry, never in between.
    for (const l of this.legs) if (l.len > 112 && l.len < 148) l.len = l.len < 130 ? 112 : 148;
    this.squashV += 3;
  }

  tick(dt) {
    const { w, kit } = this, t = kit.now() / 1000;
    for (let left = dt; left > 0; left -= 8) {
      const h = Math.min(left, 8) / 1000;
      this.squashV += (-this.squash * 420 - this.squashV * 12) * h;
      this.squash += this.squashV * h;
    }
    this.legs.forEach(l => l.tick(dt));
    const H = this.height(), breath = Math.sin(t * 2.1) * 0.008 + clamp(this.squash, -0.15, 0.15);
    const sway = this.legs.length === 1 ? Math.sin(t * 2.2) * 2.2 : this.legs.length ? 0 : Math.sin(t * 2.2) * 1.2;
    this.top.setAttribute('transform', `translate(${r1(this.x)} ${r1(this.y - H)}) rotate(${r1(this.tilt + sway)}) scale(${(1 - breath).toFixed(4)} ${(1 + breath).toFixed(4)})`);
    if (this.complete) this.wingEl.setAttribute('transform', `rotate(${r1(Math.sin(t * 2.6) * 2 - this.flap * 24)} ${r1(20 * this.scale)} ${r1((-124 + UNDER) * this.scale)})`);
    for (const l of this.legs) {
      const up = this.stamp[l.side] || 0, x = this.x + l.x;
      const hang = Math.max(0, H - l.now), paddle = hang > 8 ? Math.sin(t * 8 + l.side) * 10 : 0;
      l.draw(x, this.y - H - 24, x + paddle + up * 0.3, this.y - hang - up);
    }
    this.shade.setAttribute('transform', `translate(${r1(this.x)} ${r1(this.y + 5)})`);
    this.shade.setAttribute('rx', r1(80 * this.scale * (this.complete ? 1 : 0.7)));
    this.shade.setAttribute('ry', 15);
    const f = this.face;
    f.set({ wide: w.drawing && this.starts ? 1.25 : 1 });
    if (w.drawing) { const dx = w.finger.x - this.x - 60, dy = w.finger.y - (this.y - H - 170), d = Math.hypot(dx, dy) || 1; f.look(dx / d, dy / d); } else f.look(...this.stare);
    f.tick(dt);
  }
}
