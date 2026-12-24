// Round 4: Maureen can wait no longer. But a cow with leaves for wings needs wind, and that goes round and round.
import { pillow, windcurl, windlet } from './art-things.js';
import { distance, ease, lerp, nearest, unit } from './rig.js';
import { LINES } from './voice.js';

const RADIUS = 225;
const NOTES = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6'];
const HELP = { nudge: 6000, line: 12000, helper: 18000, again: 8000 };

export async function whirl(sky) {
  const { kit, places, gerda, flock, maureen, voice, sounds, air, layers } = sky;
  const spring = kit.stage.add(pillow(kit), { ...places.at.middle, scale: 0, parent: layers.back });
  const lets = Array.from({ length: 8 }, (_, i) => ({
    angle: i * 45 - 90, lit: false, turn: 0, hop: 0,
    sprite: kit.stage.add(windlet(kit), { scale: 0, parent: layers.back }),
  }));
  const setRing = () => {
    lets.forEach(l => Object.assign(l, places.ring({ a: RADIUS, b: RADIUS }, l.angle)));
    spring.set({ x: places.at.middle.x, y: places.at.middle.y + 92 });
  };
  setRing();

  let open = false; // the windlets can be lit, even while she is still in the air
  let landed;
  const landing = new Promise(resolve => { landed = resolve; });
  let bouncing = false;
  let flying = false;
  let last = sky.now; // when Gerda last lit one
  let nudgeAt = 0;
  let helpAt = 0;
  let bumpAt = 0;
  let bumps = 0;
  let twirl = 0;
  let helping = false;
  const lit = () => lets.filter(l => l.lit).length;
  const dark = () => lets.filter(l => !l.lit);

  // --- she takes a run-up ---
  (async () => {
    maureen.onHill = false;
    Object.assign(maureen, { flapping: 'practising', look: 'open', legs: 'run', headTilt: 0 });
    layers.members.artEl.append(maureen.sprite.el);
    spring.to({ scale: 1.15 }, 600, 'back');
    const from = { x: maureen.x, y: maureen.y };
    const run = kit.pos(150, 120);
    let before = 0;
    const move = (ms, where) => {
      before = 0;
      return kit.tween(ms, (_, k) => {
        const p = where(k);
        maureen.moveTo(p.x, p.y, Math.max(1, (k - before) * ms));
        before = k;
      }, 'linear');
    };
    sounds.event(() => [0, 90, 180, 270, 360].forEach(d => kit.after(d, () => kit.sfx('thud', { vol: 0.25, pitch: 1.6 }))));
    await move(440, k => ({ x: from.x + run * k, y: from.y - Math.abs(Math.sin(k * 10)) * 12 }));
    sounds.event(() => kit.sfx('boing', { pitch: 0.7 }));
    showWindlets();
    const leap = { x: maureen.x, y: maureen.y };
    await move(800, k => {
      const { middle } = places.at;
      return { x: lerp(leap.x, middle.x, k), y: lerp(leap.y, middle.y, k) - Math.sin(Math.PI * k) * 210 };
    });
    spring.squash();
    kit.puff(maureen.x, maureen.y + 70, { n: 9 });
    sounds.event(() => kit.sfx('boing', { pitch: 0.6 }));
    maureen.flapping = 'limp';
    bouncing = true;
    landed();
  })();

  function showWindlets() {
    open = true;
    last = sky.now;
    lets.forEach((l, i) => kit.after(i * 50, () => {
      l.sprite.to({ scale: 1 }, 380, 'back');
      kit.sfx('pop', { vol: 0.3, pitch: 1 + i * 0.08 });
    }));
  }

  // Waiting for wind: she runs on the spot and gets lighter with every windlet.
  function hover(dt) {
    const n = lit();
    const { middle } = places.at;
    const bob = n < 3 ? Math.abs(Math.sin(sky.now / 230)) * 24 : 12 + Math.sin(sky.now / 260) * 12;
    twirl = ease(twirl, n * 3, 3, dt);
    maureen.wind = n / 8;
    maureen.legs = n >= 5 ? 'dangle' : 'run';
    maureen.tip = Math.sin(sky.now / 180) * twirl * 0.7;
    maureen.moveTo(middle.x + Math.sin(sky.now / 300) * twirl, middle.y - 10 * n - bob + 10, dt);
    maureen.facing = Math.sin(sky.now / 900) > -0.6 || n < 5 ? 1 : -1;
    maureen.squeeze = 0;
  }

  // Only what Gerda lights herself counts as a success. Help must not send away the next help.
  function light(l, { helped = false } = {}) {
    if (l.lit) return;
    l.lit = true;
    if (!helped) last = sky.now;
    const n = lit();
    l.sprite.art(windcurl(kit));
    l.sprite.pop();
    sounds.event(() => {
      kit.note(NOTES[n - 1], { vol: 0.5, ms: 420 });
      kit.sfx('whoosh', { vol: 0.35, pitch: 1 + n * 0.08 });
    });
    kit.sparkle(l.x, l.y, { color: '#ffffff', n: 7 });
    air.gust(() => l, () => maureen, { n: 1, size: 0.7, ms: 480 });
    maureen.sprite.squash();
    if (n === 8) takeOff();
  }

  function trampoline() {
    if (distance(gerda, maureen) > 105 || sky.now - bumpAt < 500) return;
    bumpAt = sky.now;
    bumps++;
    const out = unit(maureen, gerda);
    gerda.fling(out.x * 640, out.y * 640, 700);
    gerda.sprite.squash();
    maureen.sprite.squash();
    spring.squash();
    sounds.event(() => { kit.sfx('boing'); kit.sfx('giggle', { pitch: 0.7 }); });
    // Go round, not at her: here, here, here!
    dark().forEach((l, i) => kit.after(i * 60, () => hopUp(l)));
    if (bumps === 2) callHelper();
  }

  const hopUp = l => {
    kit.tween(420, k => { l.hop = Math.sin(Math.PI * k) * 26; }, 'linear');
    l.sprite.squash();
  };

  function helpAlong() {
    const quiet = sky.now - last;
    if (quiet > HELP.nudge && sky.now - nudgeAt > 1500) {
      nudgeAt = sky.now;
      const l = nearest(gerda, dark());
      hopUp(l);
      sounds.event(() => kit.note('G6', { vol: 0.2, ms: 120 }));
      gerda.lookAt(() => l, 1200);
    }
    // Once somebody has come to help, they come again soon, until she gets one herself.
    if (sky.now > (helpAt > last ? helpAt + HELP.again : last + HELP.helper)) callHelper();
  }

  // Whoever was freed last knows how to loop: it slips out of the line and shows the way.
  async function callHelper() {
    if (helping || flying) return;
    helping = true;
    helpAt = sky.now;
    const helper = flock.find('kite') || flock.find('fish');
    const start = nearest(helper, dark());
    helper.away = true;
    let before = 0;
    const fly = async (ms, where) => {
      const from = { x: helper.x, y: helper.y };
      before = 0;
      await kit.tween(ms, (_, k) => {
        const p = where(k, from);
        helper.moveTo(p.x, p.y, Math.max(1, (k - before) * ms));
        before = k;
      }, 'linear');
    };
    const to = goal => (k, from) => ({ x: lerp(from.x, goal().x, k), y: lerp(from.y, goal().y, k) - Math.sin(Math.PI * k) * 40 });
    await fly(500, to(() => start));
    const trail = [];
    await fly(1300, k => {
      const p = places.ring({ a: RADIUS, b: RADIUS }, start.angle + 135 * k);
      trail.push(p);
      const l = nearest(p, dark(), 60);
      if (l && lit() < 7 && trail.lights !== 2) {
        trail.lights = (trail.lights || 0) + 1;
        light(l, { helped: true });
      }
      return p;
    });
    air.ribbon(trail, { ms: 1100 });
    await fly(500, to(() => helper.seat));
    helper.away = false;
    helping = false;
  }

  const stop = kit.frame(dt => {
    maureen.draw(dt, sky.now);
    if (bouncing && !flying) {
      hover(dt);
      trampoline();
    }
    if (open && !flying) {
      const reach = places.lift + 45;
      const crowd = sky.now - last > HELP.line && sky.will.fresh;
      for (const l of dark()) {
        if (distance(l, gerda) < reach) light(l);
        else if (crowd && flock.members.some(m => distance(m, l) < 90)) light(l, { helped: true });
        if (flying) break;
      }
      if (!flying) helpAlong();
    }
    const spin = flying ? 900 : 200 + 40 * lit();
    lets.forEach(l => {
      if (l.lit) l.turn -= (spin * dt) / 1000;
      if (!l.taken) l.sprite.set({ x: l.x, y: l.y - l.hop + (l.lit ? 0 : Math.sin(sky.now / 420 + l.angle) * 5), rot: l.lit ? l.turn : 0 });
    });
  });
  const forgetTurn = places.onTurn(setRing);

  sky.nextMove = () => {
    if (!open || flying) return null;
    return { path: [places.fingerFor(gerda), ...wayRound()] };
  };
  // Along the ring from the nearest unlit windlet, in the direction with more of them.
  function wayRound() {
    const open = dark();
    const first = nearest(gerda, open);
    const steps = way => {
      let reach = 0;
      for (let i = 0; i < 8; i++) if (open.some(l => Math.round((l.angle - first.angle) * way + 720) % 360 === i * 45)) reach = i;
      return reach;
    };
    const ahead = way => open.filter(l => [1, 2, 3].includes((Math.round((l.angle - first.angle) * way + 720) % 360) / 45)).length;
    const way = ahead(1) >= ahead(-1) ? 1 : -1;
    return Array.from({ length: steps(way) * 2 + 1 }, (_, i) => places.ring({ a: RADIUS, b: RADIUS }, first.angle + way * i * 22.5));
  }
  voice.task(LINES.whirl, () => flying);

  // --- eight curls make a whirlwind ---
  let joined;
  const done = new Promise(resolve => { joined = resolve; });
  async function takeOff() {
    flying = true;
    sky.nextMove = null;
    await landing;
    lets.forEach(l => {
      l.taken = true;
      const a = l.angle;
      kit.tween(900, (_, k) => {
        const p = places.ring({ a: RADIUS * (1 - 0.75 * k), b: RADIUS * (1 - 0.75 * k) }, a - 540 * k * k);
        l.sprite.set({ x: p.x, y: p.y + 40 - 120 * k, rot: -900 * k, scale: 1 - 0.3 * k, opacity: Math.min(1, (1 - k) * 3) });
      }, 'linear').then(() => l.sprite.remove());
    });
    sounds.event(() => { kit.sfx('slide', { pitch: 0.7 }); kit.sfx('whoosh', { pitch: 0.7, vol: 1.3 }); });
    await kit.wait(320);
    kit.puff(spring.x, spring.y, { n: 16 });
    air.feathers(spring, 5);
    spring.remove();
    sounds.event(() => { sounds.moo(1.35, 0, 0.6); kit.sfx('slide', { pitch: 0.9 }); });
    maureen.legs = 'dangle';
    maureen.look = 'shut';
    maureen.wind = 1;
    const from = { x: maureen.x, y: maureen.y };
    const top = kit.pos(210, 330);
    let before = 0;
    await kit.tween(1250, (_, k) => {
      const e = 1 - (1 - k) ** 2;
      maureen.moveTo(from.x + Math.sin(k * 12) * 26, from.y - top * e, Math.max(1, (k - before) * 1250));
      before = k;
      maureen.tip = Math.sin(k * 12) * 8;
      // Three turns, like a ballerina.
      maureen.twirl = Math.cos(k * 6 * Math.PI);
      maureen.facing = 1;
    }, 'linear');
    maureen.tip = 0;
    maureen.look = 'open';
    await flock.join(maureen, { inspect: false, swoop: 600, greeting: false });
    joined();
  }
  await done;
  stop();
  forgetTurn();
  await backwards(sky);
}

