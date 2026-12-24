// PFFFFT: Bubble rockets round the sky with Pim on a rope behind him, and lands flat.
import { STUCK } from './art-things.js';
import { clamp, distance, lerp, mixPoints } from './tools.js';

const SMALL = 0.55;
const LOOP = { ms: 500, radius: 120, most: 4 };
const ROPE = 250;
const TAIL = 385; // how far below Bubble's middle the rope is tied

const circle = (cx, cy, rx, ry, turns, start) => Array.from({ length: turns * 8 }, (_, i) => {
  const a = start + (i / 8) * Math.PI * 2;
  return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
});

// Ways round the sky in fractions of the safe box, so they fit whichever way the screen is held.
// `find` is when they bump into something new.
const ROUTES = {
  loops: { find: 0.55, points: circle(0.52, 0.42, 0.36, 0.3, 2, -Math.PI / 2) },
  pinball: { find: 0.52, sharp: true, points: [[0.95, 0.12], [0.42, 0.02], [0.03, 0.5], [0.5, 0.96], [0.97, 0.52], [0.5, 0.1]] },
  corkscrew: {
    find: 0.6,
    points: circle(0, 0, 0.13, 0.15, 4, Math.PI / 2).map(([x, y], i, all) => [0.12 + 0.74 * (i / all.length) + x, 0.8 - 0.6 * (i / all.length) + y]),
  },
  // Out of the picture, silence, a tiny Bubble far away, and then straight at the child.
  peekaboo: { find: 0.17, film: true },
};

const smooth = k => { const c = clamp(k, 0, 1); return c * c * (3 - 2 * c); };

// A smooth curve through all points.
function along(points, k) {
  const at = clamp(k, 0, 1) * (points.length - 1);
  const i = Math.min(Math.floor(at), points.length - 2);
  const u = at - i;
  const p = j => points[clamp(j, 0, points.length - 1)];
  const axis = c => {
    const [a, b, d, e] = [p(i - 1)[c], p(i)[c], p(i + 1)[c], p(i + 2)[c]];
    return 0.5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u ** 3);
  };
  return { x: axis('x'), y: axis('y') };
}

function straight(points, k) {
  const at = clamp(k, 0, 1) * (points.length - 1);
  const i = Math.min(Math.floor(at), points.length - 2);
  return { ...mixPoints(points[i], points[i + 1], at - i), corner: i };
}

// Where Bubble is at a share k of the flight, and how big he looks.
function pose(route, k, home, { w, h }) {
  const above = { x: home.x, y: home.y - 190 };
  if (route.film) return film(k, home, above, w, h);
  const stops = [home, ...route.points.map(([x, y]) => ({ x: x * w, y: y * h })), above];
  const spot = (route.sharp ? straight : along)(stops, k);
  return { ...spot, size: lerp(1, SMALL, smooth(k / 0.12)) + (1 - SMALL) * smooth((k - 0.86) / 0.14) };
}

function film(k, home, above, w, h) {
  if (k < 0.26) {
    const u = k / 0.26;
    return { ...along([home, { x: w * 0.62, y: h * 0.2 }, { x: w * 0.3, y: h * 0.62 }, { x: -w * 0.55, y: h * 0.3 }], u), size: lerp(1, SMALL, smooth(u * 2)) };
  }
  if (k < 0.4) return { x: -w * 0.6, y: h * 0.2, size: 0.25, silent: true };
  if (k < 0.68) {
    const u = (k - 0.4) / 0.28;
    return { x: lerp(-0.12, 1.14, u) * w, y: h * (0.24 - 0.05 * Math.sin(u * Math.PI * 5)), size: 0.25, far: true };
  }
  if (k < 0.9) {
    const u = smooth((k - 0.68) / 0.22);
    return { x: w / 2, y: lerp(h * 0.3, h * 0.46, u), size: lerp(0.12, 1.12, u ** 1.6), facing: true };
  }
  const u = smooth((k - 0.9) / 0.1);
  return { ...mixPoints({ x: w / 2, y: h * 0.46 }, above, u), size: lerp(1.12, 1, u), facing: true };
}

