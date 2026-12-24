// The column of water under the tub: a jet with running streaks, and foam balls at its head.
import { color as c, line } from './paper.js';
import { Spring, place } from './rig.js';

const BEHIND = 7, BEFORE = 6; // foam balls behind and in front of the tub

const ball = i => {
  const r = 38 + ((i * 5) % 15);
  return `<g><circle r="${r}" fill="${i % 3 === 1 ? c.lagoon.light : c.snow.shade}"/><circle cx="-6" cy="-7" r="${r - 7}" fill="#fff"/></g>`;
};
const balls = n => Array.from({ length: n }, (_, i) => ball(i)).join('');
const streak = i => line('M0 0V10', '#fff', 13 - i * 2, `stroke-dasharray="${90 - i * 14} ${70 + i * 18}" opacity=".85" class="streak"`);

export class Column {
  constructor(g) {
    this.g = g;
    this.bulge = new Spring(0, 90, 5);
    const behind = g.child('whirl'), before = g.child('floaters');
    behind.innerHTML = `<path class="jet" fill="url(#bathtub-moose-column)"/><path class="shade" fill="${c.lagoon.base}" opacity=".45"/>${[0, 1, 2].map(streak).join('')}<g class="froth">${balls(BEHIND)}</g>`;
    before.innerHTML = balls(BEFORE);
    this.jet = behind.querySelector('.jet');
    this.shade = behind.querySelector('.shade');
    this.streaks = [...behind.querySelectorAll('.streak')];
    this.froth = [...behind.querySelector('.froth').children];
    this.foam = [...before.children];
  }
  // rise: 0 to 1 while it shoots up; speed: how fast the tub is climbing
  draw(dt, rise, speed) {
    this.bulge.step(dt);
    const { bus, t, kit, spray } = this.g, s = bus.scale;
    const x = bus.x, top = bus.y + 26 * s, w = (128 + this.bulge.x * 5) * s * (0.4 + 0.6 * rise);
    this.drawJet({ x, top, low: top + 1900 * rise, w, wide: w * 1.2, bump: Math.sin(t * 5) * 9, run: t * (520 + speed * 1.4) });
    this.froth.forEach((el, i) => place(el, { x: x + (i - 3) * 46 * s + Math.sin(t * 7 + i * 2) * 8, y: top + 8 + Math.sin(t * 9 + i * 1.7) * 9 - this.bulge.x * 2, sx: rise * s, sy: rise * s }));
    this.foam.forEach((el, i) => place(el, { x: x + (i - 2.5) * 54 * s + Math.sin(t * 8 + i * 2.3) * 9, y: top + 52 * s + Math.sin(t * 10 + i * 2.1) * 10, sx: 0.92 * rise * s, sy: 0.92 * rise * s }));
    if (kit.chance(Math.min(0.5, dt * 9))) spray.burst(x + kit.rand(-w, w), top + 10, 1, { up: 330, spread: 260, size: 0.6 });
  }
  drawJet({ x, top, low, w, wide, bump, run }) {
    const rightEdge = `C${x + wide - bump} ${top + 420} ${x + w + 12 + bump} ${top + 200} ${x + w} ${top}Z`;
    this.jet.setAttribute('d', `M${x - w} ${top}C${x - w - 12 - bump} ${top + 200} ${x - wide + bump} ${top + 420} ${x - wide} ${low}H${x + wide}${rightEdge}`);
    this.shade.setAttribute('d', `M${x + w * 0.45} ${top}C${x + w * 0.5 + bump} ${top + 200} ${x + w * 0.7} ${top + 420} ${x + wide * 0.62} ${low}H${x + wide}${rightEdge}`);
    this.streaks.forEach((el, i) => {
      const at = x + (i - 1) * w * 0.55;
      el.setAttribute('d', `M${at} ${top + 20}Q${at + bump} ${top + 300} ${at + (i - 1) * 16} ${low}`);
      el.setAttribute('stroke-dashoffset', (run * (1 + 0.17 * i)).toFixed(0));
    });
  }
}
