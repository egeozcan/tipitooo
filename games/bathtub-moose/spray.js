// Flying drops, and the water that pours off things when the sea falls away from them.
import { drop } from './art-things.js';
import { color as c, line } from './paper.js';
import { clamp, fade, place, visible } from './rig.js';

const POOL = 40;

export class Spray {
  constructor(g, el) {
    this.g = g;
    const tints = [c.lagoon.light, '#ffffff', c.lagoon.base];
    el.innerHTML = Array.from({ length: POOL }, (_, i) => `<g display="none">${drop(tints[i % 3])}</g>`).join('');
    this.drops = [...el.children].map(node => ({ node, life: 0 }));
    this.next = 0;
  }
  burst(x, y, n, { up = 420, spread = 240, size = 0.8, floor = Infinity } = {}) {
    const { kit } = this.g;
    for (let i = 0; i < n; i++) {
      const d = this.drops[this.next++ % POOL];
      Object.assign(d, { x: x + kit.rand(-20, 20), y, vx: kit.rand(-spread, spread), vy: -up * kit.rand(0.5, 1.1), life: 1.1, size: size * kit.rand(0.6, 1.2), floor });
      this.draw(d);
      visible(d.node, true);
    }
  }
  landing(x) {
    const { L, sea } = this.g, overPit = x > L.pit[0] && x < L.pit[1];
    return Math.min(sea.surface(x) + 8, overPit ? L.deep : L.floor + 6);
  }
  tick(dt) {
    for (const d of this.drops) {
      if (d.life <= 0) continue;
      d.life -= dt;
      d.vy += 1300 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.life <= 0 || (d.vy > 0 && d.y > Math.min(d.floor, this.landing(d.x)))) { d.life = 0; visible(d.node, false); continue; }
      this.draw(d);
    }
  }
  draw(d) {
    place(d.node, { x: d.x, y: d.y, rot: (Math.atan2(d.vy, d.vx) * 180) / Math.PI - 90, sx: d.size, sy: d.size * 1.15 });
  }
}

const POUR = 1.2, DRIP = 3;

// Three white strands run off an edge the sea has just left, then it drips.
export class Pours {
  constructor(g, el) {
    this.g = g;
    this.el = el;
  }
  setLayout(L) {
    const { ledge, pier } = L;
    this.edges = [
      { x: ledge.right - 34, y: ledge.top + 34, top: ledge.top },
      { x: pier.left - 2, y: pier.top + 32, top: pier.top, gap: 9 },
      { x: pier.right - 16, y: pier.top + 32, top: pier.top, gap: 9 },
    ].map(e => ({ gap: 15, left: 0, drip: 0, ...e, wet: this.g.sea.y < e.top }));
    this.el.innerHTML = this.edges.map(e => `<g opacity="0">${[0, 1, 2].map(i => line('M0 0V10', i % 2 ? c.lagoon.light : '#ffffff', 7 - i, 'stroke-dasharray="26 11"')).join('')}</g>`).join('');
    this.edges.forEach((e, i) => { e.node = this.el.children[i]; e.lines = [...e.node.children]; });
  }
  tick(dt, t) {
    const { sea, kit, spray } = this.g;
    for (const e of this.edges) {
      const under = sea.y < e.top - 4;
      if (e.wet && sea.y > e.top + 14) { e.wet = false; e.left = POUR; e.drip = POUR + DRIP; e.dripAt = 0; kit.sfx('splash', { vol: 0.25, pitch: 1.5 }); }
      if (!e.wet && under) {
        e.wet = true;
        e.left = e.drip = 0;
        kit.puff(e.x + this.g.cam.x, e.top, { n: 5 });
        kit.sfx('splash', { vol: 0.2, pitch: 0.8 });
      }
      if (e.left > 0 || e.drip > 0) this.run(e, dt, t, sea.y, kit, spray);
      else fade(e.node, 0);
    }
  }
  run(e, dt, t, sea, kit, spray) {
    e.left -= dt;
    e.drip -= dt;
    fade(e.node, clamp(e.left / POUR * 1.6, 0, 0.9));
    e.lines.forEach((l, i) => {
      const x = e.x + i * e.gap, end = Math.max(e.y + 6, Math.min(sea, e.y + (POUR - Math.max(0, e.left)) * 900));
      l.setAttribute('d', `M${x} ${e.y + (i % 2) * 6}Q${x + 5 + i} ${e.y + 40} ${x + 5 + i} ${Math.max(end, e.y + 41)}`);
      l.setAttribute('stroke-dashoffset', (-t * 420 - i * 11).toFixed(0));
    });
    e.dripAt -= dt;
    if (e.left < 0.2 && e.dripAt <= 0) {
      e.dripAt = kit.rand(0.3, 0.7);
      spray.burst(e.x + kit.rand(0, e.gap * 2), e.y + 8, 1, { up: 0, spread: 1, size: 0.7 });
      kit.sfx('bubble', { pitch: kit.rand(1.6, 2.2), vol: 0.08 });
    }
  }
}
