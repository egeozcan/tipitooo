// A tall green egg with ears, vain about three thin hairs, until all three fall out.
import { Actor } from './actor.js';
import { r1 } from './geometry.js';
import { line } from './noodle.js';
import { makeFace } from './face.js';
import { footSvg, shank } from './feet.js';
import { hairSvg, seatHair } from './hair.js';

const CY = -175;
const BODY = `M-96 ${CY + 60}C-104 ${CY - 40}-96 ${CY - 165} 0 ${CY - 165}C96 ${CY - 165} 104 ${CY - 40} 96 ${CY + 60}C92 ${CY + 118}-92 ${CY + 118}-96 ${CY + 60}Z`;
export const strandSvg = C => line('M-6 0C-2-34-26-52-4-78C6-90 24-86 26-74', C.cocoa.base, 13);
export const STRANDS = [[-26, -331, -16], [2, -338, 2], [30, -331, 18]]; // x, y and lean of the three hairs

export class Baldy extends Actor {
  constructor(w) {
    super(w);
    const { kit } = w, C = kit.color, t = C.lime;
    const ear = e => `<ellipse cx="${e * 104}" cy="${CY - 20}" rx="30" ry="36" fill="${t.shade}"/><ellipse cx="${e * 106}" cy="${CY - 20}" rx="15" ry="20" fill="${t.light}"/>`;
    this.g.innerHTML = `<ellipse class="shade" cy="3" rx="132" ry="16" fill="${C.ink.base}" opacity=".14"/>
      ${[0, 1].map(() => `<g class="leg"><path fill="none" stroke="${C.tangerine.base}" stroke-width="16" stroke-linecap="round"/><g>${footSvg(kit, 'bird')}</g></g>`).join('')}
      <g class="top">${ear(-1)}${ear(1)}<path d="${BODY}" fill="${t.shade}"/><path d="${BODY}" fill="${t.base}" transform="translate(-6 ${r1(CY * 0.06 - 5)}) scale(.94)"/>
      ${line(`M-66 ${CY - 84}Q-56 ${CY - 132}-14 ${CY - 142}`, '#ffffff', 12, ' opacity=".5" class="gleam"')}
      <g class="strands">${STRANDS.map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})">${strandSvg(C)}</g>`).join('')}</g><g class="hair"></g><g class="face"></g></g>`;
    // The face lies over the hair, so that the eyes always look out through a fringe.
    this.shade = this.g.firstElementChild;
    this.top = this.g.querySelector('.top');
    this.hairHost = this.g.querySelector('.hair');
    this.strands = [...this.g.querySelector('.strands').children];
    this.legEls = [...this.g.querySelectorAll('.leg')];
    const host = this.g.querySelector('.face');
    this.face = makeFace(kit, host, { r: 44, mouth: 'smile', mouthY: 56, mouthW: 96 });
    this.face.el.setAttribute('transform', `translate(0 ${CY - 38})`);
    host.insertAdjacentHTML('beforeend', `<g transform="translate(0 ${CY + 16})">${kit.art.cheeks(0, 0, 146, 15)}</g>`);
    this.gleam = this.g.querySelector('.gleam');
    this.hairs = [];
    this.grown = 0; // how many lines he was given
    this.toss = 0;
    this.lean = 0;
    this.mood = 'smile';
    this.shine = 0;
    this.spec = { w: 262, h: 350, water: 78 };
  }

  grow(stroke, colour) {
    const h = { ...seatHair(stroke, (x, y) => this.at(x, y)), colour };
    this.hairs.push(h);
    this.grown++;
    if (this.hairs.length > 8) this.hairs.shift().el.remove();
    this.hairHost.insertAdjacentHTML('beforeend', `<g>${hairSvg(this.kit, h)}</g>`);
    h.el = this.hairHost.lastElementChild;
    h.root = h.p.reduce((a, q) => (Math.hypot(q[0], q[1] + 330) < Math.hypot(a[0], a[1] + 330) ? q : a));
    h.age = 0;
    this.tossHair(900, 260);
    this.measure();
    return h;
  }
  measure() {
    const high = Math.max(340, ...this.hairs.flatMap(h => h.p.map(q => -q[1] + (h.r || 22))));
    const wide = Math.max(131, ...this.hairs.flatMap(h => h.p.map(q => Math.abs(q[0]) + (h.r || 22))));
    this.spec = { w: 2 * wide, h: high + 8, water: 78 };
  }
  // Left, right, like a film star.
  tossHair(ms = 1200, after = 0) { this.toss = ms; this.tossAll = ms; this.tossAfter = after; }
  // Everything he had goes to Oskar.
  loseHair() {
    const all = this.hairs;
    this.grown = 0;
    this.hairs = [];
    this.hairHost.innerHTML = '';
    this.measure();
    return all;
  }
  gait() { return { ms: 2400, bow: 40, pace: 2 }; }
  voice(vol = 0.7) { this.kit.sfx('squeak', { pitch: 0.62, vol }); }

  draw(dt) {
    const t = this.kit.now() / 1000, going = this.pace > 0.05 || this.mode === 'march';
    let tilt = going ? Math.sin(this.phase * Math.PI * 2) * 5 : 0;
    if (this.tossAfter > 0) this.tossAfter -= dt;
    else if (this.toss > 0) { this.toss -= dt; const k = this.toss / this.tossAll; tilt += Math.sin(k * Math.PI * 4) * 11 * Math.min(1, k * 3); }
    tilt += this.lean;
    this.tilt = tilt;
    const breath = Math.sin(t * 2.3) * 0.008;
    this.top.setAttribute('transform', `rotate(${r1(tilt)} 0 -70) translate(0 -60) scale(${(1 - breath).toFixed(4)} ${(1 + breath).toFixed(4)}) translate(0 60)`);
    this.face.set({ mouth: this.mood });
    this.legEls.forEach((l, i) => {
      const a = this.phase * Math.PI * 2 + i * Math.PI;
      const fx = (i ? 46 : -52) - (going ? Math.cos(a) * 16 * this.dir : 0), up = going ? Math.max(0, Math.sin(a)) * 30 : 0;
      l.firstElementChild.setAttribute('d', shank('bird', i ? 46 : -46, CY + 90, fx, -up));
      l.lastElementChild.setAttribute('transform', `translate(${r1(fx)} ${r1(-up)}) scale(${this.dir} 1)`);
    });
    // Hair swings behind the head, from where it is rooted.
    for (const [i, h] of this.hairs.entries()) {
      h.age += dt;
      const pop = 1 + 0.16 * Math.exp(-h.age / 110) * Math.cos(h.age / 45);
      const swing = -tilt * 0.55 + Math.sin(t * 2 + i) * 1.1 * Math.min(1, h.age / 900) + (this.fright > 0.2 ? Math.sin(t * 40) : 0);
      h.el.setAttribute('transform', `rotate(${r1(swing)} ${r1(h.root[0])} ${r1(h.root[1])}) translate(${r1(h.root[0])} ${r1(h.root[1])}) scale(${pop.toFixed(3)}) translate(${r1(-h.root[0])} ${r1(-h.root[1])})`);
    }
    this.strands.forEach((s, i) => s.firstElementChild.setAttribute('transform', `rotate(${r1(-tilt * 1.6 + Math.sin(t * 3 + i) * 4)})`));
    // A gleam slides over a bare head.
    const bare = !this.hairs.length && this.strands.every(s => s.getAttribute('display') === 'none');
    this.shine += ((bare ? 1 : 0) - this.shine) * (1 - Math.exp(-dt / 200));
    this.gleam.setAttribute('opacity', r1((0.5 + this.shine * (0.35 + 0.15 * Math.sin(t * 3))) * 100) / 100);
    this.gleam.setAttribute('stroke-width', r1(12 + this.shine * 8));
    if (going) {
      const beat = Math.floor(this.phase * 2);
      if (beat !== this.beat) { this.beat = beat; if (this.mode === 'walk') this.kit.sfx('thud', { pitch: 1.9, vol: 0.3 }); }
    }
    this.shade.setAttribute('cy', r1(3 + this.lift / this.scale));
    this.shade.setAttribute('display', this.mode === 'swim' ? 'none' : 'inline');
  }
}