export async function flight(game, { route: name, landing, find, leg, ms }) {
  const { kit, bubble, pim, sky, sounds } = game;
  const { stage } = kit;
  const route = ROUTES[name];
  const loops = [];
  const pimAt = { ...pim.center };
  let clock = 0;
  let puffIn = 0;
  let grainIn = 0;
  let corner = 0;
  let tail = { ...bubble.center };
  let thing = null;
  let facing = 0;

  bubble.mover.release();
  pim.mover.release();
  bubble.mood.set('laughing');
  pim.mood.set('joy');
  sky.goTo(leg, ms);
  const rope = stage.add('<path fill="none" stroke-width="9" stroke-linecap="round"/>', { layer: 'main' });
  rope.find('path').setAttribute('stroke', kit.color.sand.base);
  rope.back();

  sky.everywhere(addLoop);
  game.restartHintClock();
  // A loop that starts in the last moment would be cut short, so nobody is invited to it.
  game.next = () => (clock < ms - LOOP.ms ? { tap: { x: stage.w / 2, y: stage.h / 2 } } : null);
  await kit.tween(ms, fly, 'linear');
  game.next = () => null;
  sky.everywhere(null);
  rope.remove();
  await LANDINGS[landing](game);
  bubble.mood.set('flat');
  game.restartHintClock();

  function addLoop(pt) {
    kit.ring(pt.x, pt.y);
    if (loops.length >= LOOP.most) {
      kit.sfx('giggle', { pitch: 1.2 });
      kit.puff(pt.x, pt.y, { n: 6 });
      return;
    }
    const last = loops.at(-1);
    loops.push(last === undefined ? clock : Math.max(clock, last + LOOP.ms));
    const higher = 1.33 ** loops.length;
    sounds.raspberry({ hz: 110 * higher, to: 190 * higher, flutter: 30, ms: 420, vol: 0.26 });
  }

  function fly(k) {
    const dt = Math.max(1, k * ms - clock);
    clock = k * ms;
    const home = bubble.mover.spot('home');
    const now = pose(route, k, home, stage);
    const soon = pose(route, Math.min(1, k + 0.012), home, stage);
    const loop = loopOffset();
    const size = now.size * bubble.size;
    bubble.sprite.set({ x: now.x + loop.x, y: now.y + loop.y, scale: size, rot: heading(now, soon, k, dt) + loop.turn });
    bubble.setAir(1 - k);
    if (route.film) bubble.mood.set(now.facing ? 'startled' : 'laughing');
    if (now.facing) dangle(dt, now.size);
    else drag(dt, now.size);
    bounce(now);
    trail(dt, now);
    meetSomething(k);
  }

  // Head first, like a real balloon that slipped out of somebody's fingers.
  function heading(now, soon, k, dt) {
    const still = k > 0.97 || now.facing || distance(now, soon) < 1;
    const want = still ? 0 : (Math.atan2(soon.y - now.y, soon.x - now.x) * 180) / Math.PI + 90;
    const gap = ((((want - facing) % 360) + 540) % 360) - 180;
    facing += gap * (1 - Math.exp(-dt / 90));
    return facing;
  }

  function loopOffset() {
    const start = loops.find(at => clock >= at && clock < at + LOOP.ms);
    if (start === undefined) return { x: 0, y: 0, turn: 0 };
    const a = ((clock - start) / LOOP.ms) * Math.PI * 2;
    return { x: Math.sin(a) * LOOP.radius, y: (Math.cos(a) - 1) * LOOP.radius, turn: (a * 180) / Math.PI };
  }

  // Bubble looks straight at the child, so Pim keeps out of the way and hangs below.
  function dangle(dt, size) {
    tail = bubble.at(0, TAIL);
    Object.assign(pimAt, { x: tail.x, y: tail.y + ROPE * size * 0.9 });
    swing(dt, size);
  }

  // Pim is simply pulled along by the rope and swings behind.
  function drag(dt, size) {
    tail = bubble.at(0, TAIL);
    pimAt.y += dt * 0.35;
    const reach = distance(pimAt, tail);
    const length = ROPE * size;
    if (reach > length) Object.assign(pimAt, mixPoints(tail, pimAt, length / reach));
    swing(dt, size);
  }

  function swing(dt, size) {
    const lean = (Math.atan2(tail.x - pimAt.x, pimAt.y - tail.y) * 180) / Math.PI;
    const gap = ((((lean - pim.sprite.rot) % 360) + 540) % 360) - 180;
    pim.sprite.set({ ...pimAt, scale: size, rot: pim.sprite.rot + gap * (1 - Math.exp(-dt / 110)) });
    rope.find('path').setAttribute('d', `M${tail.x} ${tail.y}Q${(tail.x + pimAt.x) / 2 + 20} ${(tail.y + pimAt.y) / 2 + 26} ${pimAt.x} ${pimAt.y}`);
  }

  function bounce(now) {
    if (!route.sharp || now.corner === corner) return;
    corner = now.corner;
    kit.sfx('boing', { pitch: 0.9 + corner * 0.12 });
    bubble.springs.bounce.kick(11);
    kit.puff(now.x, now.y, { n: 8 });
  }

  function trail(dt, now) {
    puffIn -= dt;
    grainIn -= dt;
    if (now.silent) return;
    if (puffIn <= 0) {
      puffIn = 60;
      if (!now.far) kit.puff(tail.x, tail.y, { n: 2 });
    }
    if (grainIn > 0) return;
    if (now.far) {
      grainIn = 190;
      kit.sfx('bubble', { pitch: 1.7, vol: 0.5 });
      return;
    }
    grainIn = 130;
    sounds.raspberry({ hz: 110 + 90 * Math.sin(clock / 260), flutter: 28, ms: 150, vol: 0.24 });
  }

  // Something new drifts into their way, and of course it sticks to Pim.
  function meetSomething(k) {
    if (!thing && k > route.find - 0.3) {
      const at = pose(route, route.find, bubble.mover.spot('home'), stage);
      thing = stage.add(STUCK[find].draw(kit), { x: at.x, y: at.y, scale: 0 });
      thing.to({ scale: 1.3 }, 260, 'back');
      thing.sway(14, 700);
    }
    if (thing && !thing.caught && k > route.find + 0.03) catchIt();
  }

  async function catchIt() {
    thing.caught = true;
    const from = { x: thing.x, y: thing.y };
    await kit.tween(140, k => thing.set({ ...mixPoints(from, pim.nextStickySpot(), k), scale: lerp(1.3, pim.sprite.scale, k) }), 'in');
    thing.remove();
    pim.stick(find);
    kit.sfx('pop', { pitch: 1.4 });
  }
}

