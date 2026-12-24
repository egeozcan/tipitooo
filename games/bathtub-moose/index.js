// Bathtub Moose: pull the Moon and the whole sea comes with him. That is how a moose in a bathtub
// collects his passengers, and how everybody finds out what the Moon has been chained to.
import { Cove } from './cove.js';
import { drain } from './drain.js';
import { fountain } from './fountain.js';
import { usePaper } from './paper.js';
import { picnic } from './picnic.js';
import { bottomRound } from './plug.js';
import { deckRound, floorRound, ledgeRound, pierRound } from './rounds.js';
import { tickle } from './tickle.js';

const ROUNDS = 5;

export default async function start(kit) {
  usePaper(kit);
  const g = new Cove(kit);
  fallAsleep(g.guests[2]);

  kit.progress(0, ROUNDS);
  await ledgeRound(g);
  kit.progress(1, ROUNDS);
  await floorRound(g);
  kit.progress(2, ROUNDS);
  await deckRound(g);
  await pierRound(g);
  kit.progress(3, ROUNDS);
  await bottomRound(g);
  kit.progress(4, ROUNDS); // POP

  const show = await drain(g);
  await fountain(g, show);
  await tickle(g, show);
  kit.progress(5, ROUNDS);
  await picnic(g, show);
  kit.win();
}

function fallAsleep(guest) {
  guest.asleep = true;
  guest.feel('asleep');
  guest.tilt = 12;
  if (guest.kind === 'puffin') guest.facing = -1;
}
