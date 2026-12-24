// Puts the world together and keeps it moving: who is there, and what happens every frame.
import * as forest from './art-forest.js';
import { bedFoot, bedFrame } from './art-wilf.js';
import { pondGradient } from './art-finale.js';
import { createBody } from './body.js';
import { Bottom } from './bottom.js';
import { Crowd } from './crowd.js';
import { createDebris } from './debris.js';
import { dist } from './geometry.js';
import { Head } from './head.js';
import { Help } from './help.js';
import { CHIMNEY, House } from './house.js';
import { PLACES } from './levels.js';
import { LINES } from './lines.js';
import { Props } from './props.js';
import { createReins } from './reins.js';
import { Actor } from './rig.js';
import { createRings } from './rings.js';
import { Show } from './show.js';
import { createSounds } from './sounds.js';
import { createSpace } from './space.js';
import { createTalk } from './talk.js';
import { Toad } from './toad.js';
import { createTouch } from './touch.js';
import { Trail } from './trail.js';

const RIPPLE_EVERY = 70;
const BOOP_AGAIN = 300;
const SNORE_EVERY = 9000;

export function createGame(kit) {
  const { stage } = kit;
  const space = createSpace(kit);
  stage.defs(forest.gradients(kit) + pondGradient(kit));

  const game = {
    kit, space,
    lines: LINES,
    now: 0,
    pullable: false,                // may the nose be pulled right now?
    trail: null,
    rounds: null,                   // set by index.js
    finale: null,
    talk: createTalk(kit),
    sounds: createSounds(kit),
    rings: createRings(kit, space),
    debris: createDebris(kit),
  };
  // Layers fill from the bottom up, so the order in which things are made matters.
  game.house = new House(game);
  game.props = new Props(game);       // reeds are the lowest thing in the front layer
  game.bed = createBed(game);
  game.body = createBody(kit, space);
  game.bottom = new Bottom(game, PLACES.start);
  game.crowd = new Crowd(game);
  game.head = new Head(game);
  game.toad = new Toad(game);
  game.show = new Show(game);
  game.help = new Help(game);
  game.left = () => game.rounds.left();
  game.route = () => game.rounds.route();

  const state = { sinceRipple: 0, freeFor: 1000, giggled: false, snoreIn: 2600, snores: 0, reeled: 0 };

  game.scenery = () => {
    const place = (p, markup) => `<g transform="translate(${p.x} ${p.y})">${markup}</g>`;
    const door = space.toStage(PLACES.door);
    const trunk = space.portrait ? [-185, 185] : [-92, 330];
    stage.background(forest.farForest(kit) + forest.puddle(kit, space) + place(space.toStage(PLACES.bed), forest.mound(kit)) +
      place(door, forest.trunk(kit, ...trunk) + place(CHIMNEY, forest.chimney(kit))) + forest.nearFerns(kit, stage.view));
  };

  // --- the pull ---

  // A new Wilf comes out of a hole: fresh jumper, no body yet, hat back on, the bottom fast asleep.
  game.pullFrom = ({ start, mouth, obstacles, jumper, size = 1 }) => {
    game.trail = new Trail({ start, mouth, obstacles, on: listeners });
    game.body.wear(jumper);
    game.body.follow(game.trail);
    game.bottom.sprite.set({ scale: size });
    game.bottom.sleep(start);
    game.head.hat.dress(jumper);
    game.head.hat.putOn();
    game.head.free = false;
    game.head.pose('idle');
    game.head.pop(true);
    game.pullable = true;
    Object.assign(state, { sinceRipple: 0, freeFor: 1000, giggled: false, snoreIn: 2600, snores: 0 });
    kit.sfx('pop', { pitch: 0.8 });
  };

  const listeners = {
    grew() { game.sounds.creak(game.trail.length); },
    moved(distance) {
      game.rounds?.moved(distance);
      state.sinceRipple += distance;
      if (state.sinceRipple < RIPPLE_EVERY) return;
      state.sinceRipple = 0;
      game.rings.drop(game.trail.nose, { size: 74, strength: 0.6 });
      game.props.rustle(space.toStage(game.trail.nose), 0.5);
    },
    shortened({ slack, springsTight }) {
      if (springsTight) {
        kit.sfx('pluck', { pitch: 1.5 });
        game.body.spring(slack, () => game.trail.nose);
        game.head.jiggle(1.4);
        state.reeled = 0;
      }
      state.reeled += slack.length * 16;
      if (state.reeled < 40) return;
      state.reeled = 0;
      const { length } = game.trail;
      kit.sfx('click', { pitch: 0.7 + Math.min(1, length / 2600) * 0.7, vol: 0.5 });
    },
    crossed(crossing) {
      kit.sfx('squeak', { pitch: 0.8 });
      if (!state.giggled) {
        state.giggled = true;
        kit.sfx('giggle', { vol: 0.7 });
        game.head.flash('giggle', 700);
      }
      game.body.wave(crossing.j * 16, -1, 12);
    },
    loopTightened({ slack, at }) {
      const p = space.toStage(slack[0]);
      kit.sfx('boing');
      kit.puff(p.x, p.y, { n: 6 });
      game.body.spring(slack, () => slack[0]);
      game.body.wave(at, 1, 24);
      game.body.wave(at, -1, 24);
    },
  };

  // A tickle runs both ways from the finger and bounces whoever stands there.
  game.tickleBody = s => {
    kit.sfx('giggle');
    game.head.flash('giggle', 500);
    game.head.jiggle(0.7);
    game.body.wave(s, 1, 20);
    game.body.wave(s, -1, 20, () => game.bottom.jolt());
    for (const p of game.crowd.waiting.filter(a => a.state === 'standing')) {
      kit.after(Math.abs(p.s - s) / 0.9, () => {
        if (p.state !== 'standing') return;
        p.squeal();
        p.flashMood('glee', 500);
        kit.tween(340, k => { if (p.state === 'standing') p.walkTo(p.s, game.body, Math.sin(Math.PI * k) * 60); }, 'linear');
      });
    }
  };

  // Up into the tree: whatever belongs to the puddle goes.
  game.leaveThePuddle = () => {
    game.crowd.clear();
    game.toad.remove();
    game.house.remove();
  };

  // The leaf curtain and the rain: above everybody, but below the fingers.
  game.curtain = stage.add('', { layer: 'front' });

  let rubbedAt = 0;
  const touched = createTouch(game);
  game.reins = createReins(kit, space, {
    nose: () => game.trail?.nose || PLACES.mouth,
    canPull: () => game.pullable,
    onTouch: touched,
    onGrab() {
      kit.sfx('squeak', { pitch: 1.1 });
      game.head.pose('held');
      game.head.squash.kick(5);
      game.head.jiggle(0.8);
      game.help.grabbed();
      game.touchedYet = true;
    },
    onRelease() {
      if (!game.pullable) return;
      game.head.pose('idle');
      game.head.jiggle(1.5);
      if (game.trail.length > 320) game.body.wave(game.trail.length - 40, -1, 14, () => game.bottom.jolt());
      if (!game.finale) game.help.released();
      game.rounds.released();
      game.finale?.released();
    },
    // A finger that stayed on the glass tickles whatever part of him it rubs over.
    onRub(pt, at) {
      if (game.now - rubbedAt < 260) return;
      if (game.trail.nearest(pt).d > 55) return;
      rubbedAt = game.now;
      touched(pt, at);
    },
  });

  // --- every frame ---

  function bumpInto(obstacle) {
    if (!obstacle || obstacle === 'edge') return;
    if (state.freeFor > BOOP_AGAIN) {
      game.head.boop(1.3);
      kit.sfx('squeak', { pitch: 0.6 });
      kit.sfx('drum', { vol: 0.3 });
      game.props.answer(obstacle, game.trail.nose);
    }
    state.freeFor = 0;
  }

  function snoreNowAndThen(dt) {
    if (!game.bottom.asleep || game.reins.pulling || state.snores >= 2) return;
    state.snoreIn -= dt;
    if (state.snoreIn > 0) return;
    state.snoreIn = SNORE_EVERY;
    state.snores++;
    game.bottom.snore();
  }

  // What catches his eye: the finger, or else a waiting friend, the door, a friend…
  function interest() {
    if (game.reins.pulling && game.reins.finger) return game.reins.finger;
    const { nose } = game.trail;
    const friends = [...game.crowd.unfetched].sort((a, b) => dist(a.spot, nose) - dist(b.spot, nose));
    if (game.finale) return null;
    const sights = [friends[0]?.stage, space.toStage(PLACES.door)].filter(Boolean);
    return sights[Math.floor(game.now / 1200) % sights.length];
  }

  kit.frame((dt, t) => {
    game.now = t;
    const { trail, reins } = game;
    if (!trail) return;
    reins.push = p => trail.push(p);
    reins.update();
    if (game.pullable) {
      trail.follow(dt);
      state.freeFor += dt;
      if (reins.pulling) bumpInto(trail.touching);
      (game.finale || game.rounds).update(dt);
      snoreNowAndThen(dt);
    }
    game.body.update(dt);
    game.head.update(dt, game.finale?.headAt() || space.toStage(trail.nose), { held: reins.pulling, lookAt: interest() });
  });

  kit.onLayout(() => (game.finale ? game.finale.scenery() : game.scenery()));
  return game;
}

// The bed stays in its room while the bottom is asleep in it, and until the bottom takes it along.
function createBed(game) {
  const { kit } = game;
  const bed = new Actor(game, bedFrame(kit) + bedFoot(kit), { spot: PLACES.bed, scale: 0.94, layer: 'back' });
  return {
    actor: bed,
    hide: () => bed.sprite.set({ scale: 0 }),
    front: () => bed.sprite.front(),     // on top of the treetop
    stand(spot = PLACES.bed, size = 1) {
      bed.spot = { ...spot };
      bed.sprite.to({ scale: 0.94 * size }, 240, 'back');
    },
  };
}
