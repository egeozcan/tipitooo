// Puts the sky together and moves everything once per frame, always in the same order.
import { makeBand } from './band.js';
import { makeChoir } from './choir.js';
import { makeEgg } from './egg.js';
import { SHELL } from './egg-art.js';
import { makeLayout } from './layout.js';
import { makeScenery } from './scenery.js';
import { makeStomp } from './stomp.js';
import { makeTalk } from './talk.js';
import { makeTrail } from './trail.js';

// From back to front. Pictures let touches through; only bubbles and the curtain listen.
const GROUPS = ['curtain', 'bubbles', 'necks', 'trail', 'headsBehind', 'bodies', 'headsFront', 'egg'];
const LISTENING = ['curtain', 'bubbles'];

export function makeWorld(kit, { pattern, coat }) {
  const world = {
    kit, t: 0,
    scene: null, // the round that is being played: hooks for touches, and nextMove
    quiet(sprite) {
      sprite.el.setAttribute('pointer-events', 'none');
      return sprite;
    },
  };
  // The kit lets a hint hand finish its show even when the task has changed meanwhile. Asked for a new one
  // while there is nothing to do, it only takes the old one away.
  world.dropHint = () => {
    const { scene } = world;
    world.scene = null;
    kit.showHint();
    world.scene = scene;
  };
  world.layout = makeLayout(kit);
  world.talk = makeTalk(kit);
  world.scenery = makeScenery(world);
  world.groups = {};
  for (const name of GROUPS) {
    const g = kit.stage.add('', { layer: 'main' });
    world.groups[name] = LISTENING.includes(name) ? g : world.quiet(g);
  }
  kit.stage.defs(`<clipPath id="llama-la-la-shell"><path d="${SHELL}"/></clipPath>`);
  world.choir = makeChoir(world);
  world.egg = makeEgg(world, { pattern, coat });
  world.trail = makeTrail(world);
  world.band = makeBand(world);
  world.stomp = makeStomp(world);

  kit.frame((dt, t) => {
    world.t = t;
    world.choir.step(dt, t);
    world.stomp.step(dt);
    world.scene?.step?.(dt, t);
    world.egg.step(dt, t);
    world.trail.step();
    world.scenery.step(dt, t, world.choir.resting());
  });
  return world;
}
