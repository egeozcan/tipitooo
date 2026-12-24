// How friends come and go: swimming in, plumping down on the seat, floating away in a bubble.
import { Friend } from './friend.js';
import { ALONE, seatAt } from './layout.js';
import { LINES } from './lines.js';
import { TINY } from './poff.js';
import { tiltFor } from './drinking.js';

const BLOWING = 800;
const RISING = 3400;
const CLEAR = 250; // so long after the bubble has closed, whoever dives in now finds the seat empty
const smooth = k => k * k * (3 - 2 * k);

export const friendSeat = (game, friend) => () => {
  const { L, log } = game;
  const seat = seatAt(L, 1, log.tilt);
  return { x: Math.max(seat.x, L.pivot.x + friend.rx), y: seat.y + 5 };
};

export function newFriend(game, kind, layer = game.layers.seat) {
  const friend = game.add(new Friend(game, kind, layer));
  friend.sit(() => ({ x: game.L.offstage + friend.rx, y: game.L.ground - 300 }), { glued: true });
  return friend;
}

// Belongs to the seat from now on: the log weighs it.
export function seat(game, friend) {
  game.log.friend = friend;
  game.rival = friend;
  friend.moveTo(game.layers.seat);
}

// Flies in, plumps down, and tosses Poff into the air: the bigger the friend, the higher.
export async function plumpDown(game, friend, { ms = 550, height = 90 } = {}) {
  const { kit, log, poff } = game;
  seat(game, friend);
  friend.lookAt(() => poff.eyePoint);
  kit.sfx('whoosh', { pitch: 0.9, vol: 0.5 });
  friend.flapping = true;
  await friend.fly({ to: friendSeat(game, friend), ms, height });
  friend.flapping = false;
  game.bomp(friend);
  friend.play();
  const q = poff.S / friend.S;
  log.swingTo(tiltFor(q));
  log.push(-6);
  toss(game, friend.S);
}

function toss(game, S) {
  const { poff, kit } = game;
  poff.hop(0.9 * S);
  poff.react({ mouth: 'O', eyes: 'wide' }, 620);
  kit.sfx('squeak', { pitch: 1.1 });
}

// Poff can't hold his laugh: everything he drank comes out as one bubble, exactly as big as he was.
// Resolves when the bubble is off his lips; the friend floats away meanwhile. `clear`: a promise for the moment from
// which the next one may come.
export async function breatheOut(game, friend) {
  const { kit, poff, log, bubbles, sounds } = game;
  kit.cheer(game.choose(LINES.bubble, friend.name));
  poff.react({ mouth: 'shut', eyes: 'beam' }, 200);
  poff.squash.push(-3);
  await kit.wait(180);

  const bubble = bubbles.blow();
  const from = poff.S;
  const { rx, ry } = poff.shape;
  const tone = sounds.blowing(from);
  poff.lookAt(() => bubble);
  poff.setFace('blow', 'squeeze');
  log.friend = null;
  await kit.tween(BLOWING, (e, k) => {
    poff.S = from + (TINY - from) * e;
    bubble.resize(8 + (rx + 4) * e, 8 + (ry + 4) * e);
    bubble.x = poff.lips.x + bubble.rx * 0.8 * e + 10;
    bubble.y = poff.lips.y - bubble.ry * 0.35 * e;
    tone.set(k, k * BLOWING);
  }, 'inOut');
  tone.stop();
  kit.sfx('bubble', { pitch: Math.max(0.4, 60 / from) });
  bubble.squash.push(1.6);
  poff.setFace('smile', 'open');
  poff.react({ mouth: 'smile', eyes: 'beam' }, 900);
  const closed = swallow(game, friend, bubble);
  return { clear: closed.then(() => kit.wait(CLEAR)) };
}

async function swallow(game, friend, bubble) {
  const { kit, log, poff } = game;
  const from = { x: bubble.x, y: bubble.y };
  friend.lookAt(() => bubble);
  friend.takePose('up');
  await kit.tween(480, k => {
    bubble.x = from.x + (friend.x - from.x) * k;
    bubble.y = from.y + (friend.y - friend.ry - from.y) * k - Math.sin(Math.PI * k) * 30;
  }, 'inOut');
  // Bloop: a snug fit.
  kit.sfx('bubble', { pitch: 0.6 });
  kit.sfx('pop', { pitch: 0.6, vol: 0.5 });
  bubble.squash.push(-2.2);
  friend.moveTo(game.layers.air);
  bubble.sprite.front();
  friend.sit(() => ({ x: bubble.x, y: bubble.y + bubble.ry - 10 }), { glued: true });
  friend.squash.push(4);
  friend.mood = { mouth: 'snug', eyes: 'open' };
  friend.takePose('up');
  friend.lookAt(null);
  friend.calm = false;
  if (!log.friend) log.swingTo(ALONE);
  poff.lookAt(() => bubble);
  bubble.passenger = friend;
  bubble.tappable(() => popFriendBubble(game, bubble));
  game.leaving = bubble;
  kit.after(700, () => { friend.waving = true; friend.takePose('open'); friend.mood = { mouth: 'smile', eyes: 'open' }; });
  floatAway(game, friend, bubble);
}

// The log, rid of the weight, tosses the bubble off the seat. Then it takes its time.
async function floatAway(game, friend, bubble) {
  const { kit, poff } = game;
  const start = { x: bubble.x, y: bubble.y };
  const toss = 140;
  const way = start.y - toss + bubble.ry * 2 + 260;
  await kit.tween(RISING, (e, k) => {
    if (bubble.popped) return;
    bubble.y = start.y - toss * smooth(Math.min(1, (k * RISING) / 600)) - way * k ** 1.1;
    bubble.x = start.x + Math.sin(k * 7) * 26;
  }, 'linear');
  if (bubble.popped) return;
  if (poff.attention) poff.lookAt(game.rivalEyes);
  bubble.remove();
  game.drop(friend);
  if (game.leaving === bubble) game.leaving = null;
}

// Pop: the friend tumbles out, giggles, and paddles off to the right.
async function popFriendBubble(game, bubble) {
  const { kit } = game;
  const friend = bubble.passenger;
  if (bubble.popped) return;
  bubble.popped = true;
  if (game.leaving === bubble) game.leaving = null;
  const at = game.toStage(bubble);
  kit.sfx('pop', { pitch: 0.7 });
  kit.sfx('giggle', { pitch: friend.spec.ping });
  kit.sparkle(at.x, at.y, { n: 10, color: '#ffffff' });
  game.bubbles.hic(5, bubble);
  bubble.remove();
  friend.waving = false;
  friend.mood = { mouth: 'open', eyes: 'beam' };
  friend.flapping = true;
  const y = Math.max(friend.y, 260);
  await friend.fly({ to: () => ({ x: friend.x, y }), ms: 420, height: 50, tick: k => { friend.rot = 360 * k; } });
  friend.rot = 14;
  await friend.fly({ to: () => ({ x: game.L.offstage + friend.rx + 60, y: y - 60 }), ms: 1500, height: 40, bend: k => k * k });
  game.drop(friend);
}
