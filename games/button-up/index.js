// Button Up!: three guinea pigs in a coat open the shops while the whole street sleeps in.
import { useKit } from './art-base.js';
import { createLayout } from './layout.js';
import { createSounds } from './sounds.js';
import { LINES } from './lines.js';
import { KINDS } from './art-people.js';
import { Tower } from './tower.js';
import { Street, veilArt } from './street.js';
import { Queue } from './queue.js';
import { Dream } from './dream.js';
import { Pegs } from './pegs.js';
import { Dressing } from './dress.js';
import { Shop } from './shop.js';
import { Finale } from './finale.js';
import { flipCoins, outfit, pegsFor, pickExtras } from './wardrobe.js';

const ROUNDS = 5; // four shops and the finale
const VEIL = 0.45;
const WALK = 720; // from one shop to the next

export default async function start(kit) {
  useKit(kit);
  const game = createGame(kit);
  const { street, queue, dream } = game;
  const shops = [...kit.shuffle(['baker', 'driver']), 'florist', 'band'];
  const coins = flipCoins(kit);
  const extras = pickExtras(kit);

  street.show(shops[0]);
  queue.stand(queue.mayor, 2);
  kit.onLayout(() => game.layout());

  for (const [round, kind] of shops.entries()) {
    game.round = round;
    kit.progress(round, ROUNDS);
    const right = outfit(kind, coins);
    if (round < 3) dream.show(kind, right);
    game.introduce(round, kind);

    game.phase = 'dress';
    game.dressing = new Dressing(game, { round, right, pegged: pegsFor(kit, round, right, coins, extras), buttons: [...game.buttons] });
    await game.dressing.play();
    game.dressing = null;

    game.shop = new Shop(game, { round, kind });
    await game.shop.run();
    if (round === shops.length - 1) break;
    await game.shop.ping();
    await game.silence(); // meanwhile the Mayor hides the button
    game.cheer(kit.pick(LINES.done[kind]));
    await moveOn(game, round, shops[round + 1]);
  }
  game.finale = new Finale(game, { coins, extras });
  await game.finale.play(); // ends with kit.win()
}

// The clothes go back to the sleeper and the street walks on to the next shop.
async function moveOn(game, round, nextKind) {
  const { kit, street, queue, dream, tower, shop } = game;
  dream.hide();
  shop.giveBack();
  await Promise.all([kit.wait(700), shop.hiding]);
  tower.walking = true;
  queue.everyone(n => n.tidyUp());
  const animals = kit.shuffle([queue.mole, queue.frog]);
  const order = round === 2 ? [queue.mayor, ...animals] : [...animals, queue.mayor];
  street.dawn(round + 1, WALK);
  game.veil(VEIL, WALK);
  await Promise.all([street.scrollTo(nextKind, WALK), queue.line(order, WALK)]);
  tower.walking = false;
}

// Everything the parts of the game share.
function createGame(kit) {
  const place = createLayout(kit);
  const sounds = createSounds(kit);
  const plays = kit.load('plays', 0);
  kit.save('plays', plays + 1);
  const inside = chooseInside(kit, plays);

  const street = new Street(kit, place);
  const queue = new Queue(kit, place, inside, sounds);
  const veil = kit.stage.add('', { layer: 'back', opacity: VEIL });
  veil.el.setAttribute('pointer-events', 'none');
  const dream = new Dream(kit, place);
  const tower = new Tower(kit, sounds);
  const pegs = new Pegs(kit, place, {});

  const game = {
    kit, place, sounds, plays, inside, street, queue, dream, tower, pegs,
    round: 0, phase: 'dress', buttons: [1, 1, 1, 1], peepers: [], firstCustomer: kit.pick([queue.mole, queue.frog]),

    // --- voice: nobody talks over a joke ---
    speaking: Promise.resolve(),
    tell(text) { return (game.speaking = kit.say(text)); },
    // Resolves when Tipi has finished speaking, also any line that was started in the meantime.
    async silence() {
      for (let line; line !== game.speaking;) await (line = game.speaking);
    },
    // Waits for the line before it, and is dropped if its moment has passed.
    async tellNext(text, stillTrue = () => true) {
      await game.silence();
      if (stillTrue()) game.speaking = kit.say(text, { queue: true });
    },
    // The voice button knows the new task at once, even while the last line is still being spoken.
    instruct(text, stillTrue) {
      kit.instruction(text, { silent: true });
      return game.tellNext(text, stillTrue);
    },
    // The kit's cheer is over before its line is, so its length is worked out here; the next line queues up behind it anyway.
    cheer(line) { game.speaking = Promise.all([kit.cheer(line), kit.wait(420 + line.length * 62)]); },

    introduce(round, kind) {
      const { first, again, second, third, fourth } = LINES.dress;
      const line = [plays ? again : first, second, third, fourth][round](kind);
      if (round) game.instruct(line, () => game.phase === 'dress' && game.round === round);
      else game.speaking = kit.instruction(line);
    },

    veil(opacity, ms = 400) {
      if (opacity) veil.art(veilArt(street.veilColor));
      veil.to({ opacity }, ms);
    },

    // Waits until the child pokes one of these; resolves with it.
    pokeAny(peepers) {
      game.peepers = peepers;
      return new Promise(resolve => { game.onPeeper = resolve; });
    },

    layout() {
      street.layout();
      queue.layout();
      dream.layout();
      pegs.layout();
      tower.gliding = null;
      tower.place(game.finale?.towerSpot() || place('tower'));
      veil.art(veilArt(street.veilColor));
      game.finale?.layout();
    },
  };

  wire(game);
  return game;
}

