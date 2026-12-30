// SHLOOOP is over and somebody hangs on a string of mud. The string wears thin; until it snaps, this is a toy.
import { clamp, lerp, steps } from './layout.js';

const LIFE = 2.5;                 // seconds the string lasts if nobody plays
const PLAYING = 0.3;              // while a hand plays with it, it wears at this speed
const ACTIVE = 500;               // ms a movement counts as playing
const LYING = 0.6;                // seconds untouched in the mud, and he is stuck again
const DUNK = 40;                  // units down that a hand must go to put him back in the mud
const REACH = 62;                 // ms, how closely a held guest follows the finger

// How each of them moves when left alone.
const STYLE = {
  stork: { pull: 7, drag: 1.6, gravity: 0, swing: t => [Math.sin(t * 2.5) * 0.62, -0.1 + 0.28 * Math.sin(t * 5 + 1)] },
  hare: { pull: 3, drag: 0.5, gravity: 2000, bounce: 1.25, swing: t => [Math.sin(t * 1.7) * 0.4, 0] },
  ped: { pull: 60, drag: 9, gravity: 0, swing: t => [Math.sign(Math.sin(t * 5.6)) * 0.55, -0.15 + 0.2 * Math.sin(t * 11)] },
  bear: { pull: 3, drag: 3, gravity: 560, swing: () => [0, 0] },
};