// Turns a sprite upright the short way round.
const upright = sprite => {
  sprite.set({ rot: ((((sprite.rot % 360) + 540) % 360) - 180) });
  return sprite.to({ rot: 0 }, 300, 'back');
};

async function pimLands({ kit, pim, sky }) {
  upright(pim.sprite);
  pim.sprite.to({ scale: 1 }, 300);
  await pim.mover.go('home', 480, { height: 150, ease: 'linear' });
  pim.land(0.7);
  pim.mood.set('glad');
  sky.floor.squash();
  kit.puff(pim.center.x, pim.center.y + 215, { n: 6 });
}

const LANDINGS = {
  // Two bounces, a last little pip, and he sags.
  async flop(game) {
    const { kit, bubble } = game;
    upright(bubble.sprite);
    bubble.sprite.to({ scale: bubble.size }, 250);
    pips(game);
    pimLands(game);
    await bubble.mover.go('home', 640, { ease: 'bounce' });
    bubble.springs.bounce.kick(7);
    kit.sfx('thud', { pitch: 1.1, vol: 0.5 });
    await kit.wait(160);
  },
  // Lands on Pim's head like a tablecloth. Only the pot looks out.
  async blanket(game) {
    const { kit, bubble, pim } = game;
    upright(bubble.sprite);
    bubble.sprite.to({ scale: bubble.size }, 250);
    pips(game);
    pimLands(game);
    await kit.wait(300);
    bubble.sprite.front();
    await bubble.mover.go('blanket', 420, { ease: 'in' });
    kit.sfx('thud', { pitch: 1.1, vol: 0.5 });
    bubble.springs.bounce.kick(9);
    bubble.mood.set('unsure');
    bubble.gazeAt = () => ({ x: bubble.center.x, y: bubble.center.y + 400 });
    await kit.wait(260);
    kit.sfx('giggle', { pitch: 0.75, vol: 0.4 });
    pim.springs.bounce.kick(7);
    bubble.springs.bounce.kick(6);
    await kit.wait(420);
    bubble.gazeAt = null;
    kit.sfx('slide', { vol: 0.5 });
    await bubble.mover.go('home', 400, { height: 90, ease: 'inOut' });
    bubble.springs.bounce.kick(6);
    pim.sprite.front();
    game.pieces.forEach(piece => piece.sprite.front());
  },
};

function pips({ kit, sounds }) {
  [0, 170, 330].forEach((ms, i) => kit.after(ms, () => sounds.raspberry({ hz: 190 - i * 30, ms: 70, vol: 0.2 - i * 0.04 })));
}
