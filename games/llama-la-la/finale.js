// The finale: out comes a baby llama whose neck goes up, right round the world, and back to its own tail.
import { LINES } from './talk.js';
import { makeBaby } from './baby.js';
import { headSvg } from './llama-art.js';
import { makeFace } from './llama-face.js';
import { clamp, lerp } from './shapes.js';
import { NOTES, slurp } from './notes.js';

const NOTE_MS = 300;
const SCALE = [...NOTES, 'E5', 'G5'];
const GONE_MS = 2200;
const CHORD_MS = 2000, BREATHS = 4;

export async function playFinale(world, { tune, coat, souvenir, alone }) {
  const { kit, choir, egg, talk, layout, stomp } = world;
  const { stage } = kit;
  const { mabel, llamas } = choir;
  let choirWasHeld = false;

  // --- 1. burst ---
  const from = { x: egg.x, y: egg.y };
  const flash = world.quiet(stage.add('<rect x="-3000" y="-3000" width="7200" height="7200" fill="#fff"/>', { layer: 'front', opacity: 0.6 }));
  flash.to({ opacity: 0 }, 260, 'linear').then(() => flash.remove());
  kit.sfx('thud');
  kit.sfx('yay');
  egg.shatter();
  stomp.leave();
  world.trail.fade(300);
  world.scenery.addHill(tune);
  kit.sparkle(from.x, from.y, { n: 26 });

  const baby = makeBaby(world, { coat, souvenir });
  world.scene = {
    move: null,
    step(dt, t) {
      baby.step(dt, t);
      // A choir handle comes to the front while it is held; the baby takes its place back.
      const held = !!choir.held;
      if (choirWasHeld && !held) baby.front();
      choirWasHeld = held;
    },
  };
  choir.look = () => baby.headAt();
  mabel.mood = { knot: 0.7, wobble: 14, lid: 0.9, open: 0 }; // topknot blown sideways, bows all the same
  kit.after(260, () => bow(mabel, 500));
  kit.after(200, () => talk.event(LINES.baby, { instruction: true }));
  kit.tween(900, k => { layout.lift = k; }, 'inOut');
  await baby.born(from);
  kit.after(700, () => { mabel.mood = {}; });

  // --- 2. the child pulls ---
  world.scene.move = () => (baby.phase === 'short' ? { drag: [baby.handle, { x: baby.handle.x, y: baby.handle.y - 300 }] } : null);
  // Nobody touched Mabel, so this child needs the hand, and now it has to point at the baby.
  if (alone) kit.after(1200, () => { if (baby.phase === 'short' && !baby.handle.dragging && !choir.held) kit.showHint(); });
  await new Promise(resolve => { baby.onRun = resolve; });

  // --- 3. it won't stop ---
  world.scene.move = () => ({ tap: { x: baby.x(), y: 560 - 40 * (baby.touches % 4) } });
  talk.event(LINES.endless);
  for (let i = 0; i < tune.length; i++) {
    baby.stretchTo((i + 1) / tune.length);
    kit.sfx('boing', { pitch: 1 + i * 0.16 });
    for (const up of [0, 1, 2]) kit.note(SCALE[tune[i] + up], { type: 'choir', vol: 0.25, ms: NOTE_MS });
    kit.sfx('drum', { vol: 0.5 });
    llamas[i].press(18);
    llamas[i].sing(NOTE_MS);
    await kit.wait(NOTE_MS);
  }

  // --- 4. gone ---
  baby.phase = 'gone';
  kit.after(500, () => talk.chat(LINES.where));
  kit.after(600, baby.faraway);
  kit.after(1400, baby.faraway);
  const slideFrom = GONE_MS - 600;
  let since = 0;
  choir.look = () => { // up to the top, then slowly round to the right
    const v = stage.view;
    const k = clamp((since - slideFrom) / 600, 0, 1);
    return { x: lerp(baby.x(), v.x + v.w + 100, k), y: lerp(v.y - 100, stage.h * 0.75, k) };
  };
  const stopCounting = kit.frame(dt => { since += dt; });
  await kit.wait(GONE_MS);
  stopCounting();

  // --- 5. back again ---
  world.scene.move = null;
  world.dropHint();
  choir.look = () => baby.headAt();
  kit.sfx('pop', { pitch: 0.7 });
  kit.sfx('slide', { pitch: 0.8, vol: 0.5 });
  talk.event(LINES.back[souvenir]);
  const licking = new Promise(resolve => { baby.onLick = resolve; });
  await baby.comeBack();
  let licked = false;
  world.scene.move = () => (baby.phase === 'back' ? { drag: [baby.farHandle, baby.tail()] } : null);
  talk.instruct(LINES.tail, () => !licked);
  let breaths = 0;
  const stopWaiting = kit.every(CHORD_MS, () => { // Mabel wants the last note for herself
    llamas.forEach(l => { kit.note(NOTES[clamp(Math.round(l.note), 0, 4)], { type: 'choir', vol: 0.15, ms: 900 }); });
    breaths = Math.min(BREATHS, breaths + 1);
    mabel.mood = { inhale: 0.05 * breaths, puff: 0.5 + 0.4 * breaths, lid: 0.15, open: 0, wobble: breaths === BREATHS ? 3 : 0 };
  });
  await licking;
  licked = true;
  stopWaiting();
  world.dropHint();

  // --- 6. the lick, and what comes of it ---
  await baby.sidle();
  slurp(kit);
  await baby.lick();
  baby.swallow();
  const journey = roundTheWorld(world, baby);
  choir.look = journey.look;
  await kit.wait(520);
  baby.gulpDown();
  await kit.wait(380);
  choir.look = () => baby.headAt();
  baby.cheer();
  kit.note('C6', { type: 'choir', vol: 0.5, ms: 700 });
  kit.sparkle(baby.tail().x, baby.tail().y, { n: 20 });
  const mipAt = world.t;
  let lineOver = false;
  kit.after(200, () => { kit.say(LINES.licked).then(() => { lineOver = true; }); });
  kit.after(600, () => { // all her saved breath goes out
    kit.sfx('whoosh', { pitch: 0.8 });
    mabel.mood = { open: 1.35, pop: 0.8, lid: 0 };
    kit.puff(mabel.head.x, mabel.head.y + 40, { n: 8 });
  });
  kit.after(1100, () => bowThrough(world, mabel));
  await new Promise(resolve => {
    const stop = kit.frame(() => {
      const past = world.t - mipAt;
      if (past < 2000 || (past < 2600 && !lineOver)) return;
      stop();
      resolve();
    });
  });
  kit.win();

  function bow(l, back) {
    kit.sfx('whoosh', { vol: 0.5 });
    return kit.tween(130, k => { l.bowed = k; }, 'out').then(() => kit.wait(260)).then(() => kit.tween(back, k => { l.bowed = 1 - k; }, 'back'));
  }
}

