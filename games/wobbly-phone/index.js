// Wobbly Phone: draw a line for Trudy's phone cord, and hear and see what it does to a "Hello!".
import { buildWorld } from './world.js';
import { playRounds } from './rounds.js';
import { playSigns } from './signs.js';
import { playFinale } from './finale.js';

export default async function start(kit) {
  const world = buildWorld(kit);
  kit.nextMove(() => world.move());
  const lastGuess = await playRounds(world); // three friends, three strokes to follow
  await playSigns(world, lastGuess);         // a line of her own
  await playFinale(world);                   // skipping, eight wellies, and somebody from above
}
