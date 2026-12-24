// Rounds 1 to 3: a friend swims a stroke, the child brings the phone after it, and the line she
// drew becomes the joke.
import { Call } from './call.js';
import { Trail } from './trail.js';
import { HANDOVER, START } from './layout.js';
import { ROUND_TONES } from './world.js';
import { cordHome, phoneBack, swimAlong, swimOut, wrongGuess } from './between.js';
import { crestsOf, makeGuide, VARIANTS } from './guides.js';
import { followed, nameStroke, readStroke } from './stroke.js';
import { LINES, cheerFor } from './lines.js';
import { FRIENDS } from './friends-art.js';

export const CAST = ['jelly', 'snip', 'twirl'];
const NEAR = 110, NEAR_MAX = 220; // how close to the friend the phone changes hands
const LOST_AFTER = 12000;         // moving about without a bubble for so long makes it easier

export async function playRounds(world) {
  const { kit } = world;
  const guesses = plannedGuesses(world);
  for (let round = 0; round < 3; round++) {
    kit.progress(round, 5);
    await playRound(world, round, guesses[round - 1]);
    const tone = ROUND_TONES[round];
    await Promise.all([cordHome(world, tone), toBench(world, CAST[round], round)]);
  }
  return guesses[2];
}

// Two ordinary things, one of them this play's clue, and then always something long: she's getting warmer.
function plannedGuesses({ kit, visitor }) {
  return [...kit.shuffle([kit.pick(['banana', 'teapot', 'cheese']), visitor.clue]), kit.pick(['spaghetti', 'scarf'])];
}

export function toBench({ friends, space }, id, spot) {
  const friend = friends[id];
  friend.lean({ rot: 0, x: 0 }, 100);
  return friend.hop(() => space.place('bench', spot), 380, 130).then(() => { friend.face('idle'); });
}

function chooseGuide(kit, kind) {
  const last = kit.load('guides', {});
  const variant = last[kind] ? kit.pick(VARIANTS.filter(v => v !== last[kind])) : 'A';
  kit.save('guides', { ...last, [kind]: variant });
  return makeGuide(kind, variant, !!last[kind] && kit.chance(0.5));
}

async function playRound(world, round, guess) {
  const { kit, phone } = world;
  const id = CAST[round];
  const friend = world.friends[id];
  const guide = chooseGuide(kit, FRIENDS[id].stroke);
  const task = { round, friend, guide, tries: 0, moved: 0, lostR: NEAR };
  let grabbed = false;
  const hurry = () => grabbed;

  setUp(world, task, () => { grabbed = true; });
  const reached = handover(world, task);
  if (round === 0) {
    phone.quiet = false;
    kit.after(300, () => kit.instruction(LINES.call[id]));
    kit.after(3500, () => { if (!grabbed) kit.showHint(); });
    world.trudy.setPose('point');
    kit.after(4000, () => world.trudy.setPose('rest'));
    swimAlong(world, friend, task.trail, 1600, () => false);
  } else {
    phone.quiet = true;
    introduce(world, task, guess, hurry);
  }

  for (;;) {
    await reached.next();
    const shape = judge(task, world);
    const enough = isEnough(task, shape);
    await new Call(world, {
      shape, friends: [friend], first: round === 0,
      cheer: () => praise(kit, cheerFor(kit, shape, id), enough),
    }).run();
    if (enough) {
      world.lines[round] = shape;
      friend.answered = false;
      return;
    }
    task.tries++;
    await encore(world, task, shape);
  }
}

async function praise(kit, line, enough) {
  if (enough) return kit.cheer(line);
  kit.sfx('ding');
  kit.say(line);
  await kit.wait(1200);
}

async function introduce(world, task, guess, hurry) {
  const { kit, phone } = world;
  await wrongGuess(world, guess, hurry);
  if (task.friend.answered) return;
  kit.after(200, () => {
    phone.quiet = false;
    phone.ringAt = phone.t;
    if (!task.friend.answered) kit.instruction(LINES.call[task.friend.id]);
  });
  await swimOut(world, task.friend, task.trail, 1600, hurry);
}

