// The running gag: Pim creeps up, he can be held back for a moment, he leaps, and Bubble goes PFFFT.
import { LINES } from './lines.js';
import { Piece } from './piece.js';

const MAX_POKES = 3;
const PAUSE_CAP = 5500;

// ---- the way there ----

// Everything goes quiet and Pim is overcome by joy.
export function gasp(game) {
  const { kit, pim, bubble, sounds } = game;
  sounds.gasp();
  pim.mood.set('gasp');
  pim.tremble(0.7);
  pim.gazeAt = () => bubble.center;
  pim.springs.arms.kick(160);
  bubble.mood.set('worried');
  bubble.gazeAt = () => pim.center;
  // Unless a quick finger has sent him flying already.
  kit.after(260, () => pim.mover.trip || pim.hopTo(pim.mover.at, { height: 26, loud: 0.2 }));
}

// A hop closer, and Bubble pulls in his tummy by one notch, so they never quite touch.
export async function creep(game, notches, opts) {
  const { kit, pim, bubble } = game;
  kit.after(120, () => {
    if (pim.mover.at.creep !== notches) return;
    bubble.tuckIn(notches);
    kit.sfx('squeak', { pitch: 0.55 + 0.08 * notches, vol: 0.45 });
  });
  await pim.hopTo({ creep: notches }, { ms: 240, height: 34, ...opts });
}

const GAGS = {
  // Hop, freeze, look at the child as if nothing had happened.
  async tiptoe(game, alive) {
    const { kit, pim } = game;
    for (let n = 1; n <= 3 && alive(); n++) {
      pim.mood.set('joy');
      pim.tremble(0);
      await creep(game, n);
      if (!alive()) return;
      pim.mood.set('innocent');
      pim.gazeAt = null;
      await kit.wait(620);
      if (alive()) pim.gazeAt = () => game.bubble.center;
    }
    longing(game, alive);
  },
  // Looks at the sky, whistles a little tune, and happens to slide sideways.
  async whistle(game, alive) {
    const { kit, pim, bubble } = game;
    pim.tremble(0);
    pim.gazeAt = null;
    pim.mood.set('innocent');
    for (let n = 1; n <= 3 && alive(); n++) {
      ['E5', 'D5', 'C5'].forEach((note, i) => kit.note(note, { type: 'flute', ms: 130, delay: i * 170, vol: 0.4 }));
      kit.after(160, () => alive() && bubble.tuckIn(n));
      pim.mover.go({ creep: n }, 560, { ease: 'inOut' });
      await kit.wait(860);
    }
    longing(game, alive);
  },
  // Closer, closer... and away again? Phew. Then he spins round.
  async phew(game, alive) {
    const { kit, pim, bubble, sounds } = game;
    for (let n = 1; n <= 3 && alive(); n++) {
      await creep(game, n);
      await kit.wait(160);
    }
    if (!alive()) return;
    pim.tremble(0);
    pim.mood.set('serious');
    pim.gazeAt = () => ({ x: pim.center.x + kit.pos(400, 60), y: pim.center.y + kit.pos(0, 400) });
    await kit.wait(500);
    if (!alive()) return;
    await creep(game, 1, { height: 60 });
    if (!alive()) return;
    bubble.mood.set('relieved');
    bubble.tuckIn(0);
    bubble.springs.bounce.kick(-3);
    sounds.oh();
    await kit.wait(700);
    if (!alive()) return;
    bubble.mood.set('glad');
    await kit.wait(500);
    if (!alive()) return;
    pim.gazeAt = () => bubble.center;
    pim.mood.set('gasp');
    pim.tremble(1);
    bubble.mood.set('worried');
  },
  async quickly(game, alive) {
    await creep(game, 1);
    if (alive()) await creep(game, 2);
  },
};

function longing(game, alive) {
  if (!alive()) return;
  game.pim.mood.set('gasp');
  game.pim.gazeAt = () => game.bubble.center;
  leanOver(game, 0.7);
}

// So close that Bubble has to pull in everything he has.
export function leanOver({ pim, bubble }, share) {
  pim.leanIn(share);
  pim.tremble(1);
  bubble.tuckIn(3 + 3.4 * share);
}

// After round 1 nobody has been warned yet: pure joy, and off he goes.
export async function firstPause(game) {
  gasp(game);
  game.kit.say(LINES.happy, { queue: true });
  game.bubble.mood.set('glad');
  await game.kit.wait(600);
}

