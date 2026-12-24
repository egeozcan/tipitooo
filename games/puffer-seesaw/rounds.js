// Rounds 1 to 3: the log shows it, the log shows it and you let go, your eyes alone.
import { Filling, tiltFor } from './drinking.js';
import { farSpot, Guessing, nearSpot } from './guessing.js';
import { LINES } from './lines.js';
import { eyeToEye, Ride } from './ride.js';
import { breatheOut, friendSeat, newFriend, plumpDown, seat } from './seating.js';

const NEXT_LINE = 2200; // the bubble line needs this long; then Tipi may speak again

export async function firstRound(game, kind) {
  const { kit, log, poff } = game;
  // They sit there already when the picture opens: the friend at the bottom, Poff dangling at the top.
  const friend = newFriend(game, kind);
  seat(game, friend);
  friend.sit(friendSeat(game, friend));
  friend.lookAt(() => poff.eyePoint);
  log.tilt = log.goal = tiltFor(poff.S / friend.S);
  log.home = false;
  poff.settle();
  friend.settle();
  const filling = new Filling(game, friend, { opening: true });
  poff.longing = true;
  poff.longFor = 2300;
  poff.lookAt(null);
  kit.after(300, () => game.instruct(LINES.start));
  await game.play(filling);
  await eyeToEye(game, friend, LINES.push);
  await game.play(new Ride(game, friend));
  return bye(game, friend);
}

export async function secondRound(game, kind, { quiet, clear }) {
  const friend = newFriend(game, kind);
  await clear;
  await plumpDown(game, friend);
  const filling = new Filling(game, friend, { pause: 700, teach: true });
  game.instructWhen(quiet, LINES.seated(friend.name), filling.done);
  await game.play(filling);
  await eyeToEye(game, friend, LINES.same);
  await game.play(new Ride(game, friend));
  return bye(game, friend);
}

// The seat stays empty: two friends of different size wait beside it.
export async function thirdRound(game, { third, close, learn }, { quiet, clear }) {
  const { kit } = game;
  const [small, big] = third.map((kind, i) => newFriend(game, kind, i ? game.layers.far : game.layers.near));
  await clear;
  walkTo(big, farSpot(game, big), 700);
  await kit.wait(260);
  walkTo(small, nearSpot(game, small), 760);
  const first = await takeTurn(game, [small, big], close ? quiet.then(() => game.say(LINES.close)) : quiet, LINES.choose(small.name, big.name));
  const { other } = first;
  first.clear.then(() => {
    other.moveTo(game.layers.near);
    walkTo(other, nearSpot(game, other), 520);
  });
  await kit.wait(200);
  const second = await takeTurn(game, [other], first.quiet, LINES.other(other.name));
  learn(first.fits + second.fits);
  return second;
}

async function takeTurn(game, waiting, quiet, line) {
  const { kit, poff, log } = game;
  const guessing = new Guessing(game, waiting);
  game.instructWhen(quiet, line, guessing.done);
  const { friend, other, fits } = await game.play(guessing);
  if (fits) {
    const from = poff.S;
    log.goal = 0;
    friend.takePose('open');
    kit.tween(250, k => { poff.S = from + (friend.S - from) * k; });
  } else {
    await game.play(new Filling(game, friend, { judgeNow: true }));
  }
  await eyeToEye(game, friend, fits ? LINES.byEye : LINES.same);
  await game.play(new Ride(game, friend));
  return { fits, other, ...await bye(game, friend) };
}

async function walkTo(friend, spot, ms) {
  friend.lookAt(null);
  friend.flapping = true;
  await friend.fly({ to: spot, ms, height: 70 });
  friend.flapping = false;
}

// The bubble. Two promises for what comes next: when Tipi may speak again (quiet), and when the seat is free (clear).
async function bye(game, friend) {
  const quiet = game.kit.wait(NEXT_LINE);
  const { clear } = await breatheOut(game, friend);
  return { quiet, clear };
}
