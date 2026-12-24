// One feed from the first bite to the last ta-daa, and the slide back down.
// One kernel = one lump = one pop = one bale = one note = one number.
import { clamp, lerp } from './art-base.js';
import { LINES } from './lines.js';
import { TRICKS } from './pony.js';
import { until } from './motion.js';

const BITE = 130;
const BEAT = { alone: 850, poked: 1400, rest: 150, inhale: 300, burst: 100 };
const AFTER_DING = { first: 1400, usual: 400 };
const VOICE_LEAD = 180; // speech starts late
const OTHER = { earL: 'earR', earR: 'earL' };
const COB_SCALE = 0.72;
const HOLD = -48; // he holds a cob at a slant, so that his tummy stays in sight
const trickFor = j => TRICKS[(j - 1) % TRICKS.length];

// Where a cob has to be so that the point `bite` of its drawing is at his lips.
export function heldAt(lip, bite, scale, turn = HOLD) {
  const a = (turn * Math.PI) / 180, c = Math.cos(a) * scale, s = Math.sin(a) * scale;
  return { x: lip.x - (bite.x * c - bite.y * s), y: lip.y - (bite.x * s + bite.y * c), rot: turn };
}

export function createRides(kit, { layout, pony, manners, stack, chicks, popcorn, audience, sounds, talk, effects }) {
  let now = 0;
  let beat = null; // the running count, see startBeat()
  let everFed = false;
  let nextEar = 'earR';
  let snoring = null;
  let pffs = 0;

  kit.frame((dt, t) => { now = t; });

  // --- eating ---

  async function eat(cob) {
    const from = { x: cob.sprite.x, y: cob.sprite.y };
    const { n } = cob;
    let glide = 0, at = 0;
    openBeat();
    pony.widenTouch(true);
    cob.follow(() => {
      const lip = pony.lipPoint(), s = lerp(1, COB_SCALE * pony.at.s, glide);
      const index = Math.floor(at), bite = lerp(cob.kernelX(index), cob.kernelX(Math.min(index + 1, n - 1)), at - index);
      const held = heldAt(lip, { x: bite, y: 0 }, s);
      return { x: lerp(from.x, held.x, glide), y: lerp(from.y, held.y, glide) - 40 * Math.sin(Math.PI * glide), scale: s, rot: HOLD * glide };
    });
    manners.calm(false);
    stack.untagAll();
    stack.unpuff();
    pony.pose('eat', 'normal');
    pony.open(1, 0.5);
    pony.lookAt(() => cob.sprite);
    await kit.tween(250, k => { glide = k; }, 'inOut');
    for (let i = 0; i < n; i++) {
      pony.open(0.7);
      pony.gulp(0.12);
      cob.bite(i);
      kit.sfx('munch', { pitch: kit.rand(0.9, 1.15), vol: 0.7 });
      const lip = pony.lipPoint();
      kit.puff(lip.x, lip.y, { color: kit.color.sun.light, n: 3 });
      swallow(i);
      await kit.tween(BITE, k => { at = Math.min(n - 1, i + k); }, 'linear');
    }
    kit.sfx('ding', { vol: 0.4 });
    pony.open(0);
    cob.flipCore({ x: cob.sprite.x, y: cob.sprite.y, s: cob.sprite.scale, rot: cob.sprite.rot });
  }

  function swallow(i) {
    pony.addLump();
    pony.squash(1.07);
    kit.sfx('bubble', { pitch: 1 + 0.1 * i, vol: 0.7 });
  }

  // --- the beat: he sets it, or the child does by poking him ---

  // From the first bite on, pokes are remembered; the pops themselves begin with the ding.
  function openBeat() {
    beat = { landing: now, popAt: Infinity, poked: false, queued: false, standing: false, open: true, running: false };
  }
  function startBeat(pause) {
    Object.assign(beat, { landing: now, popAt: now + (beat.queued ? 250 : pause), queued: false, standing: true, running: true });
  }

  function landed(flight) {
    beat.landing = now;
    beat.standing = true;
    beat.popAt = now + (beat.queued ? 250 : (beat.poked ? BEAT.poked : BEAT.alone) - flight);
    beat.queued = false;
  }

  function poke() {
    if (snoring) return snoring.poke();
    if (!beat) return manners.tickle();
    beat.poked = true;
    pony.squash(1.14);
    if (beat.standing && beat.open && now >= beat.landing + BEAT.rest) {
      beat.popAt = Math.min(beat.popAt, now + BEAT.burst);
      return;
    }
    beat.queued = true;
    if (beat.standing && beat.open) beat.popAt = beat.landing + 250;
    pony.flick();
    sounds.pff(pffs++ % 8);
  }

  // Fills one ear (or both) while the next lump wanders up. Resolves at the POP.
  async function inhale(...ears) {
    let move = null;
    await until(kit, () => {
      const k = clamp(1 - (beat.popAt - now) / BEAT.inhale);
      if (k > 0 && !move) {
        move = pony.sendLump(ears[0]);
        sounds.inhale(Math.max(60, beat.popAt - now));
        pony.pose('rumble', 'normal');
        pony.open(0, 0.5);
      }
      if (move) {
        ears.forEach(ear => pony.ear(ear, { fill: k }));
        pony.crouch(1 - 0.17 * k);
        move(Math.min(0.99, k));
      }
      return now >= beat.popAt;
    });
    move?.(1);
  }

  function burst(ears, j, { flight, spot, big = false }) {
    beat.standing = false;
    const waiting = chicks.at(spot);
    if (waiting) chicks.wake(waiting); // he is coming, and no dream may hide him
    sounds.pop(j, big);
    for (const ear of ears) {
      const tip = pony.earTip(ear);
      kit.puff(tip.x, tip.y, { color: kit.color.sand.light, n: big ? 14 : 7 });
      popcorn.shoot(tip, spot, flight + 150);
      pony.flap(ear);
    }
    pony.squash(big ? 1.4 : 1.28);
    pony.open(0.5, 0.7);
    pffs = 0;
  }

  // The number is spoken a little before he lands. However fast he is poked, at least 510 ms lie between two
  // landings (250 to the POP, 260 in the air): time enough for a word, so every number is said, from "One!" on.
  function speak(j, flight) {
    kit.after(flight - VOICE_LEAD, () => talk.count(j));
  }

  function touchDown(j, spot, trick) {
    stack.press(spot, { dip: 11 });
    stack.tag(spot, j);
    const { x, y } = layout.spot(spot);
    effects.straw(x, y, trick.straw ? 12 : 4, trick.straw ? 1.4 : 1);
    pony.squash(0.66);
    pony.pose(trick.land, 'happy');
    pony.open(0.75);
    kit.sfx('thud', { pitch: 1.4, vol: 0.35 });
  }

  function tadaa() {
    sounds.fanfareStart();
    sounds.fanfareEnd(110);
    audience.applaud();
    pony.squash(1.12);
    pony.open(1);
    pony.lookAt(() => audience.cow.sprite);
    return kit.wait(500);
  }

  // --- the pops ---

  // options: counted (Tipi says every number), sleepy (the last kernel's ear has nodded off)
  async function ride(cob, { counted = true, sleepy = false } = {}) {
    const from = pony.k, { n } = cob;
    await eat(cob);
    await rumble(!everFed);
    if (sleepy) {
      nextEar = n % 2 ? 'earL' : 'earR'; // so that the last one is his left ear, away from the chick
      const passenger = await popAll(n - 1, { counted, more: true });
      await wakeUp(from + n, n, passenger);
      nextEar = 'earR';
    } else {
      await popAll(n, { counted });
      await tadaa();
    }
    beat = null;
    pony.excite(0);
    pony.widenTouch(false);
    return { n, from, to: from + n };
  }

  // Pops n kernels. more: others are left in his tummy, so the last of these is not the end of the count.
  // Resolves with the chick that is sitting on his rump by then, if any.
  async function popAll(n, { counted = true, more = false, onLand } = {}) {
    let passenger = null;
    for (let j = 1; j <= n; j++) {
      const ear = nextEar, trick = trickFor(j), spot = pony.k + 1;
      const last = j === n && !more;
      const astonished = !everFed;
      everFed = true;
      nextEar = OTHER[ear];
      await inhale(ear);
      if (passenger) chicks.thrownOff(passenger);
      burst([ear], j, { flight: trick.f, spot });
      if (counted) speak(j, trick.f);
      await pony.fly(spot, trick);
      landed(trickFor(j + 1).f);
      touchDown(j, spot, trick);
      kit.thaw(); // whoever just watches should not be shown a hand
      onLand?.(j);
      if (astonished) await astonish(trick);
      passenger = last ? null : chicks.at(spot) || null;
      if (passenger) chicks.hopOn(passenger);
    }
    return passenger;
  }

  async function rumble(first) {
    const drum = sounds.rumble();
    startBeat(first ? AFTER_DING.first : AFTER_DING.usual);
    pony.pose('rumble', 'normal');
    pony.excite(1);
    pony.open(0, first ? 0.9 : 0.3);
    pony.lookAt(pony.tummyPoint);
    const { landing } = beat;
    await until(kit, () => {
      drum.grow(clamp((now - landing) / 900), now);
      // Before his very first pop everything goes quiet: a held breath.
      return now >= beat.popAt - (first ? 520 : BEAT.inhale);
    });
    drum.stop();
    if (first) pony.excite(0);
    pony.lookAt(() => ({ x: pony.at.x + 90, y: pony.at.y - 400 }));
    kit.after(first ? 420 : 0, () => { if (beat) pony.excite(0.6); });
  }

  // The very first time he can't believe it himself.
  async function astonish(trick) {
    pony.mood('normal');
    pony.pose('stand');
    pony.open(0.35, 1);
    await kit.wait(230);
    pony.squash(0.8);
    pony.pose(trick.land, 'happy');
  }

  // The fanfare sticks, everybody stares, and the last kernel sleeps in his tummy.
  async function wakeUp(spot, j, passenger) {
    const ear = 'earL', trick = trickFor(j);
    sounds.fanfareStart();
    audience.falter();
    pony.pose('wide', 'happy');
    pony.open(0.8);
    beat.open = false;
    await kit.wait(260);
    beat.queued = false;
    pony.pose('stand', 'normal');
    pony.open(0, 0.5);
    pony.excite(0);
    pony.sleepLump(true);
    pony.ear(ear, { turn: -112, fill: 0.5 });
    const point = () => pony.earTip(ear);
    pony.lookAt(point);
    audience.look(pony.at);
    chicks.dreamers().forEach(c => { c.watching = true; });

    let loud = 1, awake = false;
    const since = now;
    snoring = {
      poke() {
        pony.squash(1.1);
        if (now - since > 900) awake = true;
        else {
          loud = 1.5;
          kit.sfx('snore', { pitch: 1.3, vol: 0.4 });
        }
      },
    };
    let breath = -1;
    kit.after(700, () => talk.after(LINES.sleepy));
    kit.after(620, () => { const c = chicks.dreamers()[0]; if (c) chicks.peep(c, { pitch: 0.6, vol: 0.5 }); });
    await until(kit, () => {
      const age = now - since;
      if (Math.floor(age / 700) !== breath) {
        breath = Math.floor(age / 700);
        kit.sfx('snore', { vol: 0.25 * loud });
        if (breath === 1) pony.lookAt(pony.tummyPoint);
        if (breath === 2) pony.lookAt(point);
      }
      pony.ear(ear, { fill: (0.32 + 0.3 * (0.5 - 0.5 * Math.cos((age / 700) * Math.PI * 2))) * loud, turn: -112 + 9 * Math.sin((age / 700) * Math.PI * 2) });
      return awake || age > 2700; // so that Tipi can finish his sentence
    });
    snoring = null;
    kit.sfx('squeak');
    pony.sleepLump(false);
    pony.open(0.2, 1);
    beat.popAt = now + 260;
    pony.ear(ear, { turn: 0 });
    await inhale(ear);
    if (passenger) chicks.thrownOff(passenger);
    burst([ear], j + 2, { flight: 560, spot, big: true });
    speak(j, 560);
    audience.look(null);
    await pony.fly(spot, { f: 560, air: 'kick', spin: 360 }, { back: true, height: 150 });
    landed(0);
    touchDown(j, spot, trick);
    chicks.dreamers().forEach(c => { c.watching = false; });
    sounds.fanfareEnd();
    audience.applaud(2);
    await kit.wait(560);
  }

  // --- the way down ---

  // One long glide in hops: from roof or cloud straight to the top bale, then bale by bale.
  async function slideTo(to) {
    pony.pose('sit', 'happy');
    pony.open(1);
    pony.lookAt(() => ({ x: pony.at.x - 200, y: pony.at.y }));
    chicks.squeal();
    sounds.wheee();
    const hops = hopsDown(pony.k, to);
    const total = hops.reduce((sum, h) => sum + h.ms, 0);
    let current = 0, k = 0;
    pony.goWhere(() => hopPoint(hops[current], k));
    leaveBale(hops[0].from);
    await kit.tween(total, q => {
      let t = q * total, i = 0;
      while (i < hops.length - 1 && t >= hops[i].ms) t -= hops[i++].ms;
      while (current < i) {
        land(hops[current].to);
        leaveBale(hops[++current].from);
      }
      k = Math.min(1, t / hops[i].ms);
    }, 'linear');
    land(to);
    pony.stand(to);
    pony.squash(0.55);
    if (to === 0) arriveInYard();
    pony.pose('bottom', 'happy');
    pony.open(0.8);
    await kit.wait(120);
  }

  function hopsDown(start, to) {
    const top = Math.min(start, layout.bales);
    const ms = Math.min(110, 900 / Math.max(1, top - to));
    const hops = start > top ? [{ from: start, to: top, ms: 300, height: 40 }] : [];
    for (let i = top; i > to; i--) hops.push({ from: i, to: i - 1, ms, height: 13 });
    return hops;
  }

  function hopPoint({ from, to, height }, k) {
    const a = layout.spot(from), b = layout.spot(to);
    return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k * k) - height * 4 * k * (1 - k), s: lerp(a.s, b.s, k) };
  }

  function leaveBale(i) {
    const c = chicks.at(i);
    if (c) chicks.leap(c, () => ({ ...layout.chickSpot(c.bale), s: 1 }), 420, 90);
    popcorn.sweep(i);
  }

  function land(i) {
    pony.k = i;
    if (i === 0) return;
    stack.press(i, { vol: 0.5, dip: 8 });
    popcorn.sweep(i);
    effects.straw(pony.at.x, pony.at.y, 2, 0.8);
  }

  function arriveInYard() {
    kit.sfx('thud');
    kit.puff(pony.at.x, pony.at.y, { color: kit.color.sand.light, n: 12 });
    effects.straw(pony.at.x, pony.at.y, 9, 1.2);
    audience.applaud();
  }

  return {
    ride, slideTo, poke,
    // The finale plays its own, much bigger count with the same pieces.
    openBeat, rumble, popAll, inhale, burst, swallow,
    endBeat() {
      beat = null;
      pony.excite(0);
    },
    // What a poke could do right now: as long as kernels are left in his tummy, it brings the next pop.
    // In flight it aims halfway to where he is going to land.
    nextMove() {
      if (!snoring && !(beat?.running && pony.lumpCount())) return null;
      const here = pony.tummyPoint();
      if (snoring || beat.standing) return { tap: here };
      const there = layout.spot(pony.k + 1);
      return { tap: { x: (here.x + there.x) / 2, y: (here.y + there.y - 80 * there.s) / 2 } };
    },
  };
}
