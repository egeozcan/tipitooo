// Dumpling: where he is, how he holds himself, and what goes on in his tummy and ears.
import { clamp, lerp } from './art-base.js';
import { ponySvg } from './art-pony.js';
import { Spring, arc, wave } from './motion.js';
import { EAR_BASE, POSES, POSE_KEYS, createRig, turnOnBody } from './pony-rig.js';

// One trick per number: f is the flight time in ms.
export const TRICKS = [
  { f: 260, air: 'tuck', land: 'curtsy' },
  { f: 300, air: 'kick', land: 'rear' },
  { f: 360, air: 'tuck', land: 'wide', twirl: true },
  { f: 400, air: 'tuck', land: 'bottom', spin: 360 },
  { f: 460, air: 'tuck', land: 'splits', spin: 720, straw: true },
];
const HEAD = [62, -122];
const MOUTH = [63, -66];
const EAR_REST = { earL: -16, earR: 14 };
const LUMP_ROW = { step: 29, y: -65, x: -9 };
const DOUBLE_ROW = { step: 27, ys: [-80, -52], x: -11 };
// How far his ears get above his feet in the air: stretched by a pop, or on top of a somersault.
const REACH = { hop: 230, spin: 257 };
const LEAST_RISE = 36; // so much arc is left where the sky is low
const MEMORY_MS = 600; // how long riders can look back to follow his jumps

