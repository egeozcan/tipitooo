// The ride: every touch is a hiccup, every hiccup presses the key in Olga's tummy, and off we go.
import { Acting } from './acting.js';
import { Friend } from './cast.js';
import { Driver } from './finale.js';
import { LINES } from './lines.js';
import { PLACES, clamp, lerp } from './neck.js';
import { Olga } from './olga.js';
import { art, color, line, mix } from './paper.js';
import * as scenery from './scenery.js';

const ROAD = 4800;                 // units to the hilltop
const TOP_SPEED = 700, KICK = 600, FADE = 1200;
const STRIP = 1800;                // every strip of landscape repeats after this
const BIRD = { x: -385, y: -268 };
const SEATS = [[-120, -185], [-25, -185], [70, -185], [-120, -245], [-25, -245], [70, -245]];

const rideSpot = portrait => (portrait ? { x: 440, y: 930, scale: 0.68 } : { x: 645, y: 745, scale: 1 });

// Cart, tractor and everybody on them, with 0,0 on the ground. The same group stands on the hilltop later.
export class Wagon {
  constructor(kit, yard, place, { crew = true } = {}) {
    this.kit = kit;
    this.sprite = kit.stage.add('<g class="behind"></g><g class="bird"></g><g class="crew"></g><g class="planks"></g><g class="engine"></g>', place);
    const cart = scenery.cart(660, { x: 168, w: 296, h: 140 });
    this.sprite.find('.behind').innerHTML = `<g transform="translate(-200 -101)">${cart.back}</g>`;
    this.sprite.find('.planks').innerHTML = `<g transform="translate(-200 -101)">${cart.front}</g>`;
    this.sprite.find('.engine').innerHTML = `<ellipse cx="345" cy="0" rx="170" ry="16" fill="${color.ink.base}" opacity=".15"/>`;
    this.tractor = kit.stage.add(scenery.tractor(), { x: 345, y: -100, scale: 1.43, parent: this.sprite.find('.engine') });
    if (crew) this.driver = new Driver(this.tractor);
    this.wheels = [...this.sprite.findAll('.cart-wheel'), ...this.tractor.findAll('.spin')];
    this.turned = this.wheels.map(w => w.getAttribute('transform') || '');
    this.friends = !crew ? [] : Object.values(yard.friends).map((f, i) => {
      const friend = new Friend(kit, yard.sounds, f.who);
      friend.appear({ x: SEATS[i][0], y: SEATS[i][1] }, { parent: this.sprite.find('.crew'), scale: 0.5, shadow: false, front: i < 3 });
      friend.home = SEATS[i];
      if (f.capped) friend.find('.head').insertAdjacentHTML('beforeend', `<g transform="translate(-10 -46)">${f.capped}</g>`);
      if (friend.who === 'rooster' && yard.friends.cow.capped) friend.find('.cap').setAttribute('display', 'none');
      return friend;
    });
  }
  roll(dist) {
    this.wheels.forEach((w, i) => w.setAttribute('transform', `${this.turned[i]} rotate(${(dist / (i < 2 ? 40 : 70)) * 57.3})`));
  }
  bounce(kit, amount = 1) {
    this.friends.forEach((f, i) => {
      const [x, y] = f.home;
      f.sprite.fx = { x: 0, y: 0, rot: 0, sx: 1, sy: 1 };
      kit.after(i * 18, () => f.sprite.hop(x + kit.rand(-14, 14), y, 240, 60 * amount));
    });
  }
}

