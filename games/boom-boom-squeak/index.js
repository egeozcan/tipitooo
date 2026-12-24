// Hugo the rhino sleepwalks down a rainy street, and the child lays things under his feet:
// boom, boom, squeak.
import { createGame } from './game.js';
import { catapult, lastStep } from './home.js';
import { join, mouseJoins } from './joining.js';
import { lightsOut, snoring } from './lights-out.js';
import { LINES } from './lines.js';
import { parade } from './parade.js';
import { dealThings, inventing, roundOne, roundThree, roundTwo } from './rounds.js';

const TOTAL = 5;

export default async function start(kit) {
  const g = createGame(kit);
  g.deal = dealThings(kit, g.visits);
  g.freeLaid = 0;
  setTheStreet(g);
  kit.nextMove(() => g.move());
  kit.onLayout(() => {
    g.world.layout();
    g.kerb.layout();
    g.bed?.layout();
  });

  const cheers = kit.shuffle(LINES.cheers);
  const neighbours = whoComes(kit);

  g.help.explain(LINES.start);
  await roundOne(g);
  kit.progress(1, TOTAL);
  await join(g, neighbours[0], 6, cheers[0]);

  await roundTwo(g);
  kit.progress(2, TOTAL);
  await join(g, neighbours[1], 15, cheers[1]);

  await roundThree(g);
  kit.progress(3, TOTAL);
  await mouseJoins(g, 24, cheers[2]);

  g.mine = await inventing(g);
  kit.progress(4, TOTAL);
  await parade(g, neighbours.slice(2));
  const step = await lastStep(g);
  await catapult(g, step);
  await snoring(g);
  kit.progress(5, TOTAL);
  await lightsOut(g, ending(g));
  kit.win();
}

// Whoever came last this time comes first next time.
function whoComes(kit) {
  const everybody = ['giraffe', 'crocodile', 'sheep', 'penguin'];
  const first = kit.load('pair', null);
  const order = first ? [...first, ...kit.shuffle(everybody.filter(k => !first.includes(k)))] : kit.shuffle(everybody);
  kit.save('pair', order.slice(2));
  return order;
}

// The first visit ends with the teddy's wink; after that nobody knows.
const ending = ({ kit, visits }) => (visits ? kit.pick(['wink', 'cat', 'snore']) : 'wink');

// Hugo is already in mid-hop from his doormat when the curtain goes up.
function setTheStreet(g) {
  const { path, world, deal } = g;
  const [x, y] = deal.one;
  path.mat(0, null);
  path.open(1, [x, y, x, y, x, y], [3, 4, 5], 2);
  path.mat(7, 500);
  g.hugo = g.addWalker('hugo', 0);
  world.tidy(0);
  world.openDoor(0, 1);
}
