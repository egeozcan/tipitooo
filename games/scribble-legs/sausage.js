// The sausage that Oskar drew with its legs on top. It cannot walk until a child gives it legs underneath.
import { Actor } from './actor.js';
import { clamp, lerp, plot, r1 } from './geometry.js';
import { line, makeNoodle } from './noodle.js';
import { makeFace } from './face.js';
import { Leg, freeHip, stance } from './legs.js';

const FAT = 92, R = FAT / 2;

// A yellow welly, upside down on its leg; the sole is up.
function welly(C) {
  return `<path d="M-19 14V-34C-19-46-10-50 4-50H40C62-50 66-18 46-16H19V14Z" fill="${C.sun.shade}"/><path d="M-19 12V-32C-19-42-10-46 4-46H38C56-46 58-24 42-22H13V12Z" fill="${C.sun.base}"/>` +
    line('M-10-56H48', C.cocoa.base, 14) + line('M-22 14H22', C.sun.light, 13) + line('M-8-36Q-10-20-9-4', C.sun.light, 6, ' opacity=".7"');
}

export class Sausage extends Actor {
  // ends: one welly at each end, running in opposite directions, instead of both on top
  constructor(w, { ends = false } = {}) {
    super(w);
    const { kit } = w, C = kit.color;
    this.ends = ends;
    this.len = w.L().sausage.len;
    this.g.innerHTML = `<ellipse class="shade" fill="${C.ink.base}" opacity=".16"/><g class="legs"></g><g class="kicks"></g><g class="tube"></g>`;
    this.shade = this.g.firstElementChild;
    this.legHost = this.g.querySelector('.legs');
    this.kicks = [0, 1].map(() => {
      const host = this.g.querySelector('.kicks');
      host.insertAdjacentHTML('beforeend', `<g>${line('', C.coral.shade, 25)}<g>${welly(C)}</g></g>`);
      const el = host.lastElementChild;
      return { leg: el.firstElementChild, boot: el.lastElementChild };
    });
    this.legs = [];
    this.given = 0; // how many lines he was given
    this.front = 0; // pushes its front end up
    this.a = this.b = 0;
    const tube = this.g.querySelector('.tube');
    this.noodle = makeNoodle(tube, this.spine(), C.coral, FAT);
    this.face = makeFace(kit, tube, { r: 45, mouth: 'sad', mouthY: 24, mouthW: 92 });
    tube.lastElementChild.querySelector('.mouth').insertAdjacentHTML('beforebegin', kit.art.cheeks(0, 20, 96, 12));
    this.pushes = true;
    this.measure();
  }
  measure() {
    const high = Math.max(0, ...this.legs.map(l => l.len));
    this.spec = { w: this.len + (this.ends ? 150 : 30), h: high + FAT + (this.ends ? 60 : 130), water: high + 12, long: this.len + 40 };
  }
  spine() {
    const { len, a, b } = this;
    return plot(32, t => {
      const x = (len - FAT) * (t - 0.5);
      return [x, -R - a - b * x - this.front * 74 * 2.2 * Math.max(0, t - 0.45) ** 1.5 + (this.pace > 0 ? Math.sin(this.phase * Math.PI * 4 - t * 5) * 7 : 0)];
    });
  }
  // A line becomes a leg, where it was drawn.
  addLeg(stroke, colour) {
    this.given++;
    if (this.legs.length >= 9) { // no room left: its shortest leg grows
      const short = this.legs.reduce((a, l) => (l.len < a.len ? l : a));
      short.longer(60, 200);
      this.bounce(3);
      this.measure();
      return short;
    }
    const xs = stroke.p.map(p => p[0]), half = this.len / 2 - 44;
    const x = freeHip(this.at((Math.min(...xs) + Math.max(...xs)) / 2, 0).x, this.legs.map(l => l.x), -half, half);
    const leg = new Leg(this.kit, this.legHost, stroke, { x, colour });
    this.legs.push(leg);
    this.pushes = false;
    this.glad = 1400;
    this.bounce(3);
    this.kit.sfx('boing', { pitch: clamp(170 / leg.len, 0.7, 1.7), vol: 0.7 });
    this.measure();
    return leg;
  }
  gait() { return { ms: 2500, bow: 40, pace: 2.6 }; }
  voice(vol = 0.7) { this.kit.sfx('squeak', { pitch: 0.95, vol }); }

