// The reef and its people: the clams with the paint, Pinch's door, last time's picture, and what grows there.
import { clam, coral, door, frame, polyp, reef, weed } from './art-reef.js';
import { Eye, Spring, eyesOf, place, show } from './rigs.js';

// The last plants of each row grow outside the box, for the long thin screens that show more reef.
const PLACES = {
  landscape: {
    frame: { x: 912, y: 115 }, door: { x: 1095, y: 215 }, clams: [{ x: 925, y: 400 }, { x: 1095, y: 520 }, { x: 925, y: 640 }],
    plants: [['coral', 1130, 412], ['weed', 890, 800, 2], ['weed', 1065, 760, 1], ['polyp', 1180, 676], ['polyp', 872, 520],
      ['weed', 1296, 800, 1], ['coral', 1392, 640], ['polyp', 1300, 372], ['weed', 1440, 330, 2], ['polyp', 1440, 780]],
  },
  portrait: {
    frame: { x: 445, y: 920 }, door: { x: 650, y: 945 }, clams: [{ x: 150, y: 1120 }, { x: 370, y: 1120 }, { x: 590, y: 1120 }],
    plants: [['weed', 70, 990, 1], ['coral', 262, 1010], ['weed', 742, 1180, 2], ['polyp', 480, 1046], ['polyp', 166, 976],
      ['weed', 96, 1440, 1], ['polyp', 262, 1352], ['coral', 452, 1436], ['weed', 640, 1392, 2], ['polyp', 742, 1476]],
  },
};
const PLANT = { coral, weed, polyp };
const REACH = { clam: 90, door: 105, frame: 80, plant: 70 };
const NAIL = -104;

