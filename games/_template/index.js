// A small, complete example of the kit: the moon is hungry for stars.
import { moon, sky } from './art.js';

const LINES = {
  start: 'The moon is hungry. Feed him stars!',
  shy: 'That star is shy. Tickle it first!',
  done: 'The moon is full. Look, he glows!',
};
const ROUNDS = [1, 3, 5];

export default async function start(kit) {
  const { stage, art, color } = kit;
  stage.defs(`<linearGradient id="_template-sky" x2="0" y2="1"><stop stop-color="${color.grape.shade}"/><stop offset="1" stop-color="${color.berry.light}"/></linearGradient>`);
  stage.background(sky());

  const hero = stage.add(moon(kit), { layer: 'back' }).breathe();
  let stars = [];

  // State lives in variables; layout only reads it. So turning the screen loses nothing.
  const starHome = i => kit.pos(
    { x: 130 + (i % 2) * 150, y: 160 + i * 130 },
    { x: 110 + i * 145, y: 1000 + (i % 2) * 90 },
  );
  kit.onLayout(() => {
    hero.set(kit.pos({ x: 800, y: 400 }, { x: 400, y: 420 }));
    stars.forEach((s, i) => {
      s.ctl.home = starHome(i);
      if (!s.sprite.dragging && !s.eaten) s.sprite.set(s.ctl.home);
    });
  });

  kit.nextMove(() => {
    const s = stars.find(s => !s.eaten);
    if (!s) return null;
    return s.shy ? { tap: s.sprite } : { drag: [s.sprite, hero] };
  });

  kit.tap(hero, () => { kit.sfx('giggle'); return hero.wiggle(); }, { hit: 200 });
  kit.instruction(LINES.start);

  for (let round = 0; round < ROUNDS.length; round++) {
    kit.progress(round, ROUNDS.length);
    await feed(ROUNDS[round], round === ROUNDS.length - 1);
    await kit.cheer();
  }
  kit.progress(ROUNDS.length, ROUNDS.length);

  kit.say(LINES.done);
  kit.sfx('hum');
  hero.find('.belly').setAttribute('fill', color.sun.light);
  await hero.to({ scale: 1.25 }, 900, 'elastic');
  kit.win();

  function feed(count, someShy) {
    return new Promise(resolve => {
      let eaten = 0;
      stars = Array.from({ length: count }, (_, i) => {
        const s = { eaten: false, shy: someShy && i % 2 === 1 };
        s.sprite = stage.add(art.star(44) + art.eyes(0, 0, 26, 6, { asleep: s.shy }), { ...starHome(i), scale: 0 });
        s.sprite.to({ scale: 1 }, 400, 'back');
        s.sprite.sway();
        s.ctl = kit.drag(s.sprite, {
          hit: 75,
          home: starHome(i),
          targets: () => [{ x: hero.x, y: hero.y, r: 260 }],
          onDrop: () => {
            s.eaten = true;
            s.sprite.to({ x: hero.x, y: hero.y + 60, scale: 0 }, 220).then(() => s.sprite.remove());
            kit.sfx('munch');
            hero.squash();
            kit.note(['C5', 'D5', 'E5', 'G5', 'A5'][eaten]);
            if (++eaten === count) {
              stars = [];
              resolve();
            }
            return true;
          },
        });
        s.ctl.enabled = !s.shy;
        if (s.shy) {
          const tap = kit.tap(s.sprite, () => {
            tap.off();
            s.shy = false;
            s.ctl.enabled = true;
            s.sprite.art(art.star(44) + art.eyes(0, 0, 26, 6));
            s.sprite.pop();
            kit.sfx('giggle');
          }, { hit: 75 });
        }
        return s;
      });
      if (someShy) kit.say(LINES.shy, { queue: true });
    });
  }
}
