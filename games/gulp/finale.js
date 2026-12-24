// The last act. One more parcel, one giant glass of everything, and a jump he does not come down from.
import { Neighbour } from './neighbour.js';
import { Puppet } from './puppet.js';
import { Glass } from './glass.js';
import { AnythingGoes } from './recipe.js';
import { rowHouse, windowArt, lastParcelArt } from './finale-art.js';
import { snackColor } from './snack-art.js';
import { flight } from './flight.js';
import { LINES } from './lines.js';
import { lerp, until } from './motion.js';
import { OFFSTAGE } from './shapes.js';

const EVERYONE = ['cat', 'mouse', 'frog', 'badger', 'hippo'];
const LAYERS = 5;
const FASTER = [900, 750, 650, 550, 450];

// A neighbour at a window. Takes snacks like a doorstep does.
class Window {
  constructor(town, kind, index) {
    Object.assign(this, { town, kind, index, slide: 0, busy: false, up: 0 });
    this.sprite = town.kit.stage.add(windowArt(town.kit, kind), { layer: 'back', x: OFFSTAGE });
    this.main = new Neighbour(town.kit, kind, this.sprite.find('.n-figure'));
    this.main.scale *= kind === 'mouse' ? 1.75 : kind === 'hippo' ? 0.86 : 0.92;
    this.people = [this.main];
    town.kit.tap(this.sprite, () => { town.pokedFace(this, this.main); }, { hit: 80 });
    this.off = town.kit.frame((dt, t) => this.step(dt, t));
  }

  spot() {
    const { windows, windowY } = this.town.layout.finale;
    return { x: windows[this.index] + this.slide, y: windowY, scale: this.town.kit.pos(1, 0.86) };
  }

  headOf() { return this.spot(); }
  faces(r) { return [{ ...this.spot(), r: Math.min(r, 92), kind: 'face', stop: this, person: this.main }]; }
  landed() {}

  step(dt, t) {
    this.sprite.set(this.spot());
    if (!this.main.acting) this.main.pose.y = (1 - this.up) * 150;
    this.main.step(dt, t);
  }

  remove() {
    this.off();
    this.sprite.remove();
  }
}

export async function playFinale(town) {
  await arriveAtRow(town);
  await lastParcel(town);
  await fillGiant(town);
  await bigGulp(town);
  await theJump(town);
  await flight(town);
}

// --- one long house with everybody in it ---
async function arriveAtRow(town) {
  const { kit, layout, bernard, scenery, glass } = town;
  const old = town.stops, oldK = layout.k;
  town.finale = true;
  town.asking = false;
  town.recipe = new AnythingGoes(0);
  const house = kit.stage.add('', { layer: 'back', x: OFFSTAGE });
  house.el.setAttribute('pointer-events', 'none');
  let slide = 1400;
  kit.onLayout(() => {
    const { windows, windowY } = layout.finale;
    house.art(rowHouse(kit, windows[4] - windows[0] + kit.pos(210, 170), layout.ground - windowY));
  });
  town.stops = EVERYONE.map((kind, i) => new Window(town, kind, i));
  town.hands = [];
  town.stops.forEach(s => { s.slide = slide; });
  const follow = kit.frame(() => {
    house.set({ x: (layout.finale.windows[0] + layout.finale.windows[4]) / 2 + slide, y: layout.finale.windowY });
    town.stops.forEach(s => { s.slide = slide; });
  });
  town.row = { house, follow };
  let k = 0;
  bernard.k = () => lerp(oldK, layout.finale.k, k);
  if (bernard.effect) await bernard.ping(420);
  glass.grow(0, 400);
  town.pigeons.leanIn(0.5, 900);
  bernard.walkTo(() => layout.finale.x, 800);
  await kit.tween(800, q => {
    k = q;
    slide = 1400 * (1 - q);
    old.forEach(s => { s.slide = -1400 * q; });
    scenery.slide(q);
  }, 'inOut');
  scenery.slide(0);
  old.forEach(s => s.remove());
}

