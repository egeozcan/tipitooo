// Four rounds: somebody steps in, the child pulls them out, they swing, and the Mud tries something on.
import { frog, hat } from './art-guests.js';
import { tryOn } from './foot.js';
import { Guest } from './guest.js';
import { clamp, lerp, mixPlace } from './layout.js';
import { LINES, PRAISE } from './lines.js';
import { Ped } from './ped.js';
import { BOOTS, pullOut } from './pulling.js';
import { BEAR_BOOTS } from './shapes.js';
import { swingOn } from './swinging.js';

const RIM_WAIT = 1500;
const DUNKS = 4;           // so often a guest gets stuck again; the next time he bounces off to the grass
const SIZE_OF_NOISE = { stork: 1, hare: 1.15, ped: 1.3, bear: 1.8 };

export function createRounds(world, cast) {
  const { kit, mud, sounds, talk, drops } = world;
  const [first, second] = cast.order;
  const guests = {};
  const add = (name, guest) => { guests[name] = guest; world.guests.push(guest); return guest; };

  // --- pieces that every round uses ---

  // On the way out and up: SHLOOOP. Something that lay in the mud lands on the guest's head.
  async function release(guest, thing) {
    mud.noPillar();
    const S = world.L.S;
    sounds.shloop(SIZE_OF_NOISE[guest.who]);
    guest.mood = 'strain';
    // 120 ms of silence: everything holds its breath
    world.setMode(null);
    const { x, y } = guest, fy = guest.feet.y;
    await kit.tween(120, k => {
      guest.y = y + 7 * k;
      guest.x = x;
      guest.feet.y = fy;
      guest.squash = 0.08 * k;
    }, 'linear');
    guest.squash = -0.2;
    mud.flap();
    mud.jolt(2.2);
    drops.burst(world.L.cx, S - 60, { n: 18, speed: 640, spread: 1.3 });
    if (guest.who === 'bear') world.scenery.leap(0.6);
    if (thing) wearSoon(guest, thing);
  }
  function wearSoon(guest, thing) {
    kit.after(260, () => { guest.wear(thing); guest.squash = 0.14; kit.sfx('pop', { pitch: 0.8 }); sounds.trick[thing](); });
  }

  // Pull, and swing, as often as the child drops him back in.
  async function rescue(guest, pull, { thing, twice, invite, onUpdate } = {}) {
    for (let n = 0; ; n++) {
      const last = !twice || n > 0;
      // once out, the centipede is held by his huge boots only: nobody has to be pulled out twice from the bottom
      const again = n > 0 && { first: false, free: 0, plops: false };
      // whoever has no flowers with a face yet gets them now: the Mud itself leads the boots up slowly
      const led = twice && n === 1 && !mud.singers.some(Boolean);
      await pullOut(world, guest, { ...pull, ...again, led, onUpdate: n > 0 || !twice ? onUpdate : undefined });
      await release(guest, last && !guest.thing ? thing : null);
      const how = await swingOn(world, guest, { scripted: !last, invite, tired: n >= DUNKS });
      if (how === 'snap') return;
      if (n === 0 && twice) talk.task(LINES.againPull);
      else { talk.now(LINES.again); }
      guest.mood = 'happy';
      guest.straighten?.();
      if (twice && n === 0) onSecond?.();
    }
  }
  let onSecond = null;

  // Sails from the end of the string to a place on the grass.
  async function sail(guest, place, { ms = 820, height = 210, tok = true } = {}) {
    const from = { x: guest.x, y: guest.y, k: guest.k, rot: guest.rot };
    const len = guest.LEG;
    guest.live('air');
    guest.mood = 'happy';
    world.setMode(null);
    guest.straighten?.();
    const tuck = guest.tuck;
    await kit.tween(ms, k => {
      const to = place(world.L), body = guest.SIT * to.k;
      const size = lerp(from.k, to.k, k), arc = Math.sin(Math.PI * k) * height;
      guest.k = size;
      guest.x = lerp(from.x, to.x, k);
      guest.y = lerp(from.y, to.y - body, k) - arc;
      guest.rot = lerp(from.rot, 0, clamp(k * 1.4)) + Math.sin(k * Math.PI) * 14 * Math.sign(to.x - from.x);
      if (guest.tuck !== undefined && tuck) guest.tuck = Math.max(0.02, 1 - k * 1.3);
      const a = (guest.rot * Math.PI) / 180, l = lerp(len, guest.SIT, k) * size;
      guest.feet = { x: guest.x - Math.sin(a) * l, y: guest.y + Math.cos(a) * l, rot: guest.rot };
      guest.wave = 1;
    }, 'linear');
    guest.rot = 0;
    guest.feet.rot = 0;
    world.rest(guest, place);
    guest.squash = 0.2;
    kit.tween(420, k => { guest.squash = 0.2 * Math.cos(k * 7) * (1 - k); }, 'linear');
    if (tok) { sounds.tok(0); kit.after(110, () => sounds.tok(1)); }
  }

  // Trots in behind the puddle and waits at the rim. A touch anywhere, and he jumps.
  async function arrive(guest, side) {
    guest.live('back');
    guest.mood = 'happy';
    guest.ears = 0.3;
    mud.mood = 'up';
    let ready = null;
    const wanted = new Promise(done => { ready = done; });
    let at = { x: 0, y: 0 }, there = false, step = 0, gone = false;
    const mode = {
      down() { there && ready(); mode.wants = true; },
      next: () => (there && !gone ? { tap: { x: guest.x, y: guest.y } } : null),
    };
    world.setMode(mode);
    const start = L => (side < 0 ? L.view.x - 160 : L.view.x + L.view.w + 160);
    const from = start(world.L), ms = 900;
    await kit.tween(ms, k => {
      const { L } = world, hop = Math.abs(Math.sin(k * Math.PI * 4));
      at = { x: lerp(from, L.rim.x, k), y: L.rim.y };
      stand(guest, at, hop * 34);
      guest.rot = side * -3 * hop;
      if (Math.floor(k * 4) > step) { step++; sounds.patter(step); }
      mud.lookAt = { x: guest.x, y: guest.y };
    }, 'out');
    there = true;
    guest.rot = 0;
    if (mode.wants) ready();
    const stopWait = world.paint((dt, now) => { if (!gone) stand(guest, world.L.rim, 0, 1 + Math.sin(now / 130) * 0.012); });
    kit.after(RIM_WAIT, () => ready());
    await wanted;
    gone = true;
    stopWait();
    await jumpIn(guest);
  }
  function stand(guest, p, lift, stretch = 1) {
    const k = (guest.k = guest.size(world.L));
    guest.feet = { x: p.x, y: p.y - lift, rot: 0 };
    guest.x = p.x;
    guest.y = p.y - lift - guest.LEG * k * 0.9 * stretch;
  }
  async function jumpIn(guest) {
    kit.sfx('whoosh', { vol: 0.45 });
    guest.live('well', 'air');
    guest.mood = 'strain';
    guest.wave = 1;
    const y0 = world.L.rim.y;
    guest.ears = 1;
    await kit.tween(420, k => {
      const { L } = world, s = guest.size(L);
      guest.k = s;
      const so = lerp(y0, L.s0, k) - Math.sin(Math.PI * k) * 130;
      guest.feet = { x: L.cx, y: so, rot: 0 };
      guest.x = L.cx;
      guest.y = so - guest.LEG * s * lerp(0.9, 1, k);
    }, 'linear');
    sounds.splat(SIZE_OF_NOISE[guest.who]);
    drops.burst(world.L.cx, world.L.S, { n: 14, speed: 560, spread: 1.5 });
    mud.jolt(2);
    guest.squash = 0.2;
    guest.mood = 'happy';
  }

  // --- the four rounds ---

  const things = cast.things;
  const nextGuestSide = { stork: -1, hare: 1 };

  async function one() {
    const guest = add(first, new Guest(world, first, { type: 'tall' }, { tucked: true }));
    guest.live('well', 'air');
    talk.task(LINES.stuck[first]);
    kit.after(3000, () => { if (!world.somebody) kit.showHint(); });
    let rider = null;
    onSecond = () => {
      rider = kit.stage.add(frog(), { parent: guest.low, x: 62, y: -76, scale: 0.62 / guest.size(world.L) * 0.9 });
      guest.low.find('.rider').append(rider.el);
    };
    let told = false;
    await rescue(guest, { ...BOOTS.tall, first: true }, {
      twice: true, thing: things[0],
      onUpdate(p) {
        if (!rider || told || p.r < 0.4) return;
        told = true;
        sounds.quaak();
        rider.pop();
        kit.after(300, () => talk.later(LINES.frog, () => !mud.frogHome));
      },
    });
    onSecond = null;
    if (rider) hopHome(rider, guest);
    await sail(guest, L => L.grass[first]);
    await cheer(0);
    await tryOn(world, things[0], guest, 0);
  }
  // The frog leaves the boot for the Mud's lily and stays there.
  function hopHome(rider, guest) {
    const k = guest.k, from = { x: guest.feet.x + 62 * k, y: guest.feet.y - 76 * k };
    rider.remove();
    const s = kit.stage.add(frog(), { parent: world.layers.top, ...from, scale: 0.6 });
    sounds.quaak(1.1);
    kit.tween(620, q => {
      const to = mud.lilyAt();
      s.set({ x: lerp(from.x, to.x, q), y: lerp(from.y, to.y - 18, q) - Math.sin(Math.PI * q) * 200, rot: 20 * Math.sin(q * 6) });
    }, 'linear').then(() => { s.remove(); mud.frogHome = true; mud.bounceLily(0.6); sounds.blup(1.4); });
  }

  async function two() {
    world.scenery.day(1);
    const guest = add(second, new Guest(world, second, { type: 'huge' }));
    await arrive(guest, nextGuestSide[second]);
    talk.task(LINES.huge);
    await rescue(guest, BOOTS.huge, { thing: things[1], invite: true });
    await sail(guest, L => L.grass[second]);
    await cheer(1);
    await tryOn(world, things[1], guest, 1);
  }

  // Nobody comes. The Mud goes hic, and there is a hat in the lip.
  async function three() {
    world.scenery.day(2);
    mud.mood = 'up';
    mud.lookAt = null;
    await kit.wait(350);
    const lone = kit.stage.add(hat(), { parent: world.layers.well });
    const put = up => { const { L } = world, k = L.size.ped; lone.set({ x: L.cx, y: L.S + 6 + (1 - up) * 90, scale: k, rot: Math.sin(kit.now() / 900) * 2 }); };
    put(0);
    sounds.hic();
    mud.jolt(2);
    mud.flap();
    mud.width = 0.8;
    mud.lookAt = { x: world.L.cx, y: world.L.S - 100 };
    await kit.tween(420, k => put(k), 'back');
    const guest = add('ped', new Ped(world));
    guest.live('well');
    lone.remove();
    talk.task(LINES.hat);
    await rescue(guest, { ...BOOTS.huge, free: 1.3, plops: true }, { thing: things[2] });
    await sail(guest, L => L.grass.ped, { height: 120 });
    await cheer(2);
    await tryOn(world, things[2], guest, 2);
  }

  async function four() {
    world.scenery.day(3);
    const kind = BEAR_BOOTS[cast.kind];
    const bear = add('bear', new Guest(world, 'bear', { type: 'bear', kind: kind.kind, color: kind.color }));
    await arrive(bear, kit.chance(0.5) ? 1 : -1);
    mud.lookAt = null;
    talk.task(LINES.everybody);
    await climbOn(bear);
    await rescue(bear, { pace: BOOTS.huge.pace, hugs: [0.36, 0.66] });
    // down they all come, each to a place of their own
    bear.passengers = null;
    for (const who of ['stork', 'hare']) sail(guests[who], L => L.gift[who], { ms: 700 });
    const moved = world.resting.get(guests.ped);
    if (moved) { const a = world.L.grass.ped; kit.tween(700, k => { moved.place = L => mixPlace(a, L.gift.ped, k); }).then(() => { moved.place = L => L.gift.ped; }); }
    await sail(bear, L => ({ ...L.grass.bear }));
    world.scenery.leap(0.5);
    await cheer(3);
    return guests;
  }

  // Stork and hare jump on the bear's arms to help.
  async function climbOn(bear) {
    const seats = { hare: -1, stork: 1 };
    // the seat, and how a rider sits in it
    const seat = who => {
      const s = seats[who], g = guests[who], k = (world.L.p ? 0.48 : 0.35);
      const a = (bear.rot * Math.PI) / 180, ox = s * (world.L.p ? 162 : 116), oy = -(world.L.p ? 70 : 50);
      return { x: bear.x + ox * Math.cos(a) - oy * Math.sin(a), y: bear.y + ox * Math.sin(a) + oy * Math.cos(a), k, rot: bear.rot + s * 5, g };
    };
    bear.wave = 0.3;
    // until everybody sits, the bear stands in the mud and waits
    const stay = world.paint(ms => {
      const { L } = world, k = (bear.k = bear.size(L));
      bear.feet = { x: L.cx, y: L.s0, rot: 0 };
      bear.x = L.cx;
      bear.y = L.s0 - bear.LEG * k;
      bear.squash *= Math.exp(-ms / 200);
    });
    world.setMode(null);
    await Promise.all(['hare', 'stork'].map(async (who, i) => {
      const g = guests[who];
      await kit.wait(i * 170);
      world.unrest(g);
      g.live('air');
      const from = { x: g.x, y: g.y, k: g.k };
      kit.sfx('boing', { vol: 0.35, pitch: 1 + i * 0.2 });
      await kit.tween(480, k => {
        const to = seat(who);
        g.k = lerp(from.k, to.k, k);
        g.x = lerp(from.x, to.x, k);
        g.y = lerp(from.y, to.y, k) - Math.sin(Math.PI * k) * 150;
        g.feet = { x: g.x, y: g.y + g.SIT * g.k, rot: 0 };
      }, 'linear');
      sounds.blup(1.2 + i * 0.3);
      bear.squash = 0.12;
    }));
    stay();
    bear.passengers = ['hare', 'stork'];
    const ride = world.paint((dt, now) => {
      if (!bear.passengers) { ride(); return; }
      for (const who of bear.passengers) {
        const p = seat(who), g = p.g, a = (p.rot * Math.PI) / 180;
        g.k = p.k;
        g.x = p.x;
        g.y = p.y + Math.sin(now / 160 + g.seed) * 3;
        g.rot = p.rot;
        g.feet = { x: g.x - Math.sin(a) * g.SIT * g.k, y: g.y + Math.cos(a) * g.SIT * g.k, rot: p.rot };
        g.mood = bear.mood;
        g.ears = bear.ears;
        g.wave = bear.wave;
      }
    });
    await kit.wait(60);
  }

  async function cheer(n) {
    kit.progress(n + 1, 5);
    world.cheering = true;
    mud.mood = 'shut';
    kit.after(1500, () => { world.cheering = false; });
    // the praise goes on while the next thing already happens
    await Promise.race([talk.praise(PRAISE[n]), kit.wait(800)]);
    mud.mood = 'up';
  }

  return { play: async () => { await one(); await two(); await three(); await four(); return guests; } };
}
