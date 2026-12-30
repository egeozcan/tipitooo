// Squelch! A ticklish puddle holds on to every boot that steps in. Pull slowly and it lets go.
import { useKit } from './house.js';
import { LINES } from './lines.js';
import { createRounds } from './rounds.js';
import { createSigns } from './signs.js';
import { createWorld } from './world.js';
import { playFinale } from './finale.js';

export default async function start(kit) {
  useKit(kit);
  const plays = kit.load('plays', 0);
  const world = createWorld(kit);
  world.lines = LINES;
  createSigns(world);
  kit.nextMove(() => world.mode.next?.() ?? null);
  kit.progress(0, 5);

  // What is different from one play to the next.
  const cast = {
    order: plays % 2 ? ['hare', 'stork'] : ['stork', 'hare'],
    kind: plays % 3,
    things: kit.shuffle(['cup', 'bucket', 'umbrella', 'bell']).slice(0, 3),
  };
  world.scenery.evening(cast.kind);
  // under an umbrella the tall centipede would reach out of the picture
  if (cast.things[2] === 'umbrella') cast.things.reverse();
  const guests = await createRounds(world, cast).play();
  await playFinale(world, cast, guests);
  kit.save('plays', plays + 1);
  kit.win();
}
