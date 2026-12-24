// The chicks in winter clothes: they climb, get stuck, dream of snow and ride along on Dumpling's back.
import { clamp, lerp } from './art-base.js';
import { bubbleSvg, chickSvg, sledgeSvg } from './art-chick.js';
import { Spring, arc, wave } from './motion.js';

const PYRAMID = [[-66, -138], [-34, -143], [-2, -141], [-50, -170], [-18, -172]];
const RUMP = [-40, -140];
const RIDING_SIZE = 0.55;
// Riders are flung about: each one follows the pony's jumps a little later than the one below, but never loses touch.
const LAG = 60;
const LEASH = [36, 48, 60, 80, 96];
const WING = { rest: 0, shade: -218, up: -165, out: -105, down: 38 };

export function createChicks(kit, { layout, pony, stack, sounds }) {
  const { stage } = kit;
  const all = [];

  function add(gear) {
    const small = gear === 'sledge';
    const sprite = stage.add(chickSvg(kit, gear), { opacity: 0 });
    const touch = stage.add('<circle cy="-34" r="70" fill="transparent"/>', { opacity: 0 });
    touch.el.setAttribute('display', 'none');
    const part = name => sprite.find(`.${name}`);
    const parts = Object.fromEntries(['body', 'feet', 'face', 'wingL', 'wingR', 'eyes', 'happy', 'beakLow', 'flutter', 'bobble'].map(n => [n, part(n)]));
    const chick = {
      gear, sprite, touch, small,
      size: small ? 0.85 : 1,
      bale: 0, // the bale it is on or climbing to
      state: 'away', // away, climbing, stuck, busy, riding, free
      seat: 0,
      springs: {
        wingL: new Spring(0, 24, 0.55), wingR: new Spring(0, 24, 0.55), faceX: new Spring(0, 18, 0.3), faceY: new Spring(0, 18, 0.3),
        squash: new Spring(1, 26, 0.6), lean: new Spring(0, 16, 0.55), beak: new Spring(1, 40, 0.3), size: new Spring(1, 14, 0.4), bobble: new Spring(0, 14, 0.7),
      },
      happy: false, knees: 0, calm: false,
      where: () => ({ x: -200, y: 0, s: 1 }),
      since: 0,
    };
    chick.springs.size.jump(chick.size);
    chick.springs.size.goal = chick.size;
    if (small) chick.sledge = stage.add(sledgeSvg(kit, 74), { opacity: 0 });
    chick.parts = parts;
    kit.frame((dt, t) => step(chick, dt, t));
    kit.tap(touch, () => { asked(chick); });
    all.push(chick);
    return chick;
  }

  function step(c, dt, t) {
    const s = c.springs;
    if (c.state === 'stuck') daydream(c, dt, t);
    for (const spring of Object.values(s)) spring.step(dt);
    const p = c.where();
    const breath = c.calm ? 0 : wave(t, 1500, c.seat * 0.21) * 0.025;
    const squash = clamp(s.squash.value + breath, 0.55, 1.5);
    const vx = p.x - c.sprite.x;
    c.sprite.set({ x: p.x, y: p.y, scale: (p.s ?? 1) * s.size.value, rot: s.lean.value + (c.knees ? 2.5 * Math.sin(t * 0.045) * c.knees : 0) });
    c.touch.set({ x: p.x, y: p.y });
    c.parts.body.setAttribute('transform', `scale(${clamp(2 - squash, 0.7, 1.35).toFixed(3)} ${squash.toFixed(3)})`);
    c.parts.face.setAttribute('transform', `translate(${s.faceX.value.toFixed(1)} ${s.faceY.value.toFixed(1)})`);
    c.parts.wingL.setAttribute('transform', `translate(-31 -38) rotate(${(12 - s.wingL.value).toFixed(1)})`);
    c.parts.wingR.setAttribute('transform', `translate(31 -38) rotate(${(-12 + s.wingR.value).toFixed(1)})`);
    c.parts.beakLow.setAttribute('transform', `scale(1 ${Math.max(0.3, s.beak.value).toFixed(2)})`);
    if (c.parts.flutter) c.parts.flutter.setAttribute('transform', `rotate(${(8 * wave(t, 700) + 5 * wave(t, 430) + clamp(-vx * 3, -40, 40)).toFixed(1)})`);
    if (c.parts.bobble) c.parts.bobble.setAttribute('transform', `rotate(${(s.lean.value * -0.5 + s.bobble.value).toFixed(1)} 0 -70)`);
    if (c.wasHappy !== c.happy) {
      c.wasHappy = c.happy;
      c.parts.eyes.setAttribute('display', c.happy ? 'none' : 'inline');
      c.parts.happy.setAttribute('display', c.happy ? 'inline' : 'none');
    }
    if (c.sledge && !c.sledge.driven) c.sledge.set({ x: p.x, y: p.y + 6, scale: (p.s ?? 1) * 0.95, rot: s.lean.value * 0.5 });
    if (c.bubble) c.bubble.sprite.set(bubblePoint(c));
  }

  // A stuck chick searches the sky, then looks down and gets wobbly knees.
  function daydream(c, dt, t) {
    if (c.watching) return watchPony(c);
    c.since += dt;
    const phase = (c.since + 300) % 5200;
    const looksUp = phase < 2900;
    c.springs.wingR.goal = looksUp ? WING.shade : -40;
    c.springs.wingL.goal = looksUp ? 0 : -40;
    c.springs.faceY.goal = looksUp ? -7 : 7;
    c.springs.faceX.goal = looksUp ? 6 * Math.sin(t / 420) : -7;
    c.knees = looksUp ? 0 : 1;
    if (!looksUp && c.lastPeep !== Math.floor(c.since / 5200)) {
      c.lastPeep = Math.floor(c.since / 5200);
      peep(c, { vol: 0.35 });
      kit.after(320, () => { if (c.state === 'stuck') peep(c, { vol: 0.35 }); });
    }
  }

  function watchPony(c) {
    const dx = pony.at.x - c.sprite.x, dy = pony.at.y - 90 - c.sprite.y;
    const far = Math.max(90, Math.hypot(dx, dy));
    c.springs.faceX.goal = (dx / far) * 8;
    c.springs.faceY.goal = (dy / far) * 8;
    c.springs.wingR.goal = 0;
    c.knees = 0;
  }

  function peep(c, { pitch = 1, vol = 0.8, quiet = false } = {}) {
    if (!quiet) sounds.peep(c.small ? pitch * 1.18 : pitch, vol);
    c.springs.beak.jump(3.2);
    c.springs.squash.jump(1.16);
  }

  // Tapped: it peeps once for every bale it is away from Dumpling, and those bales light up.
  let answering = false;
  async function asked(c) {
    c.springs.squash.jump(0.72);
    const gap = c.bale - pony.k;
    if (answering || c.state !== 'stuck' || gap < 1 || chicks.quiet?.()) return peep(c);
    answering = true;
    await stack.ladder(pony.k, gap, { onStep: () => peep(c, { quiet: true, vol: 0.5 }), go: () => c.state === 'stuck' });
    answering = false;
  }

  function bubblePoint(c) {
    const lift = c.gear === 'hat' ? 182 : 158;
    return { x: clamp(c.sprite.x - 6, 75, stage.w - 75), y: Math.max(62, c.sprite.y - lift) + 5 * Math.sin(c.since / 500) };
  }

  const chicks = {
    all, WING, add, peep,
    quiet: null, // set to a function that says when a tapped chick should only peep
    dreamers: () => all.filter(c => c.state === 'stuck' || c.state === 'climbing' || c.state === 'busy'),
    at: k => chicks.dreamers().find(c => c.bale === k),
    above: k => chicks.dreamers().filter(c => c.bale > k).sort((a, b) => a.bale - b.bale),
    riders: () => all.filter(c => c.state === 'riding'),

    show(c) {
      c.sprite.set({ opacity: 1 });
      c.touch.set({ opacity: 1 });
      c.touch.el.setAttribute('display', 'inline');
      c.sledge?.set({ opacity: 1 });
    },
    stuckOn(c, bale) {
      c.bale = bale;
      c.state = 'stuck';
      c.since = 0;
      c.where = () => ({ ...layout.chickSpot(bale), s: 1 });
    },

    // Jumps to wherever fn() says, even if that place is moving.
    async leap(c, fn, ms, height = 60) {
      const from = { s: 1, ...c.where() };
      let t = 0;
      const path = () => arc(from, { s: 1, ...fn() }, height)(t);
      c.springs.squash.jump(1.25);
      c.where = path;
      await kit.tween(ms, k => { t = k; }, 'linear');
      if (c.where !== path) return; // a newer jump took over
      c.where = fn;
      c.springs.squash.jump(0.7);
      c.springs.bobble.velocity += 300;
    },

    // Comes out from behind the stack and hops up, one note and one peep per bale.
    async climb(c, bale, delay = 0) {
      c.bale = bale;
      c.state = 'climbing';
      const door = () => ({ x: stage.view.x + stage.view.w + 60, y: layout.place().ground + 26, s: 1 });
      c.where = door;
      if (delay) await kit.wait(delay);
      chicks.show(c);
      const foot = () => ({ x: layout.spot(1).x - 20, y: layout.place().ground + 26, s: 1 });
      await run(c, door, foot, 850);
      for (let i = 1; i <= bale; i++) {
        if (c.state !== 'climbing') return; // Dumpling was faster
        kit.after(170, () => { stack.press(i, { vol: 0.4, dip: 6 }); peep(c, { pitch: 0.9 + i * 0.07, vol: 0.4 }); });
        if (c.small) kit.after(190, () => kit.sfx('thud', { pitch: 2.2, vol: 0.3 }));
        await chicks.leap(c, () => ({ ...layout.chickSpot(i), s: 1 }), 200, 34);
        await kit.wait(c.small ? 90 : 20);
      }
      if (c.state !== 'climbing') return;
      chicks.stuckOn(c, bale);
      chicks.dream(c);
    },

    // The wish: a thought bubble with a snowy hill, for three seconds.
    dream(c, ms = 3000) {
      if (c.bubble) return;
      const bubble = { sprite: stage.add(bubbleSvg(kit), { ...bubblePoint(c), scale: 0 }) };
      c.bubble = bubble;
      kit.sfx('bubble', { pitch: 1.3, vol: 0.4 });
      bubble.sprite.to({ scale: 1 }, 380, 'back');
      kit.after(ms, () => chicks.wake(c, bubble));
    },
    // Its bubble (or only this one, if there is a newer one by now) goes away.
    async wake(c, bubble = c.bubble) {
      if (!bubble || c.bubble !== bubble || bubble.leaving) return;
      bubble.leaving = true;
      await bubble.sprite.to({ scale: 0 }, 160);
      bubble.sprite.remove();
      c.bubble = null;
    },

    // He is on its bale but goes on: it hops onto his rump, always one beat too slow.
    hopOn(c) {
      if (c.state !== 'stuck') return;
      chicks.wake(c);
      c.state = 'busy';
      c.happy = true;
      chicks.leap(c, () => rumpPoint(), 220, 50);
    },
    async thrownOff(c) {
      if (c.state !== 'busy') return;
      c.springs.wingL.goal = WING.out;
      c.springs.wingR.goal = WING.out;
      await chicks.leap(c, () => ({ ...layout.chickSpot(c.bale), s: 1 }), 520, 130);
      kit.sfx('giggle', { pitch: 1.5, vol: 0.5 });
      stack.press(c.bale, { vol: 0, dip: 5, flash: false });
      c.happy = false;
      c.springs.wingL.goal = c.springs.wingR.goal = 0;
      if (c.state === 'busy') chicks.stuckOn(c, c.bale);
    },

    async rescue(c) {
      chicks.wake(c);
      c.state = 'busy';
      c.happy = true;
      c.knees = 0;
      c.springs.wingL.goal = c.springs.wingR.goal = WING.up;
      c.springs.faceX.goal = c.springs.faceY.goal = 0;
      sounds.peep(1.1, 1);
      c.springs.beak.jump(4);
      c.boarding = true;
      c.seat = all.filter(other => other !== c && (other.state === 'riding' || other.boarding)).length;
      c.springs.size.goal = RIDING_SIZE * (c.small ? 0.9 : 1);
      c.touch.el.setAttribute('display', 'none');
      if (c.sledge && !c.sledge.driven) c.sledge.set({ opacity: 0 });
      await chicks.leap(c, () => seatPoint(c.seat), 320, 90);
      c.state = 'riding';
      c.boarding = false;
      kit.sparkle(c.sprite.x, c.sprite.y - 20, { n: 10 });
      kit.after(500, () => { if (c.state === 'riding') c.springs.wingL.goal = c.springs.wingR.goal = 0; });
    },

    // A chick bales away stretches a wing down to him.
    reachDown(c, on) {
      c.watching = on;
      c.springs.wingL.goal = on ? WING.down : 0;
      c.springs.lean.goal = on ? -13 : 0;
    },
    // In the finale they stand in a row in the yard, small ones to the right.
    async lineUp(c, i) {
      c.state = 'free';
      c.happy = false;
      c.touch.el.setAttribute('display', 'inline');
      c.springs.size.goal = 0.8 * (c.small ? 0.85 : 1);
      await chicks.leap(c, () => ({ ...layout.inLine(i), s: 1 }), 460, 120);
      kit.sfx('tap', { pitch: 1.2 + i * 0.1, vol: 0.4 });
    },
    lookUp(c, on = true) {
      c.springs.faceY.goal = on ? -11 : 0;
      c.springs.faceX.goal = 0;
      c.springs.wingL.goal = c.springs.wingR.goal = 0;
      c.happy = false;
    },
    gaze(c, point) {
      const dx = point.x - c.sprite.x, dy = point.y - c.sprite.y;
      const far = Math.max(120, Math.hypot(dx, dy));
      c.springs.faceX.goal = (dx / far) * 9;
      c.springs.faceY.goal = (dy / far) * 11;
    },
    wings(list, angle) { for (const c of list) c.springs.wingL.goal = c.springs.wingR.goal = angle; },
    jump(c, height = 50) { return chicks.leap(c, c.where, 360, height); },
    squeal() {
      chicks.riders().forEach((c, i) => kit.after(i * 70, () => {
        c.springs.wingL.goal = c.springs.wingR.goal = WING.up;
        peep(c, { pitch: 1 + i * 0.08, vol: 0.4 });
      }));
      kit.after(900, () => chicks.riders().forEach(c => { c.springs.wingL.goal = c.springs.wingR.goal = 0; }));
    },
  };

  const seatPoint = seat => {
    const tight = pony.onStage(PYRAMID[seat]), late = pony.onStage(PYRAMID[seat], (seat + 1) * LAG);
    const dx = late.x - tight.x, dy = late.y - tight.y;
    const k = Math.min(1, (LEASH[seat] * tight.s) / (Math.hypot(dx, dy) || 1));
    return { x: tight.x + dx * k, y: tight.y + dy * k, s: tight.s };
  };
  const rumpPoint = () => ({ ...pony.onStage(RUMP), s: 0.8 });

  async function run(c, from, to, ms) {
    let t = 0;
    c.where = () => {
      const a = from(), b = to();
      return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) - Math.abs(Math.sin(t * Math.PI * 7)) * 16, s: 1 };
    };
    await kit.tween(ms, k => { t = k; }, 'linear');
  }

  return chicks;
}
