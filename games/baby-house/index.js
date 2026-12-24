// Baby House: a newborn house that cries, is comforted, grows, and throws its toys out of the window.
import { colourSets } from './art-house.js';
import { friendArt } from './art-friends.js';
import { streetArt } from './art-street.js';
import { castPlay } from './casting.js';
import { createDropper } from './drop.js';
import { createFeelings } from './feelings.js';
import { createFinale } from './finale.js';
import { createFollowers } from './follow.js';
import { createHands } from './hands.js';
import { createHelp } from './help.js';
import { createHouse } from './house.js';
import { LINES } from './lines.js';
import { createLodger } from './lodger.js';
import { createMoods } from './moods.js';
import { createNeighbours } from './neighbours.js';
import { createRounds } from './rounds.js';
import { createSigns } from './signs.js';
import { createSounds } from './sounds.js';
import { createTalk } from './talk.js';
import { createTaps } from './taps.js';
import { createCart } from './things.js';
import { createView } from './view.js';
import { createWorld } from './world.js';

const ROUNDS = 5;

export default async function start(kit) {
  const g = setTheStage(kit);
  const { rounds, talk, finale } = g;

  kit.progress(0, ROUNDS);
  await rounds.breakfast();
  for (let round = 0; round < 4; round++) {
    if (round) await rounds.think(round);
    const feeling = g.feeling?.name || 'hungry';
    kit.progress(round + 1, ROUNDS);
    talk.cheer(LINES.after[feeling]);
    talk.comment(LINES.hup[round]);
    await rounds.grow(round);
    await rounds.play(round);
  }
  await finale.lonely();
  await finale.movingIn();
  await finale.dollsHouse();
  await finale.lastJoke();
  kit.progress(ROUNDS, ROUNDS);
  kit.win();
}

// Everything the parts of the game share lives in one object, `g`.
function setTheStage(kit) {
  const { stage } = kit;
  const frames = [];
  const g = {
    kit, stage, now: 0, phase: 'between', atHome: false, lastTouch: 0, freeAt: 0,
    onFrame: fn => frames.push(fn),
    // Resolves in the first frame in which `cond()` holds.
    until: cond => new Promise(resolve => {
      if (cond()) { resolve(); return; }
      const stop = kit.frame(() => { if (cond()) { stop(); resolve(); } });
    }),
    // Something that is only looked at. Touches go straight through it.
    prop(markup, opts) {
      const sprite = stage.add(markup, opts);
      sprite.el.setAttribute('pointer-events', 'none');
      return sprite;
    },
    touched() { g.lastTouch = g.now; g.help?.touched(); },
  };
  g.view = createView(kit);
  g.follow = createFollowers(g);
  g.streetArt = streetArt(kit);
  g.friends = friendArt(kit);
  g.sounds = createSounds(g);
  g.talk = createTalk(g);
  g.moods = createMoods(g);
  g.world = createWorld(g);

  g.plan = castPlay(kit);
  g.house = createHouse(g, colourSets(kit.color)[g.plan.colour], g.plan.gadgets);
  g.rig = g.house.rig;
  g.neighbours = createNeighbours(g);
  g.cart = createCart(g);
  g.lodger = createLodger(g, g.plan.lodger);
  g.hands = createHands(g);
  g.drop = createDropper(g);
  g.feelings = createFeelings(g);
  g.help = createHelp(g);
  g.rounds = createRounds(g);
  g.finale = createFinale(g);
  g.signs = createSigns(g);
  createTaps(g);
  createTongue(g);
  connect(g);

  kit.frame((dt, t) => {
    g.now = t;
    g.rounds.hover();
    for (const part of [g.house, g.world, g.neighbours, g.lodger, g.cart, g.follow, g.hands, g.help, g.finale, g.signs]) part.frame(dt, t);
    for (const fn of frames) fn(dt, t);
  });
  kit.onLayout(() => {
    g.cart.layout();
    g.lodger.layout();
  });
  // The kit shows its hand for one move, and it would run on into the next question. Asking for a hint while there is
  // no move takes it away.
  let handAway = false;
  g.hideHand = () => {
    handAway = true;
    kit.showHint();
    handAway = false;
  };
  kit.nextMove(() => (handAway ? null : nextMove(g)));
  return g;
}