// --- the last parcel ---
async function lastParcel(town) {
  const { kit, bernard: b, talk } = town;
  town.running = true;
  await until(kit, () => b.activity === 'idle');
  const parcel = await shakeItOut(town);
  talk.task(LINES.lastParcel);
  lookAround(town);
  await opened(town, parcel);
  await putGogglesOn(town, parcel);
  town.hail = true;
  town.stops.forEach((w, i) => kit.after(i * 110, () => {
    kit.sfx('pop', { pitch: 0.9 + i * 0.12, vol: 0.6 });
    kit.tween(320, k => { w.up = k; }, 'back');
  }));
  await kit.wait(1100);
}

// The bag hangs flat. He turns it upside down and shakes it, and there is one more in there.
async function shakeItOut(town) {
  const { kit, layout, bernard: b } = town;
  b.mood('oh');
  await b.to({ bagUp: 0.42, wingL: 120, wingR: 60, turn: -0.5 }, 260, 'back');
  for (let i = 0; i < 2; i++) {
    kit.sfx('rustle', { vol: 0.7 });
    await b.to({ bagUp: 0.56 }, 90);
    await b.to({ bagUp: 0.4 }, 90);
  }
  const parcel = kit.stage.add(lastParcelArt(kit), { layer: 'main', x: OFFSTAGE });
  const fall = new Puppet(kit, { k: 0, size: 0.4 });
  parcel.settle = kit.frame(() => {
    const { parcel: [x, y] } = layout.finale, from = b.spot(-20, -120), { k, size } = fall.pose;
    parcel.set({ x: lerp(from.x, x, k), y: lerp(from.y, y, k) - Math.sin(Math.PI * Math.min(1, k)) * 90, scale: size });
  });
  fall.to({ size: 1 }, 480);
  await fall.to({ k: 1 }, 520, 'inOut');
  kit.sfx('thud', { pitch: 1.8, vol: 0.7 });
  parcel.squash();
  b.to({ bagUp: 0, wingL: 12, wingR: 12 }, 200);
  return parcel;
}

// Hops on the spot until somebody touches it, or until it cannot wait any longer.
async function opened(town, parcel) {
  const { kit } = town;
  const hopping = kit.every(1300, () => {
    parcel.squash();
    kit.sfx('tap', { pitch: 0.7, vol: 0.4 });
  });
  town.move = () => ({ tap: parcel });
  await new Promise(resolve => {
    kit.tap(parcel, resolve, { hit: 85 });
    kit.after(5200, resolve);
  });
  hopping();
  town.move = () => null;
}

// Thwip.
async function putGogglesOn({ kit, bernard: b, sounds }, parcel) {
  kit.sfx('pluck');
  kit.sfx('sparkle');
  kit.sparkle(parcel.x, parcel.y, { n: 16 });
  await parcel.pop();
  parcel.settle();
  const from = { x: parcel.x, y: parcel.y };
  parcel.art(`<g transform="translate(0 44)">${b.sprite.find('.b-goggles').outerHTML}</g>`);
  await kit.tween(420, k => {
    const to = b.spot(0, -44);
    parcel.set({ x: lerp(from.x, to.x, k), y: lerp(from.y, to.y, k) - Math.sin(Math.PI * k) * 170, rot: k * 360, scale: b.k() * (1.5 - 0.5 * k) });
  }, 'inOut');
  parcel.remove();
  b.putGogglesOn();
  kit.sfx('click', { vol: 1.5 });
  sounds.twang();
  b.mood('wide');
  b.wobble('lean', 9, 420, 2);
  b.squish(0.16);
  b.honk();
}

// Another penguin? Behind him, perhaps. Oh. Him.
async function lookAround({ kit, bernard: b }) {
  b.mood('hopeful');
  await b.to({ turn: -1, lookX: -1, lean: -5 }, 220);
  await kit.wait(420);
  await b.to({ turn: 1, lookX: 1, lean: 5 }, 260);
  await kit.wait(300);
  b.mood('oh');
  b.to({ turn: 0, lookX: 0, lean: 0 }, 160);
  await kit.wait(200);
  b.to({ wingL: -34 }, 160);
  b.squish(0.08);
  b.honk(0.25);
}

