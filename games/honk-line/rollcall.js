// The end of a round: everybody honks in turn, and then somebody on the hill below has a go too.
import { LINES } from './voice.js';

// `naming` is the promise of the last thing Tipi said; nothing may talk over Maureen.
export async function rollCall(sky, { round, naming, gap = 180 }) {
  const { kit, gerda, flock, maureen, sounds, voice, cloud } = sky;
  flock.rope.shyOf = { x: maureen.x, y: maureen.y - 40, r: 300 };
  const calls = (async () => {
    gerda.honk();
    await kit.wait(gap);
    await flock.callOut({ gap });
    await kit.wait(200);
  })();
  await Promise.all([calls, Promise.race([naming, kit.wait(2500)])]);
  sounds.quiet = true;
  await kit.wait(400);
  flock.rope.shyOf = { x: maureen.x, y: maureen.y - 40, r: 300 };
  gerda.lookAt(() => maureen, 2600);
  await maureen.attempt(round);
  cloud.waveAll(1200);
  sounds.quiet = false;
  flock.rope.shyOf = null;
  voice.cheer(LINES.cheers[round]);
}
