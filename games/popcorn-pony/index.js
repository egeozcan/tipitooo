// Popcorn Pony: one kernel, one pop, one bale. Five chicks who long for snow sit on the hay stack,
// and Dumpling can only reach them with the right number of kernels in his tummy.
import { createFarm } from './farm.js';
import { playFinale } from './finale.js';
import { createRounds } from './rounds.js';
import { createSledge } from './sledge.js';

const PARTS = 5; // four rounds and the finale

export default async function start(kit) {
  const plays = kit.load('plays', 0);
  const farm = createFarm(kit);
  const { talk } = farm;
  farm.sledge = createSledge(kit, farm);
  const rounds = createRounds(kit, farm, plays);
  kit.nextMove(rounds.nextMove);

  const { one, two, three, four } = rounds.story;
  for (const [i, round] of [one, two, three, four].entries()) {
    kit.progress(i, PARTS);
    const praise = await round();
    await talk.quiet(); // the last answer first, then the praise
    talk.cheer(praise); // the next chick is already climbing meanwhile
  }
  kit.progress(4, PARTS);

  await playFinale(kit, farm, plays, rounds.sledgeRide());
  kit.progress(PARTS, PARTS);
  kit.save('plays', plays + 1);
  kit.win();
}