// --- everything in one glass ---
async function fillGiant(town) {
  const { kit, talk, bernard } = town;
  bernard.to({ wingL: 12 }, 200);
  town.recipe = new AnythingGoes(LAYERS);
  town.reach = { glass: 175, bernard: 130, face: 92 };
  town.order = [];
  town.onLanded = band => gasp(town, band);
  town.running = false;
  talk.task(LINES.fill);
  await pushIn(town);
  town.move = null; // the shelf and the recipe know what to do next
  town.hands = town.stops;
  town.hail = false;
  await until(kit, () => town.recipe.full);
  town.onLanded = null;
  town.hands = [];
  town.running = true;
}

// All five neighbours heave, somewhere behind the edge of the picture.
async function pushIn(town) {
  const { kit, layout } = town;
  let away = 1;
  const giant = new Glass(kit, () => ({ x: layout.giant.x - away * 520, y: layout.giant.y }), { count: LAYERS, width: 230, band: 96 });
  town.glass.sprite.remove();
  town.glass.straw.remove();
  town.glass = giant;
  // Snacks stay in front of the glass, so nothing is ever carried behind it.
  town.shelf.snacks.forEach(s => s.sprite.front());
  kit.tap(giant.sprite, pt => { if (!town.touched(pt)) town.playRecipe(); });
  kit.sfx('slide', { pitch: 0.4, vol: 0.5 });
  [0, 220, 440, 660].forEach(ms => kit.after(ms, () => kit.sfx('hum', { pitch: 0.7, vol: 0.4 })));
  await kit.tween(800, k => { away = 1 - k; }, 'back');
  giant.squeeze = 1;
}

// "Ooh", one step higher for every layer.
function gasp({ kit, order, sounds, stops, bernard }, band) {
  order.push(band.snack);
  sounds.ooh(order.length - 1);
  bernard.mood('wide');
  bernard.squish(0.09);
  stops.forEach(({ main }, i) => kit.after(i * 40, () => {
    if (main.acting) return;
    main.act(async () => {
      main.mood({ big: true }, 'oh');
      await main.to({ hy: -12, lx: main.neutral.lx, ly: 10 }, 130, 'back');
      await kit.wait(260);
    });
  }));
}

// Five gulps, faster and faster. Nothing wears off this time.
async function bigGulp(town) {
  const { kit, glass, recipe, bernard: b, sounds } = town;
  town.move = () => null;
  town.hail = false;
  await kit.wait(350);
  glass.straw.target = () => b.spot(0, -18);
  kit.tween(300, k => { glass.straw.out = k; }, 'back');
  b.mood('wide');
  await kit.wait(260);
  const counts = { carrot: 0, blueberry: 0, jelly: 0, cream: 0 };
  town.counts = counts;
  for (const [i, band] of recipe.bands.entries()) {
    const ms = FASTER[i];
    sounds.slurp(ms * 0.6);
    sounds.motif(band.snack, 0.6);
    glass.drain(band.layer, ms * 0.5);
    glass.quiver(ms);
    glass.straw.blobEl.firstChild.setAttribute('fill', snackColor(kit, band.snack));
    glass.straw.blob = 0;
    await kit.tween(ms * 0.55, k => { glass.straw.blob = k; }, 'inOut');
    glass.straw.blob = null;
    b.to({ puff: 1 }, ms * 0.12);
    await kit.wait(ms * 0.15);
    b.swallow(band.snack);
    counts[band.snack]++;
    ADDS_UP[band.snack](town, counts);
    await kit.wait(ms * 0.3);
  }
  glass.straw.rollUp();
  await kit.wait(200);
}

