// Scribble Legs: while your finger draws, Oskar is a statue. When you stop, he sneaks up and your scribble gets up and walks away.
import { TAU, plot } from './geometry.js';
import { makeWorld } from './world.js';
import { opening } from './opening.js';
import { baldyRound, sausageRound } from './guests.js';
import { between } from './between.js';
import { finale } from './finale.js';

const ROUNDS = 4;

export default async function start(kit) {
  const w = makeWorld(kit);
  // What the hint hand draws on empty sand: three loops.
  w.guide = () => {
    const [x, y] = w.L().paths.free;
    return plot(44, t => ({ x: x - 150 + 300 * t - 52 * Math.sin(t * 3 * TAU), y: y - 58 * Math.cos(t * 3 * TAU) }));
  };
  kit.nextMove(() => w.move?.() ?? null);

  kit.progress(0, ROUNDS);
  await opening(w, { friend: null });
  await between(w, w.lines.swim);
  for (const [i, round] of kit.shuffle([() => sausageRound(w, { ends: false }), () => baldyRound(w, { how: 'wig' })]).entries()) {
    kit.progress(i + 1, ROUNDS);
    const { cheer } = await round();
    await between(w, cheer);
  }
  kit.progress(3, ROUNDS);
  await finale(w);
  kit.progress(4, ROUNDS);
  kit.win();
}
