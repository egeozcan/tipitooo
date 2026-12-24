// Shadow Sneeze: Magnus sneezes everybody's shadow off, and the child sticks them back on.
import { createForest } from './forest.js';
import { createLastRound } from './last-round.js';
import { createRounds, chooseCast } from './rounds.js';
import { createStick } from './stick.js';
import { createAnswers } from './touch.js';

export default async function start(kit) {
  const forest = createForest(kit);
  const stick = createStick(forest);
  const cast = chooseCast(kit);
  stick.makeSticky(forest.magnus);
  const answer = createAnswers(forest, stick);
  const rounds = createRounds(forest, stick, cast);
  const last = createLastRound(forest, { answer, puppet: cast.puppet, sit: stick.sit });

  kit.nextMove(() => last.suggest() || rounds.suggest() || stick.suggest());

  await rounds.play();
  stick.end();
  await last.play();
  kit.win();
}
