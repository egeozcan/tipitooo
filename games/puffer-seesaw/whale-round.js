// Round 4: she is ENORMOUS. She lowers herself ever so carefully, and it is no use at all.
import { Filling, FITS } from './drinking.js';
import { Friend } from './friend.js';
import { seatAt } from './layout.js';
import { KINDS } from './kinds.js';
import { LINES } from './lines.js';
import { friendSeat, seat } from './seating.js';
import { Shadow, Whale } from './whale.js';

const SOUVENIRS = ['boat', 'feather', 'melon'];
const STAIRS = ['G4', 'E4', 'C4', 'G3'];

// `cast`: the friends of this play, small to big. Resolves when Poff is as big as she is.
export async function whaleRound(game, cast) {
  game.shadow = new Shadow(game, game.layers.far);
  const whale = await sheArrives(game);
  const instruction = game.instruct(LINES.whale);
  const stairs = new Staircase(game, cast, instruction);
  await game.play(new Filling(game, whale, { pause: 500, teach: true, tooBig: FITS.to, onSize: S => stairs.reached(S) }));
  await level(game, whale);
  return whale;
}

async function sheArrives(game) {
  const { kit, log, poff, layers } = game;
  // Tipi has finished, the last bubble is on its way, and the pearl starts to tremble.
  const trembling = kit.every(70, () => log.pearl.react(60, k => ({ y: -5 * Math.sin(Math.PI * k) })));
  const shaking = kit.every(210, () => { kit.sfx('drum', { pitch: 0.4, vol: 0.12 }); game.tremble = 0.5; });
  const whale = game.add(new Whale(game, layers.seat));
  whale.sit(() => ({ x: game.L.offstage + 1500, y: 0 }), { glued: true });
  await game.shadow.glideTo(() => friendSeat(game, whale)(), 850);
  trembling();
  shaking();
  poff.react({ mouth: 'shut', eyes: 'wide' }, 1400);
  whale.eep();
  await kit.wait(250);

  let into = 0;
  let above = 74;
  whale.sit(() => {
    const spot = friendSeat(game, whale)();
    return { x: spot.x + (1 - into) * (game.L.offstage + 700 - spot.x), y: spot.y - above };
  }, { glued: true });
  whale.react({ mouth: 'oh' }, 900);
  kit.after(380, () => game.say(LINES.nobody));
  await kit.tween(640, k => { into = k; }, 'out');
  // She looks at the seat, at Poff, at the seat.
  const theSeat = () => seatAt(game.L, 1, log.tilt);
  for (const point of [theSeat, () => poff.eyePoint, theSeat]) {
    whale.lookAt(point);
    await kit.wait(230);
  }
  whale.mood = { mouth: 'snug', eyes: 'squeeze' };
  for (let i = 0; i < 3; i++) {
    kit.sfx('click', { pitch: 0.9, vol: 0.5 });
    const from = above;
    await kit.tween(200, k => { above = from + (74 * (1 - (i + 1) / 3) - from) * k; }, 'inOut');
  }
  game.shadow.hide();
  await kit.wait(200);

  // Then the log gives way.
  seat(game, whale);
  whale.sit(friendSeat(game, whale), { glued: true });
  whale.takePose('cover');
  whale.mood = { mouth: 'oh', eyes: 'wide' };
  log.heavy = true;
  log.swingTo(-1);
  log.speed = -12;
  await kit.wait(170);
  game.quake();
  await launchPoff(game, whale);
  return whale;
}

// Out of the top of the picture, and back with something from up there on his cap.
// Resolves when he turns round up there: whoever presses now catches a Poff who swells while he is still falling.
function launchPoff(game, whale) {
  const { kit, poff } = game;
  const last = kit.load('souvenir', null);
  const souvenir = kit.pick(SOUVENIRS.filter(s => s !== last));
  kit.save('souvenir', souvenir);
  poff.react({ mouth: 'O', eyes: 'wide' }, 1200);
  poff.lookAt(() => whale.eyePoint);
  kit.sfx('slide', { pitch: 1.6 });
  poff.takeSeat();
  return new Promise(turned => {
    poff.fly({
      ms: 1100, height: 1100,
      tick: k => {
        poff.lean.value = 360 * 2 * k;
        if (k < 0.6) return;
        turned();
        if (poff.souvenir === souvenir) return;
        poff.wear(souvenir);
        kit.sfx('squeak', { pitch: 0.8, vol: 0.4 });
      },
    }).then(() => {
      poff.lean.set(0);
      kit.sfx('giggle', { pitch: 1.4 });
      poff.react({ mouth: 'smile', eyes: 'beam' }, 900);
      sheRelaxes(game, whale);
    });
  });
}

