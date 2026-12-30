// The best thing the child could do right now, for the hint hand.
import { bestDrop } from './state.js';

export function nextMove(world) {
  if (world.busy || !world.ready() || world.held || world.showing) return null;
  if (world.custom) return world.custom.next();
  const { dolls, phase } = world, g = dolls.G;
  if (phase === 'knock') return { tap: g.mid() };
  if (phase !== 'play' && phase !== 'light') return null;
  // Whoever has already jumped once goes first, so the hand lifts the very doll the child tapped.
  const who = phase === 'light' ? 'P' : world.feet?.who || bestDrop(world.cast(), world.inside, world.tower)?.[0];
  world.next = who;
  if (!who || !g || dolls[who].flight || dolls[who].leaving) return null;
  return { drag: [dolls[who].mid(), dolls[world.goal(who)].mid()] };
}
