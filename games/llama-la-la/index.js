// Llama La La: pull the necks of a cloud-llama choir up and down, and sing an Egg in rain boots open.
import { LINES, shapeOf } from './talk.js';
import { makeWorld } from './world.js';
import { wakeTheChoir } from './wake.js';
import { makeMatch } from './match.js';
import { singAlong } from './song.js';
import { playFinale } from './finale.js';
import { BEAT, BOW, GONE } from './stomp.js';
import { PATTERNS } from './egg-art.js';

const STEPS = 4;
const TUNES = {
  short: ['142', '304', '413', '031', '204', '420'],
  hills: ['0241', '1342', '0342'],
  valleys: ['4103', '3204', '4201'],
};
const COATS = ['spotty', 'stripy', 'tiny'];
const TRIPS = ['fish', 'pants', 'chick', 'penguin', 'sock'];
const digits = s => [...s].map(Number);

export default async function start(kit) {
  const visits = kit.load('visits', 0);
  kit.save('visits', visits + 1);
  const coat = nextIn(kit, 'coat', COATS), souvenir = nextIn(kit, 'trip', TRIPS);
  const world = makeWorld(kit, { pattern: kit.pick(PATTERNS), coat });
  const { choir, talk, stomp, egg, scenery } = world;
  const singers = kit.shuffle(['basil', 'fizz', 'otis', 'olive']);
  choir.fill([singers[0], singers[1], 'mabel']);
  kit.nextMove(() => world.scene?.move?.() ?? null);

  // Round 1: wake the choir, and hear what it sings.
  kit.progress(0, STEPS);
  kit.after(300, () => talk.event(LINES.start, { instruction: true }));
  await wakeTheChoir(world);
  world.scene = null;
  let match;
  await stomp.run({
    exit: 'arc',
    onCrack: tune => talk.cheer(LINES.shapes[shapeOf(tune)]),
    reset() {
      match = makeMatch(world, { tune: digits(kit.pick(TUNES.short)), onOut: () => talk.instruct(LINES.bubbles, match.unsolved) });
      match.setUp();
      world.scene = match;
    },
  });

  // Round 2: the Egg's tune, in bubbles.
  kit.progress(1, STEPS);
  scenery.raiseSun(0.33);
  await match.sing();
  await match.solved();
  await egg.spinOnce();
  match.end();
  await stomp.run({
    exit: 'somersaults',
    onCrack: () => talk.cheer(LINES.ear),
    reset() {
      const both = visits >= 2;
      const at = kit.pick([1, 2]);
      match = null;
      choir.squeezeIn(singers[2], 2);
      match = makeMatch(world, {
        tune: digits(kit.pick(kit.pick([TUNES.hills, TUNES.valleys]))), hiding: both ? [1, 2] : [at],
        onOut: () => talk.instruct(both ? LINES.hidingTwo : LINES.hiding, () => match.hidden() === (both ? 2 : 1)),
        onFound(left) {
          talk.event(left ? LINES.foundOne : LINES.found);
          talk.remind(left ? LINES.hiding : LINES.bubbles);
        },
      });
      match.setUp();
      world.scene = match;
    },
  });

  // Round 3: one note is hiding.
  kit.progress(2, STEPS);
  scenery.raiseSun(0.66);
  await match.sing();
  await egg.flip();
  await match.solved();
  egg.spinOnce(300);
  await kit.wait(300);
  match.end();
  let newcomer;
  const last = await stomp.run({
    exit: 'gone', onCrack: () => talk.cheer(LINES.hello), end: BOW + GONE.lands / BEAT, reset: () => { world.scene = null; },
    marks: () => [[BOW, () => { newcomer = throwAcross(world, singers[3]); }]],
  });
  await newcomer; // on a slow machine it may still be falling

  // Round 4: the child's own song.
  kit.progress(3, STEPS);
  scenery.raiseSun(1);
  talk.event(LINES.song, { instruction: true });
  const { tune, alone } = await singAlong(world, last.start + last.end * BEAT);

  kit.progress(4, STEPS);
  await playFinale(world, { tune, coat, souvenir, alone });
}

// Something else on every visit.
function nextIn(kit, key, list) {
  const i = kit.load(key, -1) + 1;
  kit.save(key, i);
  return list[i % list.length];
}

// Mabel throws the Egg out of the top. Silence, everybody looks … and down comes somebody else first.
async function throwAcross(world, name) {
  const { kit, choir, egg } = world;
  const { mabel } = choir;
  egg.pose = 'star';
  mabel.mood = { knot: 1.7, lid: 0.95 };
  let k = 0;
  choir.look = () => {
    const v = kit.stage.view;
    return { x: v.x + v.w * (0.9 - 0.85 * k), y: v.y - 40 };
  };
  await kit.wait(GONE.up);
  mabel.mood = {};
  kit.tween(GONE.plop - 250 - GONE.up, q => { k = q; }, 'inOut');
  await kit.wait(GONE.plop - 250 - GONE.up);
  kit.sfx('slide', { pitch: 0.5, vol: 0.4 });
  const l = await choir.squeezeIn(name, 0, { note: 2, ms: 250, shove: true });
  choir.llamas.forEach(o => { if (!o.pulling) o.settle(2); });
  choir.look = null;
  l.mood = { lid: 0, pop: 0.6, open: 0.25 };
  kit.after(900, () => { l.mood = {}; });
}
