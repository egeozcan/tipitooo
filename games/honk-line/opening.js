// Gerda, three geese and a gust of wind.
import { Member } from './members.js';
import { lerp } from './rig.js';
import { LINES } from './voice.js';

export async function opening(sky) {
  const { kit, places, flock, gerda, hand, cloud, voice, air, sounds, layers } = sky;
  const geese = ['tall', 'round', 'tiny'].map(kind => {
    const goose = new Member(sky, kind, { x: gerda.x, y: gerda.y, layer: layers.members });
    flock.seat(goose);
    return goose;
  });
  let touchedAt = 0;
  const forget = hand.onTouch(() => { touchedAt ||= sky.now; });
  sky.nextMove = () => ({
    path: Array.from({ length: 13 }, (_, i) => places.fingerFor({
      x: gerda.x + 150 * Math.sin((i / 12) * Math.PI * 2),
      y: gerda.y + (i / 12) * 130,
    })),
  });
  voice.task(LINES.start);
  kit.after(1200, () => { if (!touchedAt) kit.showHint(); });
  geese.forEach((g, i) => kit.after(500 + i * 160, () => g.honk()));

  const start = sky.now;
  await sky.until(() => (touchedAt ? sky.now - touchedAt > 2000 : sky.now - start > 4000));
  forget();
  sky.nextMove = null;

  air.streaks();
  sounds.event(() => { kit.sfx('whoosh', { pitch: 0.6, vol: 1.6 }); kit.sfx('whoosh', { pitch: 0.9 }); });
  sky.scenery.whirl(2500);
  cloud.grow(sky.CLOUD_SIZES[0]);
  await kit.wait(250);
  await Promise.all(geese.map(async (goose, i) => {
    await kit.wait(100 * i);
    await blownOff(sky, goose);
  }));
  cloud.waveAll(3500);
  gerda.lookAt(() => ({ x: places.at.w, y: places.at.h * 0.7 }), 2200);
  await kit.wait(400);
}

// Head over heels up to the far cloud.
async function blownOff(sky, goose) {
  const { kit, flock, cloud, air } = sky;
  flock.release(goose);
  goose.honk();
  air.feathers(goose, 3);
  const from = { x: goose.x, y: goose.y, size: goose.size };
  let before = 0;
  await kit.tween(1150, (_, k) => {
    const e = 1 - (1 - k) ** 1.7;
    goose.moveTo(
      lerp(from.x, cloud.x, e) + Math.sin(k * 9) * 60 * (1 - k),
      lerp(from.y, cloud.y - 20, e) - Math.sin(Math.PI * k) * 130,
      Math.max(1, (k - before) * 1150),
    );
    before = k;
    goose.size = lerp(from.size, 0.32, e);
    goose.spin = 720 * k;
    goose.draw(sky.dt, sky.now);
  }, 'linear');
  goose.remove();
  kit.sfx('pop', { vol: 0.5, pitch: 1.2 });
  await cloud.perch(goose.name);
}
