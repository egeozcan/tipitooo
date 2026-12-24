// Between two rounds: the cord whips home, Trudy thinks of the wrong thing, and the next friend
// sets off. One thing at a time, and all of it gives way as soon as the child takes the phone.
import { HANDOVER, START } from './layout.js';
import { thoughtBubble, guess } from './art-things.js';
import { LINES } from './lines.js';

// The phone flies home on the end of the cord, which winds round Trudy.
export async function cordHome(world, tone) {
  const { kit, cord, phone, trudy } = world;
  phone.jumpTo(START);
  let end = phone.body.center();
  phone.body.trip = null;
  phone.body.where = () => end;
  phone.face('whee', 420);
  await cord.whip(400, p => { end = { ...p, scale: 1 }; });
  kit.sfx('boing', { pitch: 0.8 });
  kit.sfx('thud');
  trudy.addCoil(kit.color[tone]);
  kit.puff(trudy.x, trudy.y, { color: kit.color[tone].light });
  phone.body.go(phone.onSand, 160);
}

// The phone hops back to its start and the cord follows, without a thump.
export async function phoneBack(world) {
  const { phone, cord } = world;
  phone.jumpTo(START);
  phone.body.go(phone.onSand, 500, { height: 120, ease: 'linear' });
  phone.face('held', 500);
  await cord.whip(500);
}

// "A banana?" It shakes loose, bonks her and stays on the sand. Resolves early once hurry() says so.
export async function wrongGuess(world, id, hurry) {
  const { kit, trudy, space, pile, visitor } = world;
  const from = () => ({ ...space.place('bubble') });
  const step = async ms => { for (let t = 0; t < ms && !hurry(); t += 50) await kit.wait(50); };
  trudy.sprite.squash();
  kit.sfx('drum', { pitch: 1.6 });
  kit.after(140, () => kit.sfx('drum', { pitch: 1.6 }));
  await step(300);
  const bubble = kit.stage.add(thoughtBubble(kit, guess(kit, id)), { ...from(), scale: 0, layer: 'front' });
  bubble.el.style.pointerEvents = 'none';
  const follow = kit.onLayout(() => bubble.set(from()));
  bubble.to({ scale: 1 }, 260, 'back');
  kit.sfx('pop');
  trudy.setEyes('wide');
  if (!hurry()) kit.say(LINES.guess[id]);
  await step(480);
  trudy.setEyes('shut');
  trudy.shakeHead();
  await step(330);
  bubble.find('.inside').replaceChildren();
  bubble.to({ scale: 0 }, 180).then(() => { follow(); bubble.remove(); });
  await pile.add(id, from, () => ({ x: trudy.x + 30, y: trudy.y - 95 * trudy.sprite.scale, scale: 1 }), { clue: id === visitor.clue, fast: hurry() });
}

// The friend comes out from behind Trudy and swims its stroke, leaving the bubbles behind.
export async function swimOut(world, friend, trail, ms, hurry) {
  const { kit, trudy } = world;
  friend.gone = false;
  friend.sprite.set({ opacity: 1 });
  friend.face('call');
  await friend.go(() => ({ x: trudy.x + 95 * trudy.sprite.scale, y: trudy.y - 70 * trudy.sprite.scale, scale: 0.75 }), hurry() ? 120 : 260, { ease: 'back' });
  if (!hurry()) await kit.wait(180);
  if (friend.answered) return;
  await swimAlong(world, friend, trail, ms, hurry);
}

export async function swimAlong(world, friend, trail, ms, hurry) {
  const { kit, space, home } = world;
  await friend.swim(space, trail.guide, hurry() ? ms / 2 : ms, () => space.toStage(HANDOVER), d => trail.showUpTo(d));
  trail.showUpTo(Infinity);
  if (friend.answered) return;
  await friend.go(home, 220, { ease: 'back' });
  friend.face('call');
  kit.sfx('bubble', { vol: 0.5 });
}
