// One round: a street slides in, the child fills the glass, Bernard drinks it from the bottom up,
// and every layer is tried at its own door.
import { Stop } from './stop.js';
import { Sticker } from './stickers.js';
import { Parcel } from './parcel.js';
import { DELIVERIES } from './deliveries.js';
import { GAGS, SOUVENIRS } from './gags.js';
import { MIMES, TAKES } from './acts.js';
import { showJam } from './pranks.js';
import { snackColor } from './snack-art.js';
import { WORKS } from './recipe.js';
import { remember } from './plan.js';
import { LINES } from './lines.js';
import { lerp, until } from './motion.js';

const STREET = 1400;
const HALF_WAY = 420; // the new doors are in sight, so the stickers can come
const HANGS = [150, 500, 1000, 1700]; // each round he stays up a little longer
const LANDINGS = ['tummy', 'bag', 'cap', 'feet'];
const PATIENCE = 1300;
const ONE_BY_ONE = 1; // the round in which each door gets its own small glass

export async function playRound(town, round) {
  const { kit, plan, recipe, bernard, talk, pranks } = town;
  const doors = plan.doors[round];
  const single = round === ONE_BY_ONE;
  town.round = round;
  town.asking = round === 3 && !plan.first;
  town.askedAt = Infinity; // not yet
  town.helpUntil = 0;
  town.reach = round ? { glass: 170, bernard: 130, face: 110 } : { glass: 300, bernard: 200, face: 170 };
  recipe.start(doors, single ? 1 : doors.length);

  const arriving = arrive(town, doors, single ? 1 : doors.length);
  if (round) await kit.wait(HALF_WAY);
  if (round === 1) fillShelf(town);
  const stickersOn = putStickers(town, single ? 1 : doors.length);
  if (!round) sniffForSnacks(town);
  await arriving;
  const spoken = announce(town, round, doors);
  town.announcing = true;
  spoken.then(() => { town.announcing = false; });
  Promise.all([spoken, stickersOn]).then(() => { town.askedAt = town.now; });
  if (round === 2) pranks.start(plan.prank, spoken);

  bernard.hang = HANGS[round];
  town.chorus();
  const [first] = town.stops;
  let walk = bernard.dream(LANDINGS[round]).then(() => bernard.walkTo(() => first.standX()));
  for (const stop of town.stops) {
    if (stop.index) {
      walk = bernard.walkTo(() => stop.standX());
      if (single && !recipe.bands[0]) talk.task(LINES.next(stop.kind));
    }
    watchJam(town);
    await serve(town, stop, walk);
  }
}

// --- the street changes ---
async function arrive(town, doors, height) {
  const { kit, layout, bernard, scenery, glass } = town;
  const old = town.stops;
  const oldK = old.length ? layout.k : layout.streetOf(doors.length).k;
  layout.setCount(doors.length);
  town.stops = doors.map((door, i) => new Stop(town, door, i, doors.length));
  town.hands = town.stops;
  glass.grow(height);
  if (!old.length) return;

  let k = 0;
  town.stops.forEach(s => { s.slide = STREET; });
  bernard.k = () => lerp(oldK, layout.k, k);
  if (bernard.effect) await bernard.ping(420);
  bernard.walkTo(layout.entryX, 800);
  if (doors.length === 3) scenery.duskTo(1, 2600);
  await kit.tween(800, q => {
    k = q;
    old.forEach(s => { s.slide = -STREET * q; });
    town.stops.forEach(s => { s.slide = STREET * (1 - q); });
    scenery.slide(q);
  }, 'inOut');
  scenery.slide(0);
  bernard.k = () => layout.k;
  old.forEach(s => s.remove());
}

// From the second round on every snack is there, so only the door can tell which one to take.
function fillShelf({ kit, shelf, plan }) {
  const useful = WORKS[plan.doors[1][0]];
  const order = kit.shuffle(shelf.missing).sort((a, b) => useful.includes(b) - useful.includes(a));
  order.forEach((name, i) => kit.after(i * 400, () => {
    const snack = shelf.add(name);
    if (plan.first) kit.after(320, () => snack.trick(0.8));
  }));
}

async function announce({ talk, praised }, round, doors) {
  await praised;
  if (round === 0) return talk.task(LINES.first(doors[0]));
  if (round === 1) return talk.task(LINES.next(doors[0]));
  if (round === 2) return talk.task(LINES.order(...doors));
  return talk.task(LINES.plan);
}

