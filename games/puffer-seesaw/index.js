// Puffer Seesaw: hold Poff and he swells, until he is exactly as big as whoever sits at the other end.
import { castFor } from './cast.js';
import { Finale } from './finale.js';
import { Game } from './game.js';
import { firstRound, secondRound, thirdRound } from './rounds.js';
import { whaleRound } from './whale-round.js';

const DOTS = 5;
const WITHIN_REACH = 130;

export default async function start(kit) {
  const game = new Game(kit);
  const cast = castFor(kit);
  kit.progress(0, DOTS);
  const first = await firstRound(game, cast.first);
  kit.progress(1, DOTS);
  const second = await secondRound(game, cast.second, first.quiet);
  kit.progress(2, DOTS);
  const third = await thirdRound(game, cast, second.quiet);
  kit.progress(3, DOTS);
  game.play(lastBubble(game));
  await Promise.race([third.quiet, kit.wait(350)]);
  const whale = await whaleRound(game, cast.all);
  kit.progress(4, DOTS);

  const finale = new Finale(game, whale, cast.all);
  await finale.everybodyOn();
  await finale.lastSip();
  await finale.oneBigBubble();
  await finale.leapOnTop();
  await finale.up();
  await finale.pop();
  kit.progress(DOTS, DOTS);
  await finale.fountain();
  kit.win();
}

// The last bubble of round 3 may be popped while the whale is on her way, as long as it is within reach.
const lastBubble = game => ({
  move: () => (game.leaving?.y > WITHIN_REACH ? { tap: game.leaving } : null),
});