  draw(dt) {
    const t = this.kit.now() / 1000, going = this.pace > 0.05 || this.mode === 'march';
    this.glad = Math.max(0, (this.glad || 0) - dt);
    // Alone on its belly it pushes: up goes the front end, and flump.
    const push = (t * 0.55) % 1;
    const want = this.mode === 'swim' ? 0.95 : this.pushes ? (push < 0.55 ? Math.sin((push / 0.55) * Math.PI / 2) ** 0.7 : Math.max(0, 1 - (push - 0.55) * 14)) : 0.12;
    this.front += (want - this.front) * (1 - Math.exp(-dt / (this.pushes ? 40 : 90)));
    if (this.pushes && !this.w.drawing && push > 0.62 && this.pushed < 0.62) this.kit.sfx('thud', { pitch: 1.5, vol: 0.35 });
    this.pushed = push;
    this.legs.forEach(l => l.tick(dt));
    const s = stance(this.legs), sway = this.legs.length === 1 && !going ? Math.sin(t * 2.4) * 0.09 : 0;
    this.a = s.a + (going ? Math.abs(Math.sin(this.phase * Math.PI * 2)) * 8 : 0);
    this.b = (s.b + sway) * (1 - this.afloat); // level in the water, with its head up
    this.a = lerp(this.a, Math.max(0, ...this.legs.map(l => l.now)), this.afloat);
    const mood = this.legs.length ? (this.glad > 0 || going ? 'open' : 'smile') : 'sad';
    this.face.set({ mouth: this.mode === 'swim' ? 'smile' : mood });
    const ps = this.spine();
    this.noodle.bend(ps);
    const e = ps.at(-1);
    this.face.el.setAttribute('transform', `translate(${r1(e[0] - 14)} ${r1(e[1] - 18)})`);
    // The wellies run like mad, all the time.
    const run = this.fright > 0.3 ? 0 : t * 15;
    const spot = u => ps[Math.round(u * (ps.length - 1))];
    this.kicks.forEach((k, i) => {
      const swing = Math.sin(run + i * Math.PI), side = this.ends ? (i ? 1 : -1) : 1;
      const [x, y] = spot(this.ends ? (i ? 0.97 : 0.03) : i ? 0.42 : 0.16);
      const kx = this.ends ? x + side * (58 + 8 * swing) : x + 40 + swing * 14, ky = this.ends ? y - 34 + swing * 22 : y - 84;
      const fx = this.ends ? kx + side * (30 + 18 * swing) : kx - 24 + swing * 34, fy = this.ends ? ky + 38 - 16 * swing : ky - 46 - 22 * Math.cos(run + i * Math.PI);
      k.leg.setAttribute('d', `M${r1(x)} ${r1(y)}L${r1(kx)} ${r1(ky)}L${r1(fx)} ${r1(fy)}`);
      const lean = this.ends ? side * (100 + swing * 24) : -12 + swing * 26;
      k.boot.setAttribute('transform', `translate(${r1(fx)} ${r1(fy)}) rotate(${r1(lean)})${this.ends && side < 0 ? ' scale(-1 1)' : ''}`);
    });
    const slope = Math.atan(this.b);
    for (const [i, l] of this.legs.entries()) {
      const under = this.a + this.b * l.x, hy = -under - 26;
      let fy = Math.min(0, -under + l.now), fx = l.x - slope * 20;
      const turn = this.phase * Math.PI * 2 + i * Math.PI;
      if (going) { fx -= Math.cos(turn) * 20 * this.dir; fy -= Math.max(0, Math.sin(turn)) * 26; }
      else if (fy < -8) { fx += Math.sin(t * 9 + i) * 13; } // too short: it paddles
      if (this.fright > 0.3 && i % 2) fy -= 26;
      l.draw(l.x, hy, fx, fy, this.dir);
    }
    if (going) {
      const beat = Math.floor(this.phase * 2);
      if (beat !== this.beat) { this.beat = beat; if (this.mode === 'walk' && !this.w.over) this.kit.note(beat % 2 ? 196 : 262, { type: 'marimba', ms: 90, vol: 0.4 }); }
    }
    this.shade.setAttribute('cy', r1(4 + this.lift / this.scale));
    this.shade.setAttribute('rx', r1(this.len * 0.54 * clamp(1 - (this.a + this.lift) / 700, 0.6, 1)));
    this.shade.setAttribute('ry', 15);
    this.shade.setAttribute('display', this.mode === 'swim' ? 'none' : 'inline');
  }
}
