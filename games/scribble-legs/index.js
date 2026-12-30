// Scribble Legs: while your finger draws, Oskar is a statue. When you stop, he sneaks up and your scribble gets up and walks away.
import { TAU, plot } from './geometry.js';
import { makeWorld } from './world.js';
import { opening } from './opening.js';
import { baldyRound, sausageRound } from './guests.js';
import { between } from './between.js';
import { finale } from './finale.js';
import { bringBack, choose, keep } from './memory.js';

const ROUNDS = 4;

export default async function start(kit) {
  const w = makeWorld(kit);
  // What the hint hand draws on empty sand: three loops.
  w.guide = () => {
    const [x, y] = w.L().paths.free;
    return plot(44, t => ({ x: x - 150 + 300 * t - 52 * Math.sin(t * 3 * TAU), y: y - 48 * Math.cos(t * 3 * TAU) }));
  };
  let last = { path: w.guide() };
  kit.nextMove(() => {
    if (w.stroke) return last; // whoever is drawing is busy
    const move = w.move?.() ?? null;
    if (move) last = move;
    return move;
  });

  kit.progress(0, ROUNDS);
  const friend = bringBack(w);
  keep(w, await opening(w, { friend }));
  await between(w, w.lines.swim);
  const { ends, how, flies } = choose(kit);
  for (const [i, round] of kit.shuffle([() => sausageRound(w, { ends }), () => baldyRound(w, { how })]).entries()) {
    kit.progress(i + 1, ROUNDS);
    const { cheer } = await round();
    await between(w, cheer);
  }
  kit.progress(3, ROUNDS);
  await finale(w, { flies });
  kit.progress(4, ROUNDS);
  kit.win();
}
