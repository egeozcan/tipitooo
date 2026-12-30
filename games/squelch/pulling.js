// The mode in which somebody is stuck: the hand feeds the puller, and everything on the stage shows what it does.
import { clamp, lerp, smooth, steps } from './layout.js';
import { LINES } from './lines.js';
import { Puller } from './pull.js';

export const BOOTS = { tall: { pace: 0.5 }, huge: { pace: 0.35, slip: 0.6 } };
const ALONE = 10000, ALONE_AGAIN = 3000;     // ms without a touch until the animal hops by itself
const FOOT = { stork: 34, hare: 92, ped: 84, bear: 108 };       // half the width of the pillar's top
const STROKE = 220;
const PEEK = { every: 2600, from: 1000, to: 1900, eyes: 52, more: 34 };   // the centipede looks out from under his hat, ms and units
const CALM = 450;                          // ms without a finger until the Mud shows how it likes to be pulled

// Resolves when the boots are out.
export function pullOut(world, guest, { pace, slip, free = 0, hugs = [], first = false, led = false, onUpdate, plops = false } = {}) {
  const { kit, mud, sounds, talk, hand, drops } = world;
  return new Promise(resolve => {
    const since = kit.now();
    let hopAt = since + ALONE, lean = 0, leanTo = 0, bob = 0, bobV = 0, plopped = 0, purr = 0, fling = null, holding = first, tugAt = since + 1200, humming = false, squash = 0;
    let trembled = 0, peek = 0, risen = 0, stretched = false;
    let coax = led || null, restedAt = since;         // coax: true once the hand has been too quick, false when that is dealt with

    const p = new Puller({
      pace, slip, free, hugs, led, bud: mud.growing,
      on: {
        flowers(slow) {
          mud.bloomPair(slow);
          if (slow) coax = false;
          // told once, about the first flowers with a face: only a slow hand gets those
          const at = kit.now();
          if (slow && !world.flowered) talk.later(LINES.flowers, () => !world.flowered && kit.now() - at < 5000, () => { world.flowered = true; });
        },
        pwip() { pwip(); },
        back() {
          guest.barefoot = 0;
          guest.kick = 0;
          guest.rot = 0;
          squash = 0.25;
          coax ??= true;
          mud.reach = [0, 0];
          sounds.slup();
          drops.burst(guest.feet.x, guest.feet.y - guest.boots.h * guest.k, { n: 5, speed: 260 });
        },
        squeeze(n) {
          sounds.hush();
          sounds.squeeze();
          mud.jolt(1);
          if (!n && !world.hugged) { world.hugged = true; talk.now(LINES.hugging); }
        },
        step(n) { sounds.step(n); kit.ring(guest.x, guest.feet.y - guest.boots.h * guest.k * 0.5, { color: '#FBD8E6' }); },
        leap() { sounds.wheee(); sounds.aah(); squash = -0.15; },
        release() { out(); },
      },
    });

    function pwip() {
      sounds.hush();
      sounds.pwip();
      const side = kit.chance(0.5) ? 1 : -1;
      fling = { t: 0, side };
      drops.burst(guest.feet.x, guest.feet.y - guest.boots.h * guest.k, { n: 6, speed: 380 });
      if (!world.slipped) { world.slipped = true; talk.now(LINES.bareFeet); }
    }

    function out() {
      sounds.hush();
      mode.over = true;
      mud.trembling = mud.singing = mud.coaxing = false;
      mud.reach = [0, 0];
      mud.huddle = 0;
      mud.wink = [null, null];
      world.signs.shaking(null);
      mud.growing = p.bud;
      guest.squash = guest.loose = 0;
      resolve(p);
    }

    const pose = L => {
      const k = (guest.k = guest.size(L));
      const so = L.s0 - L.D * (p.r - free);
      // the centipede starts with his hat in the lip, higher than his long way would have it; the first pull makes up for that
      const deep = L.s0 - guest.LEG * k + L.D * free;
      const lift = plops ? Math.max(0, deep - guest.hiding(L) + PEEK.eyes * risen * k) * clamp(1 - p.d / 0.8) : 0;
      return { k, so, y: deep - lift - peek * k - L.D * p.d };
    };

    const mode = {
      puller: p,
      down(pt, resumed) {
        if (mode.over) return;
        if (!resumed) hopAt = kit.now() + ALONE;
        if (holding && !resumed) { holding = false; mud.jolt(1.2); }
        p.grab();
        squash = 0.16;
        leanFrom = pt.x;
        if (!p.away) sounds.blup(1.2);
      },
      move(pt, up) {
        if (mode.over) return;
        if (up) { hopAt = kit.now() + ALONE; p.move(up); }
        leanTo = clamp((pt.x - leanFrom) * 0.45, -60, 60);
        const down = pt.y - hand.from.y;
        if (down > 30 && !hand.pulled && bob >= -2 && bobV <= 0) { bobV = 260; if (kit.now() - purr > 400) { purr = kit.now(); sounds.blup(0.7); } }
      },
      up() { p.drop(); leanTo = 0; restedAt = kit.now(); },
      turned(L) { draw(L, 0, kit.now()); },
      tap() { if (!mode.over) hop(); },
      tick(dt, now) { if (!mode.over) tick(dt, now); },
      next() {
        if (mode.over || p.away || p.inHug || p.leap) return null;
        const { L } = world;
        const x = L.cx, y = plops && p.r < free ? L.S - 10 : clamp(guest.feet.y - guest.boots.h * guest.k * 0.55, STROKE + 60, L.S - 6);
        return { path: Array.from({ length: STROKE / 5 + 1 }, (_, i) => ({ x, y: y - i * 5 })) };
      },
    };
    let leanFrom = 0;

    function hop() {
      if (holding) { holding = false; mud.jolt(1.2); }
      if (p.away) return;
      sounds.hop(p.x);
      p.hop();
      squash = p.inHug ? 0.1 : -0.14;      // in a hug nobody can hop
    }

    function tick(dt, now) {
      if (now > hopAt) { hopAt = now + ALONE_AGAIN; hop(); }
      p.tick(dt);
      const { L } = world;
      if (mode.over) return;
      // before the first touch she tugs, and the Mud holds on
      if (holding && now > tugAt) { tugAt = now + 1500; squash = -0.12; bobV = -170; mud.jolt(0.9); sounds.tug(); }
      peeking(dt, now);
      coaxing(now);
      if (p.x > 0.004 || p.climbing) {
        if (!p.away && !p.inHug) { sounds.hum({ r: p.r / p.way, long: p.long, shaking: p.shaking, lip: Math.max(0, (p.r / p.way - 0.66) * 2.4) }, now); humming = true; }
      } else if (humming) { sounds.hush(); sounds.fup(); humming = false; }
      if (p.away || p.inHug) humming = false;
      if (plops) while (plopped < 3 && guest.beadAt(plopped).y < L.S - 34) {
        sounds.plop(plopped++);
        mud.flap();
        kit.ring(L.cx, L.S - 20, { color: '#FBD8E6' });
        drops.burst(L.cx, L.S - 20, { n: 4, speed: 260 });
      }
      mud.growing = p.bud;
      draw(L, dt, now);
      onUpdate?.(p);
    }

    // As long as nobody has touched him, his eyes look out from under the hat, and now and then he hums and stretches.
    function peeking(dt, now) {
      const at = (now - since) % PEEK.every, up = plops && !p.d && !hand.held && at > PEEK.from && at < PEEK.to;
      if (up && !stretched) sounds.peek();
      stretched = up;
      peek = lerp(up ? PEEK.more : 0, peek, Math.exp(-dt * 9));
      risen = Math.min(1, risen + dt * 4);
    }

    // Once in every pull: after the first shaking the waiting buds open their mouths and hum as soon as the hand rests,
    // and the hint hand goes up slowly. A slow hand has understood.
    function coaxing(now) {
      if (p.shaking && !p.inHug) coax ??= true;
      mud.coaxing = p.led || (!hand.held && !p.away && !p.inHug && (coax || kit.hinting) && now - restedAt > 150);
      if (!coax || hand.held || p.away || p.x > 0.004 || now - restedAt < CALM) return;
      coax = false;
      kit.showHint();
    }

    function draw(L, dt, now) {
      lean = lerp(leanTo, lean, Math.exp(-dt * 12));
      steps(dt, h => { bobV += (-bob * 500 - bobV * 9) * h; bob += bobV * h; });
      squash *= Math.exp(-dt * 7);
      const { k, so, y } = pose(L);
      const up = clamp(p.r / p.way), last = smooth((up - 0.62) / 0.28);
      const shake = p.shaking ? Math.sin(now / 1000 * 2 * Math.PI * 8.5) * 18 : 0;
      const fast = p.long;
      trembled = p.shaking ? Math.min(1, trembled + dt * 8) : 0;

      guest.feet.x = L.cx + lean * 0.3 + (p.tight ? Math.sin(now / 24) * 3 : 0);
      guest.feet.y = so + bob;
      guest.feet.rot = lean * 0.06;
      if (fling) flying(L, dt, y);
      else {
        guest.x = L.cx + lean + shake * trembled;
        guest.y = y + bob;
        guest.rot = lean * 0.12 + (p.shaking ? Math.sin(now / 1000 * 2 * Math.PI * 8.5 + 1) * 4 : 0);
      }
      guest.squash = squash;
      guest.loose = p.loose;
      guest.kick = fling ? 1 : p.climbing ? 0.4 : 0;

      // faces: everything that matters can be seen at the head and at both ends of the Mud
      const pulling = p.h > 0.01 && (p.x > 0.004 || hand.held);
      const short = p.x < 0.35;
      let mood = 'happy';
      if (p.inHug) mood = p.tight ? 'puff' : 'happy';
      else if (p.shaking) mood = 'strain';
      else if (!short) mood = 'look';
      else if (pulling && p.climbing) mood = 'bliss';
      if (fling) mood = fling.t > 0.4 && fling.t < 0.62 ? 'look' : 'strain';
      guest.mood = mood;
      guest.ears = lerp(p.shaking || fling ? 1.1 : p.inHug ? 0.8 : pulling ? lerp(0.12, 0.85, fast) : guest.who === 'hare' ? 0.06 : 0.45, guest.ears, Math.exp(-dt * 11));
      guest.wave = lerp(p.shaking || fling ? 1 : pulling ? 0.1 : 0, guest.wave, Math.exp(-dt * 11));

      mud.lookAt = { x: guest.x, y: guest.y - 100 * k };
      mud.trembling = p.tight;
      mud.singing = p.climbing && (p.led || (p.held && !p.resting && short && p.r > free));
      mud.kiss = last * (L.p ? 105 : 80);
      if (holding) {
        mud.mood = 'squeeze';
        mud.reach = [1, 1];
        mud.grip = { from: 'arms', dx: 84 * k, y: L.S - (L.p ? 34 : 20) + bob * 0.4, k: L.arms.k };
      } else if (fling) {
        mud.mood = fling.t > 0.12 ? 'shut' : 'up';
        mud.reach = [1, 1];
        mud.grip = { from: 'arms', dx: guest.boots.w * k * 0.75, y: so - guest.boots.h * k * 0.35, k: L.arms.k * 1.1 };
      } else if (hugs.length) hugging(L, so, k);
      else {
        mud.mood = pulling ? (short ? 'shut' : 'up') : p.r > 0.02 ? 'up' : 'rest';
        // while the Mud leads, its mitts stay on the boots and come along
        mud.reach = p.led ? [1, 1] : [0, 0];
        if (p.led) mud.grip = { from: 'arms', dx: guest.boots.w * k * 0.75, y: Math.min(so - guest.boots.h * k * 0.35, L.S - (L.p ? 34 : 20)), k: L.arms.k, shift: guest.feet.x - L.cx };
      }
      mud.width = guest.boots.w * k > 85 ? (L.p ? 1.14 : 1.08) : 1;
      if (free && p.r < free) { mud.width = 0.8; mud.noPillar(); } else mud.pillar(guest.feet.x, guest.feet.y - 4, FOOT[guest.who] * k * (guest.boots.type === 'huge' && guest.who === 'stork' ? 2.6 : guest.tuck && guest.who === 'hare' ? 0.42 : 1), { thin: last, foot: L.lip * mud.width * 0.9 });
      world.signs.shaking(p.shaking ? guest : null, L, now);
    }

    // The bear's boots: hands off, one after the other, while the finger rests.
    function hugging(L, so, k) {
      const near = p.hugs.some((h, i) => i >= p.hugged && p.r > h - 0.09 && p.r <= h + 0.001);
      mud.huddle = p.inHug ? 1 : near ? 0.8 : 0.35;
      const steps = p.tight ? 0 : p.steps;
      mud.wink = [null, null];
      mud.grip = { from: 'hugArms', dx: 84 * k, y: so - guest.boots.h * k * 0.36, k: L.hugArms.k, shift: guest.feet.x - L.cx };
      if (p.inHug) {
        mud.mood = steps >= 3 ? 'up' : 'squeeze';
        if (steps >= 1) mud.wink = ['up', steps >= 3 ? 'up' : null];
        mud.reach = [steps >= 2 ? 0.3 : 1, steps >= 3 ? 0.3 : 1];
        if (!p.tight && hand.held) mud.lookAt = hand.pt;
      } else {
        mud.mood = near ? 'rest' : p.x < 0.35 && p.climbing ? 'shut' : 'up';
        mud.reach = near ? [0.45, 0.45] : [0, 0];
      }
    }

    // Out of the boots, over and round, a look at the toes, and back in.
    function flying(L, dt, y) {
      fling.t += dt / 0.9;
      const q = clamp(fling.t), arc = Math.sin(Math.PI * q);
      const wide = L.p ? 190 : 230;
      guest.barefoot = 1;
      guest.x = clamp(L.cx + fling.side * wide * Math.sin(Math.PI * Math.min(1, q * 1.05)), L.p ? 190 : 100, L.p ? 610 : 1100);
      guest.y = Math.max(y - 70 * arc, 230 * guest.k + 20) + smooth((q - 0.8) / 0.2) * 30;
      guest.rot = fling.side * (q < 0.42 ? 330 * smooth(q / 0.42) : 330 + 30 * smooth((q - 0.42) / 0.3));
      if (!p.away) { fling = null; guest.barefoot = 0; }
    }

    world.setMode(mode);
    draw(world.L, 0.016, since);
    guest.draw(since);
  });
}
