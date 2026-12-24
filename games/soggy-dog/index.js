// Soggy Dog: whatever Waffle rolls in, he shakes out. Seeds, water, sunshine, and a garden grows.
import { createLayout } from './layout.js';
import { createFarm } from './farm.js';
import { createDog } from './dog.js';
import { createSpray } from './spray.js';
import { createGarden } from './garden.js';
import { createMeadow } from './meadow.js';
import { createGuests, createBees, GUEST_PLANT } from './guests.js';
import { createWim } from './wim.js';
import { createVoice, LINES } from './voice.js';
import { createPlay } from './play.js';
import { createCrown } from './crown.js';
import { playFinale } from './finale.js';
import { flowerArt } from './bits-art.js';

const ROUNDS = 4;
const STEPS = [['water'], ['seeds', 'water'], ['seeds', 'water', 'sun'], ['seeds', 'water', 'sun']];

export default async function start(kit) {
  const layout = createLayout(kit);
  const farm = createFarm(kit, layout);
  const dog = createDog(kit);
  const garden = createGarden(kit, layout, farm);
  const meadow = createMeadow(kit, layout, farm);
  const spray = createSpray(kit, dog);
  const guests = createGuests(kit, layout, farm, dog);
  const wim = createWim(kit, layout, farm);
  const crown = createCrown(kit, dog);
  const voice = createVoice(kit, { roaring: () => !!dog.shake?.roaring, stepLine });
  const bees = createBees(kit, layout, farm, dog);
  const world = { layout, farm, dog, garden, meadow, spray, guests, wim, crown, voice, bees };
  const play = (world.play = createPlay(kit, world));

  kit.frame((dt, t) => {
    play.step(dt);
    spray.step(dt);
    dog.update(dt, t);
    crown.step(dt, t);
    garden.step(dt, t);
    guests.step(dt);
    bees.step(dt);
    wim.step(dt, t);
    voice.update();
  });
  kit.onLayout(() => {
    [farm, garden, meadow, guests, bees, wim].forEach(part => part.place());
    dog.place(layout);
  });
  kit.nextMove(play.nextMove);

  const cast = chooseCast();
  play.flowers = cast.map(kind => GUEST_PLANT[kind]);
  opening();
  for (let round = 0; round < ROUNDS; round++) {
    kit.progress(round, ROUNDS);
    play.round = round;
    await (round < 3 ? growOne(round) : growMany());
  }
  await playFinale(kit, world);

  // Three of six guests, at least two of them new, never the same one first.
  function chooseCast() {
    const last = kit.load('last', []);
    const all = kit.shuffle(Object.keys(GUEST_PLANT));
    const fresh = all.filter(k => !last.includes(k)), seen = all.filter(k => last.includes(k));
    const picked = [...fresh, ...seen].slice(0, 3);
    if (picked[0] === last[0]) picked.reverse();
    kit.save('last', picked);
    const worn = kit.load('flower', null);
    if (worn) dog.rig.wear(flowerArt(kit, worn));
    return picked;
  }

  // Waffle bounds in, trips on his ear and beams.
  async function opening() {
    dog.bound(layout.home);
    await kit.wait(300);
    await voice.speak('step', LINES.start);
    await demo();
    if (play.round === 0 && play.need) voice.queue(LINES.arrives[cast[0]]);
  }
  // Only if nothing has been touched: one small dry shake, so the verb is seen.
  async function demo() {
    await kit.wait(300);
    if (dog.touched || play.round > 0 || dog.mode !== 'sit') return null;
    dog.shakeHere({ short: true });
    return new Promise(done => {
      const stop = kit.frame(() => { if (dog.shake && !dog.touched) return; stop(); done(); });
    });
  }

  // --- rounds 1 to 3: one plant, one guest ---
  async function growOne(round) {
    const kind = cast[round];
    garden.openSlot(round, GUEST_PLANT[kind], round === 0);
    const slot = garden.slots[round];
    const guest = guests.create(kind, slot);
    guests.arrive(guest);
    wim.arrive(round);
    for (const [i, load] of STEPS[round].entries()) {
      const landed = play.expect(load, STEPS[round].slice(i + 1));
      const signed = [['water'], ['seeds'], ['sun']][round].includes(load);
      await stageFree(round, load, slot);
      play.open({ sign: signed, line: i > 0 }); // the first step of a round is announced by its guest
      if (i === 0 && round > 0) voice.round(LINES.arrives[kind]);
      await landed;
      if (load === 'seeds') garden.seedsIn(slot);
      if (load === 'water') await garden.drink(slot);
      if (load === 'sun') await garden.warm(slot);
    }
    await play.clear();
    await garden.shootUp(slot, { onJerk: (i, tall) => guests.onJerk(guest, i, tall) });
    guests.rescue(guest);
    dog.thrill();
    crown.sprout(round, GUEST_PLANT[kind]);
    farm.green(round);
    farm.clearSky((round + 1) / 4);
    voice.speak('cheer', LINES.saved[kind]);
    if (round === 0) farm.openSack();
    await kit.wait(350);
  }

  // What has to happen before the child can go on with a step.
  async function stageFree(round, load, slot) {
    if (load === 'water' && round > 0) return play.clear();
    if (load === 'sun') {
      await play.clear();
      await garden.budUp(slot);
      if (farm.spots.sun.open) return null;
      await kit.wait(140);
      kit.sfx('sneeze', { pitch: 1.7 });
      slot.thing.react(520, k => ({ rot: Math.sin(k * Math.PI) * -26, sy: 1 - Math.sin(k * Math.PI * 2) * 0.14 }), 'settle');
      await kit.wait(330);
      await farm.liftCloud();
    }
    return round === 0 ? kit.wait(900) : null;
  }

  // --- round 4: five mounds, three bees, no hints ---
  async function growMany() {
    garden.openStrip(play.flowers);
    bees.arrive();
    wim.arrive(3);
    const { holes } = garden;
    let landed = play.expect('seeds', ['water', 'sun']);
    play.open({ line: false });
    voice.round(LINES.law);
    await landed;
    holes.forEach((h, i) => garden.seedsIn(h, i * 60));
    dog.leftovers.seeds = 8;
    dog.dressLoads();

    landed = play.expect('water', ['sun']);
    await play.clear();
    play.open();
    await landed;
    holes.slice(1).forEach(garden.drink);
    await garden.drink(holes[0]);
    dog.rig.dew = 6;

    const asleep = play.expect('sun'); // it never lands on the buds: he falls asleep with it in his fur
    await play.clear();
    await Promise.all(holes.map((h, i) => garden.budUp(h, i * 80)));
    play.open();
    await asleep;
  }

  function stepLine() {
    const { round, need, helping } = play;
    if (!need || !play.ready) return null;
    if (helping) return LINES.help[need];
    if (round === 0) return LINES.start;
    if (round === 1) return need === 'seeds' ? LINES.seeds : LINES.thirsty;
    if (round === 2) return { seeds: LINES.again, water: LINES.beaks, sun: LINES.sun }[need];
    return { seeds: LINES.bees, water: LINES.beaks, sun: LINES.buds }[need];
  }
}
