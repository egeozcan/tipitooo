// One scribble that got up: the child's own line as a fat noodle, with the eyes and feet Oskar gave it.
import { Actor } from './actor.js';
import { TAU, clamp, lerp, r1 } from './geometry.js';
import { makeNoodle } from './noodle.js';
import { makeFace } from './face.js';
import { footSvg, shank } from './feet.js';

const STEP = {
  bird: { pace: 3.2 },
  sock: { pace: 1.7, stops: 2 },
  flipper: { pace: 1.9 },
  spring: { pace: 1.7 },
};

export class Being extends Actor {
  constructor(w, data, host) {
    super(w, host);
    const { kit } = w;
    this.data = data;
    const c = (this.colour = kit.color[data.colour]);
    this.g.innerHTML = '<ellipse class="shade"/><g class="legs"></g><g class="body"><g class="noodles"></g></g>';
    this.shade = this.g.firstElementChild;
    this.shade.setAttribute('fill', kit.color.ink.base);
    this.shade.setAttribute('opacity', '.14');
    this.bodyEl = this.g.querySelector('.body');
    const noodles = this.g.querySelector('.noodles');
    const dark = kit.mix(c.shade, kit.color.ink.base, 0.28);
    const many = data.body.length + data.marks.length > 3 || data.body.reduce((n, s) => n + s.p.length, 0) > 200;
    this.noodles = [...data.body.map(s => [s, data.wool, data.w]), ...data.marks.map(s => [s, false, data.thin ?? 28])]
      .map(([s, wool, wide]) => ({ p: s.p, n: makeNoodle(noodles, s.p, c, wide, { wool, dark, r: s.r, chunk: many ? 24 : undefined }) }));
    const r = data.room ?? clamp(data.w * 0.5, 25, 40), marks = data.marks.some(m => m.p.length > 1);
    this.faceAt = data.dots.length ? [0, 0] : data.room ? data.head : [data.head[0], data.head[1] - (data.wool ? 6 : data.w * 0.42)];
    this.face = makeFace(kit, this.bodyEl, data.dots.length
      ? { spots: data.dots, mouth: 'none' }
      : { kind: data.eyes, r, mouth: marks ? 'none' : 'smile', mouthY: r * (data.eyes === 'one' ? 1.62 : 1.12), mouthW: data.room ? r * 2 : 62 });
    const legsEl = this.g.querySelector('.legs');
    this.legs = data.hips.map(([x, y, out], i) => {
      legsEl.insertAdjacentHTML('beforeend', `<g><path fill="none" stroke="${kit.color.tangerine.base}" stroke-width="${data.feet === 'spring' ? 9 : 15}" stroke-linecap="round" stroke-linejoin="round"/><g>${footSvg(kit, data.feet)}</g></g>`);
      const el = legsEl.lastElementChild;
      return { x, y, out, i, line: el.firstElementChild, foot: el.lastElementChild };
    });
    this.rise = 1; // 0: flat on the sand, 1: standing on its legs
    // A flat one swims like a sea serpent: pushed together, in humps, with its head on the highest.
    const flat = (this.flat = clamp((data.box.w / data.box.h - 2.2) / 1.2, 0, 1)), up = this.humps = 74 * flat;
    const eyes = data.dots.length ? Math.min(...data.dots.map(d => -d[1] - d[2])) : -this.faceAt[1] - r * 1.45;
    const long = data.box.w * (1 - 0.42 * flat) + 40, h = data.box.h + data.legs + 10 + up;
    this.spec = { w: data.box.w + 40, h: h - up, long, water: Math.min(data.legs + data.box.h * lerp(0.13, 0.3, flat), eyes + up - 32) };
    this.beat = 0;
    this.lag = 0;
    this.lagV = 0;
  }

  gait() { return { ms: 2300, bow: 60, ...STEP[this.data.feet] }; }

  sound(i) {
    const { kit } = this, f = this.data.feet, vol = (this.mode === 'march' ? 0.35 : 0.5) * (this.w.loud ?? 1);
    if (f === 'bird') kit.sfx('click', { pitch: 0.5 + (i % 3) * 0.12, vol: vol * 1.1 });
    else if (f === 'sock') kit.note(i % 2 ? 233 : 311, { type: 'flute', ms: 230, vol: vol * 0.7 });
    else if (f === 'flipper') { kit.sfx('thud', { pitch: 1.7, vol: vol * 0.7 }); kit.sfx('splash', { pitch: 2, vol: vol * 0.25 }); }
    else kit.sfx('boing', { pitch: 1.9, vol: vol * 0.6 });
  }

