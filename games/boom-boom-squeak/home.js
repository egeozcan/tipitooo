// The last step: whatever the child lays there is the catapult that throws everybody into bed.
import { HEAP } from './bed.js';
import { cap, LINES, WORD } from './lines.js';
import { pose } from './pose.js';
import { layMove } from './rounds.js';
import { SLOT } from './world.js';

const LAUNCH = 44;
const HOP = 230;
const NEXT = 560; // how long a sleeper stands on the catapult before it goes off by itself
const SEATS = [120, -160, -80, 20, -205]; // from the middle of the bed: Hugo first
const SEAT_Y = -58;

export async function lastStep(g) {
  const { kit, path, kerb, walk, help, world, talk } = g;
  world.framing = () => ({ f: LAUNCH, ax: kit.pos(480, 280) });
  path.round = { start: LAUNCH, period: 1 };
  path.add(LAUNCH, { free: true });
  g.freeLaid = kit.int(0, 3);
  kerb.show(g.deal.order);
  g.laidOne = s => talk.word(`${cap(WORD[s.kind])}!`);
  help.explain(LINES.last);
  help.teasing = true;
  g.busy = false;
  g.move = () => layMove(g);
  await walk.to(LAUNCH);
  g.busy = true;
  g.laidOne = null;
  help.teasing = false;
  g.move = () => null;
  kerb.hide();
  return path.get(LAUNCH);
}

// --- five ways into bed ---------------------------------------------------------------------

const line = (a, b, k) => a + (b - a) * k;
const bow = k => 4 * k * (1 - k);

const FLIGHTS = {
  // Flat as pancakes, spinning like plates.
  drum: (a, b) => k => ({ x: line(a.x, b.x, k), y: line(a.y, b.y, k) - 330 * bow(k), pose: pose({ sx: 0.42, sy: -0.66, open: 1, armF: 180, armB: 4, hands: 1, turn: 1080 * k, cap: -60 }) }),
  // Thin as pencils: up out of the picture, down head first.
  duck: (a, b, up) => k => {
    const down = k > 0.5;
    const u = down ? (k - 0.5) * 2 : k * 2;
    return { x: down ? b.x : line(a.x, b.x, u * 0.5), y: down ? line(-up, b.y, u * u) : line(a.y, -up, 1 - (1 - u) ** 2), pose: pose({ sx: -0.46, sy: down ? 0.5 * (1 - u * u) + 0.1 : 0.62, open: 1, armF: 94, armB: 88, hands: 1, turn: down ? 180 + (u > 0.86 ? ((u - 0.86) / 0.14) * 180 : 0) : 0, cap: -160 }) };
  },
  mattress: (a, b) => k => ({ x: line(a.x, b.x, k), y: line(a.y, b.y, k) - 350 * bow(k), pose: pose({ open: 1, armF: 142, armB: 38, hands: 1, legF: 50, legB: -50, longF: 0.9, longB: 0.9, turn: 720 * k, cap: -60 }) }),
  // Sliding in on a slope of foam, beards and all.
  washtub: (a, b, up, w) => k => ({ x: line(a.x, b.x, k), y: line(a.y, b.y - 40, k) - 120 * bow(k) + 40 * (k > 0.9 ? (k - 0.9) * 10 : 0), pose: pose({ tx: -0.4, ty: -0.5, headY: -w.spec.headDrop * 0.8, neck: w.spec.neck ? -w.spec.neck.len * 0.8 : 0, foam: 1, lean: 14 * Math.sin(k * 9), cap: -70 }) }),
  // Round the room like balloons somebody let go of.
  cushion: (a, b) => k => {
    const loose = 1 - k;
    return { x: line(a.x, b.x, k * k) + 170 * Math.sin(k * 11) * loose, y: line(a.y, b.y, k) - 300 * Math.sin(Math.PI * k) - 70 * Math.sin(k * 17) * loose, pose: pose({ puff: 1 - k * 0.9, headY: 60 * loose, open: 1, armF: 200, armB: -20, legF: 30, legB: -30, turn: 540 * Math.sin(k * 5) * loose, sx: 0.08 * Math.sin(k * 90) * loose, sy: -0.08 * Math.sin(k * 90) * loose }) };
  },
};
const FLIGHT_MS = { drum: 820, duck: 1050, mattress: 900, washtub: 760, cushion: 1150 };

// Hugo goes at once. Then one after the other hops onto the catapult and waits a moment for the
// child's finger, but not for ever.
export async function catapult(g, step) {
  const { kit, sound, talk } = g;
  const { kind } = step;
  throwMouse(g);
  if (kind === 'cushion') sound.longParp();
  const next = launchPad(g);
  let last = fly(g, g.hugo, kind, 0);
  step.step.hit();
  for (let i = 1; g.line.length; i++) {
    await moveUp(g);
    await next.ready(g.line[0]);
    step.step.hit();
    sound.trick(kind, { who: g.line[0].kind, vol: 1.7 });
    last = fly(g, g.line.shift(), kind, i);
    await kit.wait(120);
  }
  next.free();
  await kit.wait(FLIGHT_MS[kind] * 0.4);
  await Promise.all([last, dropMouse(g)]);
  await kit.wait(260);
  await bounceAll(g, kind);
  talk.say(LINES.heap);
}

async function moveUp(g) {
  const landAt = g.now + HOP;
  g.line.forEach((w, j) => w.hopTo(LAUNCH - j, landAt, { height: 60 - j * 8 }));
  await g.kit.wait(HOP);
}

