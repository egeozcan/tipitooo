// Round 5: something enormous is in there, and everybody pushes. It only ever moves up.
import { NECK_FROM, clamp, lerp, measure, trackPoint, up } from './neck.js';
import { LINES } from './lines.js';
import { LENGTH } from './things.js';

const FROM = { x: 0, y: 30 };
const PER_U = 550;        // units of track per 1 of u, near enough
const JAM_U = 0.585;      // here its lamps touch the bow tie
const GEAR = 0.42;        // it moves this much of what the finger moves: it is heavy
const POKE = 22;
const BIG = 1.92;         // an ordinary lump, times this
const smooth = (a, b, v) => { const k = clamp((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };

export function pushOut(yard) {
  const { kit, acting, belly, olga, sounds } = yard;
  let u = 0, shown = 0, jam = 0, finger = null, slips = 0, handAt = 0, moved = 0, chugAt = 0, cheeredAt = 0, creakedAt = 0, ready = false, over = false;
  let grind = null;
  let finish;
  const done = new Promise(resolve => { finish = resolve; });
  const fat = () => (kit.stage.portrait ? { w: 1.12, h: 1.2 } : { w: 1.18, h: 1.2 });

  const spot = () => trackPoint(olga.curve(), olga.p0, FROM, u);
  // Three pokes or one good swipe at the bow tie; before that, up the track.
  function heave(units) {
    if (over || units <= 0) return;
    if (u < JAM_U) {
      u = Math.min(JAM_U, u + (units * GEAR) / PER_U);
      moved += units;
    } else {
      jam += units;
      if (yard.t - creakedAt > 350) { creakedAt = yard.t; sounds.creak(400); }
      if (jam >= 120) return ping();
    }
    if (yard.t - cheeredAt > 420) { cheeredAt = yard.t; hup(); }
  }
  function hup() {
    yard.riders.forEach((f, i) => {
      kit.after(i * 25, () => sounds.hup([600, 500, 420, 640, 250, 900][i]));
      f.sprite.react(320, k => ({ rot: -12 * Math.sin(Math.PI * k), sy: 1 + 0.1 * Math.sin(Math.PI * k) }));
      f.mouth(true);
      kit.after(260, () => { if (!f.sprite.removed) f.mouth(false); });
    });
    acting.legs(320, (t, [a, b]) => [{ ...a, x: a.x - 18, y: -8 * Math.sin(t / 60) }, { ...b, x: b.x + 14 }]);
    acting.jiggle(3);
  }
  function ping() {
    over = true;
    grind?.stop();
    finish({ u });
  }

  function chug() {
    const pace = lerp(1500, 1000, u / JAM_U);
    if (yard.t - chugAt < pace) return;
    chugAt = yard.t;
    // Not through the "one at a time" gate: this is the only sound that matters now.
    sounds.thing('tractor', { clear: 0.2 + 0.5 * u, vol: 1.2 });
    kit.tween(LENGTH.tractor, k => { if (!over) acting.wish.headTilt = 5 * Math.sin(k * Math.PI * 12) * (1 - k); }, 'linear');
  }

  function step(dt) {
    chug();
    if (handAt && yard.t >= handAt && !finger) { handAt = 0; kit.showHint(); sounds.say(LINES.upNeck); }
    const inNeck = smooth(0.3, 0.5, u), { length } = olga.curve();
    const shake = 3 * Math.sin(yard.t / 26), at = trackPoint(olga.curve(), olga.p0, FROM, Math.min(u, NECK_FROM + 0.02));
    const size = BIG * shown * (1 - 0.35 * smooth(0.15, 0.35, u));
    olga.look.bumps = [{ x: at.x + shake, y: at.y, rot: u * 60, s: size, sq: 0.06, shown: 1 - inNeck, ghost: 0 }];
    olga.look.tractor = { s: ((u - NECK_FROM) / (1 - NECK_FROM)) * length + shake, k: inNeck };
    acting.lumpOut = { u: Math.max(0.12, u), ...spot() };
    const f = fat(), slim = smooth(0.2, 0.5, u);
    acting.build = { w: lerp(f.w, 1, slim), h: lerp(f.h, 1, slim) };
    acting.wish.sweat = 1;
    olga.look.bow.scale = 1 + 0.6 * smooth(JAM_U - 0.1, JAM_U, u) + Math.min(0.35, jam / 340) + (jam ? 0.03 * Math.sin(yard.t / 20) : 0);
    if (finger && moved > 0) grind?.set({ pitch: 180 * 2 ** (1.4 * u), vol: 0.1 }); else grind?.set({ vol: 0 });
    moved = Math.max(0, moved - dt * 0.6);
  }

  yard.scene = {
    step,
    down: p => {
      if (!ready) return kit.sfx('rustle', { vol: 0.5 });
      finger = { y: p.y, top: p.y, far: 0, gain: 0 };
      grind ||= kit.steady({ type: 'sawtooth', pitch: 180, vol: 0 });
      kit.sfx('bubble', { pitch: 0.4 });
      acting.jiggle(1.5);
    },
    move: p => {
      if (!finger) return;
      finger.far = Math.max(finger.far, Math.abs(p.y - finger.y));
      // Only new height counts, so rubbing up and down works like a pump.
      const higher = Math.max(0, finger.top - p.y);
      finger.gain += higher;
      heave(higher);
      finger.top = p.y;
    },
    up: () => {
      if (finger && finger.far < 25) heave(u < JAM_U ? POKE / GEAR : 42);
      // Dragged towards the farmer, say: every second time the hand shows which way it goes.
      else if (finger && finger.gain < 25 && ++slips % 2 === 0) handAt = yard.t + 500;
      finger = null;
      grind?.stop();
      grind = null;
    },
    next: () => (ready && !over ? { path: pathUp() } : null),
  };
  function pathUp() {
    const pose = up(kit.stage.portrait), neck = measure(pose);
    return [0, 60, 120, 180, 240, 300, 330].map(units => {
      const p = acting.world(trackPoint(neck, pose[0], FROM, Math.min(1, u + units / PER_U)));
      return { x: clamp(p.x, 30, kit.stage.w - 30), y: clamp(p.y, 30, kit.stage.h - 30) };
    });
  }

  ready = true;
  sounds.creak(900);
  kit.sfx('boing', { pitch: 0.5 });
  kit.tween(1000, k => { shown = k; }, 'back');
  acting.show({ x: 0, y: 0, lid: 0, size: 1.7 }, 900);
  sounds.say(LINES.push, { task: true });
  belly.lumps = [];
  return done;
}