const ADDS_UP = {
  // This time it is the wings.
  carrot({ kit, bernard: b }, n) {
    kit.sfx('boing', { pitch: 0.8 + n.carrot * 0.2 });
    b.to({ wingLen: 1 + n.carrot * 0.55, wingL: 60, wingR: 60 }, 260, 'back').then(() => b.to({ wingL: 26, wingR: 26 }, 300, 'back'));
  },
  blueberry({ sounds, bernard: b }, n) {
    sounds.buzz();
    b.to({ size: 0.86 ** n.blueberry, buzz: Math.min(1, 0.3 + n.blueberry * 0.25) }, 260, 'back');
  },
  jelly({ kit, bernard: b }, n) {
    kit.sfx('boing', { pitch: 1.2 + n.jelly * 0.15 });
    b.squish(0.22 + n.jelly * 0.04, 700);
    b.wobble('lean', 7, 700, 3);
  },
  cream({ kit, bernard: b }, n) {
    const p = b.spot(0, 100);
    kit.puff(p.x - 30, p.y, { n: 7 });
    kit.puff(p.x + 30, p.y, { n: 7 });
    b.to({ lift: 8 + n.cream * 5 }, 300, 'back');
  },
};

// --- the jump that every jump before was practice for ---
async function theJump(town) {
  const { kit, bernard: b, talk, scenery, sounds, pigeons } = town;
  b.mood('hopeful');
  await b.to({ sqx: 1.12, sqy: 0.84 }, 200);
  const wriggle = kit.frame((dt, t) => { if (!b.owner.lean) b.pose.lean = Math.sin(t / 75) * 5; });
  talk.task(LINES.poke);
  let go;
  const gone = new Promise(resolve => { go = resolve; });
  town.move = () => ({ tap: b.sprite });
  town.onTouch = pt => {
    if (!kit.near(pt, b.middle(), 200)) return false;
    go();
    return true;
  };
  kit.after(6500, go);
  await gone;
  wriggle();
  town.move = () => null;
  town.onTouch = null;

  b.set({ lean: 0 });
  b.activity = 'jump';
  pigeons.leanIn(1, 5000);
  b.honk();
  b.to({ lookY: -1, stride: 1, turn: 0.4, sqx: 1, sqy: 1 }, 80);
  await kit.tween(330, (_, k) => { b.pose.phase = k * Math.PI * 3; }, 'linear');
  b.set({ phase: 0, stride: 0, turn: 0 });
  await b.to({ sqx: 1.2, sqy: 0.74, wingL: -8, wingR: -8 }, 120);
  kit.sfx('whoosh', { vol: 0.5 });
  b.flap(330, 85);
  b.to({ buzz: 0 }, 300);
  await b.to({ lift: 130, sqx: 1, sqy: 1 }, 220);

  await silence(town);

  sounds.motif('cream');
  kit.sfx('whoosh', { pitch: 0.7, vol: 1.5 });
  kit.sfx('whoosh', { pitch: 1.1, vol: 1 });
  scenery.duskTo(1, 1200);
}

// Not a sound, for 2.2 seconds. A touch is answered, very quietly.
async function silence(town) {
  const { kit, bernard: b, talk } = town;
  town.shelf.close();
  await talk.hush(async () => {
    town.still = true;
    b.sounds = { ...b.sounds, honk() {} };
    town.onTouch = () => {
      kit.sfx('squeak', { vol: 0.12 });
      b.wobble('dx', 5, 260, 3);
      if (b.face === 'oh') return true;
      b.wobble('nod', 3, 260, 3);
      return true;
    };
    const hover = kit.frame((dt, t) => { b.pose.lift = 130 + Math.sin(t / 240) * 4; });
    b.mood('wide');
    await b.to({ lookY: 1, nod: 5 }, 120);
    await kit.wait(330);
    b.mood('oh');
    await b.to({ lookY: 0, nod: 0 }, 100);
    await kit.wait(420);
    b.mood('shut');
    b.to({ sqx: 0.92, sqy: 0.95, wingL: 24, wingR: 24 }, 120);
    await kit.wait(780);
    b.mood('one');
    b.to({ sqx: 1, sqy: 1 }, 200);
    await kit.wait(320);
    b.mood('oh');
    await kit.wait(230);
    // One careful flap.
    b.to({ wingL: 110, wingR: 110 }, 150);
    await kit.wait(160);
    await b.to({ wingL: 20, wingR: 20 }, 170, 'in');
    hover();
    town.still = false;
    town.onTouch = null;
  });
}