// A fresh cord, the bubbles, and a phone that may be taken.
function setUp(world, task, onGrab) {
  const { kit, phone } = world;
  const cord = world.newCord(ROUND_TONES[task.round]);
  cord.sprite.back();
  task.trail = new Trail(kit, world.space, task.guide, {
    big: task.tries ? 1.3 : 1,
    onPoke: pt => phone.live && !phone.dragging && phone.beckon(pt),
  });
  for (const b of task.trail.bubbles) b.sprite.back();
  task.trail.touch.back();
  phone.on = {
    grab: onGrab,
    ring: () => { task.friend.sprite.squash(); },
    isCorner: e => (task.friend.id === 'snip' ? true : e.sharp < 0.36),
    event: e => comment(kit, task, e),
    steer: task.tries >= 2 ? goal => steer(task.trail, goal) : null,
  };
  phone.touched = task.round > 0 || task.tries > 0;
  phone.setLive(true);
  world.move = () => (phone.live ? { path: task.trail.rest(phone.tip) } : null);
}

// 60% of the way is the bubbles', so even a shaky hand gets round.
function steer(trail, goal) {
  const p = trail.nearestAhead(goal);
  return p && { u: goal.u * 0.4 + p.u * 0.6, v: goal.v * 0.4 + p.v * 0.6 };
}

// Tipi has a word for corners and loops, one at most every 900 ms.
export function comment(kit, state, e) {
  if (e.type === 'loop') return word(kit, state, LINES.loop);
  if (!e.corner || !state.wantsZigzag && state.friend?.id !== 'snip') return;
  if (word(kit, state, state.zagNext ? LINES.zag : LINES.zig)) state.zagNext = !state.zagNext;
}
function word(kit, state, text) {
  if (state.quietUntil > state.clock()) return false;
  state.quietUntil = state.clock() + 900;
  kit.say(text);
  return true;
}

// Tells each time the phone gets to the friend.
function handover(world, task) {
  const { phone } = world;
  let arrived = null, waiting = null;
  task.clock = () => phone.t;
  task.quietUntil = 0;
  let last = 0;
  task.watch = tip => {
    const burst = task.trail.pass(tip);
    const dt = Math.min(200, phone.t - last);
    last = phone.t;
    task.moved = burst ? 0 : task.moved + dt;
    const near = Math.min(NEAR_MAX, NEAR + Math.max(0, (task.moved - LOST_AFTER) / 1000) * 8);
    if (Math.hypot(tip.u - HANDOVER.u, tip.v - HANDOVER.v) > near) return;
    takePhone(world, task);
    if (waiting) waiting(); else arrived = true;
  };
  phone.on.point = task.watch;
  return {
    next: () => new Promise(go => { if (arrived) go(); else waiting = go; }).then(() => { arrived = waiting = null; }),
  };
}

function takePhone(world, task) {
  const { phone, cord } = world;
  const { friend } = task;
  phone.setLive(false);
  phone.jumpTo(phone.tip);
  phone.on = {};
  world.move = () => null;
  friend.answered = true;
  // Still on the way, or still behind Trudy? Then home at a dash.
  const home = world.home();
  if (Math.hypot(friend.x - home.x, friend.y - home.y) > 20) friend.go(world.home, 200);
  friend.sprite.set({ opacity: 1 });
  friend.off.rot = 0;
  task.trail.remove();
  cord.finish(() => phone.body.center());
}

function judge(task, world) {
  const reading = readStroke(world.phone.stroke);
  const { guide } = task;
  let judgement = null;
  if (guide.kind === 'zigzag') judgement = 'zigzag';
  if (guide.kind === 'wave' && followed(reading, crestsOf(guide))) judgement = 'wave';
  return nameStroke(reading, judgement, { loopsOnly: guide.kind === 'loop' });
}

function isEnough(task, shape) {
  if (task.round === 0 || task.tries >= 2) return true;
  if (task.round === 1) return shape.loops.length > 0 || shape.reading.turns.length >= 2;
  return shape.loops.length > 0;
}

// One more: the phone comes back, and the friend shows what is still missing.
async function encore(world, task, shape) {
  const { kit, phone } = world;
  const { friend, guide } = task;
  friend.answered = false;
  friend.face('call');
  friend.trick(1300, 'call');
  await phoneBack(world);
  const line = guide.kind === 'loop' ? LINES.again.loop : shape.bumps === 'one' ? LINES.again.other : LINES.again.zigzag;
  const live = { grabbed: false };
  setUp(world, task, () => { live.grabbed = true; });
  phone.on.point = task.watch;
  kit.instruction(task.tries >= 2 ? LINES.again.follow : line);
  if (task.tries >= 2) kit.after(900, () => kit.showHint());
  while (friend.busy) await kit.wait(50);
  if (friend.answered) return;
  friend.where = world.home;
  await friend.go(() => world.space.toStage(START), 260);
  swimAlong(world, friend, task.trail, 1600, () => live.grabbed);
}
