// Prickly Hug: a cactus loves a balloon. Every hug tears a few shapes out of him, the child puts
// them back, and in the end builds the cactus a coat that makes the hug work.
import { coatDefs } from './art-coat.js';
import { shapeDefs } from './art-shapes.js';
import { Bubble } from './bubble.js';
import { buildCoat, stopHim } from './coat.js';
import { bringPimOver, lanterns, quietHug } from './finale.js';
import { flight } from './flight.js';
import { firstPause, holdBack, leap, tearOut } from './hug.js';
import { LINES } from './lines.js';
import { patch } from './patch.js';
import { Pim } from './pim.js';
import { planStory } from './plan.js';
import { Sky } from './sky.js';
import { createSounds } from './sounds.js';

const ROUNDS = 4;
const BUD_SIZES = [0.6, 0.8, 1, 1.2];

export default async function start(kit) {
  const game = createGame(kit);
  const { bubble, pim } = game;
  const plan = planStory(kit);
  kit.onLayout(() => {
    game.sky.place();
    bubble.place();
    pim.place();
    game.alsoPlace?.();
  });
  kit.nextMove(() => game.next());

  // Round 1: one round hole.
  kit.progress(0, ROUNDS);
  await opening();
  await patch(game, { anywhere: true });
  await finishRound(1, LINES.mended);
  await firstPause(game);
  await hugAndFly(1);

  // Round 2: three shapes to choose from.
  kit.instruction(LINES.three);
  let last = await patch(game);
  await finishRound(2, LINES.names[last.slots[0].shape]);
  await holdBack(game, plan.gag, LINES.dont);
  await hugAndFly(2);

  // Round 3: two shapes make one picture.
  kit.instruction(LINES.pictures);
  last = await patch(game);
  await finishRound(3, LINES.finished[last.picture]);
  await holdBack(game, 'phew', LINES.shout);
  await hugAndFly(3);

  // Round 4: a heart, and then the coat.
  kit.instruction(LINES.heart);
  await patch(game);
  await stopHim(game);
  await buildCoat(game);
  await kit.cheer(LINES.coatDone);
  await bringPimOver(game);
  await quietHug(game, plan.flower);
  await lanterns(game);
  kit.progress(ROUNDS, ROUNDS);
  kit.win();

  // The story starts in the middle of a hug, and it goes wrong before the child's eyes.
  async function opening() {
    pim.grow(BUD_SIZES[0]);
    pim.mover.at = 'hug';
    pim.place();
    pim.mood.set('bliss');
    bubble.mood.set('full');
    await kit.wait(450);
    kit.instruction(LINES.start);
    await tearOut(game, plan.holes[0], plan.hooks(1));
    pim.mood.set('oh');
    kit.sfx('giggle', { pitch: 1, vol: 0.7 });
    bubble.mood.set('laughing');
    game.sounds.raspberry({ hz: 210, to: 70, flutter: 24, ms: 850, vol: 0.26 });
    pim.mover.go('home', 450, { height: 130, ease: 'linear' }).then(() => pim.land(0.5));
    await kit.tween(620, k => bubble.setAir(1 - k), 'inOut');
  }

  async function finishRound(number, name) {
    // A breath of silence now that the hissing has stopped, but nobody waits long for the very first joke.
    if (number > 1) await kit.wait(400);
    kit.progress(number, ROUNDS);
    bubble.parkPatches();
    pim.mood.set('joy');
    pim.springs.bounce.kick(6);
    await kit.cheer(name);
  }

  // number: how many rounds are done, which also says how late in the evening it is.
  async function hugAndFly(number) {
    await leap(game);
    const holes = plan.holes[number];
    await tearOut(game, holes, plan.hooks(holes.flatMap(h => h.parts).length));
    pim.grow(BUD_SIZES[number]);
    await flight(game, { ...plan.flights[number - 1], find: plan.finds[number - 1], leg: number, ms: number === 3 ? 4400 : 3600 });
  }
}

function createGame(kit) {
  kit.stage.defs(shapeDefs(kit) + coatDefs());
  const sounds = createSounds(kit);
  const sky = new Sky(kit);
  const bubble = new Bubble(kit, sounds);
  const pim = new Pim(kit, sounds);
  const game = {
    kit, sounds, sky, bubble, pim,
    pieces: [],
    next: () => null, // what the child should do right now, set by whoever runs the current scene
    alsoPlace: null, // extra things to put in place when the screen turns
    everPoked: false,
    // Watching is not hesitating: after a show the child gets the full time before the hint hand comes.
    restartHintClock: () => kit.thaw(),
    // For a turn that ends without a touch, so the hint hand may still be at work: asked for a hint
    // when there is nothing to do, the kit only takes the hand away.
    endTurn() {
      game.next = () => null;
      kit.showHint();
    },
  };
  return game;
}
