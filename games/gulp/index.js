// Gulp! What goes into the glass first happens to Bernard first.
import { createTown } from './town.js';
import { createPranks } from './pranks.js';
import { makePlan } from './plan.js';
import { playRound } from './street.js';
import { playFinale } from './finale.js';
import { LINES } from './lines.js';
import { until } from './motion.js';

const ROUNDS = 4;
const PRAISE_MS = 1900;

export default async function start(kit) {
  const town = createTown(kit);
  town.pranks = createPranks(town);
  town.plan = makePlan(kit);
  Object.assign(town, { delivered: 0, met: new Set(), played: new Set() });
  kit.nextMove(town.nextMove);

  town.plan.shelf.forEach(name => town.shelf.add(name));
  for (let round = 0; round < ROUNDS; round++) {
    kit.progress(round, ROUNDS + 1);
    await playRound(town, round);
    await praise(town, LINES.cheers[round]);
  }
  kit.save('plays', kit.load('plays', 0) + 1);

  kit.progress(ROUNDS, ROUNDS + 1);
  await playFinale(town);
  kit.progress(ROUNDS + 1, ROUNDS + 1);
  kit.win();
}

// The next street already rolls in while everybody is still cheering.
async function praise(town, line) {
  const { kit } = town;
  kit.cheer(line);
  town.praised = kit.wait(PRAISE_MS);
  await kit.wait(400);
  await until(kit, () => town.stops.every(s => !s.busy));
}
