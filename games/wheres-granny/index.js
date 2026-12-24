// Where's Granny? Tickle whatever looks suspicious until it bursts out laughing.
// Granny is never found, because Bramble is standing on her: the hill is Granny.
import { Finale } from './finale.js';
import { LINES } from './lines.js';
import { Rounds } from './rounds.js';
import { Search } from './search.js';
import { Swap } from './swap.js';
import { Waking } from './waking.js';
import { World } from './world.js';

const FIRST_VISIT = 0;
const GRANDPA_CHANCE = 0.4;

export default async function start(kit) {
  const visit = kit.load('visit', FIRST_VISIT);
  kit.save('visit', visit + 1);
  const swapped = visit === 2 || (visit > 2 && !kit.load('swapped', false) && kit.chance(GRANDPA_CHANCE));
  kit.save('swapped', swapped);
  const world = new World(kit, { visit, swapped });
  const search = new Search(world);
  const rounds = new Rounds(world, search);
  let part = rounds; // whoever knows what the child should do next
  kit.nextMove(() => part.move());

  const story = [
    () => rounds.hopelessHiders(),
    () => rounds.pretenders(),
    () => rounds.theOneWithToes(visit % 2 ? 'stick' : 'bear'),
  ];
  for (let round = 0; round < story.length; round++) {
    kit.progress(round, 4);
    if (round) await rounds.change(round);
    await story[round]();
    world.acts.searchHat();
    kit.after(900, () => world.wink());
    await kit.cheer(LINES.cheers[round]);
  }

  kit.progress(3, 4);
  await rounds.change(3);
  await rounds.whereCanGrannyBe();
  if (swapped) {
    const swap = (part = new Swap(world));
    await swap.trade();
  }
  const waking = (part = new Waking(world));
  await waking.tickleAwake(swapped ? 0.35 : 0);
  await waking.sitUp();

  const finale = (part = new Finale(world, waking));
  kit.progress(4, 4);
  await finale.bounceEverybody();
  await finale.theBigOne();
  await finale.hugThemAll();
  await finale.count();
  await finale.grannyCheats();
  await (swapped ? finale.logWalksOff() : finale.overTheShoulder());
  kit.win();
}