// Every head follows the bulge: off to the right, up, over, and down from the top.
function roundTheWorld(world, baby) {
  const { kit } = world;
  let ms = 0;
  kit.frame(dt => { ms += dt; });
  return {
    look() {
      const v = kit.stage.view;
      const stops = [baby.headAt(), { x: v.x + v.w, y: baby.headAt().y - 100 }, { x: v.x + v.w * 0.8, y: v.y - 60 }, { x: baby.x(), y: v.y }, { x: baby.x(), y: baby.tail().y }];
      const at = clamp(ms / 900, 0, 0.999) * (stops.length - 1), i = Math.floor(at);
      return { x: lerp(stops[i].x, stops[i + 1].x, at - i), y: lerp(stops[i].y, stops[i + 1].y, at - i) };
    },
  };
}

// For once she bows to somebody else, so low that her head comes out through the bottom of her cloud.
async function bowThrough(world, mabel) {
  const { kit, layout } = world;
  mabel.mood = { lid: 0.95, open: 0 };
  kit.sfx('whoosh');
  await kit.tween(180, k => { mabel.bowed = k; mabel.dive = k; }, 'in');
  kit.puff(mabel.x(), layout.bodyY, { n: 9 });
  mabel.body.squash();
  for (const s of [mabel.head, mabel.neck]) s.set({ opacity: 0 });
  const s = mabel.scale();
  const head = world.quiet(kit.stage.add(headSvg(kit, 'mabel'), { layer: 'front', rot: 180, scale: s * 0.95 }));
  const face = makeFace(head, 'mabel');
  let k = 0;
  const draw = dt => {
    head.set({ x: mabel.x() + 4, y: layout.bodyY + lerp(0, 78, k) * s });
    face.show({ lid: 0, lookX: -1, lookY: 0.3, open: 0 }, dt);
  };
  draw(0); // in its place before it is painted for the first time
  kit.frame(draw);
  kit.sfx('pop', { pitch: 0.8 });
  kit.tween(320, q => { k = q; }, 'back');
}
