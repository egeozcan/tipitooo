// Round 4: the child stops the hug for good, and builds Pim a padded coat out of jigsaw pieces.
import { COAT, coatOutline, coatPiece, coatSeams, pompomButton } from './art-coat.js';
import { flap } from './art-pim.js';
import { STUCK } from './art-things.js';
import { creep, flinch, gasp, leanOver, showHowToPoke } from './hug.js';
import { LINES } from './lines.js';
import { Rider } from './rider.js';
import { distance } from './tools.js';

const PIECE_NOTES = ['C4', 'E4', 'G4', 'C5'];
const OWN_REACH = 130;
const OTHER_REACH = 70;

// He is a finger's width away from the next PFFFT, and Tipi says nothing. Only a poke helps.
export async function stopHim(game) {
  const { kit, pim, bubble, sounds } = game;
  let onPoked = null;
  const poked = new Promise(resolve => { onPoked = resolve; });
  pim.onPoke = () => {
    if (!onPoked) return false;
    onPoked(true);
    onPoked = null;
    return true;
  };
  game.next = () => (onPoked ? { tap: pim.sprite } : null);

  gasp(game);
  bubble.parkPatches();
  hangThere(game, () => onPoked);
  const patience = game.everPoked ? 4900 : 6500;
  const stopped = await Promise.race([poked, kit.wait(patience).then(() => false)]);
  onPoked = null;
  pim.onPoke = null;
  game.endTurn();

  flinch(game);
  kit.say(stopped ? LINES.stopped : LINES.waitPim);
  await kit.wait(420);
  pim.mood.set('sheepish');
  bubble.mood.set('relieved');
  pim.comb();
  await kit.wait(680);
  // This time his face does not light up again.
  pim.mood.set('oh');
  sounds.oh();
  await kit.wait(420);
  bubble.mood.set('wink');
}

async function hangThere(game, waiting) {
  const { kit } = game;
  if (!game.everPoked) await showHowToPoke(game);
  for (let n = 1; n <= 3; n++) {
    await kit.wait(n === 1 && game.everPoked ? 420 : 200);
    if (!waiting()) return;
    await creep(game, n);
  }
  if (!waiting()) return;
  leanOver(game, 1);
}

export async function buildCoat(game) {
  const { kit, pim, bubble, sounds } = game;
  const waiting = new Set();
  let misses = 0;

  wearLooseThings(game);
  pim.coated = true;
  const coat = pim.sprite.find('.coat');
  const outline = kit.stage.add(coatOutline(kit), { parent: coat, opacity: 0 });
  await kit.wait(250);
  await flyOut();
  outline.to({ opacity: 1 }, 300);
  kit.instruction(LINES.coat, { queue: true });
  pim.mood.set('hopeful');
  pim.gazeAt = () => bubble.center;
  bubble.mood.set('glad');

  const pointOf = name => pim.at(...COAT[name].slot);
  game.next = () => {
    const [piece] = waiting;
    return piece ? { drag: [piece.sprite, pointOf(piece.name)] } : null;
  };
  await new Promise(resolve => waiting.forEach(piece => makeDraggable(piece, resolve)));
  game.next = () => null;
  outline.remove();
  await puffUpTheRest(game);

  // Four quilted parts shoot out of the basket and cling to Bubble's tummy like socks to a balloon.
  async function flyOut() {
    const places = [
      ...kit.shuffle([-102, 102]).map(x => [x, 0]),
      ...kit.shuffle([-85, 85]).map(x => [x, 152]),
    ];
    bubble.lid.setAttribute('transform', 'rotate(-28 -60 344)');
    kit.sfx('click', { pitch: 0.7 });
    await Promise.all(Object.keys(COAT).map(async (name, i) => {
      await kit.wait(i * 120);
      const start = bubble.at(0, 335);
      const { slot: [x, y] } = COAT[name];
      const sprite = kit.stage.add(`<g transform="translate(${-x} ${-y})">${coatPiece(kit, name)}</g>`, { ...start, scale: 0.2, rot: 0 });
      const piece = new Rider(kit, sprite, () => ({ ...bubble.at(...places[i]), scale: 1, rot: 0 }));
      piece.name = name;
      waiting.add(piece);
      kit.sfx('whoosh', { pitch: 1.2 + i * 0.1, vol: 0.5 });
      await kit.tween(420, (k, raw) => {
        const seat = piece.seat();
        sprite.set({
          x: start.x + (seat.x - start.x) * k + Math.sin(raw * Math.PI) * (i % 2 ? 160 : -160),
          y: start.y + (seat.y - start.y) * k,
          scale: 0.2 + 0.8 * k,
          rot: (1 - k) * 200,
        });
      }, 'inOut');
      piece.sit();
      sprite.squash();
      sounds.crackle();
      bubble.springs.bounce.kick(3);
    }));
    bubble.lid.setAttribute('transform', '');
  }

  function makeDraggable(piece, resolve) {
    piece.makeDraggable({
      hit: 70,
      lift: 1.08,
      targets: () => targetsFor(piece),
      onGrab: () => {
        kit.sfx('squeak', { pitch: 0.8 });
        pim.gazeAt = () => piece.sprite;
      },
      onDrop: target => (target.fits ? wear(piece, resolve) : bounceOff(piece, target)),
      onReturn: () => sounds.crackle(),
    });
  }

  function targetsFor(piece) {
    const own = { ...pointOf(piece.name), fits: true, r: OWN_REACH };
    if (misses >= 4) return [{ ...own, r: OWN_REACH * 2 }];
    const others = [...waiting].filter(p => p !== piece).map(p => ({ ...pointOf(p.name), r: OTHER_REACH }));
    // Close neighbours count as his own place: only a clearly different choice is a miss.
    return [own, ...others.filter(o => distance(o, own) > OWN_REACH)];
  }

  function wear(piece, resolve) {
    waiting.delete(piece);
    piece.state = 'away';
    zipIn(piece).then(() => waiting.size || resolve());
    return true;
  }

  async function zipIn(piece) {
    const { name, sprite } = piece;
    const [x, y] = COAT[name].slot;
    const at = pointOf(name);
    const done = Object.keys(COAT).length - waiting.size;
    await sprite.to({ x: at.x, y: at.y, scale: 1 }, 100);
    piece.remove();
    const worn = kit.stage.add(`<g transform="translate(${-x} ${-y})">${coatPiece(kit, name)}</g>`, { parent: coat, x, y, scale: 0.8 });
    worn.to({ scale: 1 }, 520, 'elastic');
    COAT[name].hides.forEach(sel => pim.sprite.findAll(sel).forEach(el => tuckAway(game, el)));
    floomp(game, at);
    sounds.hum(PIECE_NOTES[done - 1]);
    pim.mood.flash('bliss', 700);
    pim.gazeAt = null;
    if (waiting.size) kit.say(LINES.puffy[done - 1]);
    await kit.wait(420);
    worn.pop();
  }

  // The prickles bounce it off like a trampoline, and the right ones shiver.
  async function bounceOff(piece, target) {
    misses++;
    piece.state = 'away';
    kit.sfx('boing', { pitch: 1.2 });
    kit.miss();
    kit.say(LINES.coatMiss);
    if (misses === 2) outline.art(coatOutline(kit) + coatSeams(kit));
    pim.mood.flash('squeezed', 400);
    shiver(COAT[piece.name].hides[0]);
    const { sprite } = piece;
    await sprite.to({ x: target.x, y: target.y - 60, rot: 25 }, 160);
    if (sprite.dragging) return false;
    sprite.to({ rot: 0 }, 300);
    piece.glideHome();
    return false;
  }

  function shiver(group) {
    const own = pim.spikes.filter(spike => spike.el.closest(group));
    for (let i = 0; i < 2; i++) kit.after(i * 320, () => own.forEach(spike => pim.bend(spike)));
    sounds.twang('E5');
  }
}

