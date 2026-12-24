// What the fountain climbs past: gulls on a giant lost thing, clouds that leave everybody a wig,
// and five stars that each sing one note and whisk one wig away.
import { bigStar, cloudWig, gull } from './art-things.js';
import { LINES } from './lines.js';
import { art, color as c } from './paper.js';
import { Spring, fade, place } from './rig.js';

const GULLS = 500, WIGS = 1000; // heights
const CLOUDS = [[850, -420, 330], [930, 380, 400], [1020, -20, 620], [1130, 400, 340], [1210, -400, 420]]; // height, side, width
const STARS = [[1600, 'C6'], [1710, 'D6'], [1820, 'E6'], [1930, 'G6'], [2040, 'A6']];

const PERCHES = { duck: [[26, -146, -1], [-88, -44, 1], [142, 26, -1]], sock: [[-96, -62, 1], [0, -72, -1], [112, -104, -1]], toothbrush: [[-84, 44, 1], [-14, 1, 1], [54, -41, -1]] };
const LYING = { duck: 'scale(.82)', sock: 'scale(.82) rotate(68)', toothbrush: 'rotate(20)' };
const gullsOn = ({ name, art: draw }) =>
  `<g transform="translate(0 80)">${art.cloud(430)}</g><g transform="translate(0 10) ${LYING[name]}">${draw()}</g>` +
  PERCHES[name].map(([x, y, way]) => `<g transform="translate(${x} ${y}) scale(${way} 1)">${gull()}</g>`).join('');

export class Heavens {
  constructor(g, giant) {
    Object.assign(this, { g, kit: g.kit, giant, side: g.kit.pick([-1, 1]), wigs: new Wigs(g), greeted: false, said: false });
    this.home = g.moonLayer.find('.behind').appendChild(g.child('bubbles'));
    this.perch = this.add(gullsOn(giant));
    this.wings = [...this.perch.querySelectorAll('.gull-wing')];
    this.clouds = CLOUDS.map(([at, off, width]) => ({ at, off, el: this.add(art.cloud(width)) }));
    this.stars = STARS.map(([at, note], i) => ({ at, note, way: (i % 2 ? 1 : -1) * this.side, spin: new Spring(0, 60, 4), sung: false, el: this.add(bigStar()) }));
  }
  add(markup) {
    this.home.insertAdjacentHTML('beforeend', `<g>${markup}</g>`);
    return this.home.lastChild;
  }

  // tub: where the waterline of the tub is on the screen
  tick(alt, dt, tub) {
    const { g } = this, { L, t } = g, mid = L.whirl.x, heads = tub - 190;
    const yAt = (height, speed = 1) => heads - (height - alt) * speed;
    const small = L.portrait ? 0.66 : 1;
    place(this.perch, { x: mid - this.side * (L.portrait ? 290 : 400), y: yAt(GULLS, 1.6), rot: Math.sin(t) * 2, sx: small, sy: small });
    this.wings.forEach((wing, i) => place(wing, { rot: alt > 420 ? Math.sin(t * 16 + i) * 24 : 0, pivot: [4, 2] }));
    if (alt > 430) this.greet(alt);

    for (const [i, { el, at, off }] of this.clouds.entries()) place(el, { x: mid + off * (L.portrait ? 0.62 : 1), y: yAt(at), sx: 1 + 0.02 * Math.sin(t * 2 + i) });
    if (alt > WIGS) this.wigs.wear();
    this.wigs.tick(dt);

    this.stars.forEach((star, i) => {
      const x = mid + star.way * (L.portrait ? 262 : 300);
      star.spin.step(dt);
      place(star.el, { x, y: yAt(star.at), rot: star.spin.x + Math.sin(t * 2 + i) * 8, sx: L.portrait ? 0.9 : 1, sy: L.portrait ? 0.9 : 1 });
      if (!star.sung && alt >= star.at) this.sing(star, i, { x, y: heads });
    });
  }
  // The gulls are saluted like passengers.
  greet(alt) {
    const { bus, voice } = this.g, line = LINES.gulls(this.giant.name);
    if (!this.greeted) {
      this.greeted = true;
      bus.cheering = false;
      bus.salute();
      bus.ring();
      this.kit.sfx('squeak', { pitch: 1.4 });
      this.kit.after(900, () => { bus.cheering = true; });
    }
    if (!this.said && alt > 450 && alt < 750) { voice.chat(line); this.said = voice.said[line] !== undefined; }
  }
  sing(star, i, { x, y }) {
    star.sung = true;
    star.spin.kick(1500);
    this.kit.note(star.note, { type: 'bell', ms: 500, vol: 0.6 });
    this.kit.sparkle(x, y, { n: 9, color: c.sun.light });
    this.wigs.whisk(i, star.way);
  }
}

// Where a wig sits on each head. The Moose, who is last, gets a beard.
const CROWN = { seal: [0, -104, 0.95], turtle: [50, -78, 0.62], lobster: [0, -124, 0.95], octopus: [0, -112, 0.95], puffin: [0, -104, 0.95], cat: [0, -126, 0.95], moose: [0, -66, 0.8] };

class Wigs {
  constructor(g) { Object.assign(this, { g, kit: g.kit, all: [], worn: false }); }
  wear() {
    if (this.worn) return;
    this.worn = true;
    const { bus, cam } = this.g;
    this.kit.sfx('rustle', { pitch: 0.7 });
    this.kit.puff(bus.x + cam.x, bus.y + cam.y - 200, { n: 12 });
    this.all = [...bus.seats, null].map(guest => {
      const head = guest ? guest.el : bus.parts.head, [x, y, size] = CROWN[guest ? guest.kind : 'moose'];
      head.insertAdjacentHTML('beforeend', `<g>${cloudWig()}</g>`);
      return { el: head.lastChild, x, y, size, grown: 0, way: 0, flown: 0 };
    });
  }
  whisk(i, way) {
    const wig = this.all[i];
    if (!wig) return;
    wig.way = way;
    this.kit.sfx('whoosh', { vol: 0.4, pitch: 1.5 });
  }
  tick(dt) {
    for (const wig of this.all) {
      if (wig.flown >= 1) { wig.el.remove(); continue; }
      wig.grown = Math.min(1, wig.grown + dt * 5);
      if (wig.way) wig.flown += dt * 1.9;
      const f = wig.flown, size = wig.size * wig.grown;
      place(wig.el, { x: wig.x + wig.way * f * 260, y: wig.y - f * 60 + f * f * 160, rot: wig.way * f * 90, sx: size, sy: size });
      fade(wig.el, 1 - f);
    }
  }
}