// In the very first round the glass itself asks for something: every two seconds the straw has a sniff at the shelf.
function sniffForSnacks(town) {
  const { kit, recipe, shelf, sounds, glass } = town;
  const stop = kit.every(2000, () => {
    if (town.delivered) return stop();
    if (recipe.waiting < 0 || shelf.snacks.some(s => s.held)) return;
    glass.straw.dip();
    kit.after(230, sounds.sniff);
  });
}

async function putStickers(town, count) {
  for (let i = 0; i < count; i++) await putSticker(town, i);
}

async function putSticker(town, slot) {
  const { recipe, bernard, stickers } = town;
  const sticker = new Sticker(town, recipe.door(slot), slot, () => bernard.spot(-70, -70));
  stickers.push(sticker);
  await sticker.clickOn();
  recipe.open();
}

// --- one door ---
async function serve(town, stop, walk) {
  const { kit, recipe, bernard } = town;
  for (;;) {
    if (stop.index && recipe.full) await askForMore(town);
    const band = await bottomLayer(town);
    await drink(town, stop, walk, band);
    const scene = { town, kit, stop, b: bernard, sounds: town.sounds, parcel: new Parcel(town, town.plan.parcels[town.delivered]) };
    stop.busy = true;
    scene.parcel.takeOut();
    if (recipe.bands.includes(band)) {
      await deliver(scene, band.snack);
      town.running = false;
      return;
    }
    await collide(scene, band);
    town.running = false;
    walk = Promise.resolve();
  }
}

// Waits until the glass is full and he has both feet on the ground. Meanwhile the pigeon's layer may
// still fly out, by a poke or a right answer, and then the glass is not full after all. So the last
// look into it and the first sip belong together, with nothing in between.
async function bottomLayer(town) {
  const { kit, recipe, bernard, pranks } = town;
  for (;;) {
    await until(kit, () => recipe.full);
    town.running = true;
    bernard.strawComes();
    await until(kit, () => !recipe.full || bernard.activity !== 'jump');
    if (recipe.full) await pranks.beforeStraw();
    if (recipe.full) return recipe.drink();
    town.running = false;
  }
}

// Between two doors the next layer offers itself: any touch sends the straw off at once.
// If nobody says when, it goes by itself.
async function askForMore(town) {
  const { kit, glass, recipe, stickers } = town;
  town.thirsty = true;
  glass.jump(recipe.bands[0].layer, 34, 420);
  stickers[0]?.hop();
  glass.straw.beg();
  kit.sfx('bubble', { pitch: 1.3, vol: 0.5 });
  await Promise.race([kit.wait(PATIENCE), until(kit, () => !town.thirsty)]);
  town.thirsty = false;
}

// The straw finds him wherever he is. A mouthful, a gulp, and then the pause.
async function drink(town, stop, walk, band) {
  const { kit, recipe, glass, bernard, sounds, talk, pranks, beat } = town;
  const trotting = bernard.activity === 'trot';
  // A band that a wrong layer leaves behind takes a refill at once, but nobody asks for one until the joke is over.
  town.show = recipe.bands.includes(band) ? null : band;
  if (stop.kind === 'frog') beat.landIn(trotting ? 1100 : 1500);
  bernard.mood('wide');
  kit.after(150, () => {
    glass.quiver();
    glass.drain(band.layer, 420);
    sounds.slurp();
    sounds.motif(band.snack, 0.5);
  });
  await glass.straw.drink(snackColor(kit, band.snack), () => bernard.spot(0, -18), 650);
  pranks.strawOut();
  bernard.to({ puff: 1 }, 110);
  bernard.squish(0.06, 200);
  await kit.wait(120);
  glass.straw.rollUp();
  // Nobody ever talks over what comes next.
  if (talk.busy) {
    bernard.wobble('nod', 3, 1500, 14);
    await Promise.race([until(kit, () => !talk.busy), kit.wait(1500)]);
  }
  await bernard.swallow(band.snack);
  await walk;
  await until(kit, () => !town.jamShowing);
  const ms = trotting ? 400 : 600;
  if (stop.kind === 'frog') beat.landIn(ms);
  await talk.hush(() => bernard.pause(ms));
}