// The end of the tongue rolls up round whatever is waiting on it.
function createTongue(g) {
  const { kit, view } = g;
  const { coral } = kit.color;
  const roll = side => `<path transform="scale(${side} 1)" d="M20 40C70 44 104 26 98 -8C94 -30 66 -34 58 -18C76 -14 72 12 20 16Z" fill="${coral.light}"/><path transform="scale(${side} 1)" d="M20 40C70 44 104 26 98 -8C96 20 60 32 20 30Z" fill="${coral.base}"/>`;
  const curl = g.prop(roll(-1) + roll(1), { layer: 'front', scale: 0 });
  let up = 0;
  let wanted = 0;
  g.curlTongue = on => { wanted = on ? 1 : 0; };
  g.onFrame(dt => {
    up += (wanted - up) * (1 - Math.exp(-dt / 70));
    curl.set({ ...view.P(0, 4), scale: up < 0.03 ? 0 : view.now.S * up });
  });
}

// The small questions the parts ask each other.
function connect(g) {
  const { kit, view, house, cart, help, world } = g;
  let beckonTo = null;
  let waveUntil = 0;

  g.dropZone = thing => (['door', 'coda', 'show'].includes(g.phase) ? [] : view.dropZone(house.n, { reached: g.reached === thing }));
  g.lodgerZone = () => (['door', 'coda', 'show'].includes(g.phase) ? [] : view.dropZone(house.n));
  // A poke shows how to give, but while the child is working out a feeling it never shows what.
  g.showsGesture = () => ['think', 'lonely'].includes(g.phase) && !!(g.feeling || g.phase === 'lonely') && !help.clueOut;
  g.beckon = thing => { beckonTo = { thing, until: g.now + 900 }; };
  g.wave = () => { waveUntil = g.now + 900; };
  // What the hands do when nobody tells them.
  g.wish = () => {
    if (g.reached) return { x: g.reached.sprite.x, y: g.reached.sprite.y, reach: 1 };
    if (beckonTo && g.now < beckonTo.until) return { x: beckonTo.thing.sprite.x, y: beckonTo.thing.sprite.y, reach: 0.4 };
    if (g.now < waveUntil || g.wantsToy() || (g.phase === 'think' && !g.feeling)) return 'gimme';
    if (g.longsFor) return { ...g.longsFor.center(), reach: 0.62 };
    return 'rest';
  };
  // A yawn sucks in the leaves, and tugs at everything on the cart.
  g.yawned = () => {
    kit.tween(1100, k => { world.gust = Math.sin(Math.PI * k); }, 'linear');
    const door = view.P(0, -70);
    for (const { sprite } of cart.lying()) {
      if (sprite.dragging) continue;
      const far = Math.hypot(door.x - sprite.x, door.y - sprite.y) || 1;
      sprite.react(1000, k => { const a = Math.sin(Math.PI * k) ** 2 * 16; return { x: a * (door.x - sprite.x) / far, y: a * (door.y - sprite.y) / far }; });
    }
  };
  g.floatHeart = ({ x, y }) => {
    const heart = g.prop(g.streetArt.heart(), { x, y, scale: 0, layer: 'front' });
    heart.to({ scale: 1.2 * view.now.S }, 200, 'back');
    heart.to({ y: y - 90, x: x + 16 }, 900).then(() => heart.remove());
    kit.after(600, () => heart.to({ opacity: 0 }, 280));
  };
}

// What a child would really do next. Null while there is nothing to do, or while a hand would give the answer away.
function nextMove(g) {
  const { view, cart, lodger, help, hands, rounds } = g;
  if (['door', 'coda', 'show'].includes(g.phase)) return g.finale.nextMove();

  const face = view.P(0, -165);
  const give = thing => (thing ? { drag: [thing.sprite, face] } : null);
  const poked = cart.things.find(t => t.poked && t.where === 'cart');
  const anythingGoes = g.phase === 'play' || (g.phase === 'think' && !g.feeling);

  if (poked && anythingGoes) return give(poked);
  if (g.showsGesture() && (poked || cart.inHand)) return null;
  if (g.phase !== 'lonely' && lodger.poked) return null;
  // The tongue holds on to a toy that comes too early, so the child need not wait for the hands.
  if (g.phase === 'play' || g.growing) return rounds.wantsMore() ? give(cart.lying()[0]) : null;
  if (hands.busy) return null;
  if (g.phase === 'think') {
    const gift = cart.find(g.gift);
    return gift?.where === 'cart' ? give(gift) : null;
  }
  return g.phase === 'lonely' ? { drag: [lodger.sprite, face] } : null;
}
