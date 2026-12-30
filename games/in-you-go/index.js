// In You Go!: cold dolls hop into bigger dolls, whoever sat there flies out, and the sky was a lid all along.
import { makeEnding } from './ending.js';
import { makeFinale } from './finale.js';
import { makeInput } from './input.js';
import { makeMoves } from './moves.js';
import { nextMove } from './next.js';
import { makePose } from './pose.js';
import { makeQuiet } from './quiet.js';
import { DOTS, makeRounds } from './rounds.js';
import { makeStreet } from './street.js';
import { makeTune } from './tune.js';
import { makeWorld } from './world.js';

export default async function start(kit) {
  const plays = kit.load('plays', 0);
  kit.save('plays', plays + 1);
  const world = makeWorld(kit, plays);
  world.pose = makePose(world);
  world.street = makeStreet(world);
  world.moves = makeMoves(world);
  world.input = makeInput(world);
  world.tune = makeTune(world);
  world.move = () => nextMove(world);
  kit.nextMove(() => world.move());
  // The same tap a finger would make, on the thing the hand points at.
  makeQuiet(world, () => {
    if (world.custom) return world.custom.nudge();
    if (world.phase === 'knock') return world.moves.knock();
    const who = world.dolls[world.feet?.who || world.next];
    if (world.rules) world.rules.tap(who); else world.moves.tryAlone(who);
  });
  kit.onLayout(() => {
    for (const d of world.roots()) {
      if (world.custom || d === world.held?.doll || d.flight || d.host || d.creeping) continue;
      const at = world.feet?.who === d.who ? world.layout.feet(world.layout.home(d.who).x) : world.layout.home(d.who);
      d.to({ x: at.x, y: at.y }, 300, 'inOut');
    }
  });

  await makeRounds(world).play();
  const ending = makeEnding(world);
  await ending.smallGuest();
  const flyer = await ending.light();
  await makeFinale(world, flyer).play();
  kit.progress(DOTS, DOTS);
  kit.win();
}
