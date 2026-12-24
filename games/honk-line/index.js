// Honk Line. The child steers Gerda; the line behind her does the rest.
import { createAir } from './air.js';
import { bigBreath, closeTheRing, sayPunchline, theAnswer, theHonk } from './concert.js';
import { cheeky } from './cheeky.js';
import { createCloud } from './cloud.js';
import { drifters } from './drifters.js';
import { createFlock } from './flock.js';
import { createFormations } from './formations.js';
import { createGerda } from './gerda.js';
import { createHand, createWill } from './hand.js';
import { lapOfHonour } from './lap.js';
import { createPlaces } from './layout.js';
import { createMaureen } from './maureen.js';
import { opening } from './opening.js';
import { clamp, distance } from './rig.js';
import { STEP, wind } from './rope.js';
import { createScenery } from './scenery.js';
import { createSounds } from './sounds.js';
import { surround } from './surround.js';
import { swish } from './swish.js';
import { createTricks } from './tricks.js';
import { createVoice, LINES } from './voice.js';
import { whirl } from './whirl.js';

const DOTS = 5;
const STEPS_PER_FRAME = 25;
// Who plays the chase of round 2 and the rescue of round 3. The first pair is random, then they take turns.
const PAIRS = [['sock', 'kite'], ['pants', 'fish'], ['sock', 'fish'], ['pants', 'kite']];

export default async function start(kit) {
  const sky = createSky(kit);
  const { voice, cloud, tricks, hand } = sky;
  const [chased, rescued] = PAIRS[(sky.plays + sky.firstPair) % PAIRS.length];

  const begin = round => {
    sky.round = round;
    kit.progress(round, DOTS);
    if (round) cloud.grow(sky.CLOUD_SIZES[round]);
  };

  begin(0);
  await opening(sky);
  tellAboutTheCloud(sky);
  await drifters(sky);
  begin(1);
  await cheeky(sky, chased);
  begin(2);
  await swish(sky, rescued);
  begin(3);
  await whirl(sky);
  begin(4);
  await surround(sky);
  sky.answer = pickAnswer(sky, [chased, rescued]);
  await closeTheRing(sky);
  await bigBreath(sky);
  const tidyUp = await theHonk(sky);
  await theAnswer(sky);
  tidyUp();

  kit.progress(DOTS, DOTS);
  kit.save('plays', sky.plays + 1);
  hand.limit(null);
  sayPunchline(sky).then(() => voice.task(LINES.lap));
  await lapOfHonour(sky);
  tricks.whipQuietUntil = Infinity;
  kit.win();
}

// Everything that is alive during the whole game, and the one loop that moves it.
function createSky(kit) {
  const places = createPlaces(kit);
  const plays = kit.load('plays', 0);
  let firstPair = kit.load('pair', -1);
  if (firstPair < 0) {
    firstPair = kit.int(0, PAIRS.length - 1);
    kit.save('pair', firstPair);
  }
  const layer = (name, on = 'main') => kit.stage.add('', { layer: on, x: 0, y: 0 });
  const layers = { scenery: layer('scenery', 'back'), rings: layer('rings', 'back'), back: layer('back', 'back'), string: layer('string'), members: layer('members'), gerda: layer('gerda'), air: layer('air') };

  const sky = {
    kit, places, layers, plays, firstPair,
    REACH: 150, // whatever Gerda wants is hers from this close
    CLOUD_SIZES: [0.62, 0.74, 0.86, 1, 1.35],
    now: 0,
    dt: 16,
    round: 0,
    startedAt: 0,
    answer: null,
    nextMove: null,
    windAt: p => wind(p, places.at),
    until: condition => new Promise(resolve => {
      const stop = kit.frame(() => {
        if (!condition()) return;
        stop();
        resolve();
      });
    }),
  };
  const now = () => sky.now;
  sky.sounds = createSounds(kit, now);
  sky.voice = createVoice(kit, now);
  sky.air = createAir(sky, layers.air);
  sky.hand = createHand(kit, places, 'front');
  sky.will = createWill(sky.hand);
  sky.gerda = createGerda(sky, layers.gerda);
  sky.flock = createFlock(sky, layers);
  sky.scenery = createScenery(sky, layers.scenery);
  sky.cloud = createCloud(sky, layers.back);
  sky.maureen = createMaureen(sky, layers.scenery);
  sky.tricks = createTricks(sky);
  sky.formations = createFormations(sky);

  // Is some member near enough, and is the child really playing?
  sky.lineNear = (p, reach) => sky.will.fresh && sky.flock.members.some(m => distance(m, p) < reach) && sky.will.spend();
  sky.catches = p => distance(sky.gerda, p) < sky.REACH || sky.lineNear(p, 85);

  for (const s of [...sky.scenery.spots, ...sky.cloud.spots]) sky.tricks.spots.add(s);
  sky.tricks.spots.add({
    at: () => (sky.maureen.onHill ? sky.maureen : { x: -9999, y: 0 }),
    poke: () => pokeMaureen(sky),
  });

  places.onTurn(map => {
    sky.gerda.settle(map);
    sky.flock.rope.settle(map);
    sky.maureen.moveWhenTurned();
  });
  sky.hand.onTouch(sky.sounds.startWind);
  runLoop(sky);
  kit.nextMove(() => sky.nextMove?.() || null);
  return sky;
}

function runLoop(sky) {
  const { kit, gerda, flock, tricks, scenery, cloud, maureen, sounds } = sky;
  let left = 0;
  let steps = 0;
  kit.frame((dt, t) => {
    sky.startedAt ||= t;
    sky.now = t;
    sky.dt = dt;
    left = Math.min(left + dt / 1000, STEPS_PER_FRAME * STEP);
    while (left >= STEP) {
      left -= STEP;
      gerda.step(STEP);
      flock.step(t - left * 1000);
      tricks.watchTail();
      if (++steps % 3 === 0) tricks.watchHeading(t - left * 1000);
    }
    tricks.frame(t);
    scenery.draw(dt, t);
    if (!cloud.gone) cloud.update(dt, t);
    if (maureen.onHill) {
      maureen.idle(dt);
      maureen.draw(dt, t);
    }
    gerda.draw(dt, t);
    flock.draw(dt, t);
    sounds.rush(clamp(gerda.speed / 1100, 0, 1));
  });
}

// "Moo?" says the goose on the hill, and studies the clouds.
function pokeMaureen({ kit, maureen, sounds, air }) {
  maureen.actInnocent();
  maureen.sprite.squash();
  sounds.touch(() => sounds.moo(1.25, 0, 0.4));
  air.show(maureen.beak, { width: 70, spikes: 0, ms: 600 });
  kit.after(80, () => maureen.sprite.wiggle());
}

// Once per round, when her own wings have just blown it away.
function tellAboutTheCloud(sky) {
  const { cloud, voice, sounds, kit } = sky;
  let toldIn = -1;
  cloud.onBlown = () => {
    if (toldIn === sky.round || voice.talking || sounds.quiet) return;
    toldIn = sky.round;
    kit.after(500, () => { if (!voice.talking && !sounds.quiet) voice.say(LINES.far); });
  };
}

// From the second play on, the tiny goose answers with something it has picked up on the line.
function pickAnswer({ kit, plays }, names) {
  if (!plays) return null;
  const last = kit.load('answer', null);
  const answer = names.find(n => n !== last) || names[0];
  kit.save('answer', answer);
  return answer;
}
