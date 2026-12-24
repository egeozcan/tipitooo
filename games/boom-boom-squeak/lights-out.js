// They snore the child's pattern. Then one tiny click does what no BOOM could.
import { moonbeam, night } from './art-room.js';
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
  g.override = pt => poked(g, eyes, pt);

  await kit.wait(620);
  await staring(g, eyes);
  if (ending === 'snore') await loudSnore(g, eyes);
  if (ending === 'cat') await catUnderBed(g, eyes, dark);
  await backToSleep(g, eyes);
}

// The dark lies over everything and takes every touch; the eyes shine on top of it.
function makeDark(g) {
  const { kit, bed, world } = g;
  g.on(kit.stage.add(night(kit), { layer: 'front' }), () => {});
  const shine = kit.stage.add(`<g transform="translate(${bed.x} 0)">${moonbeam(kit)}</g><g class="pairs"></g>`, { layer: 'front' });
  shine.el.setAttribute('pointer-events', 'none');
  g.frames.push(() => shine.set({ ...world.point(0), scale: world.S }));
  return shine.find('.pairs');
}

// --- a finger in the dark -------------------------------------------------------------------

const nearest = (eyes, pt) => {
  const far = e => Math.hypot(e.at.x - pt.x, e.at.y - pt.y);
  return eyes.reduce((best, e) => (far(e) < far(best) ? e : best));
};

const glimmer = ({ kit }, pt) => kit.ring(pt.x, pt.y, { color: kit.mix(kit.color.ocean.light, kit.color.ink.light, 0.45) });

// No touch goes unanswered, whatever else is going on: every open eye turns to the finger, and
// the pair next to it blinks. While all are shut there is just a faint ring and a low string.
function poked(g, eyes, pt) {
  const { sound } = g;
  const open = eyes.filter(e => e.awake);
  glimmer(g, pt);
  if (!open.length) return sound.night();
  open.forEach(e => e.lookAt(pt));
  const e = nearest(open, pt);
  e.blink();
  const own = { mouse: sound.mip, cat: sound.mrow }[e.kind];
  return (own || sound.blink)();
}

// PING. Seven pairs of eyes, staring at the child, then at each other. The first touch in all that
// time catches them.
async function staring(g, eyes) {
  const { kit, sound } = g;
  const answer = g.override;
  let caught = false;
  const touch = new Promise(done => {
    g.override = pt => {
      caught = true;
      g.override = answer;
      glimmer(g, pt);
      sound.blink();
      eyes.forEach(e => e.shut());
      done();
    };
  });
  const pause = async ms => {
    if (caught) return kit.wait(ms);
    await Promise.race([touch, kit.wait(ms)]);
    return caught ? neverOpen(g, eyes) : null;
  };

  sound.ping();
  eyes.forEach(e => e.open());
  g.move = () => (caught ? null : { tap: eyes[0].at });
  await pause(820);
  if (!caught) {
    sound.blink();
    eyes.forEach(e => e.blink());
    await pause(420);
  }
  eyes.forEach((e, i) => e.look(i % 2 ? -1 : 1, i % 3 ? 0.24 : -0.6));
  await pause(400);
  sound.mip();
  await pause(380);
  g.override = answer;
  g.move = () => null;
}

// All shut, as if they had never been open. Then one after the other has to have a look.
async function neverOpen({ kit }, eyes) {
  await kit.wait(600);
  for (const e of kit.shuffle(eyes)) {
    e.open(120);
    kit.sfx('pop', { pitch: 1.6, vol: 0.2 });
    await kit.wait(90);
  }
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
    if (!awake.length) return poked(g, eyes, pt);
    glimmer(g, pt);
    return sleep(nearest(awake, pt));
  };
  g.move = () => (awake.length ? { tap: awake[0].at } : null);
  while (awake.length) {
    sleep(awake[0]);
    await kit.wait(460);
  }
  await kit.wait(260);
  kit.sfx('tap', { pitch: 1.9, vol: 0.4 });
  await teddy.wink(420);
  await kit.wait(200);
  teddy.droop();
  // The whole goodnight, before the toot and the confetti; but never wait for a voice that hangs.
  await Promise.race([talk.say(LINES.shh), kit.wait(2800)]);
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

async function catUnderBed(g, eyes, parent) {
  const { kit, sound } = g;
  const cat = new Eyes(g, 'cat', { x: 40, y: -13, gap: 40, r: 15 }, parent);
  g.override = pt => poked(g, [...eyes, cat], pt);
  sound.ping();
  await cat.open();
  sound.mrow();
  await kit.wait(600);
  await cat.blink();
  await kit.wait(220);
  await cat.shut(160);
}