// Ducklings the first time, then the others in turn, then anybody but the last one.
function chooseInside(kit, plays) {
  const last = kit.load('inside', '');
  const kind = plays < KINDS.length ? KINDS[plays] : kit.pick(KINDS.filter(k => k !== last));
  kit.save('inside', kind);
  return kind;
}

// Touches, idle life, and the next move.
function wire(game) {
  const { kit, tower, street, pegs, queue } = game;
  let touchedAt = 0, now = 0, whisperAt = 6000;
  const touched = () => { touchedAt = now; whisperAt = now + 6000; tower.whispering = null; };

  kit.tap(tower.sprite, pt => { touched(); poke(game, pt); });
  kit.pointer({ down: pt => { touched(); kit.sfx('tap'); kit.ring(pt.x, pt.y); } });
  street.onSleeper = () => { touched(); street.snort(); game.dressing?.bubbles?.next(); };
  street.onRattle = () => { touched(); street.rattle(); pegs.items.forEach(i => pegs.hop(i)); };
  pegs.onTouch = touched;
  queue.all.forEach(n => { n.onPoke = () => { touched(); return game.finale?.pokeNeighbour?.(n); }; });

  kit.frame((dt, t) => {
    now = t;
    game.shop?.follow();
    if (pegs.held) touched(); // thinking with a piece in the hand is not doing nothing
    if (game.dressing) game.dressing.idle = now - touchedAt > 6000;
    if (now > whisperAt && !game.finale && ['dress', 'open'].includes(game.phase) && !tower.rolling) {
      whisperAt = now + 6000;
      tower.whisper();
    }
  });

  kit.nextMove(() => {
    if (game.finale) return game.finale.move();
    if (game.phase === 'dress') return game.dressing?.move() || null;
    if (game.phase === 'button') return { tap: { x: tower.sprite.x, y: tower.sprite.y - 170 * tower.sprite.scale } };
    return game.peepers[0] ? { tap: game.peepers[0] } : null;
  });
}

// A finger on the tower means whatever is going on right now.
function poke(game, pt) {
  const { kit, tower, sounds } = game;
  if (game.finale) return void game.finale.poke(pt);
  if (game.phase === 'button') {
    if (tower.buttonUp() === 0) game.onShut();
    return;
  }
  const peeper = nearestPeeper(game, pt);
  if (peeper) {
    game.peepers = [];
    game.onPeeper(peeper);
    return;
  }
  const at = tower.toLocal(pt);
  const cloth = clothAt(tower, at[1]);
  if (cloth) tower.react(cloth);
  if (tower.coat?.shut) {
    tower.coat.wriggle(2);
    sounds.giggle(0.9);
    sounds.mmf();
    tower.stack.forEach((b, i) => b.sway.kick((at[0] > 0 ? -1 : 1) * 60 * (i + 1)));
  } else {
    tower.poke(at);
    tower.coat?.wriggle(1);
  }
  kit.ring(pt.x, pt.y);
}

// Small fingers aim roughly: anything within a hand's width counts.
function nearestPeeper({ peepers, kit }, pt) {
  const distance = p => { const c = p.center(); return Math.hypot(c.x - pt.x, c.y - pt.y); };
  return peepers.filter(p => kit.near(p.center(), pt, 160)).sort((a, b) => distance(a) - distance(b))[0];
}

// The hat or the boots, if the finger is on them.
function clothAt(tower, y) {
  const { hats, boots } = tower;
  if (hats.length && y < tower.top.y - 40) return hats[hats.length - 1];
  return boots && y > -52 && !tower.rolling ? boots : null;
}
