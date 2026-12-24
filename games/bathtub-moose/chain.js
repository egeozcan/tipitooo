// The chain from the Moon's chin into the dark pit, and the secret at its end.
import { plugBody, plugRing } from './art-things.js';
import { color as c, line, oval } from './paper.js';
import { Spring, clamp, fade, place, visible } from './rig.js';

const beads = (cls, w = 13) => `<path class="${cls} link" fill="none" stroke="${c.stone.shade}" stroke-width="4"/><path class="${cls} bead" fill="none" stroke="${c.stone.shade}" stroke-width="${w + 3}" stroke-linecap="round" stroke-dasharray="0 19"/><path class="${cls} bead" fill="none" stroke="${c.stone.light}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="0 19"/>`;

export class Chain {
  constructor(g, els) {
    this.g = g;
    this.kit = g.kit;
    els.plug.innerHTML = `<g class="plug"><g>${plugBody()}</g></g>`;
    els.chain.innerHTML = `<g class="coils"></g><g class="run">${beads('run-line')}</g><g class="ring">${plugRing()}</g><g class="climbers"></g>`;
    const q = s => els.chain.querySelector(s);
    this.body = els.plug.firstChild;
    this.ring = q('.ring');
    this.coils = q('.coils');
    this.climbers = q('.climbers');
    this.run = [...els.chain.querySelectorAll('.run-line')];
    this.shiver = new Spring(0, 900, 5);
    this.lift = new Spring(0, 120, 11); // the ring alone peeps out
    this.wobble = new Spring(0, 200, 6);
    this.v = 0; // how far the plug is stretched
    this.coiled = 0; // 0 hidden in the dark, 1 lying in rings on the plug
    this.tight = 0; // the coils pulled close round the ring
    this.slack = null;
    this.glint = 0;
    this.dry = false;
  }
  setLayout(L) { this.L = L; this.drawCoils(); }

  top() { return { x: this.L.pitX, y: this.L.plugY - (38 + 18) * this.L.s - this.v - this.lift.x }; }
  center() { return { x: this.L.pitX, y: this.L.plugY - this.v / 2 }; }

  drawCoils() {
    const { coil, s } = this.L, k = this.tight;
    const rx = coil.rx + (coil.rx2 - coil.rx) * k, ry = coil.ry + (coil.ry2 - coil.ry) * k;
    this.coils.innerHTML = Array.from({ length: coil.n }, (_, i) => {
      const y = -10 * s - 11 * s * i, x = i % 2 ? 5 : -4, d = `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0`;
      return line(d, c.stone.shade, 15, 'stroke-dasharray="0 19"') + line(d, c.stone.light, 12, 'stroke-dasharray="0 19"');
    }).join('');
  }
  tighten() {
    this.kit.tween(200, k => { this.tight = k; this.drawCoils(); });
  }

  shake(power = 1) { this.shiver.kick(700 * power); }
  peep(ms = 1000) {
    this.lift.to = 30 * this.L.s;
    this.shine(ms);
    this.kit.after(ms, () => { this.lift.to = 0; });
  }
  shine(ms = 900) {
    this.kit.tween(ms, k => { this.glint = Math.sin(Math.PI * k); }, 'linear');
    this.kit.after(ms * 0.3, () => { const p = this.top(); this.kit.sparkle(p.x + this.g.cam.x, p.y + this.g.cam.y, { n: 5, color: '#ffffff' }); });
  }

  // A bubble climbs the chain from the pit and pops under the Moon's chin.
  bubble(r = 9, ms = 1700, delay = 0) {
    this.kit.after(delay, () => {
      this.climbers.insertAdjacentHTML('beforeend', `<g>${oval(0, 0, r, c.lagoon.light).replace('/>', ' opacity=".6"/>')}${oval(-r * 0.3, -r * 0.35, r * 0.3, '#fff')}</g>`);
      const el = this.climbers.lastChild;
      this.kit.sfx('bubble', { pitch: 12 / (r + 8), vol: 0.35 });
      this.kit.tween(ms, k => { if (this.curve) { const p = this.at(1 - k); place(el, { x: p.x + Math.sin(k * 14) * 7, y: p.y, sx: 1 + 0.1 * Math.sin(k * 40) }); } }, 'linear').then(() => {
        el.remove();
        this.kit.sfx('pop', { pitch: 14 / (r + 6), vol: 0.5 });
        const p = this.at(0);
        this.g.spray.burst(p.x, p.y, Math.round(r / 2), { up: 170, spread: 130, size: 0.35, floor: p.y + 50 });
      });
    });
  }
  at(k) {
    const [a, b, d, e] = this.curve, m = 1 - k;
    const f = i => m * m * m * a[i] + 3 * m * m * k * b[i] + 3 * m * k * k * d[i] + k * k * k * e[i];
    return { x: f(0), y: f(1) };
  }

  tick(dt, moon) {
    for (const s of [this.shiver, this.lift, this.wobble]) s.step(dt);
    const { L } = this, chin = { x: moon.x, y: moon.y + moon.r * 0.97 }, end = this.top(), drop = end.y - chin.y;
    const loose = this.slack ?? Math.min(110, 0.35 * Math.max(0, this.g.tide.want - L.hi));
    const b = clamp(loose, 0, Math.max(4, drop * 0.6)), j = this.shiver.x;
    this.curve = [[chin.x, chin.y], [chin.x - b + j, chin.y + drop * 0.35], [end.x + b - j, chin.y + drop * 0.65], [end.x, end.y]];
    const d = `M${chin.x.toFixed(1)} ${chin.y.toFixed(1)}C${this.curve.slice(1).map(p => p.map(v => v.toFixed(1)).join(' ')).join(' ')}`;
    for (const el of this.run) el.setAttribute('d', d);

    this.drawBody();
    place(this.ring, { x: L.pitX, y: L.plugY - this.v - this.lift.x, rot: this.wobble.x * 2, sx: L.s, sy: L.s });
    fade(this.ring, this.dry ? 1 : 0.3 + 0.7 * this.glint);
    place(this.coils, { x: L.pitX, y: L.plugY - this.v });
    fade(this.coils, this.coiled);
  }
  // Stretched around its foot, so it gets long and thin like chewing gum.
  drawBody() {
    const { L, v } = this, thin = 1 - (0.4 * v) / 140, tall = 1 + v / (71 * L.s);
    place(this.body, { x: L.pitX, y: L.plugY + 49 * L.s, rot: this.wobble.x });
    place((this.gum ||= this.body.firstElementChild), { y: -49 * L.s * tall, sx: L.s * thin, sy: L.s * tall });
  }
  hide() { this.dry = false; visible(this.body, false); visible(this.ring.parentNode, false); }
}
