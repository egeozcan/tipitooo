// The child's own beat, three more times, as big as the street can play it: it rains steps.
import { Bed } from './bed.js';
import { comeOut } from './joining.js';
import { LINES } from './lines.js';
import { Step } from './things.js';
import { SLOT } from './world.js';

const FIRST = 34, LAST = 42, MAT = 43;
const BEAT = 560;
const FLUNG = 35, CAUGHT = 37;
const LATECOMERS = { 36: 34, 39: 36 }; // when Hugo lands here, that door opens

export async function parade(g, latecomers) {
  const { kit, path, walk, world, talk, hugo } = g;
  g.busy = true;
  path.round = { start: 28, period: 3 };
  for (let i = FIRST; i <= LAST; i++) path.add(i, { free: true, given: true, delay: (i - FIRST) * 60 });
  path.mat(MAT, 600);
  world.framing = rideAlong(g);
  let notes = 0;
  const free = g.anywhere(pt => {
    g.walkers.forEach(w => w.leap());
    g.sound.ladder(notes++);
    world.lightNext();
    kit.ring(pt.x, pt.y, { color: kit.color.sun.light });
  });
  g.move = () => ({ tap: world.point(hugo.sprite.x / SLOT, 130 - hugo.sprite.y) });

  let next = FIRST;
  const rainTo = i => { while (next <= Math.min(LAST, i)) drop(g, next++); };
  const lead = () => kit.pos(2, 1);

  // For one beat the line holds its breath while the first windows fly open.
  const began = g.now;
  talk.say(LINES.parade);
  rainTo(FIRST - 1 + lead());
  await walk.until(began + BEAT);
  rainTo(FIRST + lead());

  g.landed = s => {
    rainTo(s.i + lead() + 1);
    if (s.i < MAT) g.sound.chord(s.i);
    if (s.i === FLUNG) flingMouse(g);
    if (s.i === CAUGHT - 1) catchMouse(g);
    if (LATECOMERS[s.i]) letOut(g, latecomers.shift(), LATECOMERS[s.i]);
    if (s.i === FLUNG) {
      world.addLastHouse();
      g.bed = new Bed(g);
      g.frames.push((dt, t) => g.bed.tick(dt, t));
    }
  };
  walk.fixedBeat = BEAT;
  walk.shaker = true;
  g.beatAt = g.now;
  await walk.to(MAT);
  walk.fixedBeat = null;
  free();
  g.landed = null;
  g.move = () => null;
}

// The street slides along with every hop, so Hugo stays where he is in the picture.
function rideAlong(g) {
  const { kit, world, hugo, now } = g;
  const from = { f: world.f, ax: world.ax };
  return () => {
    const k = Math.min(1, (g.now - now) / 900), soft = k * k * (3 - 2 * k);
    const f = hugo.sprite.x / SLOT + 1;
    return { f: from.f + (f - from.f) * soft, ax: from.ax + (kit.pos(850, 720) - from.ax) * soft, now: true };
  };
}

// One thing tumbles out of an upstairs window into its puddle.
function drop(g, i) {
  const { kit, path, world } = g;
  const s = path.get(i);
  const kind = g.mine[(i - 28) % 3];
  const x = SLOT * (i - 0.5);
  const from = [...world.windows()].reduce((best, w) => (Math.abs(w.x - x) < Math.abs(best.x - x) ? w : best));
  from.on = true;
  from.sprite.pop();
  s.holds = kind;
  const step = new Step(g, i, kind, { x: from.x, y: from.y + 30, scale: 0.3 });
  world.lane('flying').append(step.sprite.el);
  path.flying.add(step);
  const start = { x: from.x, y: from.y + 30 };
  kit.tween(BEAT * 0.86, k => step.sprite.set({
    x: start.x + (SLOT * i - start.x) * k,
    y: start.y - 60 * Math.sin(Math.PI * Math.min(1, k * 1.6)) * (k < 0.625 ? 1 : 0) + (0 - start.y) * k * k,
    scale: Math.min(1, 0.3 + k * 1.1), rot: 360 * k,
  }), 'linear').then(() => {
    path.flying.delete(step);
    world.lane('laneBack').append(step.sprite.el);
    step.sprite.set({ rot: 0 }).squash();
    Object.assign(s, { step, kind, laid: true });
    kit.sfx('tap', { vol: 0.5 });
    path.ripple(i);
    s.wake?.();
  });
}

function letOut(g, kind, slot) {
  if (!kind) return;
  g.world.openDoor(slot, 200);
  comeOut(g, kind, slot, BEAT - 30).then(() => g.world.shutDoor(slot));
}

// Every trick throws the mouse three times as high as anybody else. This time: too high.
function flingMouse(g) {
  const { line, hugo } = g;
  const i = line.findIndex(w => w.kind === 'mouse');
  if (i < 0) return;
  const [mouse] = line.splice(i, 1);
  g.rider = mouse;
  g.sound.mip();
  const { x, y } = mouse.sprite, up = mouse.overTheTop(140);
  mouse.turn = { start: g.now, ms: 700, dir: 2 };
  mouse.act(520, k => ({ x: x + 60 * k, y: y - up * (1 - (1 - k) ** 2) })).then(() => {
    mouse.perch = () => ({ x: hugo.sprite.x, y: -4000 });
  });
}

// It comes down inside Hugo's nightcap, and stays there.
function catchMouse(g) {
  const { rider, hugo, kit } = g;
  if (!rider) return;
  const seat = { x: 122, y: -326 };
  kit.after(BEAT - 420, () => {
    hugo.parts.head.append(rider.sprite.el);
    rider.perch = () => seat;
    rider.act(420, k => ({ x: seat.x, y: seat.y - 1100 * (1 - k * k) })).then(() => {
      hugo.swing.v += 8;
      g.sound.mip();
      kit.sfx('drop', { vol: 0.6 });
    });
  });
}
