// Waffle's behaviour: hanging from a finger, hopping, bathing, shaking, and what he does when he is bored.
// What a shake means for the garden is decided elsewhere, through the hooks.
import { createRig } from './dog-rig.js';
import { createShake } from './shake.js';
import { ruff } from './sounds.js';
import { clamp, left, lerp } from './spring.js';

const SOAKED = [1, 1.25, 1.42, 1.6];
const FEET = 104;
const TAP = 14;
const PLINKS = ['C5', 'D5', 'E5', 'G5', 'A5'];

export function createDog(kit) {
  const { stage, color } = kit;
  const shadow = stage.add(kit.art.shadow(104, 20), { layer: 'back' });
  shadow.el.setAttribute('pointer-events', 'none');
  const sprite = stage.add('', { layer: 'main' });
  const rig = createRig(kit, sprite);
  stage.defs('<clipPath id="soggy-dog-waterline"><path/></clipPath>');

  const dog = {
    sprite, rig, shadow,
    mode: 'sit', // sit | hold | held | fall | travel | bath | shake | antic | dizzy | asleep | script
    loads: { water: 0, seeds: false, sun: false },
    leftovers: { seeds: 0, water: false },
    shake: null, held: false, lifted: false, moved: 0, finger: null, spot: null, bathed: 0,
    stareAt: null, dizzySoon: false, enchanted: false, // enchanted: he has a garden to look at and is never bored again
    hooks: {}, // set by the game
    update, hop, travelTo, shakeHere, bathe, sit, take, load, thrill, stopAll, ruff: () => ruff(kit),
    get carrying() { return dog.loads.water > 0 || dog.loads.seeds || dog.loads.sun; },
  };

  const ctl = (dog.ctl = kit.drag(sprite, {
    hit: 135, lift: 1, keep: true,
    targets: () => [{ x: stage.w / 2, y: stage.h / 2, r: 4000 }],
    onDrop: () => true,
    onGrab() {
      dog.held = dog.touched = true;
      dog.lifted = false;
      dog.moved = 0;
      from = stood = { x: sprite.x, y: sprite.y };
      dog.finger = null;
      idleFor = 0;
      if (!dog.shake) rig.squish.v += 2.4;
      dog.hooks.grabbed?.();
    },
    onMove(p) {
      dog.finger = p;
      dog.moved = Math.max(dog.moved, Math.hypot(sprite.x - from.x, sprite.y - from.y));
      if (!dog.lifted && dog.moved >= TAP) lift();
      if (dog.lifted) dog.hooks.passes?.(last, sprite);
    },
  }));

  let from = { x: 0, y: 0 }, last = { x: 0, y: 0 };
  let stood = from;   // where his own legs have taken him, also while a finger rests on him
  let journey = null; // { x, y, ms, height, then, trip }: where he is hopping to, so a tap can't make him forget it
  let run = 0;        // a new move makes every older one give up
  let aloft = 0;      // how high above his shadow he is
  let antics = 0;
  let idleFor = 0, driplets = 0, crackle = 0, rustled = 0, swingSide = 0;
  let streak = 0, sinceShake = 1e9, shakes = 0, hopsHome = 0;

  // --- moving ---
  function hop(x, y, ms = 400, height = 110, pose = 'hop', land = thump) {
    const id = ++run;
    const a = { x: sprite.x, y: sprite.y };
    rig.strike(pose);
    if (height) rig.squish.v -= 1.6;
    return kit.tween(ms, k => {
      if (id !== run) return;
      aloft = Math.sin(Math.PI * k) * height;
      sprite.set({ x: lerp(a.x, x, k), y: lerp(a.y, y, k) - aloft });
      if (!height) aloft = y - sprite.y; // his shadow waits below
      stood = { x: sprite.x, y: sprite.y };
    }, 'linear').then(() => {
      if (id !== run) return false;
      land();
      return true;
    });
  }
  // Falls out of a hand; the shake that follows makes its own landing.
  dog.drop = (p, ms) => {
    dog.mode = 'fall';
    return hop(p.x, p.y, ms, 0, 'brace', () => {});
  };
  // Where he stands, or would stand if a touch hadn't caught him in the air.
  dog.ground = () => ({ x: sprite.x, y: sprite.y + (dog.mode === 'held' ? 0 : aloft) });
  function thump(force = 1) {
    rig.squish.value = 0.1 * force;
    rig.squish.v = 2.6 * force;
    rig.rows.back.kick(260 * force);
    rig.rows.middle.kick(200 * force);
    kit.sfx('thud', { vol: 0.28 * force, pitch: 1.3 / Math.sqrt(rig.size.value) });
  }

  async function travelTo(place, { ms = 400, height = 110, then = null, trip = false } = {}) {
    journey = { place, ms, height, then, trip };
    const mine = journey;
    dog.mode = 'travel';
    dog.spot = null;
    dry();
    const goal = typeof place === 'function' ? place() : place;
    if (!await hop(goal.x, goal.y, ms, height) || journey !== mine) return;
    if (trip) await stumble();
    if (journey !== mine) return;
    journey = null;
    if (then) then(); else sit();
  }

  // Trips on his ear, slides on his nose with his bottom in the air, pops up beaming.
  async function stumble() {
    const id = run;
    rig.strike('trip');
    kit.sfx('slide', { pitch: 0.6, vol: 0.7 });
    const x = sprite.x, way = x > stage.w / 2 ? -1 : 1;
    kit.sfx('thud', { vol: 0.3 });
    await kit.tween(360, k => id === run && !sprite.dragging && sprite.set({ x: x + way * 60 * k }), 'out');
    if (id !== run) return;
    kit.puff(sprite.x + way * 70, sprite.y + 80, { n: 5, color: color.sand.base });
    await kit.wait(240);
    if (id !== run) return;
    rig.strike('sit');
    rig.face('happy', 'grin');
    rig.squish.v = -4;
    kit.sfx('boing', { vol: 0.35, pitch: 1.4 });
    await kit.tween(260, k => id === run && !sprite.dragging && sprite.set({ x: x + way * 60 * (1 - k) }), 'back');
  }

  // --- sitting: with something in his fur he holds it in, like a sneeze ---
  function sit() {
    journey = null;
    dog.spot = null;
    idleFor = 0;
    dry();
    const full = dog.carrying;
    dog.mode = full ? 'hold' : 'sit';
    rig.strike(full ? 'hold' : 'sit');
    rig.tremble = full ? 2.6 : 0;
    rig.spinTail = 0;
    hummed = 0;
  }
  let hummed = 0;

  // --- being carried ---
  function lift() {
    dog.lifted = true;
    run++;
    antics++;
    journey = null;
    dry();
    dog.spot = null;
    rig.tremble = 0;
    rig.hangs = true;
    if (dog.shake) {
      if (dog.shake.released) dog.shake.inHand = true;
      else endShake(true);
    }
    dog.mode = 'held';
    if (!rig.isBall) rig.strike('dangle');
    rig.spinTail = 0.4;
  }

  function release() {
    dog.held = false;
    const tap = dog.moved < TAP;
    // The kit has just started its own wiggle and a glide back to where he was touched. He has better things
    // to do, and after a tap he does them where he stands: his own hop may have ended under the finger.
    sprite.react(1, () => ({}));
    sprite.set(tap ? stood : { x: sprite.x, y: sprite.y });
    if (dog.lifted) {
      rig.hangs = false;
      rig.spinTail = 0;
      if (dog.shake) dog.shake.inHand = false;
    }
    dog.hooks.letGo?.({ tap, moved: dog.moved, finger: dog.finger });
  }
  // After a tap in the middle of a hop he hops on to where he was going.
  dog.resume = () => {
    if (!journey) return false;
    const { place, ...rest } = journey;
    travelTo(place, { ...rest, ms: Math.max(220, rest.ms * 0.7) });
    return true;
  };

  // --- loads ---
  function load(kind) {
    if (dog.loads[kind]) return false;
    dog.loads[kind] = kind === 'water' ? 1 : true;
    dressLoads();
    rig.squish.v += 3;
    if (kind === 'water') { kit.sfx('splash'); wetFor = 0; }
    if (kind === 'seeds') { kit.sfx('rustle'); kit.sfx('shaker'); }
    if (kind === 'sun') { kit.sfx('hum', { pitch: 1.5 }); kit.note('C5', { type: 'choir', ms: 500, vol: 0.4 }); }
    dog.hooks.loaded?.(kind);
    return true;
  }
  let wetFor = 0;
  // One size bigger every 350 ms in the water, three times.
  dog.soak = dt => {
    wetFor += dt;
    if (dog.loads.water > 2 || wetFor < 350 * dog.loads.water) return;
    dog.loads.water++;
    dressLoads();
    kit.sfx('slide', { pitch: 0.5 + dog.loads.water * 0.12, vol: 0.35 });
  };
  function dressLoads() {
    const { water, seeds, sun } = dog.loads;
    rig.size.goal = SOAKED[water];
    rig.size.k = 170;
    rig.wet.goal = water ? 1 : 0;
    rig.glow.goal = sun ? 1 : 0;
    rig.seeds = seeds ? 24 : dog.leftovers.seeds;
  }
  // The load leaves his fur in one moment; it only takes a while to see.
  function take(kinds, half = false) {
    for (const kind of kinds) if (!half) dog.loads[kind] = kind === 'water' ? 0 : false;
    if (half && dog.loads.water > 1) dog.loads.water = 1;
    dressLoads();
    rig.size.k = 60;
    if (half) rig.seeds = dog.loads.seeds ? 12 : dog.leftovers.seeds;
  }
  dog.dressLoads = dressLoads;

  // --- bathing ---
  function bathe(spot, { leave = 2500 } = {}) {
    journey = null;
    const at = spot.bath();
    dog.mode = 'bath';
    dog.spot = spot;
    dog.bathed = 0;
    dog.leaveAfter = leave;
    dog.bubbled = 0;
    load(spot.kind);
    hop(at.x, at.y, 170, 40, spot.pose).then(there => {
      if (!there || dog.spot !== spot) return;
      rig.strike(spot.pose);
      if (spot.kind === 'water') {
        kit.sfx('splash', { pitch: 0.8 });
        sprite.artEl.setAttribute('clip-path', 'url(#soggy-dog-waterline)');
      }
      dog.hooks.plopped?.(spot);
    });
  }
  function dry() { sprite.artEl.removeAttribute('clip-path'); }
  // What the water hides: all of him below the near edge of the pond. Only his tail hangs out over the side.
  dog.waterline = ({ w, h }) => {
    const x = Math.round(128 * w), y = Math.round(26 + 62 * h);
    stage.defsEl.querySelector('#soggy-dog-waterline path').setAttribute('d', `M-500-600H500V150H${x + 26}L${x} 26C${x} ${y - 28} ${x >> 1} ${y} 0 ${y}C${-x >> 1} ${y} ${-x} ${y - 28} ${-x} 26H-500Z`);
  };

  function bathing(dt, t) {
    const { spot } = dog;
    dog.bathed += dt;
    dog.bubbled += dt;
    if (spot.kind === 'water') {
      dog.soak(dt);
      if (dog.bubbled > 400) {
        dog.bubbled = 0;
        kit.sfx('bubble', { pitch: kit.rand(0.7, 1.5) });
        dog.hooks.bubble?.({ x: sprite.x + kit.rand(-30, 30), y: sprite.y + 26 });
      }
      sprite.set({ y: spot.bath().y + Math.sin(t / 260) * 5 });
    } else if (spot.kind === 'seeds') {
      sprite.set({ rot: Math.sin(t / 95) * 13 });
      if (dog.bubbled > 330) { dog.bubbled = 0; kit.sfx('shaker', { vol: 0.6, pitch: kit.rand(0.8, 1.2) }); dog.hooks.scatter?.(); }
    } else {
      sprite.set({ rot: Math.sin(t / 700) * 4 });
      if (dog.bubbled > 1000) { dog.bubbled = 0; kit.sfx('hum', { pitch: 0.9, vol: 0.5 }); }
    }
    if (dog.bathed > dog.leaveAfter && !dog.held) dog.hooks.bathOver?.(spot);
  }
  dog.enjoy = () => {
    dog.bathed = Math.min(dog.bathed, dog.leaveAfter - 700);
    rig.squish.v = 5;
    if (dog.spot.kind === 'water') { kit.sfx('splash', { pitch: 1.2, vol: 0.7 }); dog.hooks.plopped?.(dog.spot); }
    else if (dog.spot.kind === 'seeds') { kit.sfx('giggle', { pitch: 1.1 }); dog.hooks.scatter?.(); }
    else kit.sfx('hum', { pitch: 0.7 });
  };

  // --- THE SHAKE ---
  function shakeHere({ patch = false, short = false, plain = false } = {}) {
    if (sinceShake > 5000) streak = 0;
    const power = Math.min(streak, 3);
    streak++;
    shakes++;
    dog.dizzySoon = streak >= 5;
    const style = short || plain || shakes <= 2 ? 'nose' : pickStyle();
    run++;
    antics++;
    journey = null;
    dog.spot = null;
    dog.mode = 'shake';
    dry();
    rig.tremble = 0;
    rig.strike('brace');
    kit.sfx('thud', { vol: 0.35, pitch: 1.1 / rig.size.value });
    rig.rows.back.kick(240);
    const shake = (dog.shake = createShake(kit, rig, {
      power, short, patch, wet: dog.loads.water > 0,
      style: patch && style === 'tail' ? 'nose' : style,
      on: {
        release: s => dog.hooks.release?.(s),
        plink() {
          kit.note('A5', { type: 'marimba', ms: 100, vol: 0.4 });
          dog.hooks.lastDrop?.(rig.toStage(150, -40));
        },
        poof: s => { dressLoads(); dog.hooks.poof?.(s); },
        drop: s => {
          if (s.inHand || !s.patch) return;
          dog.hooks.goHome?.();
        },
        done: s => endShake(false, s, style),
      },
    }));
    return shake;
  }

  // Mostly from the nose; now and then a false start, or he forgets his tail.
  function pickStyle() {
    const dice = kit.rand();
    if (dice < 0.6) return 'nose';
    return dice < 0.85 ? 'falseStart' : 'tail';
  }

  function endShake(cut, s, style) {
    const shake = dog.shake;
    if (cut) shake.cancel();
    dog.shake = null;
    sinceShake = 0;
    if (cut) return;
    const standing = dog.mode === 'shake';
    if (dog.dizzySoon) streak = 0;
    if (standing && dog.dizzySoon) return dizzy();
    if (standing) sit();
    if (standing && style === 'tail') forgottenTail();
    dog.hooks.shaken?.(s);
  }

  // The kit's clock can't cancel an await, so every antic checks whether it is still wanted.
  function antic(mode = 'antic') {
    const id = ++antics;
    dog.mode = mode;
    return () => id === antics && dog.mode === mode && !sprite.dragging;
  }

  async function forgottenTail() {
    const still = antic();
    rig.wag = 2.6;
    rig.face('open', 'shut');
    await kit.wait(420);
    if (still()) { rig.look(1, 0.3); rig.face('open', 'oh'); await kit.wait(520); }
    if (still()) { rig.strike('bow'); rig.look(1, 0.6); kit.sfx('drum', { pitch: 1.5, vol: 0.6 }); rig.squish.v = 5; }
    rig.wag = 0;
    if (still()) await kit.wait(420);
    rig.wag = 1;
    if (still()) sit();
  }

  async function dizzy() {
    if (dog.held) return;
    const still = antic('dizzy');
    rig.strike('dizzy');
    kit.sfx('slide', { pitch: 0.5 });
    const round = kit.tween(1200, k => still() && sprite.set({ rot: Math.sin(k * 14) * 9 * (1 - k * 0.6) }), 'linear');
    await kit.wait(560);
    if (still()) { kit.sfx('bubble', { pitch: 1.5 }); kit.sfx('hum', { pitch: 1.9, vol: 0.5 }); rig.squish.v = -5; dog.hooks.bubble?.({ x: sprite.x, y: sprite.y - 60 }); }
    await round;
    if (still()) { sprite.set({ rot: 0 }); sit(); dog.hooks.shaken?.({}); }
  }

  // --- he can't believe it: a flower! ---
  async function thrill() {
    if (dog.mode !== 'sit' || dog.held) return;
    const still = antic();
    const style = kit.pick(['chase', 'bow', 'bounce'].filter(s => s !== dog.lastThrill));
    dog.lastThrill = style;
    const { x, y } = sprite;
    rig.spinTail = 1;
    if (style === 'chase') {
      rig.face('happy', 'grin');
      await kit.tween(900, k => still() && leap(x + Math.sin(k * Math.PI * 4) * 46, y, Math.abs(Math.sin(k * Math.PI * 4)) * 26, Math.sin(k * Math.PI * 4 + 0.6) * 16), 'linear');
      if (still()) { rig.strike('trip'); thump(1.3); kit.sfx('giggle'); await kit.wait(650); }
    } else if (style === 'bow') {
      rig.strike('bow');
      await kit.wait(380);
      for (let i = 0; i < 3 && still(); i++) await bounce(still, x, y, 70);
      if (still()) ruff(kit, 1.1);
    } else {
      rig.face('wide', 'grin');
      for (let i = 0; i < 4 && still(); i++) { await bounce(still, x, y, 40 + i * 22); if (i % 2) kit.sfx('squeak', { pitch: 0.8 + i * 0.1, vol: 0.5 }); }
    }
    rig.spinTail = 0;
    if (dog.mode === 'antic' && !sprite.dragging) { sprite.set({ rot: 0 }); sit(); }
  }
  async function bounce(still, x, y, high) {
    await kit.tween(270, k => still() && leap(x, y, Math.sin(Math.PI * k) * high), 'linear');
    if (still()) thump(0.7);
  }
  function leap(x, y, high, rot = sprite.rot) {
    aloft = high;
    sprite.set({ x, y: y - high, rot });
  }

  function stopAll(mode = 'script') {
    run++;
    antics++;
    journey = null;
    if (dog.shake) { dog.shake.cancel(); dog.shake = null; }
    if (rig.isBall) { rig.ballOn(false); }
    rig.dress(true);
    rig.tremble = 0;
    rig.hangs = false;
    dry();
    sprite.set({ rot: 0 });
    dog.mode = mode;
  }

  // --- every frame ---
  function update(dt, t) {
    if (dog.held && !sprite.dragging) release();
    if (!dog.held) ctl.home = { x: sprite.x, y: sprite.y };
    const s = Math.max(dt, 1) / 1000;
    const v = { x: (sprite.x - last.x) / s, y: (sprite.y - last.y) / s };
    const far = Math.hypot(v.x, v.y) > 9000, lag = left(0.55, dt);
    rig.motion = far ? { x: 0, y: 0 } : { x: lerp(v.x, rig.motion.x, lag), y: lerp(v.y, rig.motion.y, lag) };
    carried(Math.hypot(sprite.x - last.x, sprite.y - last.y));
    last = { x: sprite.x, y: sprite.y };

    sinceShake += dt;
    dog.shake?.step(dt);
    if (dog.mode === 'bath') bathing(dt, t);
    else if (sprite.rot && dog.mode !== 'antic' && dog.mode !== 'dizzy') sprite.set({ rot: Math.abs(sprite.rot) < 0.5 ? 0 : sprite.rot * left(0.8, dt) });
    if (dog.mode === 'hold') { hummed += dt; if (hummed > 1500) { hummed = 0; kit.sfx('hum', { pitch: 1.4, vol: 0.4 }); } }
    if (dog.mode === 'sit' && !dog.held && !dog.enchanted) { idleFor += dt; if (idleFor > 5000) { idleFor = -4000; offerEar(); } }
    if (dog.held && dog.mode === 'sit') idleFor = 0;
    ooze(dt);
    if (!dog.shake) gaze();
    rig.update(dt, t);
    groundShadow(dt);
  }

  function gaze() {
    const p = dog.held && dog.finger ? { x: sprite.x, y: sprite.y - 60 } : dog.stareAt?.();
    if (!p) return;
    rig.look((p.x - sprite.x) / 260, (p.y - sprite.y + 40) / 260);
  }

  function groundShadow(dt) {
    if (!['travel', 'fall', 'bath', 'antic'].includes(dog.mode)) aloft *= left(0.6, dt);
    const base = FEET + aloft;
    const up = dog.held && dog.lifted ? 46 : 0;
    const wide = rig.size.value * (up ? 0.72 : 1) * (dog.mode === 'asleep' ? 1.35 : 1);
    shadow.set({ x: sprite.x, y: sprite.y + base + up, scale: wide, opacity: dog.spot?.kind === 'water' ? 0 : up ? 0.75 : 1 });
  }

  // Sounds and drips of what he carries.
  function carried(step) {
    if (!dog.held || !dog.lifted) return;
    rustled += step;
    if (!dog.carrying && rustled > 140) { rustled = 0; kit.sfx('rustle', { vol: 0.25 }); }
    const side = Math.sign(rig.swingV);
    if (dog.loads.seeds && side !== swingSide && Math.abs(rig.swing) > 5) kit.sfx('shaker', { vol: 0.75, pitch: side > 0 ? 1 : 0.85 });
    swingSide = side;
  }
  function ooze(dt) {
    if (rig.isBall) return;
    if (dog.loads.water && dog.mode !== 'bath') {
      driplets += dt;
      if (driplets > (dog.held ? 150 : 420) / Math.sqrt(dog.loads.water)) {
        driplets = 0;
        const p = rig.tip(kit.rand());
        dog.hooks.drip?.(p);
        if (dog.held) kit.note(kit.pick(PLINKS), { type: 'marimba', ms: 90, vol: 0.16 * clamp(1.5 - dog.loads.water * 0.12, 0.6, 1.2) });
      }
    }
    if (dog.loads.sun) {
      crackle += dt;
      if (crackle > 1000) {
        crackle = 0;
        ['C4', 'E4'].forEach(n => kit.note(n, { type: 'choir', ms: 700, vol: 0.25 }));
        kit.sfx('click', { pitch: 2, vol: 0.3 });
        const p = rig.tip(kit.rand());
        kit.sparkle(p.x, p.y, { n: 3, color: color.sun.light });
      }
    }
  }

  // Bored: he picks up his own ear and offers it to the child.
  async function offerEar() {
    const still = antic();
    rig.offer(true);
    rig.look(0, 0);
    kit.sfx('munch', { vol: 0.4 });
    for (let i = 0; i < 3 && still(); i++) { await kit.wait(420); if (still()) rig.nudge(); }
    if (still()) await kit.wait(500);
    rig.offer(false);
    if (still()) sit();
  }

  dog.homeward = () => ++hopsHome % 3 === 0;

  // His entrance: three hops, then his own ear gets in the way.
  dog.bound = async home => {
    const goal = home();
    const x0 = stage.view.x - 140;
    sprite.set({ x: x0, y: goal.y });
    last = { x: x0, y: goal.y };
    dog.mode = 'travel';
    for (const k of [0.42, 0.78]) if (!await hop(lerp(x0, goal.x - 60, k), goal.y, 210, 90)) return;
    travelTo(() => home(), { ms: 210, height: 70, trip: true });
  };
  // The screen turned: he keeps what he is doing, somewhere sensible.
  dog.place = layout => {
    if (sprite.dragging) return;
    if (dog.mode === 'sit' || dog.mode === 'hold' || dog.mode === 'antic') { antics++; aloft = 0; sprite.set({ ...layout.home(), rot: 0 }); if (dog.mode === 'antic') sit(); }
    else if (journey) dog.resume();
    else if (dog.mode === 'bath') sprite.set(dog.spot.bath());
    else if (dog.mode === 'asleep' || dog.mode === 'script') sprite.set(layout.clampNap(sprite));
    else sprite.set(layout.clamp(sprite));
    last = { x: sprite.x, y: sprite.y };
  };
  return dog;
}
