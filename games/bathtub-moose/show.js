// What the whole finale shares: the camera, the Moon on his way through the sky, and his hat.
import { plug } from './art-things.js';
import { color as c, line } from './paper.js';
import { Spring, place, visible } from './rig.js';
import { lerp } from './layout.js';

const TOGETHER = { scale: 0.78, angles: [-0.72, 0.62, 1.1] }; // at the picnic

export class Show {
  constructor(g) {
    // lift: his chin pulled down or bounced up; crowdK: 0 as the guests landed, 1 moved together for the picnic
    Object.assign(this, { g, kit: g.kit, pan: 0, alt: 0, from: 'start', to: 'start', k: 1, lift: 0, hatHop: 0, crowdK: 0, flight: null });
    this.start = { x: g.moon.x, y: g.moon.y, r: g.moon.r, hat: g.L.s };
    this.hat = g.moonLayer.find('.over');
    this.hat.innerHTML = `<g class="lead">${line('', c.stone.shade, 14, 'stroke-dasharray="0 19"')}${line('', c.stone.light, 12, 'stroke-dasharray="0 19"')}</g><g class="hat-at">${plug()}<g class="table"></g></g><g class="crowd"></g>`;
    this.plugEl = this.hat.querySelector('.hat-at');
    this.table = this.hat.querySelector('.table');
    this.crowd = this.hat.querySelector('.crowd');
    this.lead = [...this.hat.querySelectorAll('.lead path')];
    this.bob = new Spring(0, 260, 9);
  }

  // --- the Moon glides between named places, so turning the screen costs nothing ---
  spot(name) {
    const { whirl, tickle, picnic } = this.g.L;
    return {
      start: this.start,
      whirl: { x: whirl.x, y: whirl.moonY, r: whirl.moonR, hat: whirl.hat },
      tickle: { x: whirl.x, y: tickle.moonY, r: tickle.r, hat: tickle.hat },
      picnic: { x: whirl.x, y: picnic.moonY, r: picnic.r, hat: picnic.hat },
    }[name];
  }
  glide(to, ms, ease = 'inOut') {
    this.between(this.to, to, 0);
    return this.kit.tween(ms, k => { this.k = k; }, ease);
  }
  between(from, to, k) { Object.assign(this, { from, to, k }); }
  drawMoon(dt) {
    const a = this.spot(this.from), b = this.spot(this.to), { moon } = this.g;
    this.bob.step(dt);
    moon.x = lerp(a.x, b.x, this.k);
    moon.y = lerp(a.y, b.y, this.k) + this.lift + this.bob.x + Math.sin(this.g.t * 1.4) * 3;
    moon.r = lerp(a.r, b.r, this.k);
    this.hatScale = lerp(a.hat, b.hat, this.k);
    this.drawHat();
  }
  drawHat() {
    const { moon } = this.g, s = this.hatScale, f = this.flight;
    if (!f) {
      for (const el of this.lead) visible(el, false);
      place(this.plugEl, { x: moon.x, y: moon.y - moon.r - 44 * s + 4 + this.hatHop, rot: moon.springs.tilt.x * 0.6, sx: s, sy: s });
      return;
    }
    // On its chain once round him, and down on his head.
    const reach = moon.r + 44 * s + f.out, a = (f.angle * Math.PI) / 180;
    const x = moon.x + Math.cos(a) * reach, y = moon.y + Math.sin(a) * reach;
    place(this.plugEl, { x, y, rot: f.angle + 90, sx: s, sy: s });
    for (const el of this.lead) { visible(el, true); el.setAttribute('d', `M${moon.x + Math.cos(a) * moon.r * 0.96} ${moon.y + Math.sin(a) * moon.r * 0.96}L${x - Math.cos(a) * 60 * s} ${y - Math.sin(a) * 60 * s}`); }
  }
  plop() {
    this.kit.sfx('boing');
    this.kit.sfx('drop');
    this.g.moon.springs.squash.kick(-5);
    this.g.moon.mood('open', 'oh', 900);
    this.kit.tween(420, k => { this.hatHop = -Math.abs(Math.sin(k * Math.PI * 2)) * 16 * (1 - k); }, 'linear');
  }

  // Where the nth guest stands on his head: on the edge of the disc, leaning outwards.
  perch(n) {
    const { L, moon } = this.g, near = L.onMoon, k = this.crowdK, angle = lerp(near.angles[n], TOGETHER.angles[n], k);
    return { x: moon.x + Math.sin(angle) * moon.r * 0.99, y: moon.y - Math.cos(angle) * moon.r * 0.99, rot: (angle * 0.7 * 180) / Math.PI, scale: lerp(near.scale, TOGETHER.scale, k) };
  }

  // --- the camera: pan to the pit, then up with the fountain ---
  drawCamera() {
    const { g } = this;
    g.cam.x = this.pan * (g.L.whirl.x - g.L.pitX);
    g.cam.y = this.alt;
    g.backdrop.alt = this.alt;
  }
  // Puts the tub at a place on the screen, whatever the world does.
  tubAt(x, y, scale) {
    const { bus, cam } = this.g;
    bus.x = x - cam.x;
    bus.y = y - cam.y;
    bus.scale = scale;
  }
}
