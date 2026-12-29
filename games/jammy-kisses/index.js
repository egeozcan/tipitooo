// Jammy Kisses: Bruno the bull gives everybody two goodnight kisses. Who has none?
import { castFor } from './cast.js';
import { createFinale } from './finale.js';
import { createRoom } from './room.js';
import { createRounds } from './rounds.js';
import { createWorld } from './world.js';

export default async function start(kit) {
  const plays = kit.load('plays', 0);
  const cast = { ...castFor(kit, plays, kit.load('last', {})), first: plays === 0 };
  const world = createWorld(kit);
  createRoom(world);
  kit.nextMove(() => world.move());

  const rounds = createRounds(world, cast);
  kit.progress(0, 5);
  await rounds.one();
  await rounds.two();
  await rounds.three();
  await rounds.four();
  kit.save('plays', plays + 1);
  if (cast.memory) kit.save('last', cast.memory);
  await createFinale(world, cast).play();
}
