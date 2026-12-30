// The big Oskar that everybody draws together: noodles in everybody's colours, lines that overshoot and leave gaps.
import { TAU, clamp, path, plot, r1, resample, smooth, through } from './geometry.js';
import { line, noodleSvg } from './noodle.js';
import { makeFace } from './face.js';
import { Leg } from './legs.js';

const ring = (cx, cy, rx, ry, a = 0, k = 1, wob = 3) => plot(60, t => [cx + (rx + wob * Math.sin(t * 17 + a)) * Math.cos(a + t * TAU * k), cy + (ry + wob * Math.cos(t * 13 + a)) * Math.sin(a + t * TAU * k)]);
// The same bird as Oskar: an egg with its tail end up, a round head, one long sickle beak, a paintbrush for a crest.
const EGG = [-12, -117, 74, 42], HEAD = [62, -190, 36];
const LINES = {
  body: ring(EGG[0], EGG[1], EGG[2], EGG[3], -0.35, 1.1),
  neck: through([[34, -128], [44, -146], [54, -164], [60, -184]]),
  head: ring(HEAD[0], HEAD[1], HEAD[2], HEAD[2], 2.6, 1.12, 2),
  wing: through([[22, -134], [-8, -143], [-44, -138], [-78, -120], [-104, -92], [-74, -98], [-82, -84], [-50, -90], [-44, -80], [-8, -88], [22, -110]]),
  tail: through([[-70, -124], [-96, -136], [-128, -140], [-108, -124], [-124, -116], [-96, -110], [-74, -108]]),
  crest: [[[50, -222], [44, -234], [40, -248]], [[62, -224], [62, -238], [62, -252]], [[74, -222], [80, -234], [84, -248]]],
};
const BEAK = 'M88-212C130-218 168-196 190-140C191-133 184-131 180-137C160-168 130-184 88-180Z';
const BEAK_LIT = 'M88-212C128-218 162-198 183-152C158-184 124-196 88-192Z';
const BRUSH = 'M30-238C28-256 32-264 40-279C46-272 50-270 55-284C62-291 66-288 71-277C80-284 88-280 92-272C98-258 96-248 94-238C76-230 48-230 30-238Z';
const BRUSH_LIT = 'M36-243C35-256 38-262 43-270';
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
    this.scale = w.L().big.scale; // everything inside is drawn at 1
    const q = ps => ps.map(p => [p[0], p[1] + UNDER]);
    const wide = 18;
    const draw = (ps, name, ww = wide) => noodleSvg(smooth(resample(q(ps), 5.5), 1), C[name], ww);
    const fill = (ps, c) => `<path d="${path(q(ps))}Z" fill="${c}"/>`;
    const flat = (d, c, more = '') => `<path transform="translate(0 ${UNDER})" d="${d}" fill="${c}"${more}/>`;
    const egg = ring(...EGG, 0, 1), round = ring(...HEAD, HEAD[2], 0, 1, 2);
    const part = {
      tail: fill(LINES.tail, C[colours.tail].light) + draw(LINES.tail, colours.tail),
      crest: flat(BRUSH, C.tangerine.shade) + `<g transform="translate(-3 -3)">${flat(BRUSH, C.tangerine.base)}</g>` + line(BRUSH_LIT, C.tangerine.light, 6, ` transform="translate(0 ${UNDER})"`) + LINES.crest.map(c => draw(c, colours.tail, 22)).join(''),
      body: draw(LINES.neck, colours.body, 58) + fill(egg, '#fff') + draw(LINES.body, colours.body) + line(path(q(LINES.neck)), '#ffffff', 34),
      beak: flat(BEAK, C.tangerine.shade) + flat(BEAK_LIT, C.tangerine.base) + line('M100-204Q136-202 160-176', C.tangerine.light, 6, ` transform="translate(0 ${UNDER})" opacity=".8"`),
      head: fill(round, '#fff') + draw(LINES.head, colours.head, 14) + `<ellipse cx="${HEAD[0] - 12}" cy="${HEAD[1] + UNDER + 18}" rx="11" ry="7" fill="${C.coral.base}" opacity=".45"/>`,
      wing: fill(LINES.wing, C[colours.wing].light) + draw(LINES.wing, colours.wing),
    };
    w.slots.actors.insertAdjacentHTML('beforeend', `<g><ellipse class="shade" ry="16" fill="${C.ink.base}" opacity=".15"/><g class="legs"></g><g class="top">${['tail', 'crest', 'body', 'beak', 'head', 'wing'].map(p => `<g class="p-${p}" transform="scale(0)">${part[p]}</g>`).join('')}</g></g>`);
    this.el = w.slots.actors.lastElementChild;
    this.shade = this.el.firstElementChild;
    this.legHost = this.el.querySelector('.legs');
    this.top = this.el.querySelector('.top');
    this.face = makeFace(kit, this.el.querySelector('.p-head'), { kind: 'one', r: 15, mouth: 'none' });
    this.face.el.setAttribute('transform', `translate(${HEAD[0] + 5} ${UNDER + HEAD[1] - 3})`);
    this.wingEl = this.el.querySelector('.p-wing');
    Object.assign(this, { x: 0, y: 0, legs: [], tilt: 0, squash: 0, squashV: 0, stamp: [0, 0], stare: [-0.5, 0.5], air: 0, complete: false, flap: 0 });
    w.things.add(this);
  }
  get z() { return this.y + this.air; } // air: how high it is above the ground, already part of y
  hip(i) { return (i ? 34 : -34) * this.scale; }
  // How high its underside is above the ground: on the longer leg.
  height() { return this.legs.length ? Math.max(...this.legs.map(l => l.now)) : 0; }
  reachHeight() { return this.legs.length ? Math.max(...this.legs.map(l => l.len)) : 0; }
  under() { return this.y - this.height() + this.squash * 40; }

  async show(name) {
    const g = this.el.querySelector(`.p-${name}`);
    const at = { body: [0, -122], tail: [-80, -116], wing: [-30, -120], head: [62, -190], beak: [90, -196], crest: [62, -222] }[name].map((v, i) => v + (i ? UNDER : 0));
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
    this.top.setAttribute('transform', `translate(${r1(this.x)} ${r1(this.y - H)}) rotate(${r1(this.tilt + sway)}) scale(${(this.scale * (1 - breath)).toFixed(4)} ${(this.scale * (1 + breath)).toFixed(4)})`);
    if (this.complete) this.wingEl.setAttribute('transform', `rotate(${r1(Math.sin(t * 2.6) * 2 - this.flap * 24)} 20 ${UNDER - 124})`);
    for (const l of this.legs) {
      const up = this.stamp[l.side] || 0, x = this.x + l.x;
      const hang = Math.max(0, H - l.now), paddle = hang > 8 ? Math.sin(t * 8 + l.side) * 10 : 0;
      l.draw(x, this.y - H - 24, x + paddle + up * 0.3, this.y - hang - up);
    }
    this.shade.setAttribute('transform', `translate(${r1(this.x)} ${r1(this.y + this.air + 5)})`);
    this.shade.setAttribute('rx', r1(80 * this.scale * (this.complete ? 1 : 0.7) * (1 - this.air / 260)));
    this.shade.setAttribute('ry', 15);
    const f = this.face;
    f.set({ wide: w.drawing && this.starts ? 1.25 : 1 });
    if (w.drawing) { const dx = w.finger.x - this.x - 60, dy = w.finger.y - (this.y - H - 170), d = Math.hypot(dx, dy) || 1; f.look(dx / d, dy / d); } else f.look(...this.stare);
    f.tick(dt);
  }
}