// The child can poke Pim back to his cloud, up to three times. He means it every time.
export async function holdBack(game, gag, line) {
  const { kit, pim } = game;
  let pokes = 0;
  let act = {}; // the gag that is playing; replaced as soon as he is poked
  let onPoked = null;

  gasp(game);
  game.next = () => (onPoked ? { tap: pim.sprite } : null);
  pim.onPoke = () => {
    if (!onPoked) return false;
    pokes++;
    game.everPoked = true;
    onPoked(true);
    return true;
  };
  const poked = () => new Promise(resolve => { onPoked = pokes < MAX_POKES ? resolve : null; });
  const said = kit.say(line, { queue: true }).then(() => kit.wait(1500));
  const firstLeap = Promise.race([said, kit.wait(PAUSE_CAP)]);

  let play = async alive => {
    if (!game.everPoked) await showHowToPoke(game);
    if (alive()) await GAGS[gag](game, alive);
  };
  let leapTime = firstLeap;
  for (;;) {
    const mine = (act = {});
    const alive = () => act === mine;
    const stopped = poked();
    play(alive);
    const wasPoked = await Promise.race([stopped, leapTime.then(() => false)]);
    act = onPoked = null;
    if (!wasPoked) break;
    await springBack(game, pokes === 1 && !game.toldPhew);
    game.toldPhew = true;
    play = nextAlive => GAGS.quickly(game, nextAlive);
    leapTime = kit.wait(1200);
  }
  pim.onPoke = null;
  game.endTurn();
}

// The hint hand pokes him, and he trembles on the spot until it has shown that once.
export async function showHowToPoke({ kit }) {
  await kit.wait(500);
  kit.showHint();
  await kit.wait(950);
}

// Back on his cloud. He looks at his prickles, he understands... and he forgets.
async function springBack(game, tell) {
  const { kit, pim, bubble, sounds } = game;
  flinch(game);
  if (tell) kit.say(LINES.phew);
  await kit.wait(420);
  pim.mood.set('sheepish');
  pim.twang(kit.pick(pim.spikes));
  bubble.mood.set('relieved');
  await kit.wait(330);
  pim.mood.set('serious');
  pim.sprite.nod();
  await kit.wait(420);
  pim.mood.set('gasp');
  pim.gazeAt = () => bubble.center;
  sounds.lightUp();
  bubble.mood.set('worried');
}

// Boing: whatever he was up to, he flies back home and Bubble can breathe out.
export function flinch({ kit, pim, bubble }) {
  kit.sfx('boing', { pitch: 1.15 });
  pim.tremble(0);
  pim.leanIn(0);
  pim.mood.set('oh');
  pim.gazeAt = null;
  pim.springs.bounce.kick(8);
  pim.springs.arms.kick(220);
  pim.mover.go('home', 340, { height: 120, ease: 'linear' }).then(landed => landed && pim.land(0.4));
  bubble.tuckIn(0);
  bubble.springs.bounce.kick(-3);
}

// ---- the hug ----

export async function leap(game) {
  const { kit, pim, bubble, sounds } = game;
  pim.tremble(0);
  pim.leanIn(0);
  pim.mood.set('joy');
  sounds.lightUp();
  pim.springs.bounce.kick(9);
  bubble.mood.set('startled');
  await kit.wait(130);
  kit.sfx('whoosh', { pitch: 1.3 });
  await pim.mover.go('hug', 300, { height: 120, ease: 'linear' });
  bubble.tuckIn(0);
  bubble.springs.bounce.kick(5);
  bubble.springs.sway.kick(50);
  pim.springs.bounce.kick(6);
  kit.sfx('thud', { pitch: 1.5, vol: 0.4 });
  pim.mood.set('bliss');
  bubble.mood.set('bliss');
  bubble.gazeAt = pim.gazeAt = null;
  floatHeart(game);
  await kit.wait(400);
}

async function floatHeart({ kit, pim }) {
  const heart = kit.stage.add(kit.art.heart(34), { x: pim.center.x - 60, y: pim.center.y - 330, scale: 0, layer: 'front' });
  heart.sway(12, 900);
  heart.to({ scale: 1 }, 260, 'back');
  await heart.to({ y: heart.y - 150 }, 1100, 'out');
  await heart.to({ opacity: 0, scale: 0.6 }, 200);
  heart.remove();
}

// Tk, tk, tk: the prickles pull the next pieces out of Bubble.
export async function tearOut(game, holes, hooks) {
  const { kit, bubble } = game;
  bubble.mood.set('startled');
  const slots = holes.map(spec => bubble.addHole(spec)).flatMap(hole => hole.slots);
  const leaps = [];
  game.pieces = [];
  bubble.leaking = true;
  for (const [i, slot] of slots.entries()) {
    const piece = new Piece(game, slot, hooks[i]);
    slot.hole.tear(slot);
    game.pieces.push(piece);
    leaps.push(piece.leap());
    await kit.wait(110);
  }
  await Promise.all(leaps);
}