// What happens when a cow flaps the wrong way round: her voice, her wings, her wind. One thing at a time.
async function backwards(sky) {
  const { kit, flock, gerda, maureen, sounds, air, cloud, voice, tricks } = sky;
  sounds.quiet = true;
  gerda.lookAt(() => maureen, 1500);
  cloud.waveAll(700);
  const voiceDone = maureen.attempt(3).then(() => { sounds.quiet = false; });
  await kit.wait(550);

  maureen.flapping = 'backwards';
  tricks.whipQuietUntil = sky.now + 3000;
  flock.haul(1600);
  gerda.puffUp(1300);
  flock.members.forEach(m => m.sprite.wiggle());
  await kit.wait(500);

  // The same white gusts as always, but the other way round, and the far cloud comes along.
  cloud.timid = false;
  await voiceDone;
  sounds.event(() => kit.sfx('whoosh', { pitch: 0.7, vol: 1.2 }));
  air.gust(() => cloud, () => maureen, { n: 4, ms: 900, size: 1.1 });
  cloud.sprite.shake();
  kit.after(300, () => air.gust(() => cloud, () => maureen, { n: 3, ms: 800, size: 1.1 }));
  await kit.wait(150);
  await cloud.suckIn(1200);
  voice.cheer(LINES.cheers[3]);
}