// --- it fits ---
async function deliver(scene, snack) {
  const { town, kit, stop, b } = scene;
  const { talk, recipe, glass, stickers } = town;
  await talk.hush(() => DELIVERIES[`${stop.kind}+${snack}`](scene));
  town.gifts[stop.kind] = scene.parcel.name;
  town.delivered++;
  b.to({ bag: 1 - town.delivered * 0.068 }, 300, 'back');

  stickers.shift().flyTo(() => stop.headOf(stop.main));
  recipe.serve();
  glass.layers.forEach(l => glass.slideTo(l, l.slot - 1));
  stickers.forEach(s => s.slideTo(s.slot - 1));
  if (recipe.doors.length > recipe.at && !recipe.bands.length) {
    recipe.coming = 1;
    putSticker(town, 0);
  }

  const reaction = TAKES[stop.kind](stop.main, stop, town).then(() => { stop.busy = false; });
  const last = recipe.at === recipe.doors.length;
  const back = stop.kind === 'badger' ? leaveJam(b, last) : b.ping();
  // Somebody he has met before can be happy behind his back, and the last one while Tipi cheers.
  const hurry = last || (recipe.doors.length === 3 && town.met.has(stop.kind) && stop.kind !== 'badger');
  town.met.add(stop.kind);
  await (hurry ? back : Promise.all([back, reaction]));
}

// He floats on and comes down on the dry side. At the last door he just stays up there.
async function leaveJam(b, last) {
  if (last) return;
  await b.to({ dx: 275 }, 420, 'inOut');
  await b.ping();
}

// --- it does not fit, and that is the best part ---
async function collide(scene, band) {
  const { town, kit, stop, b } = scene;
  const { talk, plan } = town;
  const gag = `${stop.kind}+${band.snack}`;
  const again = town.played.has(gag);
  town.played.add(gag);
  remember(kit, gag);
  scene.again = again;
  await talk.hush(async () => {
    await (again ? briskly(scene, 1.4, GAGS[gag]) : GAGS[gag](scene));
    b.wear(SOUVENIRS[gag]);
    scene.parcel.putBack();
    await b.ping(500, 0);
  });
  stop.people.forEach(p => p.release());
  stop.busy = false;
  stop.misses += band.byPigeon ? 0 : 1;
  const over = () => { if (town.show === band) town.show = null; };
  // The first time the neighbour shows what the trouble is, and then the child has time to think.
  if (band.byPigeon || stop.misses > 1) over();
  if (band.byPigeon) return;

  town.asking = false;
  kit.miss();
  const quip = { 'mouse+carrot': 'beard', 'mouse+cream': 'sorry', 'frog+cream': 'pants' }[gag];
  if (quip && !again) await talk.say(LINES[quip]);
  if (town.recipe.waiting === 0) talk.task(LINES.again(stop.kind));
  if (stop.misses === 1) MIMES[stop.kind](stop.main, stop, town).then(over);
  else showOff(town, stop);
}

// The same joke again, only quicker.
async function briskly(scene, speed, gag) {
  const { kit, b, stop } = scene;
  const quick = {
    ...kit,
    wait: ms => kit.wait(ms / speed),
    after: (ms, fn) => kit.after(ms / speed, fn),
    tween: (ms, fn, ease) => kit.tween(ms / speed, fn, ease),
  };
  const actors = [b, ...stop.people];
  actors.forEach(a => { a.kit = quick; });
  await gag({ ...scene, kit: quick });
  actors.forEach(a => { a.kit = kit; });
}

// After two misses the snack that would do shows what it can.
function showOff(town, stop) {
  const { kit, shelf, recipe } = town;
  stop.stopShowing?.();
  stop.stopShowing = kit.every(2500, () => {
    if (recipe.waiting !== 0 || recipe.door(0) !== stop.kind) return stop.stopShowing();
    const snack = shelf.find(WORKS[stop.kind].find(n => shelf.find(n)));
    if (snack && !snack.held) snack.trick(0.5);
  });
}

// The first time his turn comes, somebody tries to cross the badger's jam. If his band was filled
// before that, or Bernard is about to find out for himself, nobody needs the scene any more,
// and it must not give away the question of the last round.
function watchJam(town) {
  const { kit, recipe, plan, talk, pranks } = town;
  if (town.jamSeen || !recipe.doors.includes('badger') || town.watchingJam) return;
  if (plan.doors[0][0] === 'badger') {
    town.jamSeen = true;
    return;
  }
  const stop = town.stops.find(s => s.kind === 'badger');
  const over = () => recipe.at > stop.index;
  const due = () => recipe.waiting >= 0 && recipe.at + recipe.waiting === stop.index;
  town.watchingJam = true;
  town.jamDue = due;
  until(kit, () => over() || (due() && !town.announcing && !talk.busy && !pranks.busy())).then(async () => {
    town.watchingJam = false;
    town.jamDue = () => false;
    town.jamSeen = true;
    if (over() || stop.busy || town.show) return;
    town.jamShowing = true;
    await showJam(town, stop, town.round !== ONE_BY_ONE); // there Tipi has just said it
    town.jamShowing = false;
  });
}
