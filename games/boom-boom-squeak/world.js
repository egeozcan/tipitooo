// The street: one big sprite that the camera slides along, with the houses, puddles, things and
// sleepers inside. Slot i of the path is at x = 150 i, its line at y = 0.
import { BIG_DOOR, doorLeaf, doorLight, DOORS, farRoofs, giantShadow, house, hugosBed, moon, pavement, road, ROOF_NAMES, SIGN_NAMES, sky, SLEEPER_NAMES, streetLamp, WALLS, windowArt } from './art-street.js';

export const SLOT = 150;
const BACK = -30; // the houses' doorsteps

// Where houses stand, by slot. Somebody who joins the line lives behind each named door.
const PLOTS = [[-4], [-2], [0, 'small', 'hugo'], [2], [4], [6, 'wide', 'home'], [8.5], [10.5], [12.5], [15, 'wide', 'home'], [17.5], [19.5], [21.5], [24, 'double', 'home'], [26.7], [29], [31.5], [34, 'wide', 'home'], [36, 'wide', 'home'], [38], [40], [42]];
const LAST_PLOT = [50.6];
const AHEAD = 9, BEHIND = 9;
const LAMP_GAP = 2.5; // plots this far apart leave room for a street lamp

export class World {
  constructor(g) {
    const { kit } = g;
    const { stage } = kit;
    this.g = g;
    this.f = 4;
    this.ax = 0;
    this.framing = null;
    this.houses = new Map();
    this.plots = PLOTS.map(([slot, door = 'small', who], i) => ({ slot, door, who, wall: WALLS[(i + g.kit.int(0, 3)) % 4], roof: kit.pick(ROOF_NAMES), sign: SIGN_NAMES[i % 4], tall: kit.pick([-8, 0, 0, 14]), flip: i % 2 ? 1 : -1, lean: (i % 2 ? 1 : -1) * kit.rand(0.6, 1.7), sleepers: kit.shuffle(SLEEPER_NAMES) }));
    this.plots.forEach((p, i, all) => { p.lamp = all[i + 1]?.slot - p.slot === LAMP_GAP; });
    this.plots.forEach((p, i) => { if (i && p.wall === this.plots[i - 1].wall) p.wall = WALLS[(WALLS.indexOf(p.wall) + 1) % 4]; });

    this.air = stage.add('<rect x="-1500" y="-1500" width="4200" height="4200" fill="transparent"/>', { layer: 'back' });
    this.moon = stage.add(moon(kit), { layer: 'back' }).breathe(0.012, 5200);
    this.roofs = stage.add(farRoofs(kit), { layer: 'back' });
    this.street = stage.add(`<g class="houses"></g><g class="ground">${pavement(kit, -2100, 9600)}</g><g class="floor"></g><g class="puddles"></g><g class="laneBack"></g><g class="laneWalk"></g><g class="bedFront"></g><g class="flying"></g>`);
    this.road = stage.add(road(kit), { layer: 'front' });
  }

  get S() { return this.g.kit.pos(1, 0.87); }
  lane(name) { return this.street.find(`.${name}`); }

  // A slot's place on the stage, `up` street units above the path.
  point(slot, up = 0) { return { x: this.street.x + SLOT * slot * this.S, y: this.street.y - up * this.S }; }
  local(pt) { return { x: (pt.x - this.street.x) / this.S, y: (pt.y - this.street.y) / this.S }; }

  listen() {
    const { g } = this;
    const anywhere = pt => {
      g.sound.pluck();
      g.kit.ring(pt.x, pt.y, { color: g.kit.color.sun.light });
    };
    for (const s of [this.air, this.roofs, this.street, this.road]) g.on(s, anywhere);
    g.on(this.moon, () => {
      g.kit.note('G5', { type: 'bell', vol: 0.25, ms: 700 });
      this.moon.pop();
    }, { hit: 100 });
  }

  layout() {
    const { kit } = this.g;
    const y = kit.pos(560, 760);
    kit.stage.background(sky(kit, y - 130));
    this.street.set({ y, scale: this.S });
    this.road.set({ x: 0, y: y + 70 * this.S });
    this.moon.set(kit.pos({ x: 1040, y: 105, scale: 1 }, { x: 610, y: 200, scale: 1.2 }));
    this.roofs.set({ y: y - 60, scale: kit.pos(1, 1.15) });
    this.ax = this.view().ax;
    this.slide();
  }

  // The first open puddle sits at ax, but Hugo never leaves the picture at hx.
  view() {
    if (this.framing) return this.framing();
    const { g } = this;
    const gap = g.path.gap();
    const next = gap && g.path.get(gap.i + 1);
    const ax = g.kit.pos(850, next?.given && gap.i - g.path.askFrom(gap) <= 4 ? 590 : 700), hx = g.kit.pos(130, 90);
    return { ax, f: gap ? Math.min(gap.i, g.hugo.at + (ax - hx) / (SLOT * this.S)) : g.hugo.sprite.x / SLOT + 1 };
  }

  frame(dt) {
    const to = this.view();
    const k = to.now ? 1 : 1 - Math.exp(-dt / 180);
    this.f += (to.f - this.f) * k;
    this.ax += (to.ax - this.ax) * k;
    this.slide();
    this.lightWindows();
  }

  slide() {
    this.street.set({ x: this.ax - this.f * SLOT * this.S });
    this.roofs.set({ x: this.street.x * 0.3 });
  }

  settledOn(slot) { return Math.abs(this.f - slot) < 0.4; }
  inView(x, margin = 0) {
    const sx = this.street.x + x * this.S, { view } = this.g.kit.stage;
    return sx > view.x - margin && sx < view.x + view.w + margin;
  }

  // --- houses ---