export function createPony(kit, layout) {
  const { stage } = kit;
  const shadow = stage.add(`<g pointer-events="none">${kit.art.shadow(88, 13)}</g>`);
  const sprite = stage.add(ponySvg(kit));
  const rig = createRig(sprite.el);
  // His touch area is a sprite of its own, so it can stay big when he looks small.
  const touch = stage.add('<circle r="105" fill="transparent"/>');

  const pose = Object.fromEntries(POSE_KEYS.map(k => [k, new Spring(0, k === 'tail' ? 11 : k.startsWith('head') ? 17 : 26, 0.52)]));
  const ears = Object.fromEntries(['earL', 'earR'].map(k => [k, {
    fill: new Spring(0, 34, 0.45), turn: new Spring(EAR_REST[k], 13, 0.72), size: new Spring(1, 20, 0.5),
  }]));
  const jaw = new Spring(0, 28, 0.45);
  const wide = new Spring(0, 24, 0.4);
  const look = { x: new Spring(0, 20, 0.2), y: new Spring(0, 20, 0.2) };
  const stretch = new Spring(1, 24, 0.62);
  const reach = { x: new Spring(0, 30, 0.35), y: new Spring(0, 30, 0.35) };
  const size = new Spring(1, 14, 0.4);

  const pony = {
    k: 0, // the spot he is on: 0 is the yard
    sprite, touch, shadow,
    get at() { return now; },
    grown: size,
  };
  let where = () => layout.spot(0);
  let now = { ...where(), tilt: 0, lift: 0, up: 0 };
  let spin = 0, turn = 1;
  let mood = 'normal';
  let lumps = [];
  let wander = null;
  let lookPoint = null;
  let doubleRow = false;
  let excited = 0; // 0 calm, 1 kernels jiggling in his tummy
  const memory = [];

  kit.frame((dt, t) => {
    const spot = where();
    for (const spring of [...Object.values(pose), jaw, wide, stretch, look.x, look.y, reach.x, reach.y, size]) spring.step(dt);
    for (const ear of Object.values(ears)) for (const spring of Object.values(ear)) spring.step(dt);
    aimEyes(spot);
    const live = Object.fromEntries(POSE_KEYS.map(k => [k, pose[k].value]));
    const breath = wave(t, 2300) * 0.018;
    const tremble = excited * wave(t, 90);
    live.tail += wave(t, 1300) * 8 + wave(t, 610) * 4;
    live.headX += reach.x.value;
    live.headY += reach.y.value + breath * 60;
    live.nearFront += tremble * 5;
    live.nearBack -= tremble * 5;
    live.lift += Math.abs(tremble) * 2;
    now = { x: spot.x, y: spot.y, s: spot.s * size.value, tilt: live.tilt, lift: live.lift, up: spot.up || 0, stretch: stretch.value };
    sprite.set({ x: now.x, y: now.y, scale: now.s });
    touch.set({ x: now.x, y: now.y - 80 * now.s });
    placeShadow(spot);
    rig.draw({
      pose: live, spin, turn,
      stretch: Math.max(0.5, stretch.value + breath),
      widen: clamp(2 - stretch.value, 0.72, 1.4) - breath * 0.6,
      ears: Object.fromEntries(Object.entries(ears).map(([name, e]) => [name, earLook(name, e, t)])),
      face: { jaw: clamp(jaw.value), wide: Math.max(0, wide.value), look: { x: look.x.value, y: look.y.value }, mood },
      lumps: lumps.map((l, i) => lumpLook(l, i, t, dt)),
      wander,
    });
    memory.push({ t, ...now });
    while (memory[0].t < t - MEMORY_MS) memory.shift();
  });

  function earLook(name, ear, t) {
    const air = Math.max(0, ear.fill.value);
    const shiver = air > 0.3 ? clamp(air) * 12 * Math.sin(t * 0.088) : wave(t, 3100, name === 'earL' ? 0 : 0.4) * 2;
    return { puff: air, turn: ear.turn.value + shiver, size: ear.size.value };
  }

  function lumpLook(l, i, t, dt) {
    const home = lumpHome(i);
    l.x.goal = home.x;
    l.y.goal = home.y;
    const next = i === nextLump();
    l.size.goal = l.asleep ? 1 + 0.18 * wave(t, 1400) : next && excited ? 1.22 + 0.14 * wave(t, 420) : 1;
    l.glow.goal = l.asleep ? 0.12 : next ? 1 : 0.7;
    for (const spring of [l.x, l.y, l.size, l.glow]) spring.step(dt);
    const jiggle = excited && !l.asleep ? 1.6 * Math.sin(t * 0.07 + i * 2) : 0;
    return { x: l.x.value, y: l.y.value + jiggle, size: Math.max(0, l.size.value), glow: l.glow.value };
  }

  function lumpHome(i) {
    if (doubleRow) return { x: DOUBLE_ROW.x + ((i % 5) - 2) * DOUBLE_ROW.step, y: DOUBLE_ROW.ys[i < 5 ? 0 : 1] };
    return { x: LUMP_ROW.x + (i - (lumps.length - 1) / 2) * LUMP_ROW.step, y: LUMP_ROW.y };
  }
  // How he flies from a to b: `rise` is the height of the arc above b. On a phone held sideways there is hardly any sky,
  // so there he flies lower and, for the rest, `curl`s up smaller on the way: his face stays in the picture.
  function airway(a, b, trick, height) {
    const sky = b.y - stage.view.y - 8;
    const tall = REACH[trick.spin ? 'spin' : 'hop'] * lerp(a.s, b.s, 0.5) * size.value;
    const rise = Math.max(8, Math.min(height * b.s, b.y - 10 - 178 * b.s));
    const low = clamp(sky - tall, Math.min(rise, LEAST_RISE), rise);
    return { rise: low, curl: Math.min(1, (sky - low) / tall) };
  }

  // The middle one is next: it swells and asks to be poked.
  const nextLump = () => (doubleRow ? lumps.length - 1 : Math.floor(lumps.length / 2));

  function aimEyes(spot) {
    if (!lookPoint) return;
    const p = lookPoint();
    if (!p) return;
    const dx = p.x - (spot.x + HEAD[0] * spot.s), dy = p.y - (spot.y + HEAD[1] * spot.s);
    const far = Math.max(170, Math.hypot(dx, dy));
    look.x.goal = dx / far;
    look.y.goal = dy / far;
  }

  function placeShadow(spot) {
    const ground = spot.ground ?? spot.y;
    const height = clamp((ground - spot.y) / 200);
    shadow.set({ x: spot.x, y: ground + 2, scale: now.s * lerp(1, 0.6, height), opacity: spot.floating ? 0 : lerp(1, 0.35, height) });
  }

  // A point given in his own units, on stage. Pass a delay to see where it was a moment ago.
  function onStage([x, y], delay = 0) {
    const when = memory.length ? memory[memory.length - 1].t - delay : 0;
    const m = memory.find(m => m.t >= when) || now;
    const [bx, by] = turnOnBody([x, y], m);
    return { x: m.x + bx * m.s, y: m.y + by * m.s * (m.stretch ?? 1) - m.up, s: m.s };
  }

  return Object.assign(pony, {
    onStage,
    mouthPoint: () => ({ x: now.x + 62 * now.s, y: now.y - 110 * now.s }),
    lipPoint: () => {
      const [x, y] = rig.headPoint(MOUTH);
      return { x: now.x + x * now.s, y: now.y + y * now.s };
    },
    // During a ride a poke may also land where he was a moment ago.
    widenTouch(on) { touch.to({ scale: on ? 2.1 : 1 }, 200); },
    tummyPoint: () => {
      const p = where();
      return { x: p.x, y: p.y - 80 * p.s * size.value };
    },
    earTip(name) {
      const [x, y] = rig.headPoint([EAR_BASE[name][0] + (name === 'earL' ? -14 : 14), EAR_BASE[name][1] - 70]);
      return { x: now.x + x * now.s, y: now.y + y * now.s };
    },
    dropZones(generous) {
      const at = ([x, y], r) => ({ x: now.x + x * now.s, y: now.y + y * now.s, r });
      return [at([62, -110], generous ? 185 : 125), at([-20, -80], generous ? 160 : 105)];
    },

    // --- place ---
    goWhere(fn) { where = fn; },
    stand(k) {
      pony.k = k;
      where = () => layout.spot(k);
    },
    async fly(k, trick, { height = 95, back = false } = {}) {
      const from = pony.k;
      let t = 0;
      where = () => {
        const a = layout.spot(from), b = layout.spot(k);
        const { rise, curl } = airway(a, b, trick, height), air = Math.sin(Math.PI * t);
        const p = arc(a, b, rise)(t);
        return { ...p, s: p.s * lerp(1, curl, air), up: 26 * air, ground: t < 0.5 ? a.y : b.y };
      };
      pony.pose(trick.air, 'normal');
      await kit.tween(trick.f, k => {
        t = k;
        spin = (trick.spin || 0) * (back ? -1 : 1) * k;
        turn = trick.twirl ? Math.cos(k * Math.PI * 2) : 1;
      }, 'linear');
      spin = 0;
      turn = 1;
      pony.stand(k);
    },
    // Moves along any path; path(k) gives { x, y, s } for k from 0 to 1.
    async travel(path, ms, easing = 'linear') {
      let t = 0;
      where = () => path(t);
      await kit.tween(ms, k => { t = k; }, easing);
    },
    hide() {
      sprite.set({ opacity: 0 });
      where = () => ({ x: 0, y: stage.view.y - 900, s: 0.1, floating: true });
    },
    show() { sprite.set({ opacity: 1 }); },
    spinBy(degrees) { spin = degrees; },
    turnBy(k) { turn = k; },

    // --- body language ---
    pose(name, newMood = mood) {
      for (const key of POSE_KEYS) pose[key].goal = POSES[name][key];
      mood = newMood;
    },
    mood(name) { mood = name; },
    open(amount, eyes = 0) { jaw.goal = amount; wide.goal = eyes; },
    gulp(amount) { jaw.jump(amount); },
    lookAt(fn) {
      lookPoint = typeof fn === 'function' ? fn : fn && (() => fn);
      if (!fn) look.x.goal = look.y.goal = 0;
    },
    squash(value, goal = 1) { stretch.goal = goal; stretch.jump(value); },
    crouch(value) { stretch.goal = value; },
    // His neck shoots out towards something.
    snatch(point) {
      const dx = point.x - now.x - 62 * now.s, dy = point.y - now.y + 110 * now.s;
      const far = Math.hypot(dx, dy) || 1, by = Math.min(70, far) / far;
      reach.x.goal = dx * by;
      reach.y.goal = dy * by;
      kit.after(150, () => { reach.x.goal = reach.y.goal = 0; });
    },
    excite(amount) { excited = amount; },

    // --- ears ---
    ear(name, { fill, turn, size }) {
      const e = ears[name];
      if (fill !== undefined) e.fill.goal = fill;
      if (turn !== undefined) e.turn.goal = EAR_REST[name] + turn;
      if (size !== undefined) e.size.goal = size;
    },
    // After a pop the empty ear flaps down and swings back up.
    flap(name) {
      const e = ears[name], side = name === 'earL' ? -1 : 1;
      e.fill.goal = 0;
      e.fill.jump(0.35);
      e.turn.goal = EAR_REST[name];
      e.turn.jump(EAR_REST[name] + side * 85, side * 300);
    },
    flick(name = kit.pick(['earL', 'earR'])) { ears[name].turn.velocity += kit.pick([-1, 1]) * 420; },
    // Shakes his head, one hoof up: not now!
    wag() {
      pose.headTilt.velocity += 420;
      pose.farFront.velocity -= 1100;
      kit.after(150, () => { pose.headTilt.velocity -= 700; });
      kit.after(320, () => { pose.headTilt.velocity += 420; });
    },
    wearWig() { sprite.find('.wig').setAttribute('display', 'inline'); },
    twitchTail() { pose.tail.velocity += 500; },

    // --- tummy ---
    lumpCount: () => lumps.length,
    rows(two) { doubleRow = two; },
    addLump() {
      const from = { x: 34, y: -84 }; // they drop in from his throat
      lumps.push({ x: new Spring(from.x, 20, 0.5), y: new Spring(from.y, 20, 0.5), size: new Spring(0.3, 22, 0.35), glow: new Spring(1, 10, 0.2), asleep: false });
    },
    sleepLump(on) { if (lumps.length) lumps[nextLump()].asleep = on; },
    // The next lump leaves the row and wanders up to the ear. Returns a function to move it, k from 0 to 1.
    sendLump(ear) {
      const [l] = lumps.splice(nextLump(), 1);
      if (!l) return () => {};
      const from = turnOnBody([l.x.value, l.y.value], now);
      return k => {
        if (k >= 1) { wander = null; return; }
        const to = rig.headPoint([EAR_BASE[ear][0], EAR_BASE[ear][1] + 6]);
        const bend = Math.sin(Math.PI * k) * 26;
        wander = { x: lerp(from[0], to[0], k) + bend, y: lerp(from[1], to[1], k * k), size: lerp(1.2, 0.85, k) };
      };
    },
  });
}
