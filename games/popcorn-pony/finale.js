// The giant cob, the ten pops, the silence, and the popcorn snow the chicks have been waiting for.
import { lerp } from './art-base.js';
import { bubbleSvg } from './art-chick.js';
import { creamOf, giantCobSvg, GIANT } from './art-corn.js';
import { createHideout } from './hideout.js';
import { LINES } from './lines.js';
import { until } from './motion.js';
import { heldAt } from './rides.js';
import { createSnow } from './snow.js';
import { createWinter } from './winter.js';

const BITE = 130;
// How he holds the giant cob: below his eyes, so everybody can see how happy he is.
const HOLD = { turn: -10, scale: 0.52, rows: [-72, -34] };
const SWOLLEN = 1.25; // how round ten kernels make him
const DUSK = 0.55;
const FLAKES = 34;
const PLAY = { least: 8000, quiet: 3000, watched: 14000, most: 30000 };

// What the giant cob is made of, and the snow it gives.
function corn({ color, mix }, kind) {
  const cream = creamOf({ color, mix });
  const pale = tone => mix(tone.light, '#ffffff', 0.5);
  if (kind === 0) return { tones: Array(10).fill(color.sun), tints: [cream] };
  if (kind === 1) return { tones: Array(10).fill(color.coral), tints: [cream, pale(color.berry), pale(color.coral)] };
  const rainbow = [color.coral, color.tangerine, color.sun, color.leaf, color.lagoon];
  return { tones: [...rainbow, ...rainbow.slice(2), ...rainbow.slice(0, 2)], tints: [cream, pale(color.berry), pale(color.lagoon), pale(color.sun)] };
}

