// What answers a touch, from the top of the pile to the bottom. Everything does.
import { dist } from './geometry.js';
import { PLACES } from './levels.js';
import { STEP } from './trail.js';

const NEAR = { nose: 140, bridgeNose: 130, animal: 75, bottom: 150, bed: 130, body: 55, boingBody: 70, toad: 80, door: 110 };
const HINT_AFTER = 3, HINT_EVERY = 8000;

export function createTouch(game) {
  const { kit } = game;
  let lonelyTouches = 0, hintedAt = -Infinity;

  const handlers = [touchNose, touchAnimal, touchWalkingBottom, touchBody, touchToad, touchDoor, touchBed, touchThings];

  // pt is in puddle space, at is the same spot on the screen.
  return function touched(pt, at) {
    if (game.finale?.touched(at, pt)) return;
    if (handlers.some(handle => handle(pt, at))) { lonelyTouches = 0; return; }
    if (inWater(pt)) touchWater(pt, at);
    else {
      kit.sfx('rustle');
      game.debris.leaves(at);
    }
  };

  function touchNose(pt) {
    if (!game.pullable || dist(pt, game.trail.nose) > NEAR.nose) return false;
    boopNose();
    return true;
  }
  function boopNose() {
    game.head.boop();
    kit.sfx('squeak', { pitch: 0.7 });
  }

  function touchAnimal(pt, at) {
    const p = game.crowd.waiting.find(a => dist(a.stage, at) < NEAR.animal);
    if (!p) return false;
    if (!game.show.tickle()) p.state === 'standing' ? hopOnTheSpot(p) : p.greet();
    return true;
  }
  function hopOnTheSpot(p) {
    p.speak();
    p.flashMood('glee', 700);
    kit.tween(320, k => p.walkTo(p.s, game.body, Math.sin(Math.PI * k) * 60), 'linear');
  }

  function touchWalkingBottom(pt, at) {
    if (game.bottom.asleep || game.show.phase === null || dist(game.bottom.stage, at) > NEAR.bottom) return false;
    if (!game.show.tickle()) { kit.sfx('giggle', { pitch: 0.75 }); game.bottom.startle(); }
    return true;
  }

  function touchBody(pt) {
    const { trail, show, body } = game;
    if (!trail || show.phase === 'bump') return false;
    const { s, d } = trail.nearest(pt);
    const reach = show.phase === 'boing' ? NEAR.boingBody : NEAR.body;
    const onNose = !game.pullable && show.phase && dist(pt, trail.nose) < NEAR.bridgeNose;
    if (!onNose && (d > reach || s < trail.rooted * STEP || s < body.from)) return false;
    if (!show.tickle()) game.tickleBody(s);
    return true;
  }

  function touchToad(pt, at) {
    if (game.toad.state === 'away' || dist(game.toad.stage, at) > NEAR.toad) return false;
    game.toad.touched();
    return true;
  }

  function touchDoor(pt) {
    if (dist(pt, PLACES.door) > NEAR.door) return false;
    game.house.knock();
    return true;
  }

  function touchBed(pt) {
    if (dist(pt, PLACES.bed) > NEAR.bed) return false;
    if (game.bottom.asleep) game.bottom.grumble();
    else {
      kit.sfx('squeak');
      game.debris.feathers(game.space.toStage(PLACES.bed), 1);
    }
    return true;
  }

  function touchThings(pt) {
    const hit = game.props.under(pt);
    if (!hit) return false;
    if (hit.lily) game.props.touchLily(hit.lily);
    else game.props.answer(hit.item, pt);
    return true;
  }

  // Splash, and the nose strains towards the finger: over here!
  function touchWater(pt, at) {
    game.rings.drop(pt, { size: 120 });
    kit.sfx('bubble', { pitch: 1.5 - (at.y / kit.stage.h) * 0.8 });
    if (!game.pullable) return;
    game.head.strain(at);
    if (game.reins.pulling) return;
    if (++lonelyTouches < HINT_AFTER || game.now - hintedAt < HINT_EVERY) return;
    lonelyTouches = 0;
    hintedAt = game.now;
    kit.showHint();
  }
}

// Between the two banks; both run straight down the puddle.
const inWater = ({ x }) => x > 300 && x < 920;
