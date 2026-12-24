// The core of the game: take a piece off Pim's prickles and press it back into its hole.
//
// One number tells the child whether a piece belongs where it is held: `loose`. Over its own hole
// it falls to almost nothing, and the piece, the air, the noise and Bubble's face all calm down
// together. Over any other hole it stays at 1, and everything flaps and squirts and rattles.
import { jets } from './art-shapes.js';
import { misfitOffset } from './hole.js';
import { LINES } from './lines.js';
import { clamp, distance, lerp, mixPoints } from './tools.js';

const NEAR = 150;
const REACH = { own: 170, other: 90, whole: 330, helped: 260 };
const MISFIT_MS = 650;
const GRAIN_MS = 120;

// Resolves with the hole that was finished last. anywhere: any spot on Bubble will do (round 1).
export async function patch(game, { anywhere = false } = {}) {
  const { kit, bubble, pim, sounds } = game;
  const { pieces } = game;
  const waiting = new Set(pieces);
  let placed = 0;
  let misses = 0;
  let grainIn = 0;
  let giggleIn = 0;

  const openSlots = () => bubble.openHoles.flatMap(h => h.missing);
  const pointOf = slot => slot.hole.point(slot);
  const middleOf = hole => hole.sprite.center();

  bubble.leaking = true;
  bubble.mood.set('flat');
  pim.lively = true;
  pim.mood.set('glad');
  game.next = nextMove;
  const stopFeeling = kit.frame(dt => waiting.forEach(piece => feel(piece, dt)));

  const lastHole = await new Promise(resolve => {
    for (const piece of pieces) {
      piece.makeDraggable({
        hit: 80,
        targets: () => targetsFor(piece),
        onGrab: () => pickUp(piece),
        onDrop: target => (target.fits ? fit(piece, resolve) : misfit(piece, target.slot)),
        onReturn: () => {
          piece.skewer(true);
          pim.quiver(piece.hookIndex);
        },
      });
    }
  });
  stopFeeling();
  bubble.leaking = false;
  bubble.gazeAt = null;
  pim.lively = false;
  game.next = () => null;
  return lastHole;

  function nextMove() {
    const todo = [...waiting];
    // A half-filled picture is the easiest place to go on.
    const piece = todo.find(p => p.slot.hole.missing.length < p.slot.hole.slots.length) || todo[0];
    if (!piece) return null;
    // A piece that is still tumbling home is best picked up where it will hang.
    return { drag: [piece.sprite.dragging ? piece.sprite : piece.seat(), pointOf(piece.slot)] };
  }

  function targetsFor(piece) {
    const own = { fits: true, r: REACH.own * bubble.size };
    const list = [{ ...pointOf(piece.slot), ...own }];
    if (misses >= 4) return [{ ...list[0], r: REACH.helped * bubble.size }];
    if (anywhere) return [...list, { ...bubble.center, fits: true, r: REACH.whole * bubble.size }];
    if (piece.slot.hole.picture) list.push({ ...middleOf(piece.slot.hole), ...own });
    for (const slot of openSlots()) {
      if (slot.hole !== piece.slot.hole) list.push({ ...pointOf(slot), slot, r: REACH.other * bubble.size });
    }
    return list;
  }

  function pickUp(piece) {
    piece.trial = null;
    piece.skewer(false);
    pim.quiver(piece.hookIndex);
    pim.springs.arms.kick(60);
    pim.mood.flash('joy', 450);
    bubble.gazeAt = () => piece.sprite;
    pim.gazeAt = () => piece.sprite;
    if (misses >= 2) piece.slot.hole.glow = true;
    giggleIn = 500;
  }

  // ---- while a piece is in the air ----

  function feel(piece, dt) {
    if (piece.trial) return;
    if (!piece.sprite.dragging) {
      if (piece.holding) letGo(piece);
      return;
    }
    piece.holding = true;
    const near = nearestHole(piece);
    for (const hole of bubble.openHoles) hole.blow(hole === near?.hole ? breathOf(near) : null);
    piece.loose = near ? near.loose : 0;
    bubble.mood.set(near ? feelingAbout(near, dt) : bubble.feeling(placed / pieces.length));
    if (near) rattle(piece, near.loose, dt);
    if (misses >= 4) leanTowards(piece);
  }

  function letGo(piece) {
    piece.holding = false;
    piece.loose = 0;
    piece.slot.hole.glow = false;
    for (const hole of bubble.openHoles) hole.blow(null);
    bubble.springs.leanX.target = bubble.springs.leanY.target = 0;
    bubble.gazeAt = pim.gazeAt = null;
    if (!bubble.mood.flashing) bubble.mood.set(bubble.feeling(placed / pieces.length));
  }

  // Which hole is it over, and how badly does the air still get past it?
  function nearestHole(piece) {
    const reach = NEAR * bubble.size;
    let best = null;
    for (const slot of openSlots()) {
      const { hole } = slot;
      const mine = hole === piece.slot.hole;
      let d = distance(piece.sprite, pointOf(mine ? piece.slot : slot));
      if (mine && hole.picture) d = Math.min(d, distance(piece.sprite, middleOf(hole)));
      if (d < reach && (!best || d < best.d)) best = { hole, d, mine, loose: mine ? Math.max(0.05, d / reach) : 1 };
    }
    return best;
  }

  function breathOf({ mine, loose }) {
    return mine ? { length: 110 * loose, loose } : { length: 150, spread: 75, loose };
  }

  function feelingAbout({ mine, loose }, dt) {
    if (mine) return loose < 0.25 ? 'bliss' : loose < 0.55 ? 'glad' : 'unsure';
    giggleIn -= dt;
    if (giggleIn > 0) return 'unsure';
    if (giggleIn < -900) {
      kit.sfx('giggle', { pitch: 0.8 + placed * 0.1, vol: 0.5 });
      giggleIn = 0;
    }
    return 'ticklish';
  }

  // The raspberry can be played: across changes the pitch, up and down the flutter.
  function rattle(piece, loose, dt) {
    grainIn -= dt;
    if (grainIn > 0 || loose < 0.08) return;
    grainIn = GRAIN_MS;
    const { w, h } = kit.stage;
    sounds.raspberry({
      hz: lerp(75, 190, clamp(piece.sprite.x / w, 0, 1)),
      flutter: lerp(34, 18, clamp(piece.sprite.y / h, 0, 1)),
      ms: 140,
      vol: 0.26 * loose,
    });
  }

  function leanTowards(piece) {
    const hole = pointOf(piece.slot);
    bubble.springs.leanX.target = clamp((piece.sprite.x - hole.x) * 0.2, -30, 30);
    bubble.springs.leanY.target = clamp((piece.sprite.y - hole.y) * 0.2, -30, 30);
  }

  // ---- letting go over a hole ----

  function fit(piece, resolve) {
    waiting.delete(piece);
    piece.state = 'away';
    letGo(piece);
    bubble.mood.set('bliss');
    press(piece).then(hole => { if (placed === pieces.length) resolve(hole); });
    return true;
  }

  async function press(piece) {
    const { slot, sprite } = piece;
    const { hole } = slot;
    const from = { x: sprite.x, y: sprite.y };
    const far = distance(from, pointOf(slot)) > 45;
    if (far) sounds.raspberry({ hz: 90, to: 260, flutter: 30, ms: 250, vol: 0.2 });
    await kit.tween(far ? 250 : 90, k => sprite.set({ ...mixPoints(from, pointOf(slot), k), rot: 0 }), 'inOut');
    piece.remove();
    sounds.thup();
    sounds.climb(placed);
    placed++;
    lastBreath(pointOf(slot));
    const sewn = hole.fill(slot);
    bubble.fillTo(placed / pieces.length);
    announce(hole, slot);
    await sewn;
    return hole;
  }

  // The last bit of air escapes all round the edge.
  function lastBreath({ x, y }) {
    for (let a = 0; a < 6; a++) kit.puff(x + Math.cos(a * 1.05) * 88 * bubble.size, y + Math.sin(a * 1.05) * 88 * bubble.size, { n: 1 });
  }

  // The last one of a round is named by the cheer, so nothing cuts it off.
  function announce(hole, slot) {
    if (placed === pieces.length) return;
    if (!hole.picture) return void kit.say(LINES.names[slot.shape]);
    if (hole.done) return void kit.say(LINES.finished[hole.picture]);
    if (!game.toldHalf) {
      game.toldHalf = true;
      kit.say(LINES.halfDone);
    }
  }

  // It really lies on the wrong hole for a moment, so the child sees where the air gets out.
  async function misfit(piece, slot) {
    const { hole } = slot;
    const trial = (piece.trial = {});
    misses++;
    letGo(piece);
    piece.state = 'away';
    piece.loose = 1;
    const at = pointOf(slot);
    piece.sprite.to({ x: at.x, y: at.y + misfitOffset(slot.shape, piece.shape) * bubble.size }, 90);
    hole.jets = jets(slot.shape, piece.shape).map(jet => ({ ...jet, x: jet.x + slot.x, y: jet.y + slot.y }));
    hole.blow({ length: 130, loose: 1 });
    bubble.mood.flash('ticklish', MISFIT_MS);
    kit.sfx('giggle', { pitch: 0.9, vol: 0.6 });
    for (let i = 0; i < 5; i++) kit.after(i * GRAIN_MS, () => piece.trial === trial && sounds.raspberry({ hz: 140, flutter: 20, ms: 140, vol: 0.24 }));
    kit.miss();
    kit.say(LINES.misfit[hole.picture ? 'picture' : slot.shape]);
    if (misses === 2) bubble.openHoles.forEach(h => h.picture && h.showSeam());
    await kit.wait(MISFIT_MS);
    hole.jets = null;
    hole.blow(null);
    if (piece.trial !== trial) return false; // already in the child's hand again
    piece.trial = null;
    piece.loose = 0;
    piece.tumble();
    kit.sfx('whoosh', { pitch: 1.2 });
    kit.puff(piece.sprite.x, piece.sprite.y, { n: 7 });
    bubble.springs.bounce.kick(3);
    bubble.mood.flash('laughing', 700);
    return false;
  }
}