// Resolves with 'again' or 'snap'. scripted: at the end of the string he drops back in by himself.
// tired: being let go in the mud doesn't make him stuck again, he bounces off instead.
// invite: a child who has never dunked anybody is shown how, by a guest who bounces in the mud and by the hint hand.
export function swingOn(world, guest, { scripted = false, invite = false, tired = false } = {}) {
  const { kit, mud, sounds, hand, drops } = world;
  const inviting = () => invite && !world.dunked;
  const style = STYLE[inviting() ? 'hare' : guest.who];
  return new Promise(resolve => {
    let life = LIFE, vx = 0, vy = guest.who === 'ped' ? -250 : -640, t = 0, touched = false, playedAt = -1e9, inMud = false, lying = 0, wet = 0, mark = null, sinking = false, from = null, grip = 0;
    const { L } = world;
    const pos = { x: guest.x, y: guest.y };
    const mid = { x: L.cx, y: L.S, vx: 0, vy: 0 };
    let last = { x: pos.x, y: pos.y };
    mud.kiss = 0;

    // What he wears must stay in the picture too: he never gets higher than this, however far the finger goes.
    const ceiling = () => world.L.view.y + 6 + guest.tall() * guest.size(world.L);
    const room = () => {
      const r = world.L.rooms[guest.who] || world.L.room;
      return { ...r, y0: Math.max(r.y0, ceiling() + 20) };
    };
    // Beyond its room the string gives like rubber.
    const rubber = pt => {
      const r = room();
      const soft = (v, a, b) => (v < a ? a + (v - a) * 0.25 : v > b ? b + (v - b) * 0.25 : v);
      return { x: soft(pt.x, r.x0, r.x1), y: Math.max(ceiling(), soft(pt.y, r.y0, r.y1)) };
    };

    // He flies to a finger above him. One that lies lower, where the pulling was, carries him from where he hangs:
    // so whoever goes on pulling up lifts him higher, and only a hand that really goes down dunks him.
    const aim = () => rubber({ x: hand.pt.x, y: hand.pt.y + grip });

    const mode = {
      down(pt) {
        touched = true;
        playedAt = kit.now();
        mark = from = pt;
        grip = Math.min(0, pos.y - pt.y);
        sinking = false;
      },
      move(pt) { if (mark && Math.hypot(pt.x - mark.x, pt.y - mark.y) > 20) { mark = pt; playedAt = kit.now(); } },
      up() {
        // A quick tap is a tug towards the finger.
        const tap = Math.hypot(hand.pt.x - from.x, hand.pt.y - from.y) < 20;
        const to = tap ? rubber(hand.pt) : aim(), dx = to.x - pos.x, dy = to.y - pos.y, d = Math.hypot(dx, dy) || 1;
        if (d > 40) { const v = clamp(d * 5, 300, 1100); vx = (dx / d) * v; vy = (dy / d) * v; }
        vx = clamp(vx, -1100, 1100);
        vy = clamp(vy, -1100, 1100);
        if (inMud && vy > -160 && hand.pt.y > from.y + DUNK) { lying = 0; sinking = true; }
      },
      turned() { const r = room(); pos.x = world.L.cx; pos.y = (r.y0 + r.y1) / 2; mid.x = pos.x; mid.y = pos.y + 100; tick(0, kit.now()); },
      tick,
      next() {
        if (mode.over || hand.held) return null;
        if (inviting()) {
          // down into the mud and out again
          const r = room(), y = (r.y0 + r.y1) / 2, deep = r.y1 - r.y0 + 40;
          return { path: [...Array(17)].map((_, i) => ({ x: world.L.cx, y: y + deep * Math.sin((Math.PI * i) / 16) })) };
        }
        if (touched) return null;
        const w = guest.who === 'bear' ? 60 : world.L.p ? 120 : 200, y = clamp(pos.y, room().y0, room().y1);
        const n = 8;
        return { path: [...Array(n + 1)].map((_, i) => ({ x: world.L.cx - (w * i) / n, y: y + 60 * Math.sin((Math.PI * i) / n) })) };
      },
    };

    function tick(dt, now) {
      if (mode.over) return;
      const { L } = world, r = room(), k = (guest.k = guest.size(L));
      t += dt;
      const playing = now - playedAt < ACTIVE || kit.hinting;
      life -= dt * (playing ? PLAYING : 1);

      if (hand.held) {
        const to = aim(), q = 1 - Math.exp((-dt * 1000) / REACH);
        const nx = lerp(pos.x, to.x, q), ny = lerp(pos.y, to.y, q);
        vx = (nx - pos.x) / dt;
        vy = (ny - pos.y) / dt;
        pos.x = nx;
        pos.y = ny;
        lying = 0;
      } else if (sinking) {
        pos.x = lerp(L.cx, pos.x, Math.exp(-dt * 7));
        pos.y = lerp(L.s0 - guest.LEG * k, pos.y, Math.exp(-dt * 9));
        vx = vy = 0;
        lying += dt;
        if (lying >= LYING) {
          if (!tired) { end('again'); return; }
          sinking = false;
          vy = -1100;
          life = Math.min(life, 0.3);
          sounds.shlup();
        }
      } else {
        const [sx, sy] = style.swing(t), n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n;
        const gx = L.cx + sx * (r.x1 - r.x0) * 0.5, gy = lerp(r.y0, r.y1, 0.4 + sy);
        for (let i = 0; i < n; i++) {
          vx += ((gx - pos.x) * style.pull - vx * style.drag) * h;
          vy += ((style.gravity ? 0 : (gy - pos.y) * style.pull) + style.gravity - vy * style.drag) * h;
          pos.x += vx * h;
          pos.y += vy * h;
          const c = rubber(pos);
          pos.x = lerp(pos.x, c.x, Math.min(1, h * 20));
          if (pos.y < r.y0) { pos.y = lerp(pos.y, r.y0, Math.min(1, h * 14)); vy = Math.max(vy, vy * 0.9); }
        }
      }

      // soles, dangling behind the body
      const dangle = clamp(-vx * 0.045, -34, 34);
      guest.x = pos.x;
      guest.y = pos.y;
      guest.rot = lerp(clamp(vx * 0.022, -24, 24), guest.rot, Math.exp(-dt * 14));
      const a = ((guest.rot * 0.7 + dangle * 0.8) * Math.PI) / 180, len = guest.LEG * k * (guest.who === 'ped' ? 1 : 0.97);
      guest.trail?.(dt, vx);
      guest.feet.x = pos.x - Math.sin(a) * len + (guest.bend ? guest.bend[2] * k * 1.3 : 0);
      guest.feet.y = pos.y + Math.cos(a) * len + clamp(-vy * 0.03, -8, 30);
      guest.feet.rot = lerp(guest.rot * 0.7 + dangle * 0.8, guest.feet.rot, Math.exp(-dt * 18));
      guest.mood = hand.held || Math.hypot(vx, vy) > 500 ? 'strain' : 'happy';
      guest.ears = lerp(clamp(0.6 + vy * 0.0008, 0.05, 1.1), guest.ears, Math.exp(-dt * 10));
      guest.wave = lerp(guest.who === 'stork' ? 0.4 + Math.sin(now / 90) * (hand.held ? 0.9 : 0.35) : 0.9, guest.wave, Math.exp(-dt * 10));
      guest.squash *= Math.exp(-dt * 6);
      guest.kick = 0.6;

      wetness(dt);
      if (mode.over) return;

      // the string
      const from = { x: L.cx, y: L.S + 20 }, to = guest.feet;
      const span = Math.hypot(to.x - from.x, to.y - from.y);
      const goal = { x: (from.x + to.x) / 2 - vx * 0.05, y: (from.y + to.y) / 2 + 70 + Math.max(0, 120 - span * 0.3) };
      steps(dt, h => {
        mid.vx += ((goal.x - mid.x) * 180 - mid.vx * 9) * h;
        mid.vy += ((goal.y - mid.y) * 180 - mid.vy * 9) * h;
        mid.x += mid.vx * h;
        mid.y += mid.vy * h;
      });
      const left = clamp(life / LIFE);
      mud.string(to, mid, left, Math.min(34, guest.boots.w * k * 0.5));
      const speed = Math.hypot(pos.x - last.x, pos.y - last.y) / Math.max(dt, 0.001);
      last = { x: pos.x, y: pos.y };
      if (hand.held && !inMud) sounds.sing(clamp(span / 600), speed, now);
      else sounds.singOff();

      mud.mood = 'up';
      mud.lookAt = { x: pos.x, y: pos.y - 60 * k };
      mud.kiss = lerp(0, 46, inMud ? 0 : clamp((span - 120) / 400));
      if (life <= 0 && !sinking) snap();
    }

    function wetness(dt) {
      const { L } = world, line = L.S + 6;
      const under = guest.feet.y > line && Math.abs(guest.feet.x - L.cx) < L.rx;
      wet = Math.max(0, wet - dt);
      if (under && !inMud) {
        inMud = true;
        if (hand.held) world.dunked = true;
        const hard = clamp(vy / 700, 0.2, 1.4);
        if (!wet) {
          const size = guest.who === 'bear' ? 2 : guest.who === 'ped' ? 1.3 : 1;
          sounds.splat(size);
          drops.burst(guest.feet.x, L.S, { n: Math.round(6 + 6 * hard * size), speed: 380 + 220 * hard, spread: 1.4 });
          mud.jolt(1 + hard);
          guest.squash = 0.12 * hard;
          wet = 0.12;
        }
        if (!hand.held && !sinking && style.bounce) {
          vy = -clamp(Math.abs(vy) * style.bounce, 620, 1250);
          pos.y -= 4;
        }
      } else if (!under && inMud) {
        inMud = false;
        if (!wet) { sounds.shlup(); drops.burst(guest.feet.x, L.S, { n: 4, speed: 260 }); wet = 0.12; }
      }
      // whoever sinks by himself only bathes; being let go down here is what makes him stuck again
      const bottom = L.s0 - guest.LEG * guest.k + 14;
      if (!hand.held && pos.y > bottom) {
        pos.y = bottom;
        vy = Math.min(0, vy);
      }
    }

    function snap() {
      if (scripted) { drop(); return; }
      sounds.plip();
      mud.kiss = 0;
      mud.jolt(1.6);
      mud.bounceLily(1);
      mud.mood = 'shut';
      drops.burst(world.L.cx, world.L.S - 60, { n: 6, speed: 300 });
      kit.after(120, () => sounds.giggle(0.7));
      end('snap');
    }

    // The look at the child, a giggle, and in she drops.
    async function drop() {
      mode.over = true;
      sounds.singOff();
      sounds.voice(guest.who);
      const from = { x: pos.x, y: pos.y }, tilt = guest.rot;
      const up = Math.max(room().y0 - 10, from.y - 90);
      let splashed = false;
      guest.straighten?.();
      await kit.tween(760, k => {
        guest.k = guest.size(world.L);
        const L2 = world.L, bottom = L2.s0 - guest.LEG * guest.k;
        const rise = clamp(k / 0.4), fall = clamp((k - 0.4) / 0.6);
        guest.x = lerp(from.x, L2.cx, clamp(k / 0.7));
        guest.y = fall ? lerp(up, bottom, fall * fall) : lerp(from.y, up, 1 - (1 - rise) ** 2);
        guest.rot = tilt * (1 - clamp(k / 0.3));
        guest.feet = { x: guest.x, y: guest.y + guest.LEG * guest.k, rot: guest.rot };
        guest.mood = 'strain';
        mud.string(guest.feet, { x: guest.x, y: (L2.S + guest.feet.y) / 2 + 60 }, 0.4 * (1 - k), 20);
        if (guest.feet.y > L2.S && !splashed && fall) { splashed = true; splashIn(); }
      }, 'linear');
      mud.noPillar();
      resolve('again');
    }
    function splashIn() {
      sounds.splat(1.1);
      mud.noPillar();
      drops.burst(world.L.cx, world.L.S, { n: 14, speed: 560, spread: 1.5 });
      mud.jolt(2);
    }

    function end(how) {
      mode.over = true;
      sounds.singOff();
      mud.noPillar();
      mud.kiss = 0;
      resolve(how);
    }

    world.setMode(mode);
    if (inviting()) kit.after(700, () => { if (!mode.over && inviting() && !hand.held) kit.showHint(); });
  });
}
