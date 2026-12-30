// How Oskar moves: he sneaks, he is caught, he works, he shows off.
import { clamp, lerp, r1 } from './geometry.js';
import { SIZE } from './layout.js';
import { POSES, makeRig, oskarSvg, tipOf } from './oskar-art.js';

const KEYS = Object.keys(POSES.stand);
const TIPTOE = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6'];

export function makeOskar(w) {
  const { kit } = w, ink = kit.color.ink.base;
  w.slots.actors.insertAdjacentHTML('beforeend', `<g><ellipse class="ground" fill="${ink}" opacity=".15"/><g class="oskar">${oskarSvg(kit)}</g></g>`);
  const el = w.slots.actors.lastElementChild, g = el.querySelector('.oskar'), ground = el.querySelector('.ground');
  const rig = makeRig(g);
  const now = { ...POSES.sneak };
  let goal = { ...POSES.sneak }, tau = 60;
  let leap = null, walk = null, fall = null, shake = 0, squash = 0, squashV = 0, blink = null, tired = 0;
  let look = [0, 0], gaze = null, hanging = false;

  // Whatever he was on his way to: whoever waits for that must not wait for ever.
  function halt() {
    const was = [leap, walk];
    leap = walk = null;
    oskar.up = 0;
    was.forEach(m => m?.done());
  }

  const oskar = {
    el, slots: rig.slots,
    x: 0, y: 0, scale: SIZE, flip: 1,
    poseName: 'sneak', caught: false, ride: null,
    perch: 'stand', // how he sits on the big bird
    get z() { return oskar.ride ? 5000 : oskar.y; },

    // over: overrides for single numbers. ms: roughly how long it takes.
    pose(name, ms = 200, over = {}) {
      oskar.poseName = name;
      goal = { ...POSES[name], ...over };
      tau = Math.max(1, ms / 3);
      if (now.rot > 200 && goal.rot === 0) now.rot -= 360;
      if (goal.rot !== 270) fall = null;
    },
    trembling(k) { shake = k; },
    gaze(fn) { gaze = fn; }, // where he looks: a function returning a point, null for the child
    blink(ms = 500) { blink = { t: 0, ms }; },
    bounce(v = 5) { squashV += v; },

    set({ x = oskar.x, y = oskar.y, flip = oskar.flip }) { Object.assign(oskar, { x, y, flip }); halt(); },
    leap(to, { ms = 110, h = 50, flip = oskar.flip } = {}) {
      halt();
      return new Promise(done => { leap = { from: { x: oskar.x, y: oskar.y }, to, t: 0, ms, h, done }; oskar.flip = flip; });
    },
    // Leaps there, and leaps again if a finger came in between.
    async getTo(place, o) {
      for (let n = 0; ; n++) {
        await w.gap.wait(1);
        if (n > 3) oskar.set(place()); // no gap is long enough for a leap
        else await oskar.leap(place(), n > 1 ? { ...o, ms: 90 } : o);
        const p = place();
        if (!w.drawing && Math.hypot(p.x - oskar.x, p.y - oskar.y) < 6) return;
      }
    },
    // On tiptoe, tip, tip, tip: he moves only while a foot is in the air.
    sneak(to, ms, { flip = oskar.flip, steps } = {}) {
      halt();
      return new Promise(done => { walk = { from: { x: oskar.x, y: oskar.y }, to, t: 0, ms, n: steps || clamp(Math.round(ms / 230), 2, 7), step: -1, done }; oskar.flip = flip; });
    },
    get busy() { return !!(leap || walk); },

    // Feet for which the tip of the beak touches x, y, with the bend that takes.
    // clear: a box he keeps his feet out of; then only the beak reaches in, as far as it can.
    reach(target, { side, y: stand, bend = 58, by = 12, head = 0, clear } = {}) {
      const s = oskar.scale;
      const at = b => tipOf({ bend: b, by, head });
      if (clear) {
        const { x0, x1, y0 } = clear, BESIDE = 112, ABOVE = 46;
        let best = null;
        for (let b = -10; b <= 95; b += 5) for (const f of [1, -1]) {
          const tip = at(b), dx = tip.x * s * f, dy = tip.y * s, low = w.L().field[3];
          for (const p of [
            { x: target.x - dx, y: Math.min(y0 - ABOVE, target.y - dy) },
            { x: f > 0 ? Math.min(x0 - BESIDE, target.x - dx) : Math.max(x1 + BESIDE, target.x - dx), y: clamp(target.y - dy, w.floor(), low) },
          ]) {
            if (p.x < 75 || p.x > kit.stage.w - 75 || p.y < w.floor() || p.y > low) continue;
            // The nearest to the eyes; of equals the one that bends as usual, and from the left.
            const far = Math.hypot(p.x + dx - target.x, p.y + dy - target.y) + Math.abs(b - bend) * 0.4 + (f < 0 ? 6 : 0);
            if (!best || far < best.far) best = { ...p, flip: f, bend: b, by, far };
          }
        }
        if (best) return best;
      }
      let feet = target.y - at(bend).y * s;
      const y = stand ?? clamp(feet, w.floor(), w.L().field[3]);
      let b = bend;
      if (Math.abs(y - feet) > 1) {
        const want = (target.y - y) / s;
        let best = Infinity;
        for (let q = -20; q <= 84; q += 2) { const e = Math.abs(at(q).y - want); if (e < best) { best = e; b = q; } }
      }
      const dx = at(b).x * s;
      const room = kit.stage.w;
      let flip = side || (target.x - dx > 70 ? 1 : -1);
      if (!side && target.x > room * 0.62 && target.x + dx < room - 70) flip = -1;
      return { x: clamp(target.x - flip * dx, 75, room - 75), y, flip, bend: b, by };
    },
    tip() {
      const p = tipOf(now);
      return { x: oskar.x + p.x * oskar.scale * oskar.flip, y: oskar.y + p.y * oskar.scale };
    },
    // Is this point on him?
    under(p, r) {
      if (now.rot > 200) return Math.abs(p.x - oskar.x) < 190 + r * 0.5 && p.y > oskar.y - 170 - r * 0.5 && p.y < oskar.y + r * 0.6;
      const top = oskar.y - (goal.by > 20 ? 190 : 330);
      const cy = clamp(p.y, top + 40, oskar.y);
      return Math.hypot(p.x - oskar.x, p.y - cy) < r;
    },
    // Caught! Tall, on his head, felled like a tree; and then he only bounces.
    statue(n, place, flip) {
      oskar.caught = true;
      tired = 0;
      shake = 0;
      blink = null;
      squash = 0.16;
      squashV = -3;
      const most = () => { for (const k of KEYS) if (k !== 'rot') now[k] = lerp(now[k], goal[k], 0.55); };
      if (oskar.ride) { oskar.pose('rideStatue', 45); return most(); }
      if (n >= 3) { // stiff as a plank, he only bounces from now on
        oskar.pose('felled', 45);
        Object.assign(now, POSES.felled);
        fall = { down: true };
        oskar.leap(place || { x: oskar.x, y: oskar.y }, { ms: 260, h: 70, flip: flip ?? oskar.flip }).then(() => { if (fall) { squashV = 6; kit.sfx('thud', { pitch: 1.1, vol: 0.5 }); } });
        kit.sfx('boing', { pitch: 0.7, vol: 0.6 });
        return;
      }
      if (place) oskar.leap(place, { flip: flip ?? oskar.flip });
      if (n >= 2) {
        oskar.pose('onHead', 50);
        if (now.rot < 0) now.rot += 360;
        now.rot = Math.max(now.rot, 150);
        goal = { ...POSES.felled, rot: 180, ox: 0, oy: -262 };
        oskar.poseName = 'felled';
        fall = { t: 0 };
        kit.synth(({ ctx, out, t }) => {
          const o = ctx.createOscillator(), v = ctx.createGain();
          o.type = 'triangle';
          o.frequency.setValueAtTime(760, t + 0.15);
          o.frequency.exponentialRampToValueAtTime(190, t + 0.85);
          v.gain.setValueAtTime(0.0001, t);
          v.gain.linearRampToValueAtTime(0.16, t + 0.25);
          v.gain.linearRampToValueAtTime(0.0001, t + 0.9);
          o.connect(v).connect(out);
          o.start(t);
          o.stop(t + 1);
        });
      } else {
        oskar.pose(n === 1 ? 'onHead' : 'statue', 45);
        if (n === 1 && now.rot < 90) now.rot = 110;
      }
      // Most of the way in the very first frame.
      most();
    },
    freed() {
      oskar.caught = false;
      fall = null;
      tired = 0;
      if (oskar.ride) oskar.pose(oskar.perch, 200);
    },

    tick(dt) {
      if (leap) {
        leap.t += dt;
        const k = Math.min(1, leap.t / leap.ms);
        oskar.x = lerp(leap.from.x, leap.to.x, k);
        oskar.y = lerp(leap.from.y, leap.to.y, k);
        oskar.up = Math.sin(k * Math.PI) * leap.h;
        if (k === 1) { const { done } = leap; leap = null; oskar.up = 0; done(); }
      }
      let stepUp = 0, odd = 0;
      if (walk) {
        walk.t += dt;
        const k = Math.min(1, walk.t / walk.ms), s = Math.min(walk.n - 1, Math.floor(k * walk.n)), inside = k * walk.n - s;
        if (s !== walk.step) {
          walk.step = s;
          kit.note(TIPTOE[s % TIPTOE.length], { type: 'pluck', ms: 110, vol: 0.32 });
        }
        const q = (s + clamp(inside * 1.7, 0, 1)) / walk.n;
        oskar.x = lerp(walk.from.x, walk.to.x, q);
        oskar.y = lerp(walk.from.y, walk.to.y, q);
        stepUp = Math.sin(clamp(inside * 1.7, 0, 1) * Math.PI);
        odd = s % 2;
        if (k === 1) { const { done } = walk; walk = null; done(); }
      }
      if (fall && !fall.down) {
        fall.t += dt;
        const k = clamp((fall.t - 130) / 640, 0, 1) ** 2.4;
        goal.rot = now.rot = fall.t < 130 ? now.rot : 180 + 90 * k;
        goal.ox = now.ox = POSES.felled.ox * k;
        goal.oy = now.oy = lerp(-262, POSES.felled.oy, k);
        if (k === 1) {
          fall.down = true;
          squash = 0;
          squashV = 7;
          kit.sfx('thud', { pitch: 0.8 });
          kit.puff(oskar.x - 60, oskar.y, { color: kit.color.sand.light, n: 6 });
        }
      }
      if (oskar.ride) Object.assign(oskar, oskar.ride());
      const low = !!oskar.ride || kit.stage.portrait;
      if (hanging !== low) { // a tail hangs down behind him while he sits, clear of the big bird's face, and on a narrow beach
        hanging = low;
        rig.slots.tail.setAttribute('transform', low ? 'rotate(-80 -66 -112) translate(-66 -112) scale(.8) translate(66 112)' : '');
      }
      const c = 1 - Math.exp(-dt / tau);
      for (const k of KEYS) now[k] += (goal[k] - now[k]) * c;
      for (let left = dt; left > 0; left -= 8) {
        const h = Math.min(left, 8) / 1000;
        squashV += (-squash * 600 - squashV * 15) * h;
        squash += squashV * h;
      }
      const t = kit.now();
      tired = oskar.caught && w.drawing ? tired + dt : 0;
      let wob = shake ? Math.sin(t / 19) * 1.7 * shake : 0;
      // A statue that has to stand for long wobbles more and more.
      if (tired > 900) wob += Math.sin(t / 60) * Math.min(5, (tired - 900) / 900);
      if (oskar.poseName === 'stand' || oskar.poseName === 'bliss') wob += Math.sin(t / 420) * 1.2;
      const p = { ...now, bend: now.bend + wob, by: now.by - (stepUp ? 3 * stepUp : 0) + (oskar.caught ? 0 : Math.sin(t / 380) * 1.4) };
      if (stepUp) {
        if (odd) { p.afy -= 30 * stepUp; p.aky -= 16 * stepUp; p.afx += 14 * stepUp; }
        else { p.bfy -= 30 * stepUp; p.bky -= 16 * stepUp; p.bfx += 14 * stepUp; }
      }
      if (blink) { blink.t += dt; const k = blink.t / blink.ms; p.lid *= Math.abs(Math.cos(clamp(k, 0, 1) * Math.PI)) * 0.95 + 0.05; if (k >= 1) blink = null; }
      const eyeAt = { x: oskar.x + 60 * oskar.flip, y: oskar.y - (now.by > 14 ? 160 : 230) };
      const target = w.drawing && w.finger ? w.finger : gaze?.();
      let want = [0.1 * oskar.flip, 0.45];
      if (target) { const d = Math.hypot(target.x - eyeAt.x, target.y - eyeAt.y) || 1; want = [(target.x - eyeAt.x) / d, (target.y - eyeAt.y) / d]; }
      const lk = 1 - Math.exp(-dt / 40);
      look = [lerp(look[0], want[0], lk), lerp(look[1], want[1], lk)];
      rig.show(p, [look[0] * oskar.flip, look[1]]);
      const s = oskar.scale, sq = clamp(squash, -0.25, 0.25);
      g.setAttribute('transform', `translate(${r1(oskar.x)} ${r1(oskar.y - (oskar.up || 0))}) scale(${(s * oskar.flip * (1 - sq)).toFixed(3)} ${(s * (1 + sq)).toFixed(3)}) translate(${r1(p.ox)} ${r1(p.oy)}) rotate(${r1(p.rot)})`);
      const lying = clamp((p.rot - 180) / 90, 0, 1);
      ground.setAttribute('transform', `translate(${r1(oskar.x)} ${r1(oskar.y)}) scale(${(1 - clamp((oskar.up || 0) / 260, 0, 0.5)).toFixed(3)})`);
      ground.setAttribute('rx', r1((56 + lying * 100) * s));
      ground.setAttribute('ry', r1(9 * s));
      ground.setAttribute('display', oskar.ride ? 'none' : 'inline');
    },
  };
  return oskar;
}
