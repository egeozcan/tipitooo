// They snore the child's pattern. Then one tiny click does what no BOOM could.
import { moonbeam, night, stare } from './art-room.js';
import { Eyes, openHeapEyes } from './eyes.js';
import { LINES } from './lines.js';

const SNORE = 800;

export async function snoring(g) {
  const { kit, bed, talk } = g;
  const snore = snoreAlong(g);
  snore();
  const stop = kit.every(SNORE, snore);
  const clicked = lampClicked(g);
  await kit.wait(120);
  g.move = () => ({ tap: bed.bobble });
  kit.after(2900, async () => {
    while (talk.busy) await talk.over;
    if (!bed.dark) await talk.instruct(LINES.lamp);
    g.busy = false;
  });
  await clicked;
  stop();
  g.move = () => null;
  g.busy = true;
}

// Three lumps under the quilt take the shapes in turn; every fourth beat belongs to the mouse.
function snoreAlong({ bed, sound, mine }) {
  let beat = 0;
  return () => {
    const i = beat++ % 4;
    if (i === 3) {
      sound.snore('mouse');
      bed.heads.mouse.sprite.squash();
      return;
    }
    bed.dream(i, mine[i]);
    sound.snore(['hugo', 'crocodile', 'giraffe'][i], 0.7);
    bed.heads[['sheep', 'crocodile', 'giraffe'][i]].sprite.nod();
  };
}

function lampClicked(g) {
  const { kit, bed, world } = g;
  g.on(bed.lamp, () => { bed.lamp.wiggle(); kit.sfx('ding', { pitch: 0.6, vol: 0.3 }); }, { hit: 60 });
  return new Promise(done => g.on(bed.bobble, done, { hit: 95 / world.S }));
}

export async function lightsOut(g, ending) {
  const { kit, bed, talk, sound } = g;
  talk.hush();
  kit.sfx('click', { pitch: 1.3, vol: 0.3 });
  bed.lightsOut();
  const dark = makeDark(g);
  const eyes = openHeapEyes(g, dark);

  await kit.wait(620);
  await staring(g, eyes);
  eyes.forEach((e, i) => e.look(i % 2 ? -0.42 : 0.42, i % 3 ? 0.1 : -0.25));
  await kit.wait(400);
  sound.mip();
  await kit.wait(380);
  if (ending === 'snore') await loudSnore(g, eyes);
  if (ending === 'cat') await catUnderBed(g, dark);
  await backToSleep(g, eyes);
}

// The dark lies over everything and takes every touch; the eyes shine on top of it.
function makeDark(g) {
  const { kit, bed, world } = g;
  g.override = () => {};
  g.on(kit.stage.add(night(kit), { layer: 'front' }), () => {});
  const shine = kit.stage.add(`<g transform="translate(${bed.x} 0)">${moonbeam(kit)}</g><g class="pairs"></g>`, { layer: 'front' });
  shine.el.setAttribute('pointer-events', 'none');
  g.frames.push(() => shine.set({ ...world.point(0), scale: world.S }));
  return shine.find('.pairs');
}

// PING. Seven pairs of eyes, staring at the child. A touch, and they were never open.
async function staring(g, eyes) {
  const { kit, sound } = g;
  sound.ping();
  eyes.forEach(e => e.open());
  const caught = new Promise(done => { g.override = done; });
  g.move = () => ({ tap: eyes[0].at });
  const touched = await Promise.race([caught.then(() => true), kit.wait(820).then(() => false)]);
  g.override = () => {};
  g.move = () => null;
  sound.blink();
  if (!touched) {
    await Promise.all(eyes.map(e => e.blink()));
    return kit.wait(220);
  }
  eyes.forEach(e => e.shut());
  await kit.wait(600);
  for (const e of kit.shuffle(eyes)) {
    e.open(120);
    kit.sfx('pop', { pitch: 1.6, vol: 0.2 });
    await kit.wait(90);
  }
  return null;
}

// Pair after pair droops shut, one note of the child's pattern for each. A finger on a pair of
// eyes puts it to sleep right away. The teddy is last, and winks.
async function backToSleep(g, eyes) {
  const { kit, sound, talk, mine } = g;
  const teddy = eyes.find(e => e.kind === 'teddy');
  const awake = eyes.filter(e => e !== teddy);
  let note = 0;
  const sleep = e => {
    awake.splice(awake.indexOf(e), 1);
    e.droop();
    sound.note(mine[note++ % 3], { type: 'marimba', vol: 0.36, ms: 700 });
  };
  g.override = pt => {
    const far = e => Math.hypot(e.at.x - pt.x, e.at.y - pt.y);
    if (awake.length) sleep(awake.reduce((best, e) => (far(e) < far(best) ? e : best)));
  };
  g.move = () => (awake.length ? { tap: awake[0].at } : null);
  while (awake.length) {
    sleep(awake[0]);
    await kit.wait(460);
  }
  g.override = () => {};
  await kit.wait(260);
  kit.sfx('tap', { pitch: 1.9, vol: 0.4 });
  await teddy.wink(420);
  await kit.wait(200);
  teddy.droop();
  talk.say(LINES.shh);
  await kit.wait(1150);
}

// --- two more ways it can end ---------------------------------------------------------------

async function loudSnore({ kit, sound, bed }, eyes) {
  eyes.forEach(e => e.shut(140));
  await kit.wait(700);
  sound.snore('mouse');
  kit.sfx('thud', { vol: 0.8 });
  bed.room.shake();
  await kit.wait(160);
  sound.ping();
  eyes.forEach(e => e.open());
  await kit.wait(560);
}

async function catUnderBed(g, parent) {
  const { kit, sound } = g;
  const cat = new Eyes(g, 'cat', { x: 40, y: -13, rot: 0 }, stare(0, 0, 40, 15, kit), parent);
  sound.ping();
  await cat.open();
  sound.mrow();
  await kit.wait(600);
  await cat.blink();
  await kit.wait(220);
  await cat.shut(160);
}