// ride: resolves when Dumpling has come down from the stack.
export async function playFinale(kit, farm, plays, ride) {
  const { stage, color } = kit;
  const { layout, stack, pony, chicks, manners, rides, popcorn, audience, sounds, talk, dusk } = farm;
  const { tones, tints } = corn(kit, plays < 3 ? plays : kit.int(0, 2));
  const place = () => layout.place();
  let move = () => null; // what the child can do right now
  let taken = false; // Dumpling has the giant cob
  kit.nextMove(() => move());
  farm.riding = true;

  const winter = createWinter(kit, farm, tints);
  const cob = await gather();
  await feast(cob);
  const snow = await tenPops();
  await silence();
  await firstFlakes(snow);
  await snowfall(snow);
  await hideAndSeek(snow);

  // 1. While Dumpling is still on his way down, the giant cob rolls in. The chicks line up and dream.
  async function gather() {
    farm.tray.clear(held => popcorn.drop(held.sprite));
    ride.then(lineUp);
    await until(kit, () => pony.k < layout.bales); // the recap has the stage to itself
    const giant = stage.add(giantCobSvg(kit, tones), { x: stage.view.x + stage.view.w + 300, y: place().giant.y, scale: place().giant.scale, layer: 'front' });
    await Promise.all([rollIn(giant), ride]);
    talk.task(LINES.giant);
    manners.calm(true);
    pony.lookAt(() => giant);
    kit.thaw(); // the hint hand starts counting afresh
    await handedOver(giant);
    return giant;
  }

  function lineUp() {
    chicks.all.forEach((c, i) => kit.after(i * 130, () => chicks.lineUp(c, i)));
    kit.after(1000, () => {
      chicks.all.forEach(c => chicks.lookUp(c));
      if (!taken) dreamOfSnow();
    });
    kit.after(1350, () => chicks.peep(chicks.all[4], { pitch: 0.7, vol: 0.5 }));
  }

  // The dream is over as soon as the show begins: nothing may hide Dumpling.
  async function dreamOfSnow() {
    const bubble = sharedDream(), end = kit.now() + 2500;
    await until(kit, () => taken || kit.now() > end);
    await bubble.to({ scale: 0 }, 260);
    bubble.remove();
  }

  function sharedDream() {
    const bubble = stage.add(bubbleSvg(kit), { ...place().dream, scale: 0 });
    kit.sfx('bubble', { pitch: 0.8 });
    bubble.to({ scale: 2.1 }, 450, 'back');
    bubble.float(6, 2000);
    kit.onLayout(() => { if (!bubble.removed) bubble.set(place().dream); });
    return bubble;
  }

  async function rollIn(giant) {
    const roll = giant.find('.roll');
    const from = giant.x;
    [0, 220, 440, 660].forEach(ms => kit.after(ms, () => kit.sfx('thud', { pitch: 1.2, vol: 0.5 })));
    await kit.tween(1000, k => {
      giant.set({ x: lerp(from, place().giant.x, k), y: place().giant.y - 50 * Math.abs(Math.sin(k * Math.PI * 3)) * (1 - k) });
      roll.setAttribute('transform', `rotate(${(-360 * k).toFixed(1)})`);
    }, 'out');
    giant.squash();
    kit.puff(giant.x, giant.y + 80, { color: color.sand.light });
  }

  async function handedOver(giant) {
    const home = () => ({ x: place().giant.x, y: place().giant.y });
    const fed = new Promise(resolve => {
      const ctl = kit.drag(giant, {
        hit: 120,
        lift: 1.03,
        home: home(),
        targets: () => pony.dropZones(true),
        onGrab() {
          pony.open(1, 1.2);
          tones.forEach((_, i) => kit.after(i * 70, () => sounds.bale(i + 1, 0.2)));
        },
        onDrop() {
          taken = true;
          resolve();
          return true;
        },
      });
      kit.onLayout(() => {
        ctl.home = home();
        if (!taken && !giant.dragging) giant.set(home());
      });
    });
    const nudge = kit.every(3000, () => { if (!giant.dragging) giant.squash(); });
    move = () => (giant.dragging ? null : { drag: [giant, pony.mouthPoint()] });
    await fed;
    nudge();
    move = () => null;
  }

  // 2. Two rows of five, two dings, ten lumps.
  async function feast(giant) {
    const kernels = giant.findAll('.corn');
    const from = { x: giant.x, y: giant.y };
    let glide = 0, at = { x: 0, y: HOLD.rows[0] };
    giant.find('.shade').remove();
    giant.el.style.pointerEvents = 'none';
    rides.openBeat();
    pony.widenTouch(true);
    manners.calm(false);
    talk.dropTask();
    pony.rows(true);
    pony.pose('eat', 'normal');
    pony.open(1, 1);
    const follow = kit.frame(() => {
      const lip = pony.lipPoint(), s = lerp(place().giant.scale, HOLD.scale * pony.at.s, glide);
      const held = heldAt(lip, at, s, HOLD.turn);
      giant.set({ x: lerp(from.x, held.x, glide), y: lerp(from.y, held.y, glide), scale: s, rot: held.rot * glide });
    });
    await kit.tween(300, k => { glide = k; }, 'inOut');
    for (let i = 0; i < kernels.length; i++) {
      const goal = { x: ((i % 5) - 2) * GIANT.step, y: HOLD.rows[i < 5 ? 0 : 1] }, was = at;
      await kit.tween(i % 5 ? BITE : 220, k => { at = { x: lerp(was.x, goal.x, k), y: lerp(was.y, goal.y, k) }; }, 'linear');
      kernels[i].setAttribute('display', 'none');
      pony.gulp(0.1);
      pony.open(0.8);
      kit.sfx('munch', { pitch: kit.rand(0.8, 1), vol: 0.7 });
      rides.swallow(i % 5);
      pony.grown.goal = lerp(1, SWOLLEN, (i + 1) / 10);
      if (i % 2) stack.rattle();
      if (i % 5 === 4) kit.sfx('ding', { vol: 0.4, pitch: i > 5 ? 1.2 : 1 });
    }
    follow();
    pony.open(0);
    kit.sfx('whoosh', { vol: 0.4 });
    giant.to({ x: giant.x - 260, y: giant.y + 220, rot: -400, opacity: 0 }, 620, 'in').then(() => giant.remove());
  }

  // 3. and 4. Up to the clouds, and on the tenth pop right out of the picture.
  async function tenPops() {
    popcorn.tints = tints;
    move = rides.nextMove;
    const follow = kit.frame(() => chicks.all.forEach(c => { if (c.state === 'free') chicks.gaze(c, pony.at); }));
    await rides.rumble(false);
    await rides.popAll(9, {
      more: true,
      onLand(j) {
        pony.grown.goal = SWOLLEN - 0.05 * j;
        const c = chicks.all[(j - 1) % 5];
        chicks.jump(c, 60);
        chicks.peep(c, { pitch: 0.8 + j * 0.05, vol: 0.4 });
        if (layout.kind(pony.k) === 'vane') spinAround();
      },
    });
    await rides.inhale('earL', 'earR');
    move = () => null;
    const falling = createSnow(kit, { tints, onPop: point => winter.popped(point) });
    rides.burst(['earL', 'earR'], 10, { flight: 700, spot: pony.k + 1, big: true });
    kit.after(150, () => talk.count(10)); // so that "Nine!" is over
    kit.sfx('slide', { pitch: 1.2 });
    const start = layout.spot(pony.k);
    pony.pose('wide', 'normal');
    pony.open(1, 1.2);
    await pony.travel(k => ({ x: start.x, y: lerp(start.y, stage.view.y - 220, k), s: start.s, floating: true }), 700, 'in');
    rides.endBeat();
    follow();
    pony.hide();
    return falling;
  }

  // On the weathervane he goes round once with it.
  function spinAround() {
    stack.spinVane();
    kit.tween(420, k => pony.turnBy(k < 1 ? Math.cos(k * Math.PI * 2) : 1), 'linear');
  }

  // 5. Dusk falls. Everybody stares up. Nothing happens.
  async function silence() {
    dusk.el.setAttribute('display', 'inline');
    dusk.to({ opacity: DUSK }, 1200, 'inOut');
    stack.untagAll();
    audience.look({ x: stage.w / 2, y: -900 });
    audience.hush(true);
    chicks.all.forEach(c => {
      c.calm = true;
      chicks.lookUp(c);
    });
    oneStraw();
    await kit.wait(2400);
  }

  function oneStraw() {
    const straw = stage.add(`<path d="M-20 0Q0-7 20 0" stroke="${color.sun.light}" stroke-width="6" stroke-linecap="round" fill="none" pointer-events="none"/>`, { layer: 'front' });
    kit.tween(2300, k => straw.set({
      x: stage.w * 0.6 + 46 * Math.sin(k * 11), y: lerp(stage.view.y - 20, place().ground + 60, k), rot: 28 * Math.cos(k * 11),
    }), 'linear').then(() => straw.to({ opacity: 0 }, 600)).then(() => straw.remove());
  }

  // 6. One popcorn. Then one more.
  async function firstFlakes(snow) {
    const small = chicks.all[4], { cow } = audience;
    snow.mode = 'first';
    kit.thaw();
    await floatDown(snow, () => ({ x: small.sprite.x, y: small.sprite.y - 66 }), 1600);
    small.springs.squash.jump(0.75);
    small.happy = true;
    chicks.peep(small, { vol: 0.5 });
    await floatDown(snow, audience.cowNose, 1100);
    cow.head.velocity -= 200;
    talk.after(LINES.isItSnow);
    await wishComesTrue(snow);
  }

  // The dream swells over the five chicks and bursts; its flakes tumble out as popcorn.
  async function wishComesTrue(snow) {
    const wish = sharedDream();
    await kit.wait(650);
    await wish.to({ scale: 2.6 }, 300);
    kit.sfx('bubble', { pitch: 1.4 });
    kit.sfx('pop', { pitch: 0.8 });
    const { x, y } = wish;
    wish.remove();
    for (let i = 0; i < 6; i++) snow.crumbs({ x: x + kit.rand(-110, 110), y: y + kit.rand(-60, 60) }, tints[0]);
    kit.sparkle(x, y, { n: 16, color: '#ffffff' });
  }

  async function floatDown(snow, target, ms) {
    const flake = snow.piece({ x: target().x, v: 0, size: 1.45 });
    const from = { u: flake.u, y: stage.view.y - 60 };
    let k = 0;
    move = () => (flake.falling && flake.sprite.y > 70 ? { tap: flake.sprite } : null);
    const steer = kit.frame(() => {
      if (!flake.falling) return;
      const to = target();
      flake.y = lerp(from.y, to.y, k);
      flake.u = lerp(from.u, (to.x - stage.view.x) / stage.view.w, k);
      flake.phase = -flake.y / 90 + (1 - k) * 5; // the sway dies away as it lands
    });
    await kit.tween(ms, q => { k = q; }, 'linear');
    steer();
    move = () => null;
    kit.sfx('tap', { pitch: 1.8, vol: 0.6 });
    kit.note('E6', { type: 'marimba', vol: 0.2 });
    if (flake.falling) {
      flake.falling = false;
      flake.sprite.squash();
      kit.after(900, () => snow.settle(flake));
    } else snow.crumbs(target(), tints[0], 2); // popped on the way: a crumb lands instead
    await kit.wait(260);
  }

  // 7. Snow!
  async function snowfall(snow) {
    sounds.choir();
    snow.mode = 'snow';
    snow.forget();
    snow.fall(FLAKES);
    audience.hush(false);
    audience.look(null);
    chicks.all.forEach((c, i) => {
      c.calm = false;
      c.happy = true;
      kit.after(i * 90, () => chicks.jump(c, 80));
    });
    kit.thaw();
    talk.task(LINES.snow);
    move = () => {
      const path = snow.sweepPath();
      return path && { path };
    };
    winter.begin();
    let age = 0;
    const clock = kit.frame(dt => { age += dt; });
    await until(kit, () => {
      if (age < PLAY.least) return false;
      if (age > PLAY.most) return true;
      return snow.touches ? snow.quietFor > PLAY.quiet : age > PLAY.watched;
    });
    clock();
    await winter.end();
    move = () => null;
  }

  // 8. Where is Dumpling?
  async function hideAndSeek(snow) {
    snow.thin();
    talk.dropTask();
    const hideout = createHideout(kit, farm, tints);
    await hideout.fallIn();
    kit.instruction(LINES.whoseEars);
    kit.thaw();
    move = () => (hideout.found ? null : { tap: hideout.point() });
    await hideout.discovered();
    move = () => null;
    await hideout.burstOut();
    await winter.pyramid();
    await hideout.tadaa();
  }
}
