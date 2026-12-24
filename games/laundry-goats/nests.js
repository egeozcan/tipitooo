// The finale, first half: the goats sit down in the hens' nest boxes and lay the washing, clean and white.
import { nestBack, nestFront } from './scenery.js';
import { LINES } from './talk.js';

const TOUCHES = 3;
const STEP = 450; // each step stays on screen at least this long, however fast the tapping
const TURN = 3000; // the goat that asks for a tap changes after this long
// Where the bundles of a pile go: column (in bundle widths) and row, the bottom row first.
const PYRAMID = [[0, 0], [-1, 0], [1, 0], [-0.5, 1], [0.5, 1], [0, 2]];
const BUNDLE_WIDTH = 70;

export function createNests(world) {
  const { kit, cloth, herd, flock, sound, talk } = world;
  const { stage } = kit;
  const order = ['meh', 'mih', 'muh'].map(herd.get);
  const nests = new Map();
  let caller = null;
  let turn = 0;
  let laidAny = false;
  let over = false;
  let slide = 1; // the boxes roll in with the house
  let finish;
  const finished = new Promise(resolve => { finish = resolve; });

  // Boxes and bundles let every touch through to the goat.
  const silent = (markup, options) => {
    const sprite = stage.add(markup, options);
    sprite.el.setAttribute('pointer-events', 'none');
    return sprite;
  };

  // From the back to the front: upright, Mih's box stands before the other two.
  for (const goat of ['meh', 'muh', 'mih'].map(herd.get)) {
    nests.set(goat, {
      goat,
      back: silent('', { layer: 'back' }),
      peek: silent(cloth.bundle(goat.meals[0]), { layer: 'front', scale: 0 }), // the corner of a bundle under the belly
      front: silent('', { layer: 'front' }),
      inside: [...goat.meals], piled: [], steps: 0, waiting: 0, working: false, seated: false, brooder: null, creak: 0,
    });
  }

  const seatOf = goat => {
    const n = world.layout.nests[goat.kind];
    const home = world.layout.goats[goat.kind];
    return { x: n.x + (goat.kind === 'mih' ? 0 : 14 * home.facing), y: n.y - 5, scale: home.scale, facing: home.facing, zone: home.zone };
  };

  function layout() {
    for (const [goat, nest] of nests) {
      const place = world.layout.nests[goat.kind];
      nest.back.art(nestBack(kit, place));
      nest.front.art(nestFront(kit, place));
      if (nest.climbing || nest.seated) {
        goat.settle(seatOf(goat));
        widenTouch(goat, place);
      }
      nest.piled.forEach((bundle, i) => bundle.set(pileSpot(goat, i)));
      if (nest.brooder) nest.brooder.sprite.set(broodSpot(goat));
    }
    placeBoxes();
  }

  function placeBoxes() {
    const { house } = world.layout;
    for (const [goat, nest] of nests) {
      const { x, y, w, h } = world.layout.nests[goat.kind];
      const at = x + (house.from - house.x) * slide;
      const stretch = nest.seated && goat.kind === 'muh' ? 1.06 + nest.creak : 1;
      nest.back.set({ x: at, y });
      nest.front.set({ x: at, y });
      for (const half of [nest.back, nest.front]) half.find('.nest').setAttribute('transform', `scale(${stretch.toFixed(3)} 1)`);
      nest.peek.set({ x: at - goat.home.facing * w * 0.3, y: y - h * 0.4, rot: goat.home.facing * -18 });
    }
  }

  // Goat, belly, box and bundles all count as one big touch area.
  function widenTouch(goat, { w }) {
    const k = goat.size;
    const rect = goat.sprite.find('.body-hit');
    const attributes = { x: -w / 2 / k - 10, y: -330 / k, width: w / k + 20, height: 420 / k, rx: 0 };
    for (const name in attributes) rect.setAttribute(name, attributes[name].toFixed(0));
  }

  // --- settling in ---
  async function arrive() {
    world.farm.rollInHouse();
    kit.tween(900, k => { slide = 1 - k; placeBoxes(); }, 'out');
    await kit.wait(640); // nearly there
    order.forEach((goat, i) => kit.after(i * 260, () => climbIn(goat)));
  }

  async function climbIn(goat) {
    const nest = nests.get(goat);
    const from = { x: goat.home.x + goat.off.x, y: goat.home.y + goat.off.y };
    goat.busy = 'nest';
    goat.rest();
    const seat = seatOf(goat);
    nest.climbing = true;
    // Mih sits nearest to us: in front of the other boxes, but still behind the front of her own.
    if (goat.kind === 'mih') stage.layers.front.insertBefore(goat.sprite.el, nest.peek.el);
    goat.settle(seat);
    goat.off = { x: from.x - seat.x, y: from.y - seat.y };
    const start = { ...goat.off };
    kit.sfx('whoosh', { vol: 0.3, pitch: 1.3 });
    await kit.tween(420, k => {
      goat.off = { x: start.x * (1 - k), y: start.y * (1 - k) };
      goat.pose.lift.jump(110 * Math.sin(Math.PI * k));
    }, 'linear');
    kit.sfx('rustle');
    goat.pose.sy.kick(-5);
    goat.pose.lift.goal = -16;
    goat.upright = goat.kind === 'mih' ? 34 : 46;
    goat.pose.belly.goal = 1.32;
    nest.seated = true;
    goat.tuckLegs();
    widenTouch(goat, world.layout.nests[goat.kind]);
    goat.onPoke = () => touch(nest);
    kit.sfx('boing', { vol: 0.35, pitch: goat.kind === 'muh' ? 0.6 : 1 });
    if (goat.kind === 'muh') creakOutwards(nest);
    nest.peek.to({ scale: world.layout.piles.scale }, 260, 'back');
    if (!caller) callNext(goat);
    if (order.every(g => nests.get(g).seated)) talk.instruct(LINES.full, { after: 300, stillToDo: () => !over });
    // It can be tapped already, while it turns round once, like a hen.
    kit.tween(320, k => { goat.pose.sx.jump(Math.cos(k * Math.PI * 2)); }, 'inOut');
  }

  function creakOutwards(nest) {
    sound.creak(40);
    kit.after(120, () => sound.creak(90));
    kit.tween(500, k => { nest.creak = 0.05 * Math.sin(k * 20) * (1 - k); placeBoxes(); }, 'linear');
  }

  // --- asking for a tap ---
  function callNext(goat) {
    caller = goat;
    turn = TURN;
    if (!goat || laidAny) return;
    // The very first one: a bundle slides halfway out by itself and sticks there.
    const { peek } = nests.get(goat);
    peek.wiggle();
    sound.creak(50);
  }

  function invite(dt, t) {
    turn -= dt;
    const ready = order.filter(g => nests.get(g).seated && nests.get(g).inside.length);
    if (caller && (!ready.includes(caller) || (turn < 0 && !nests.get(caller).working))) {
      caller = ready[(ready.indexOf(caller) + 1) % ready.length] || null;
      turn = TURN;
    }
    for (const goat of order) {
      const nest = nests.get(goat);
      if (!nest.seated) continue;
      const full = nest.inside.length / 6;
      const big = goat === caller && !nest.working;
      const bounce = nest.inside.length ? Math.abs(Math.sin(t / (big ? 190 : 330))) * (big ? 0.12 : 0.05) : 0;
      goat.pose.belly.goal = 1 + 0.3 * full + bounce;
      if (nest.working) continue;
      goat.pose.cheek.goal = big ? 1.7 : 1;
      goat.pose.lift.goal = -16 + (big ? 16 * Math.abs(Math.sin(t / 190)) : 0);
      goat.nodding = big && Math.sin(t / 620) > 0.35 ? 13 : 0;
      goat.pose.lookY.goal = goat.nodding ? 1 : 0;
      nest.peek.set({ scale: nest.inside.length ? world.layout.piles.scale * (1 + 0.12 * bounce * 8) : 0 });
    }
  }

  // --- laying ---
  function touch(nest) {
    const { goat } = nest;
    goat.pose.sy.kick(-3);
    goat.pose.belly.kick(3);
    if (world.hush) sound.tick();
    else kit.sfx('tap', { pitch: 0.8 });
    if (nest.steps + nest.waiting < TOUCHES) nest.waiting++;
    else if (!world.hush) goat.call({ long: 0.6 });
    work(nest);
  }

  async function work(nest) {
    if (nest.working) return;
    nest.working = true;
    while (nest.waiting) {
      await world.until(() => !world.hush);
      nest.waiting--;
      nest.steps++;
      talk.understood();
      if (nest.steps < TOUCHES) await layOne(nest);
      else await layTheRest(nest);
    }
    nest.working = false;
    turn = TURN;
  }

  async function layOne(nest) {
    const { goat } = nest;
    goat.gape(true);
    sound.goatBok(goat.kind, nest.steps);
    goat.pose.wide.goal = 1.25;
    goat.pose.lift.goal = 24;
    await kit.wait(170);
    goat.gape(false);
    layBundle(nest);
    if (!laidAny) {
      laidAny = true;
      gasp();
    }
    await kit.wait(STEP - 170);
    goat.pose.lift.goal = -16;
    goat.pose.wide.goal = 1;
  }

  async function layTheRest(nest) {
    const { goat } = nest;
    goat.face('squeezed');
    goat.tremble = 5;
    goat.pose.cheek.goal = 2.3;
    goat.pose.sy.goal = 0.88;
    sound.goatBok(goat.kind, 3);
    sound.buzz(420);
    await kit.wait(STEP);
    goat.tremble = 0;
    goat.face('open');
    goat.pose.sy.goal = 1;
    goat.pose.sy.kick(6);
    goat.pose.cheek.goal = 1;
    goat.pose.lift.kick(700);
    goat.pose.wide.goal = 1.3;
    goat.call({ long: 1.4, pitch: 1.3 });
    kit.puff(goat.x, goat.y - 60, { color: kit.color.sun.light });
    while (nest.inside.length) {
      layBundle(nest, true);
      await kit.wait(70);
    }
    goat.pose.wide.goal = 1;
    kit.after(620, () => brood(nest));
    if (order.every(g => !nests.get(g).inside.length)) allLaid();
  }

  function allLaid() {
    over = true;
    caller = null;
    for (const goat of order) {
      goat.nodding = 0;
      goat.pose.belly.goal = goat.pose.cheek.goal = 1;
      goat.pose.lift.goal = -16;
    }
    finish();
  }

  const pileSpot = (goat, i) => {
    const pile = world.layout.piles;
    const [column, row] = PYRAMID[Math.min(i, PYRAMID.length - 1)];
    return { x: pile[goat.kind].x + column * BUNDLE_WIDTH * pile.scale, y: pile[goat.kind].y - row * pile.row, scale: pile.scale, rot: 0 };
  };

  function layBundle(nest, fountain = false) {
    const { goat } = nest;
    const kind = nest.inside.shift();
    if (!nest.inside.length) nest.peek.set({ scale: 0 });
    else nest.peek.art(cloth.bundle(nest.inside[0]));
    const i = nest.piled.length;
    const to = pileSpot(goat, i);
    const { x, y, h } = world.layout.nests[goat.kind];
    const bundle = silent(cloth.bundle(kind), { x: x + kit.rand(-40, 40), y: y - h * 0.34, scale: to.scale * 0.7, layer: 'front' });
    nest.piled.push(bundle);
    kit.sfx('pop', { pitch: 0.7 + i * 0.12 });
    bundle.to({ scale: to.scale }, 200);
    bundle.to({ rot: kit.pick([-360, 360]) }, 420).then(() => bundle.set({ rot: 0 }));
    bundle.hop(to.x, to.y, fountain ? 440 : 360, fountain ? 230 : 70).then(() => {
      kit.sfx('drum', { vol: 0.22, pitch: 1.8 });
      sound.rung(i, 0, 0.25);
      if (nest.piled.includes(bundle)) bundle.set(pileSpot(goat, i));
    });
  }

  // The hens can't believe it. Seven tenths of a second of silence.
  async function gasp() {
    await kit.wait(330);
    world.hush = true;
    flock.hens.forEach(hen => {
      flock.face(hen, 'shock');
      hen.squash = 1.25;
      hen.cover = true;
    });
    await kit.wait(700);
    world.hush = false;
    flock.hens.forEach(hen => { hen.cover = false; flock.face(hen, null); });
    sound.bok({ pitch: 1.5, times: 3 });
    talk.strong(LINES.laid);
  }

  // --- a proud hen on every pile ---
  const broodSpot = goat => {
    const top = nests.get(goat).piled.length > 5 ? 2 : 1;
    const { row, scale } = world.layout.piles;
    return { x: world.layout.piles[goat.kind].x, y: world.layout.piles[goat.kind].y - top * row - 18 * scale };
  };

  async function brood(nest) {
    const hen = flock.hens.find(h => h.mode === 'line' || h.mode === 'air');
    if (!hen) return;
    nest.brooder = hen;
    const sprite = flock.borrow(hen);
    stage.layers.front.append(sprite.el);
    const spot = broodSpot(nest.goat);
    hen.fluster = true;
    await sprite.hop(spot.x, spot.y, 520, 80);
    hen.fluster = false;
    sprite.set(broodSpot(nest.goat));
    hen.squash = 0.7;
    sound.bok({ pitch: 0.8 });
  }

  // The farmer pulls one out from under a hen.
  function takeBundle(x) {
    const nest = [...nests.values()].filter(n => n.piled.length).sort((a, b) => Math.abs(a.piled[0].x - x) - Math.abs(b.piled[0].x - x))[0];
    const { brooder, goat } = nest;
    const bundle = nest.piled.pop();
    if (brooder) {
      brooder.squash = 1.35;
      kit.after(120, () => brooder.sprite.to(broodSpot(goat), 240, 'bounce'));
    }
    return bundle;
  }

  function step(dt, t) {
    if (!over) invite(dt, t);
  }

  function nextMove() {
    if (!caller) return null;
    const nest = nests.get(caller);
    if (nest.working || !nest.inside.length || world.hush) return null;
    const { x, y } = world.layout.nests[caller.kind];
    return { tap: { x, y: y - 160 } };
  }

  return { arrive, layout, step, nextMove, finished, takeBundle };
}