export async function ride(kit, yard) {
  const { sounds } = yard;
  const world = new Landscape(kit);
  const wagon = new Wagon(kit, yard, rideSpot(kit.stage.portrait));
  const olga = new Olga(kit, { name: 'rider', parent: wagon.sprite.find('.bird') });
  olga.sprite.set({ x: BIRD.x, y: BIRD.y, scale: 0.7 });
  olga.parts.shadow.setAttribute('display', 'none');
  const acting = new Acting(kit, olga, sounds);
  acting.settle();
  const lump = { x: PLACES[1].x, y: PLACES[1].y - 40, shown: 1, s: 0.9 };
  olga.look.bumps = [lump];

  let dist = 0, speed = 0, now = 0, lastPoke = 0, turn = 0, playedAt = -1e6, arrive;
  const arrived = new Promise(resolve => { arrive = resolve; });

  const tummy = () => {
    const s = wagon.sprite;
    return { x: s.x + (BIRD.x + 10) * s.scale, y: s.y + (BIRD.y + 30) * s.scale };
  };
  function hic(p) {
    lastPoke = now;
    speed = Math.min(TOP_SPEED, speed + KICK);
    sounds.touch(() => sounds.thing('key', { clear: 0.7, vol: 0.9 }));
    kit.sfx('squeak', { pitch: 0.6 });
    acting.hop(1.1);
    acting.pulse('beak', 0.8, 160);
    acting.headlights();
    acting.show({ x: 0.3, y: 0, lid: 0, size: 1.4 }, 420);
    lump.s = 1.15;
    wagon.bounce(kit);
    wagon.tractor.squash();
    wagon.sprite.react(260, k => ({ x: 14 * Math.sin(Math.PI * k) }));
    playNext(p);
  }
  // A rattling heap of noise, on purpose not a tune.
  function playNext(p) {
    const touched = p && wagon.friends.find(f => { const c = f.sprite.center(); return Math.hypot(c.x - p.x, c.y - 50 * wagon.sprite.scale - p.y) < 75 * wagon.sprite.scale; });
    if (!touched && now - playedAt < 500) return;
    playedAt = now;
    const f = touched || wagon.friends[turn++ % wagon.friends.length];
    kit.after(260, () => { sounds.thing(f.thing, { vol: 0.8 }); f.play(); f.mood('happy'); kit.after(800, () => f.mood('glad')); });
  }

  const stop = kit.frame((dt, t) => {
    now = t;
    lastPoke ||= t;
    if (t - lastPoke > 3000) hic();
    speed *= Math.exp(-dt / FADE);
    dist = Math.min(ROAD, dist + (speed * dt) / 1000);
    lump.s = lerp(lump.s, 0.9, 1 - Math.exp(-dt / 120));
    lump.y = PLACES[1].y - 40 + 3 * Math.sin(t / 60) * Math.min(1, speed / 300);
    wagon.roll(dist);
    wagon.tractor.y = -100 + 2.5 * Math.sin(t / 34) * Math.min(1, 0.25 + speed / 400);
    wagon.tractor.render();
    world.show(dist, dist / ROAD);
    acting.step(dt, t);
    olga.draw();
    if (dist >= ROAD && arrive) { arrive(); arrive = null; }
  });
  let puffAt = 0;
  const smoke = kit.every(260, () => {
    if (speed < 60 || now - puffAt < 400) return;
    puffAt = now;
    const s = wagon.sprite;
    yard.air.smoke({ x: s.x + 398 * s.scale, y: s.y - 206 * s.scale }, 0.7);
  });

  const pointer = kit.pointer({ down: hic });
  const unlisten = kit.onLayout(() => { wagon.sprite.set(rideSpot(kit.stage.portrait)); acting.settle(); world.arrange(); });
  kit.instruction(LINES.ride, { silent: true });
  sounds.quiet().then(() => { if (dist < ROAD) sounds.say(LINES.ride); }); // the line about the key is too good to cut off
  yard.next = () => (dist < ROAD ? { tap: tummy() } : null);

  await arrived;
  yard.next = null;
  await kit.wait(200);
  return {
    wagon,
    close() {
      stop(); smoke(); unlisten(); pointer.off();
      world.remove();
      wagon.sprite.remove();
      olga.sprite.remove();
    },
  };
}

// Three strips of country that slide past, and a sun that sinks with the distance.
class Landscape {
  constructor(kit) {
    this.kit = kit;
    const add = markup => kit.stage.add(markup, { layer: 'back' });
    this.sky = add(`<rect x="-1500" y="-1500" width="4200" height="4200" fill="url(#excuse-me-olga-sky)"/>`);
    this.gold = add(`<rect x="-1500" y="-1500" width="4200" height="4200" fill="url(#excuse-me-olga-gold)"/>`);
    this.dusk = add(`<rect x="-1500" y="-1500" width="4200" height="4200" fill="url(#excuse-me-olga-dusk)"/>`);
    this.sun = add(scenery.sun());
    this.strips = [[hills, 0.15], [fields, 0.5], [road, 1], [verge, 1.6]].map(([draw, pace]) => ({
      pace, sprite: add([-2, -1, 0, 1].map(i => `<g transform="translate(${i * STRIP} 0)">${draw()}</g>`).join('')),
    }));
    this.arrange();
    this.show(0, 0);
  }
  arrange() {
    const tall = this.kit.stage.portrait;
    this.base = tall ? 930 : 745;
    this.sunX = tall ? 560 : 960;
    this.strips.forEach(s => s.sprite.set({ y: this.base }));
  }
  show(dist, k) {
    this.strips.forEach(({ pace, sprite }) => sprite.set({ x: -((dist * pace) % STRIP) }));
    this.gold.set({ opacity: clamp(k * 1.9, 0, 1) }); // by way of gold, so that blue and orange never mix to grey
    this.dusk.set({ opacity: clamp(k * 1.9 - 0.9, 0, 1) });
    this.sun.set({ x: this.sunX, y: lerp(this.base - 620, this.base - 330, k), rot: dist / 30 });
  }
  remove() { [this.sky, this.gold, this.dusk, this.sun, ...this.strips.map(s => s.sprite)].forEach(s => s.remove()); }
}