// A touch anywhere launches whoever is ready. One that comes while the next sleeper is still on its
// way is answered too, and sends it off the moment it lands.
function launchPad(g) {
  const { kit, sound, world } = g;
  let go = null, early = false;
  return {
    free: g.anywhere(pt => {
      kit.ring(pt.x, pt.y, { color: kit.color.sun.light });
      if (go) return go();
      early = true;
      return sound.pluck();
    }),
    async ready(w) {
      const touched = new Promise(done => { go = done; });
      if (early) go();
      g.move = () => ({ tap: world.point(LAUNCH, w.spec.height * 0.45 - w.sprite.y) });
      await Promise.race([touched, kit.wait(NEXT)]);
      g.move = () => null;
      go = null;
      early = false;
    },
  };
}

async function fly(g, w, kind, i) {
  const { kit, bed } = g;
  const x = SEATS[i];
  const a = { x: SLOT * LAUNCH, y: w.sprite.y }, b = { x: bed.x + x, y: SEAT_Y };
  const up = w.overTheTop(40) - w.sprite.y;
  w.letGo();
  w.rest = w.turn = null;
  kit.sfx('whoosh', { pitch: 1.1, vol: 0.6 });
  if (kind === 'washtub') foamTrail(g, w);
  await w.act(FLIGHT_MS[kind], FLIGHTS[kind](a, b, up, w));
  bed.dent(x);
  bed.bulges.push({ x, k: 1 });
  w.sprite.squash();
  sitInBed(w, b, i);
  const { x: px, y: py } = bed.point(x, 100);
  kit.puff(px, py, { n: 5 });
}

function sitInBed(w, { x, y }, i) {
  const { spec, g } = w;
  w.perch = t => ({ x, y: y + 3 * Math.sin(t / 300 + i) });
  w.extra = () => pose({ ty: -0.34, tx: 0.06, headY: -spec.headDrop * 0.45, neck: spec.neck ? -spec.neck.len * 0.5 : 0, armF: -30, armB: -30, headTilt: 6 });
  g.sound.snore(w.kind, 0.5);
}

function foamTrail(g, w) {
  const stop = g.kit.every(70, () => {
    const p = g.world.point(w.sprite.x / SLOT, -w.sprite.y);
    g.kit.puff(p.x, p.y, { n: 2 });
  });
  g.kit.after(FLIGHT_MS.washtub, stop);
}

// Out of the nightcap and out of the picture; it takes a while to come back.
function throwMouse(g) {
  const { rider, hugo, world } = g;
  if (!rider) return;
  const from = world.local(rider.sprite.center());
  world.lane('laneWalk').append(rider.sprite.el);
  rider.perch = () => ({ x: from.x, y: -4000 });
  rider.act(520, k => ({ x: from.x + 200 * k, y: from.y - 1300 * k, scale: 1, pose: pose({ turn: 900 * k }) }));
  g.sound.mip();
  hugo.swing.v -= 6;
}

async function dropMouse(g) {
  const { rider, bed, sound, kit } = g;
  sound.longWhistle();
  const spot = { x: bed.x + SEATS[0] - 25, y: -236 };
  const from = -(g.world.street.y - kit.stage.view.y) / g.world.S - 120;
  if (rider) {
    rider.sprite.front();
    rider.perch = () => spot;
    await rider.act(620, k => ({ x: spot.x, y: line(from, spot.y, k * k), scale: 1, pose: pose({ turn: -720 * k }) }));
    rider.sprite.squash();
  } else await kit.wait(620);
  sound.mip();
}

// One little mouse too many: BOINNNG.
async function bounceAll(g, kind) {
  const { kit, bed, sound } = g;
  sound.trick('mattress', { vol: 1.2 });
  sound.trick('mattress', { who: 'giraffe', vol: 1.6 });
  bed.dent(-40);
  g.walkers.forEach((w, i) => upWithTheQuilt(w, i % 2 ? 1 : -1, bed.x));
  await kit.tween(UP_MS, k => { bed.billow = k; }, 'out');
  // Hidden behind the quilt, bodies are swapped for heads.
  [...g.walkers].forEach(w => w.remove());
  g.line.length = 0;
  g.rider = null;
  await heapUp(g, kind);
}

const UP_MS = 520, UP = 260;

function upWithTheQuilt(w, side, middle) {
  const { x, y } = w.sprite;
  w.extra = null;
  w.perch = () => ({ x, y: y - UP });
  w.act(UP_MS, k => ({
    x: line(x, middle - 20 + (x - middle) * 0.55, k), y: y - UP * (1 - (1 - k) ** 2),
    pose: pose({ open: k, armF: 142 * k, armB: 38 * k, turn: side * 200 * k, legF: 40 * k, legB: -40 * k, sx: -0.2 * k, sy: -0.25 * k }),
  }));
}

async function heapUp({ kit, bed }, kind) {
  bed.bulges = [];
  bed.heap = 1;
  const heads = HEAP.map(k => bed.addHead(k));
  heads.filter(h => h.under).forEach((h, i) => kit.after(120 + i * 45, () => bed.settle(h)));
  kit.sfx('rustle', { vol: 1 });
  kit.after(420, () => kit.sfx('thud', { vol: 0.8 }));
  await kit.tween(720, k => { bed.billow = 1 - k; }, 'inOut');
  bed.billow = 0;
  bed.asleep = true;
  bed.addKeepsake(kind);
  bed.letDownCord();
  for (const h of heads.filter(o => !o.under)) {
    bed.settle(h);
    await kit.wait(100);
  }
}