  draw(dt) {
    const { data, legs } = this, f = data.feet, turn = this.phase * Math.PI * 2;
    const walking = this.pace > 0.05 || this.mode === 'march';
    const steps = Math.floor(this.phase * (f === 'bird' ? 2 : f === 'spring' ? 1 : 2));
    if (steps !== this.beat) { this.beat = steps; if (this.mode === 'walk') this.sound(steps); }
    // How it goes: a wave along the back, a lagging top, slapping flippers, a jump.
    let dy = (1 - this.rise) * data.legs, rot = 0, hop = 0, sq = 0;
    const idle = this.kit.now() / 1000;
    const amount = this.pace > 0.05 ? 1 : 0;
    if (f === 'flipper') { rot = Math.sin(turn) * 7 * amount; dy -= Math.abs(Math.sin(turn)) * 10 * amount; sq = Math.cos(turn * 2) * 0.05 * amount; }
    if (f === 'spring' && amount) {
      const k = this.phase % 1;
      hop = k < 0.25 ? 0 : Math.sin(((k - 0.25) / 0.75) * Math.PI) * 150;
      sq = k < 0.25 ? -Math.sin((k / 0.25) * Math.PI) * 0.22 : 0.06;
    }
    const want = (f === 'sock' ? 46 : 0) * -(this.pace / 2) * this.dir;
    this.lagV += ((want - this.lag) * 90 - this.lagV * 5) * Math.min(dt, 40) / 1000;
    this.lag += this.lagV * Math.min(dt, 40) / 1000;
    const wave = f === 'bird' ? 13 * amount : 0, H = data.box.h || 1;
    const breath = walking ? 0 : Math.sin(idle * 2.6 + this.x) * 0.012;
    const sea = this.flat * this.afloat, swell = sea * this.humps * 0.5, top = data.head[0];
    const bent = wave > 0 || sea > 0 || Math.abs(this.lag) > 1.2;
    const bend = p => [p[0] * (1 - 0.42 * sea) + this.lag * (Math.max(0, -p[1] - data.legs) / H) ** 2, p[1] + (wave ? wave * Math.sin(turn * 2 - p[0] / 60) : 0) - (swell ? swell * (1 + Math.cos(((p[0] - top) * TAU) / 230)) : 0)];
    const still = this.afloat === 1 && this.wasAfloat;
    this.wasAfloat = this.afloat === 1;
    if ((bent || this.wasBent) && !still) {
      this.noodles.forEach(n => n.n.bend(n.p.map(bend)));
      this.wasBent = bent;
    }
    const sx = 1 - sq - breath, sy = 1 + sq + breath, mid = -data.legs;
    this.bodyEl.setAttribute('transform', `translate(0 ${r1(dy - hop)}) rotate(${r1(rot)} 0 ${r1(mid)}) translate(0 ${r1(mid)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(0 ${r1(-mid)})`);
    const fa = data.dots.length ? bend(data.dots[0]).map((v, i) => v - data.dots[0][i]) : bend(this.faceAt);
    this.face.el.setAttribute('transform', `translate(${r1(fa[0])} ${r1(fa[1])})`);
    // Legs hang from the body and stand on the ground.
    const sway = (rot * Math.PI) / 180, air = this.fright > 0.3;
    for (const l of legs) {
      const a = turn + (l.i % 2) * Math.PI + (f === 'bird' ? l.i * 0.4 : 0);
      let up = amount && f !== 'spring' ? Math.max(0, Math.sin(a)) * (f === 'flipper' ? 42 : f === 'sock' ? 34 : 24) : 0;
      let dx = amount && f !== 'spring' ? -Math.cos(a) * 17 * this.dir : 0;
      if (f === 'spring') up = hop;
      if (air) { dx = l.i % 2 ? 18 : -14; up = l.i % 2 ? 26 : 0; }
      const p = bend([l.x, l.y]), hx = p[0] - (p[1] - mid) * sway, hy = p[1] + dy - hop + (p[0]) * sway;
      const fx = l.x * (1 - 0.42 * sea) + l.out * 26 * this.rise + dx, fy = -up + (1 - this.rise) * 6;
      const far = Math.min(fy, hy + data.legs * 1.6 + (data.kind === 'long' ? 400 : 200));
      l.line.setAttribute('d', shank(f, hx, hy, fx, far));
      l.foot.setAttribute('transform', `translate(${r1(fx)} ${r1(far)}) rotate(${f === 'flipper' && up > 4 ? -18 * this.dir : 0}) scale(${this.dir * clamp(this.rise * 1.2, 0.2, 1)} ${clamp(this.rise * 1.2, 0.2, 1)})`);
    }
    const h = this.lift + hop * this.scale;
    this.shade.setAttribute('cy', r1(4 + this.lift / this.scale));
    const wide = (data.box.w / 2 + 14) * clamp(1 - h / 500, 0.5, 1);
    this.shade.setAttribute('rx', r1(wide));
    this.shade.setAttribute('ry', r1(clamp(15 - h / 40, 7, 15)));
    const dry = this.mode !== 'swim';
    if (dry !== this.dry) { this.dry = dry; this.shade.setAttribute('display', dry ? 'inline' : 'none'); }
  }
}