const hill = (x, w, h, fill) => `<path d="M${x - w} 40C${x - w * 0.5} 40 ${x - w * 0.5} ${-h} ${x} ${-h}S${x + w * 0.5} 40 ${x + w} 40Z" fill="${fill}"/>`;
const hills = () => {
  const far = scenery.pale(color.leaf.light, 0.55), near = scenery.pale(color.leaf.light, 0.38);
  return `<g transform="translate(0 -190)"><path d="M0-20H${STRIP}V400H0Z" fill="${near}"/>${hill(300, 520, 150, far)}${hill(1150, 560, 190, far)}${hill(720, 460, 90, near)}${hill(1500, 420, 80, near)}
    <g transform="translate(1010 -96) scale(.6)">${scenery.barn()}</g></g>`;
};
const fields = () => {
  const green = mix(color.lime.light, '#F4F7D0', 0.25), trees = [140, 520, 610, 1180, 1520];
  return `<path d="M0-150Q450-190 900-150T${STRIP}-150V400H0Z" fill="${green}"/>
    ${[0, 1].map(i => line(`M0 ${-112 + i * 40}Q450 ${-150 + i * 40} 900 ${-112 + i * 40}T${STRIP} ${-112 + i * 40}`, mix(green, color.lime.base, 0.3), 7)).join('')}
    ${trees.map((x, i) => `<g transform="translate(${x} ${-215 + (i % 2) * 20})">${art.tree({ w: 120 + (i % 3) * 20, h: 170, color: { base: mix(color.leaf.light, color.leaf.base, 0.35), shade: mix(color.leaf.light, color.leaf.base, 0.65), light: color.leaf.light } })}</g>`).join('')}
    ${scenery.fenceStrip(0, STRIP, -52)}`;
};
// Big flowers close by. Only a tall screen has room for them.
const verge = () => {
  const stalk = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${line('M0 0Q-8-70 0-130', color.leaf.base, 13)}<path d="M-4-50C-50-60-60-90-58-104C-24-104-6-84-4-50ZM-2-30C40-40 54-66 54-84C22-84 2-62-2-30Z" fill="${color.leaf.base}"/>
    <g transform="translate(0 -150)"><g fill="${color.sun.base}">${Array.from({ length: 11 }, (_, i) => `<path transform="rotate(${i * 32.7})" d="M-14-28Q0-78 14-28Z"/>`).join('')}</g><circle r="31" fill="${color.cocoa.base}"/><circle cx="-5" cy="-6" r="21" fill="${color.cocoa.light}" opacity=".6"/></g></g>`;
  return `<path d="M0 290Q220 240 450 280T900 270T1350 290T${STRIP} 290V2000H0Z" fill="${mix(color.leaf.light, color.leaf.base, 0.35)}"/>
    ${[[130, 320, 1], [215, 340, 0.75], [760, 310, 0.95], [1180, 330, 1.1], [1270, 350, 0.8], [1640, 320, 0.9]].map(([x, y, s]) => stalk(x, y, s)).join('')}`;
};
const road = () => {
  const grass = mix(color.lime.light, color.leaf.light, 0.35), earth = mix(color.sand.base, color.cocoa.light, 0.25);
  return `<path d="M0-44H${STRIP}V2000H0Z" fill="${grass}"/><path d="M0-22H${STRIP}V62H0Z" fill="${earth}"/><path d="M0-22H${STRIP}V-8H0Z" fill="${mix(earth, '#FFFFFF', 0.3)}"/>
    ${[60, 330, 700, 990, 1300, 1610].map((x, i) => `<ellipse cx="${x}" cy="${24 + (i % 3) * 12}" rx="${26 + (i % 2) * 14}" ry="7" fill="${mix(earth, color.cocoa.light, 0.3)}"/>`).join('')}
    ${[120, 480, 800, 1240, 1560].map((x, i) => scenery.tuft(x, 120 + (i % 2) * 70, 1.2, mix(grass, color.leaf.base, 0.45)) + scenery.daisy(x + 130, 110 + (i % 3) * 50, 1.1)).join('')}`;
};