// The sock and the toast hop down onto the pot, out of the way.
function wearLooseThings({ kit, pim }) {
  pim.stuck.slice(0, 2).forEach((thing, i) => {
    Object.assign(thing, { x: i ? 60 : -60, y: 178 });
    thing.sprite.hop(thing.x, thing.y, 380, 60);
    kit.sfx('pop', { pitch: 1 + i * 0.2, vol: 0.5 });
  });
}

function floomp({ kit, pim, sounds }, at) {
  sounds.floomp();
  pim.springs.bounce.kick(6);
  kit.puff(at.x, at.y, { n: 9, color: kit.color.sand.light });
  for (let i = 0; i < 4; i++) dropFeather(kit, at);
}

async function dropFeather(kit, at) {
  const feather = kit.stage.add(STUCK.feather.draw(kit), { ...at, scale: 0.5, rot: kit.rand(0, 360), layer: 'front' });
  feather.el.setAttribute('pointer-events', 'none');
  feather.sway(30, 700);
  await feather.to({ x: at.x + kit.rand(-170, 170), y: at.y - kit.rand(60, 170) }, 420, 'out');
  await feather.to({ y: feather.y + 190, opacity: 0 }, 1100, 'linear');
  feather.remove();
}

// Prickles vanish at once; a hook curls up and slips under the fleece with a squeak.
async function tuckAway({ kit }, el) {
  if (el.classList.contains('hook')) {
    const root = el.classList.contains('hook-up') ? [-138, -4] : [-138, 62];
    kit.sfx('squeak', { pitch: 1.1, vol: 0.5 });
    await kit.tween(200, k => {
      const s = Math.max(0.01, 1 - k);
      el.setAttribute('transform', `translate(${root}) rotate(${k * 60}) scale(${s}) translate(${-root[0]} ${-root[1]})`);
    });
  }
  el.setAttribute('display', 'none');
}

// The last FLOOMP comes by itself: the ear flaps unroll over the prickles beside his face.
async function puffUpTheRest(game) {
  const { kit, pim } = game;
  await kit.wait(450);
  const [left, right] = pim.els.flaps;
  for (const el of [left, right]) el.setAttribute('transform', '');
  floomp(game, pim.at(0, -110));
  await kit.tween(420, k => {
    left.innerHTML = flap(kit, 'L', k);
    right.innerHTML = flap(kit, 'R', k);
  }, 'back');
  pim.sprite.findAll('.sp-headL, .sp-headR').forEach(el => el.setAttribute('display', 'none'));
  const button = kit.stage.add(pompomButton(kit), { parent: pim.sprite.find('.coat'), x: 14, y: 6, scale: 0 });
  button.to({ scale: 1 }, 300, 'back');
  kit.sfx('squeak', { pitch: 1.2 });
  pim.mood.set('joy');
}