function sheRelaxes(game, whale) {
  whale.sit(friendSeat(game, whale));
  if (whale.pose === 'cover') whale.takePose('rest');
  whale.mood = { mouth: 'smile', eyes: 'open' };
  whale.lookAt(() => game.poff.eyePoint);
}

// Each time he has reached a friend's size, that friend swims over his head, measures with a flat hand,
// and disappears behind the whale: small to big, for eyes and ears.
class Staircase {
  constructor(game, cast, instruction) {
    this.game = game;
    this.left = cast.map((kind, i) => ({ kind, size: KINDS[kind].S, note: STAIRS[i] }));
    this.mayTalk = false;
    instruction.then(() => { this.mayTalk = true; });
  }

  reached(S) {
    while (this.left.length && S >= this.left[0].size) this.passBy(this.left.shift());
  }

  async passBy({ kind, note }) {
    const { game } = this;
    const { kit, poff } = game;
    const friend = game.add(new Friend(game, kind, game.layers.far));
    if (this.mayTalk) game.say(`${friend.name}!`);
    kit.note(note, { type: 'brass', vol: 0.5, ms: 420 });
    kit.sfx('whoosh', { vol: 0.4 });
    friend.calm = false;
    friend.takePose('wide');
    friend.flapping = true;
    friend.lookAt(() => poff.eyePoint);
    let k = 0;
    friend.sit(() => {
      const { L } = game;
      const start = { x: -friend.rx - 260, y: L.ground - 420 };
      const head = { x: poff.x, y: poff.top - 34 };
      const end = { x: L.pivot.x + 330, y: L.ground - 60 };
      const [a, b, j] = k < 0.5 ? [start, head, k * 2] : [head, end, k * 2 - 1];
      const bow = Math.sin(Math.PI * j) * (k < 0.5 ? 90 : 60);
      return { x: a.x + (b.x - a.x) * j, y: a.y + (b.y - a.y) * (k < 0.5 ? 1 - (1 - j) ** 2 : j ** 2) - bow };
    }, { glued: true });
    await kit.tween(620, v => { k = v / 2; friend.rot = 14 - 14 * v; }, 'out');
    friend.gesture('pat', 260);
    await kit.wait(140);
    await kit.tween(620, v => { k = 0.5 + v / 2; friend.rot = 26 * v; }, 'in');
    game.drop(friend);
  }
}

// 350 ms of complete silence. She opens one eye. She isn't sinking.
async function level(game, whale) {
  const { kit, poff, log } = game;
  game.interlude();
  log.goal = 0;
  whale.mood = { mouth: 'snug', eyes: 'squeeze' };
  whale.takePose('open');
  whale.lookAt(() => poff.eyePoint);
  poff.setFace('shut', 'wide');
  poff.lookAt(() => whale.eyePoint);
  await kit.wait(650);
  whale.mood = { mouth: 'open', eyes: 'wide' };
  whale.eep(1.9, 0.6);
  kit.note('C3', { type: 'brass', vol: 0.7, ms: 700 });
  whale.spout(2200);
  whale.takePose('up');
  whale.squash.push(1.4);
  poff.setFace('smile');
  poff.react({ mouth: 'smile', eyes: 'beam' }, 1600);
  const at = game.toStage(log.pearl);
  kit.sparkle(at.x, at.y - 60, { n: 16 });
  kit.sfx('yay');
  game.say(LINES.asWhale);
  await kit.wait(1100);
  whale.mood = { mouth: 'smile', eyes: 'open' };
  whale.takePose('rest');
}
