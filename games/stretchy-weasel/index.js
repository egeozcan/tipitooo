// Stretchy Weasel: pull Wilf's nose across the puddle and he becomes a bridge.
import { Finale } from './finale.js';
import { createGame } from './game.js';
import { PLACES } from './levels.js';
import { Rounds } from './rounds.js';

const LAPS = 5; // four puddles and the slide

export default async function start(kit) {
  const game = createGame(kit);
  const rounds = (game.rounds = new Rounds(game));

  kit.nextMove(() => toScreen(game, (game.finale || (game.pullable ? rounds : game.show)).move()));

  kit.progress(0, LAPS);
  inviteToPull(game);
  for (let n = 0; n < 4; n++) await rounds.play(n);
  await new Finale(game).play();
  kit.win();
}

// Moves are thought out in the puddle; the hint hand needs them on the screen.
function toScreen({ space }, move) {
  if (!move?.path) return move;
  return { path: move.path.map(p => space.toStage(p)) };
}

// The nose glows until somebody touches it.
function inviteToPull(game) {
  const { kit, space } = game;
  const stop = kit.every(1200, () => {
    if (game.touchedYet) { stop(); return; }
    const p = space.toStage(PLACES.mouth);
    kit.ring(p.x, p.y);
  });
  kit.after(3000, () => { if (!game.touchedYet) kit.showHint(); });
}