  // Keeps only the houses round Hugo; the street is far too long to hold at once.
  tidy(at) {
    for (const plot of this.plots) {
      const near = plot.slot > at - BEHIND && plot.slot < at + AHEAD + 1;
      if (near && !this.houses.has(plot.slot)) this.build(plot);
      if (!near && this.houses.has(plot.slot)) this.demolish(plot.slot);
    }
  }

  addLastHouse() {
    this.plots.push({ slot: LAST_PLOT[0], door: 'small', wall: 'lagoon', roof: 'gable', sign: 'clock', tall: 0, flip: 1, lean: 0, sleepers: SLEEPER_NAMES });
  }

  build(plot) {
    const { kit } = this.g;
    const { door, wall } = plot;
    const sprite = kit.stage.add(house(kit, plot) + (plot.lamp ? `<g transform="translate(${(SLOT * LAMP_GAP) / 2} 8)">${streetLamp(kit)}</g>` : '') + `<g class="within">${plot.who === 'hugo' ? hugosBed(kit) : ''}</g><g class="leaves"></g><g class="glass"></g>`, { parent: this.lane('houses'), x: SLOT * plot.slot, y: BACK, rot: plot.lean });
    const w = DOORS[door].w;
    const leaves = sprite.find('.leaves');
    const doors = door === 'double'
      ? [-1, 1].map(side => kit.stage.add(`<g transform="scale(${-side} 1)">${doorLeaf(kit, { door, wall, half: 1 })}</g>`, { parent: leaves, x: (side * w) / 2 }))
      : [kit.stage.add(doorLeaf(kit, { door, wall }), { parent: leaves, x: -w / 2 })];
    const light = kit.stage.add(doorLight(w), { parent: this.lane('ground'), x: SLOT * plot.slot, y: BACK, opacity: 0 });
    light.el.setAttribute('pointer-events', 'none');
    const h = { plot, sprite, doors, light, windows: [] };
    for (const [i, dx] of [-75, 75].entries()) h.windows.push(this.addWindow(h, i, dx * (door === 'double' ? 1.5 : 1)));
    this.houses.set(plot.slot, h);
    return h;
  }

  addWindow(h, i, dx) {
    const { g } = this;
    const { plot } = h;
    const sprite = g.kit.stage.add(windowArt(g.kit, { wall: plot.wall, sleeper: plot.sleepers[i] }), { parent: h.sprite.find('.glass'), x: dx, y: -296 - plot.tall - (plot.door === 'double' ? 62 : 0) });
    const win = { sprite, x: SLOT * plot.slot + dx, y: BACK + sprite.y, on: g.kit.chance(0.22), flashUntil: 0, shown: null, lit: sprite.find('.lit'), who: sprite.find('.who') };
    g.on(sprite, () => {
      win.on = !win.on;
      win.flashUntil = 0;
      g.kit.sfx('pop', { pitch: win.on ? 1 : 0.8 });
      sprite.pop();
    }, { hit: 75 });
    return win;
  }

  demolish(slot) {
    const h = this.houses.get(slot);
    for (const s of [...h.windows.map(w => w.sprite), ...h.doors, h.light, h.sprite]) s.remove();
    this.houses.delete(slot);
  }

  *windows() { for (const h of this.houses.values()) yield* h.windows; }

  // Every window in the picture lights up for a beat.
  flash(ms) {
    for (const w of this.windows()) if (this.inView(w.x)) w.flashUntil = this.g.now + ms;
  }

  // One more house lit for good, nearest to Hugo first.
  lightNext() {
    const dark = [...this.windows()].filter(w => !w.on && this.inView(w.x, -30));
    if (!dark.length) return;
    dark[0].on = true;
    dark[0].sprite.pop();
  }

  lightWindows() {
    const { now } = this.g;
    for (const w of this.windows()) {
      const lit = w.on || w.flashUntil > now ? 1 : 0;
      if (lit !== w.shown) w.lit.setAttribute('opacity', (w.shown = lit));
      if (lit) w.who.setAttribute('transform', `translate(0 ${(Math.sin(now / 420 + w.x) * 1.6).toFixed(1)}) rotate(${(Math.sin(now / 700 + w.x) * 3).toFixed(1)})`);
    }
  }

  door(slot) { return this.houses.get(slot) || this.build(this.plots.find(p => p.slot === slot)); }

  openDoor(slot, ms = 420) {
    const h = this.door(slot);
    this.g.sound.creak();
    h.light.to({ opacity: 1 }, ms);
    // The leaf swings out: its hinge stays, its width goes.
    return Promise.all(h.doors.map(d => this.swing(d, 0.16, ms)));
  }

  shutDoor(slot, ms = 320) {
    const h = this.houses.get(slot);
    if (!h) return null;
    h.light.to({ opacity: 0 }, ms);
    return Promise.all(h.doors.map(d => this.swing(d, 1, ms))).then(() => this.g.kit.sfx('thud', { vol: 0.25, pitch: 1.4 }));
  }

  // The giant in the doorway is only a shadow.
  addShadow(slot) {
    const { kit } = this.g;
    const within = this.door(slot).sprite.find('.within');
    within.setAttribute('clip-path', `url(#${BIG_DOOR})`);
    return kit.stage.add(giantShadow(kit), { parent: within, y: 270, scale: 0.7 });
  }

  swing(leaf, to, ms) {
    const from = leaf.swung ?? 1;
    leaf.swung = to;
    return this.g.kit.tween(ms, k => leaf.artEl.setAttribute('transform', `skewY(${((1 - (from + (to - from) * k)) * -9).toFixed(2)}) scale(${(from + (to - from) * k).toFixed(3)} 1)`), 'inOut');
  }
}
