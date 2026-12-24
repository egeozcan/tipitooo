// Everything far away: sky, stars, headlands, and a far strip of the same sea with a tiny boat.
import { farBoat, nightSky, sandbank, sky } from './art-scene.js';
import { Spring, clamp, fade, place } from './rig.js';

const LEFT = -1500, RIGHT = 2700;

export class Backdrop {
  constructor(g) {
    this.g = g;
    const { kit } = g;
    const scatter = (n, low) => Array.from({ length: n }, () => [Math.round(kit.rand(-600, 1900)), Math.round(kit.rand(-500, low)), kit.rand(5, 12)]);
    this.stars = scatter(46, 380);
    this.nightStars = scatter(90, 1500);
    this.tip = new Spring(0, 40, 4);
    this.alt = 0;
    this.night = 0;
  }
  setLayout(L) {
    this.L = L;
    const el = this.g.stage.background(`<g class="far">${sky(this.stars, L.horizon)}
      <rect x="${LEFT}" y="${L.horizon + 40}" width="${RIGHT - LEFT}" height="2600" fill="#B49A9F"/><g class="bank" transform="translate(${L.portrait ? 200 : 780} ${L.lo - 62})">${sandbank()}</g>
      <g class="farsea"><path d="M${LEFT} 0H${RIGHT}V2600H${LEFT}Z" fill="url(#bathtub-moose-farsea)"/><path d="M${LEFT} 0H${RIGHT}" stroke="#A9B4EA" stroke-width="5"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${-420 + i * 370} ${22 + (i % 3) * 13}h${90 - (i % 2) * 40}" stroke="#98A4E2" stroke-width="5" stroke-linecap="round"/>`).join('')}</g>
      <g class="boat">${farBoat()}</g></g><g class="night" opacity="0">${nightSky(this.nightStars)}</g>`);
    const q = s => el.querySelector(s);
    this.parts = { far: q('.far'), farsea: q('.farsea'), boat: q('.boat'), lamp: q('.lamp'), night: q('.night') };
  }
  tick(dt, t) {
    const { L, parts: p } = this, sea = this.g.sea.y, top = L.lo - 70 + (Math.min(sea, L.lo) - L.lo) * 0.9;
    const stranded = clamp((top - (L.lo - 110)) / 40, 0, 1);
    this.tip.to = stranded * 17;
    this.tip.step(dt);
    place(p.farsea, { y: top });
    place(p.boat, { x: (L.portrait ? 200 : 780) + Math.sin(t * 0.25) * 60 * (1 - stranded), y: Math.min(top - 8, L.lo - 86) + Math.sin(t * 1.6) * 2 * (1 - stranded), rot: this.tip.x + Math.sin(t * 1.3) * 3 * (1 - stranded), sx: 0.75, sy: 0.75 });
    p.lamp.style.opacity = Math.sin(t * 4) > 0.2 || stranded < 0.5 ? 1 : 0.25;
    place(p.far, { y: this.alt * 0.55 });
    fade(p.night, this.night);
  }
}
