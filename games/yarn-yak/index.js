// Yarn Yak: pull the wool off a dignified yak and string it from star to star, 1, 2, 3 and back to 1.
import { makeWorld } from './world.js';
import { makeMup } from './mup.js';
import { stringUp, COAT } from './round.js';
import { puffUp } from './show.js';
import { PANTS } from './mup-art.js';
import { playFinale } from './finale.js';

const CASTS = [
  ['duck', 'owl', 'frog'], // becomes a hat
  ['fox', 'mouse', 'monkey'], // ... a scarf
  ['bunnies', 'piglets', 'elephants'], // ... a pair of slippers
  ['cat', 'bear', 'dino'], // ... a blanket
];
const PERCH_SIZE = 0.25;
const STEPS = 5; // four creatures, and keeping Mup warm

export default async function start(kit) {
  const world = makeWorld(kit);
  const { lines } = world;
  const picks = choosePicks(kit);
  const colours = kit.shuffle(['tangerine', 'lagoon', 'berry', 'lime']);
  const mup = (world.mup = makeMup(world, { colour: colours[0], radius: COAT[0] }));

  kit.nextMove(() => world.move?.());
  world.tell(lines.start);

  for (let index = 0; index < 4; index++) {
    const spec = { index, kind: picks.cast[index], colour: colours[index], step: kit.pick([1, -1]) };
    world.colourNow = spec.colour;
    kit.progress(index, STEPS);
    if (index) {
      mup.changeCoat(spec.colour);
      world.tell([lines.next, lines.find, lines.big][index - 1], { queue: true }); // the last creature may still be being named
    }
    const hung = await stringUp(world, spec);
    if (index === 3) await playFinale(world, { spec, hung, pants: picks.pants, steps: STEPS });
    else perch(await puffUp(world, spec, hung), index);
  }
  kit.win();

  function perch(creature, index) {
    creature.settleAt(world.seat(index), PERCH_SIZE).then(() => world.cloudBump(index));
  }
}

// Nobody comes twice running.
function choosePicks(kit) {
  const before = kit.load('last', { cast: [], pants: '' });
  const other = (options, old) => kit.pick(options.filter(o => o !== old));
  const picks = { cast: CASTS.map((c, i) => other(c, before.cast[i])), pants: other(PANTS, before.pants) };
  kit.save('last', picks);
  return picks;
}
