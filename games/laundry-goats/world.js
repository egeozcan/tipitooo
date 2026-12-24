// Puts all the parts of the farm together and keeps the few things they share.
import { createActs } from './acts.js';
import { createCloth } from './cloth.js';
import { createFarm } from './farm.js';
import { createFlock } from './flock.js';
import { createHerd } from './herd.js';
import { layoutFor } from './layout.js';
import { createRopes } from './rope.js';
import { createSounds } from './sounds.js';
import { createTalk } from './talk.js';
import { createWashing } from './washing.js';

const GLANCE = 1400; // ms that everybody keeps looking at a touched spot

export function createWorld(kit) {
  const world = {
    kit,
    layout: layoutFor(kit),
    solo: true, // only Meh is there, in the middle
    pace: 1, // later the goats are greedier
    hush: false, // a silent moment: touches only tick
    holding: null, // what the child is pulling, if it is not a garment
    attention: null, // a sprite or goat everybody watches
    round: null,
    get focus() { return world.washing.held?.sprite || world.holding || world.attention || glance; },
    scenes: [], // extra { layout(), step(dt, t), nextMove() } for the scarf and the finale
  };
  let glance = null;
  let longing = 0;

  Object.assign(world, {
    cloth: createCloth(kit),
    sound: createSounds(kit),
    talk: createTalk(kit),
    homeOf: kind => (world.solo ? world.layout.solo : world.layout.goats[kind]),
    zoneOf: kind => world.homeOf(kind).zone,
    until: async test => { while (!test()) await kit.wait(50); },
    glance(p) { glance = { x: p.x, y: p.y, left: GLANCE }; },
    // Everything on screen hops a little.
    bump(size) {
      world.herd.goats.forEach(g => { if (g.busy !== 'act') g.pose.lift.kick(size * 22); });
      world.flock.hens.forEach(h => { h.squash = 1 + size / 40; });
      world.washing.gust(size / 4);
    },
    nearestWashing(goat) {
      const mine = world.washing.left().filter(p => p.state === 'hung' && world.herd.rightGoat(p) === goat);
      return mine.sort((a, b) => Math.abs(a.sprite.x - goat.x) - Math.abs(b.sprite.x - goat.x))[0];
    },
  });
  world.farm = createFarm(world);
  world.rope = createRopes(world);
  world.flock = createFlock(world);
  world.herd = createHerd(world);
  world.washing = createWashing(world);
  world.acts = createActs(world);

  // --- rounds of washing ---
  world.beginRound = ({ pileUp = false } = {}) => {
    world.round = { pileUp };
    world.herd.help.forget();
    longing = 0;
  };

  // Resolves once every piece is swallowed and every act is over.
  world.allEaten = async () => {
    const { herd, washing, acts, round } = world;
    await world.until(() => !washing.left().length && herd.goats.every(g => !g.busy && !g.waiting.length && g.performed !== 'soon'));
    if (round.pileUp) await acts.pileUp();
    world.round = null;
  };

  // A goat performs as soon as nothing of its pattern is left, one goat at a time.
  world.afterMeal = async goat => {
    if (!world.round || world.round.pileUp) return;
    for (const g of world.herd.goats) {
      if (g.performed || !g.pattern || world.washing.left(g.pattern).length) continue;
      g.performed = 'soon';
      await world.until(() => !g.busy && world.herd.goats.every(o => o.busy !== 'act'));
      g.busy = 'act';
      await world.acts.perform(g);
      g.performed = 'done';
    }
  };

  world.nextMove = () => {
    for (const scene of world.scenes) {
      const move = scene.nextMove?.();
      if (move !== undefined) return move;
    }
    return feedingMove();
  };

  function feedingMove() {
    if (!world.round) return null;
    const { herd, washing } = world;
    const { urgency, mouthFor } = herd.help;
    const ready = washing.left().filter(p => p.state === 'hung' && p.arrived && (!p.tug || urgency(p)));
    for (const piece of ready.sort((a, b) => urgency(b) - urgency(a))) {
      const goat = herd.rightGoat(piece);
      if (goat && herd.hasRoom(goat) && goat.busy !== 'act') return { drag: [piece.sprite, mouthFor(piece) || herd.zoneOf(goat)] };
    }
    return null;
  }

  // Without a word: a hungry goat keeps stretching for the washing and falls short.
  function longForWashing(dt) {
    if (!world.round || world.washing.held || world.herd.help.goat) {
      longing = 1200;
      return;
    }
    longing += dt;
    if (longing < 3000) return;
    longing = 0;
    const hungry = world.herd.goats.filter(g => !g.busy && world.nearestWashing(g));
    if (hungry.length) {
      const goat = kit.pick(hungry);
      world.herd.yearn(goat, world.nearestWashing(goat));
    }
  }

  kit.onLayout(() => {
    world.layout = layoutFor(kit);
    world.farm.lay(world.layout);
    world.rope.lay(world.layout);
    world.washing.layout();
    world.flock.settle();
    world.herd.goats.forEach(g => g.settle(world.homeOf(g.kind)));
    world.scenes.forEach(s => s.layout?.());
  });

  kit.frame((dt, t) => {
    if (glance && (glance.left -= dt) < 0) glance = null;
    longForWashing(dt);
    world.washing.step(dt, t);
    world.rope.step(dt);
    world.flock.step(dt, t);
    world.herd.step(dt, t);
    world.farm.step(dt);
    world.scenes.forEach(s => s.step?.(dt, t));
  });

  return world;
}