const star = (x, y, r) => `<path transform="translate(${x} ${y}) rotate(${x * 0.4})" d="${starD(r)}" stroke-width="${(r * 0.36).toFixed(1)}"/>`;
const starD = r => `M${Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r * 0.55 : r; return `${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)}`; }).join('L')}Z`;
const LID_MARKS = {
  stripes: () => '<path d="M-62-70L-74 24L-52 24L-44-78ZM-24-88L-30 24H-6L-4-92ZM18-92L14 24H38L36-84ZM54-70L60 24H82L74-50Z"/>',
  spots: () => [[-52, -30, 11], [-24, -56, 12], [8, -32, 13], [34, -60, 11], [58, -28, 11], [-26, -4, 8], [40, -2, 8], [0, -76, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join(''),
  stars: () => [[-48, -34, 14], [-8, -60, 14], [14, -22, 14], [52, -44, 13], [-26, -2, 9], [30, -78, 8]].map(s => star(...s)).join(''),
};
const PEARL_MARKS = {
  stripes: b => `<path d="M-14-13L-8 15M-3-19V19M9-15L9 15" stroke="${b}" stroke-width="6" stroke-linecap="round"/>`,
  spots: b => `<g fill="${b}"><circle cx="-6" cy="7" r="5"/><circle cx="8" cy="-4" r="5.5"/><circle cx="6" cy="11" r="3.5"/></g>`,
  stars: b => `<path d="${starD(9)}" fill="${b}" stroke="${b}" stroke-width="3" stroke-linejoin="round" transform="translate(3 2)"/>`,
};

class Clam {
  constructor(game, el, paint) {
    Object.assign(this, { game, el, paint, kit: game.kit });
    el.innerHTML = clam(this.kit, paint);
    const marks = el.querySelector('.lid-marks');
    marks.innerHTML = LID_MARKS[paint.kind]();
    marks.setAttribute('stroke', paint.kind === 'stars' ? paint.b : 'none');
    marks.setAttribute('stroke-linejoin', 'round');
    el.querySelector('.pearl-mark').innerHTML = PEARL_MARKS[paint.kind](paint.b);
    this.lid = el.querySelector('.lid');
    this.dark = el.querySelector('.lid-back');
    this.gaze = el.querySelector('.gaze');
    this.tongue = el.querySelector('.tongue');
    this.sleepy = el.querySelector('.asleep');
    this.eyes = eyesOf(this.gaze);
    this.open = new Spring(0, 4, 0.3);
    this.squash = new Spring(0, 4.5, 0.22);
    this.jump = new Spring(0, 4, 0.35);
    this.awake = false;
    this.time = this.kit.rand(0, 4000);
  }

  wake() {
    this.awake = true;
    show(this.sleepy, false);
    this.rest();
  }

  // The chosen one shows its paint; the others stare at it through a crack.
  rest() { this.open.target = !this.awake ? 0 : this.chosen ? 1 : 0.34; }

  yawn() {
    this.wake();
    this.open.target = 1.35;
    this.kit.sfx('hum', { pitch: 0.8, vol: 0.6 });
    return this.kit.wait(380);
  }

  // Swallows, swells and spits a blob of paint in a high arc on to the sheet.
  async spit(to, r) {
    const { kit, game } = this;
    this.wake();
    this.open.target = 0;
    this.squash.target = 0.5;
    await kit.wait(130);
    this.squash.target = 0;
    this.squash.kick(-9);
    this.jump.kick(340);
    this.open.target = 1.3;
    game.sounds.clam();
    kit.sfx('whoosh', { pitch: 1.4, vol: 0.4 });
    kit.after(260, () => this.rest());
    await game.throwBlob(game.sheet.fromStage(this), to, this.paint, r);
  }

  clap() {
    this.open.target = 0;
    this.open.kick(-6);
    this.kit.after(120, () => { this.kit.sfx('click', { pitch: 0.6, vol: 0.5 }); this.rest(); });
  }

  step(dt, stareAt) {
    this.time += dt;
    const open = Math.max(0, this.open.step(dt)), q = this.squash.step(dt), jump = this.jump.step(dt);
    place(this.el, this.x, this.y - Math.max(0, jump), 0, 1 + q * 0.16, 1 - q * 0.2 + Math.sin(this.time / 380) * 0.008);
    place(this.lid, 0, -open * 46, Math.sin(this.time / 600) * open * 1.4 - open * 4, 1, 1 + open * 0.05);
    place(this.dark, 0, 0, 0, 1, 0.5 + open * 0.52);
    place(this.gaze, 0, -open * 12 + 4, 0, 1, Math.min(1, open * 3));
    place(this.tongue, 0, 22 - Math.min(1, open) * 12, 0, 1, Math.max(0.01, Math.min(1, (open - 0.45) * 2.4)));
    if (stareAt) for (const e of this.eyes) e.look(stareAt.x - this.x, stareAt.y - this.y);
  }
}

export class Reef {
  constructor(game, paints) {
    const { kit } = game;
    this.game = game;
    this.kit = kit;
    const layer = this.sprite = kit.stage.add('<g class="rock"></g><g class="plants"></g><g class="door"></g><g class="frame"></g><g class="clams"></g>', { layer: 'back' });
    this.doorEl = layer.find('.door');
    this.frameEl = layer.find('.frame');
    this.doorEl.innerHTML = door(kit);
    this.frameEl.innerHTML = `<g>${frame(kit)}</g>`;
    this.clams = paints.map(paint => new Clam(game, game.sheet.addGroupTo(layer.find('.clams')), paint));
    this.leaf = this.doorEl.querySelector('.leaf');
    this.peepers = [...this.doorEl.querySelectorAll('.eye')].map(e => new Eye(e));
    this.doorOpen = new Spring(1, 3, 0.45);
    this.doorOpen.target = 0;
    this.swing = new Spring(0, 1.5, 0.12);
    this.plants = [];
    this.picture = kit.stage.paper({ w: 480, h: 480, scale: 0.25 });
    kit.onLayout(() => this.layout());
  }

  layout() {
    const { portrait } = this.kit.stage;
    this.places = portrait ? PLACES.portrait : PLACES.landscape;
    this.sprite.find('.rock').innerHTML = reef(this.kit, { portrait, frame: this.places.frame });
    const plants = this.sprite.find('.plants');
    plants.innerHTML = '';
    this.plants = this.places.plants.map(([name, x, y, seed]) => {
      const el = this.game.sheet.addGroupTo(plants);
      el.innerHTML = PLANT[name](this.kit, seed);
      return { name, x, y, el, bend: new Spring(0, 2, 0.16), shut: new Spring(1, 3, 0.4), phase: x };
    });
    this.clams.forEach((c, i) => Object.assign(c, this.places.clams[i]));
    this.picture.place(this.places.frame);
    place(this.doorEl, this.places.door.x, this.places.door.y);
  }

  openDoor(open) {
    this.doorOpen.target = open ? 1 : 0;
    this.kit.sfx(open ? 'slide' : 'thud', { pitch: open ? 0.5 : 1.6, vol: 0.35 });
  }

  // --- answering a finger; p is in stage units ---
  thingAt(p) {
    const near = [];
    const add = (kind, thing, at, r) => { const d = Math.hypot(p.x - at.x, p.y - at.y); if (d <= r) near.push({ kind, thing, d: d / r }); };
    this.clams.forEach(c => add('clam', c, c, REACH.clam));
    add('door', this, this.places.door, REACH.door);
    add('frame', this, this.places.frame, REACH.frame);
    this.plants.forEach(q => add('plant', q, { x: q.x, y: q.y - 45 }, REACH.plant));
    return near.sort((a, b) => a.d - b.d)[0] || null;
  }

  touch(p) {
    const { kit, game } = this, hit = this.thingAt(p);
    if (hit?.kind === 'clam') game.chooseClam(hit.thing);
    else if (hit?.kind === 'door') this.knock();
    else if (hit?.kind === 'frame') {
      this.swing.kick(kit.chance(0.5) ? 34 : -34);
      kit.sfx('ding', { vol: 0.8 });
    } else if (hit?.kind === 'plant') this.brushPlant(hit.thing, p);
    else game.bubbles(p, 3);
  }

  knock() {
    this.kit.sfx('drum', { pitch: 1.5, vol: 0.7 });
    this.kit.after(130, () => this.kit.sfx('drum', { pitch: 1.7, vol: 0.7 }));
    this.doorOpen.kick(1.6);
    if (this.game.pinch?.home === false) {
      const { door } = this.places;
      this.game.bubbles({ x: door.x + 46, y: door.y + 54 }, 3);
      return;
    }
    this.peepers.forEach(e => e.set('wide'));
    this.kit.after(320, () => { this.kit.sfx('click', { pitch: 0.7 }); this.kit.after(110, () => this.kit.sfx('click', { pitch: 0.9 })); });
    this.kit.after(900, () => this.peepers.forEach(e => e.set('open')));
  }

  brushPlant(q, p) {
    q.bend.kick(p.x < q.x ? 150 : -150);
    if (q.name === 'polyp') {
      q.shut.target = 0.1;
      this.kit.after(900, () => { q.shut.target = 1; });
      this.kit.sfx('bubble', { pitch: 1.5 });
    } else this.kit.sfx('rustle');
  }

  clap() { this.clams.forEach((c, i) => this.kit.after(i * 60, () => c.clap())); }

  step(dt) {
    const { game } = this, t = game.now;
    const chosen = this.clams.find(c => c.chosen);
    const finger = game.finger.at && game.sheet.toStage(game.finger.at);
    this.clams.forEach(c => c.step(dt, c.chosen ? finger : chosen));
    const open = Math.max(0, this.doorOpen.step(dt));
    this.leaf.setAttribute('transform', `translate(-68 0) skewY(${(-open * 9).toFixed(1)}) scale(${(1 - Math.min(1, open) * 0.8).toFixed(3)} 1) translate(68 0)`);
    const home = game.pinch?.home !== false;
    this.peepers.forEach(e => { show(e.el, home); if (finger) e.look(finger.x - this.places.door.x, finger.y - this.places.door.y); });
    const { frame: f } = this.places;
    this.frameEl.setAttribute('transform', `translate(${f.x} ${f.y}) rotate(${Math.max(-5, Math.min(5, this.swing.step(dt))).toFixed(2)} 0 ${NAIL})`);
    for (const q of this.plants) place(q.el, q.x, q.y, q.bend.step(dt) + Math.sin(t / 900 + q.phase) * 3, 1, q.name === 'polyp' ? 0.6 + 0.4 * q.shut.step(dt) : 1);
  }
}
