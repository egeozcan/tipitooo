// The finale begins: POP, the sea goes down the hole, the tub becomes the plug, silence... and a rattle.
import { LINES } from './lines.js';
import { color as c } from './paper.js';
import { TAU, clamp, fade } from './rig.js';
import { lerp } from './layout.js';
import { Show } from './show.js';

const RINGS = 6, WHIRL_MS = 3200, TURNS = 5;
const WHEEE = ['C5', 'D5', 'E5', 'G5', 'A5'];

export async function drain(g) {
  const show = new Show(g);
  pop(g, show);
  await whirlpool(g, show);
  await silence(g, show);
  await rattle(g, show);
  return show;
}

function pop(g, show) {
  const { kit, bus, moon, sea, chain } = g;
  g.sounds.bigPop();
  const at = { x: g.L.pitX, y: g.L.floor };
  chain.hide();
  g.drained = true;
  moon.free = true;
  show.flight = { angle: 90, out: 40 };
  g.beat = { busy: true, ...g.beat, tick: null, plugFree: false, limits: null, next: null, advice: null, rumble: null, flow: null, nearer: null };
  kit.sparkle(at.x, at.y, { n: 12, color: c.stone.light });
  g.spray.burst(at.x, at.y, 16, { up: 760, spread: 330, floor: g.L.floor });
  bus.scripted = true;
  sea.scripted = true;
  sea.v = 0;
  bus.fright = false;
  bus.lean = 0;
  bus.cheering = true;
  bus.stowed = true;
  bus.rot.kick(-90);
  bus.capFlies();
  bus.mood('wide', 'laugh', 1400);
  bus.gaze = () => moon.center();
  g.guests.forEach(guest => { guest.tilt = 0; guest.stance('up'); guest.feel('happy'); });
  moon.mood('open', 'oh', 700);
  show.glide('whirl', 520, 'back');
  show.drawMoon(0);
  kit.tween(900, k => { show.pan = k; }, 'inOut');
  kit.tween(700, k => { show.flight = { angle: 90 + 540 * k, out: 70 * Math.sin(Math.PI * Math.min(1, k * 1.02)) }; }, 'inOut').then(() => {
    show.flight = null;
    show.plop();
    g.voice.chat(LINES.hat);
  });
}

// --- whirlpool ---
function funnel(el) {
  el.innerHTML = Array.from({ length: RINGS }, (_, i) => `<g><ellipse fill="${[c.lagoon.light, '#56CBD6', '#3FB2CF', '#3396C8', '#2B7ABF', c.ocean.shade][i]}"/><ellipse class="foam-ring" fill="none" stroke="#fff" stroke-width="${7 - i * 0.7}" stroke-linecap="round" stroke-dasharray="${46 - i * 5} ${30 - i * 2}" opacity=".85"/></g>`).join('');
  return [...el.children].map(node => ({ node, all: [...node.children] }));
}
async function whirlpool(g, show) {
  const { kit, bus, sea } = g, el = g.child('whirl'), rings = funnel(el), back = g.child('whirl'), front = g.child('floaters');
  const swimmers = [...g.floaters, ...g.sinkers].map((thing, i, all) => ({ thing, a: (i / all.length) * TAU, far: 0.5 + ((i * 0.37) % 0.5), x0: thing.x, y0: thing.y, dizzy: kit.rand(-1, 1) }));
  swimmers.forEach(s => { s.thing.carried = true; });
  const s = { ms: 0, angle: Math.PI, push: 0, turn: 0, glugAt: 0, x0: bus.x, y0: bus.y };
  const spinIt = (p, d) => { s.push = Math.min(9, s.push + Math.hypot(d.x, d.y) * 0.012); };
  g.finger.use({ drag: spinIt });
  let settle = null;
  const over = new Promise(resolve => { settle = resolve; });
  Object.assign(g.beat, {
    touch: () => { bus.ring(1); s.push = Math.min(9, s.push + 1.5); return false; },
    flow: () => 500 + 400 * clamp(s.ms / 3900, 0, 1),
    rumble: () => 0.16,
    next: () => (s.ms > 900 && s.ms < 3000 ? { path: circle(g.L) } : null),
    tick: dt => {
      s.ms += dt * 1000;
      show.drawCamera();
      show.drawMoon(dt);
      const { L } = g, fill = clamp((s.ms - 250) / 700, 0, 1), k = clamp((s.ms - 700) / WHIRL_MS, 0, 1);
      sea.y = fill < 1 ? lerp(L.deep + 40, L.whirl.sea, 1 - (1 - fill) ** 2) : lerp(L.whirl.sea, L.floor + 16, k ** 2.2);
      const R = L.whirl.R * (1 - 0.72 * k ** 2);
      sea.hole = { x: L.pitX, width: R * 0.62, depth: 70 * fill * (1 - k * 0.6) };
      sea.gap = s.ms > 700 && k < 0.95 ? { x: L.pitX, r: R + 24 } : null;
      drawFunnel(L, rings, sea.y, R, clamp((s.ms - 500) / 500, 0, 1) * (1 - clamp((k - 0.93) / 0.07, 0, 1)), s.ms);
      s.push *= Math.exp(-dt * 1.6);
      s.angle += dt * ((TURNS * TAU * 1000) / WHIRL_MS) * (0.45 + 1.1 * k) * (k > 0 && k < 1 ? 1 : 0) + dt * s.push * (k < 1 ? 1 : 0);
      ride(L, k, fill);
      swimmers.forEach(w => swim(L, w, k, fill, dt));
      sounds(k);
      if (s.ms > 700 + WHIRL_MS) settle();
    },
  });
  function ride(L, k, fill) {
    const rad = lerp(260, 30, k ** 1.3) * (L.whirl.R / 420), sin = Math.sin(s.angle), join = clamp((s.ms - 300) / 500, 0, 1), ease = join * join * (3 - 2 * join);
    const front = (sin + 1) / 2, y = sea.y + sin * rad * 0.26 + 40 * k + (sea.hole?.depth || 0) * (1 - rad / (R(L) + 1)) * 0.7;
    const size = lerp(0.5, 0.8, front) * (L.portrait ? 0.85 : 1), done = clamp((k - 0.86) / 0.14, 0, 1);
    bus.x = lerp(s.x0, L.pitX + Math.cos(s.angle) * rad * (1 - done), ease);
    bus.y = lerp(lerp(s.y0, y, ease), onTheHole(L), done);
    bus.scale = lerp(lerp(L.s, size, ease), L.s, done);
    bus.lean = clamp(-Math.cos(s.angle) * 13 * ease, -13, 13) * (1 - done) - 8 * done;
    const turn = Math.floor((s.angle - Math.PI) / TAU);
    if (turn > s.turn && k < 1) { s.turn = turn; wheee(turn); }
  }
  const R = L => L.whirl.R;
  function wheee(turn) {
    g.guests.forEach((guest, i) => { kit.note(WHEEE[Math.min(turn - 1, 4)], { type: 'flute', ms: 260, vol: 0.3, delay: i * 70 }); guest.hop(0.5); });
    kit.sfx('slide', { pitch: 0.7 + turn * 0.12, vol: 0.5 });
  }
  function swim(L, w, k, fill, dt) {
    const { thing } = w, rad = lerp(L.whirl.R * 0.86 * w.far, 8, k ** 1.1);
    w.a += dt * (2.2 + 9 * k + s.push * 0.6) * (0.8 + w.far * 0.4);
    const sin = Math.sin(w.a), y = sea.y + sin * rad * 0.26 + 26 * k;
    thing.x = lerp(w.x0, L.pitX + Math.cos(w.a) * rad, fill);
    thing.y = lerp(w.y0, y, fill);
    thing.size = lerp(1, lerp(0.55, 0.8, (sin + 1) / 2), fill) * (1 - clamp((k - 0.8) / 0.16, 0, 1));
    thing.spin = (thing.spin || 0) + dt * w.dizzy * 260 * k;
    const behind = thing.y < bus.y + 10; // whoever is further back passes behind the tub
    if (fill > 0.5 && behind !== w.behind) { w.behind = behind; (behind ? back : front).append(thing.el); }
    thing.draw();
  }
  function sounds(k) {
    if (s.ms < s.glugAt || k >= 1) return;
    s.glugAt = s.ms + 1000 / lerp(6, 16, k);
    g.sounds.glug(kit.rand(0.35, 0.6) + k * 0.4, 0.5);
  }
  await over;
  for (const node of [el, back, front]) node.remove();
  swimmers.forEach(({ thing }) => { thing.gone = true; });
}
// Stirring helps: a big lazy turn round the hole.
const circle = L => Array.from({ length: 13 }, (_, i) => {
  const a = Math.PI + (i / 12) * TAU, r = L.whirl.R * 0.6;
  return { x: L.whirl.x + Math.cos(a) * r, y: L.whirl.sea + 40 + Math.sin(a) * r * 0.35 };
});
const onTheHole = L => L.floor - 44 * L.s;
function drawFunnel(L, rings, surface, R, alpha, ms) {
  rings.forEach(({ node, all: [body, foam] }, i) => {
    const k = i / (RINGS - 1), rx = R * (1 - k) ** 1.5 + 34, ry = 0.2 * rx + 6, y = lerp(surface + 8, L.floor + 14, k);
    for (const el of [body, foam]) { el.setAttribute('cx', L.pitX + Math.sin(ms * 0.004 + i) * 6 * k); el.setAttribute('cy', y); el.setAttribute('rx', rx); el.setAttribute('ry', ry); }
    foam.setAttribute('stroke-dashoffset', -ms * (0.25 + 0.22 * i));
    fade(node, alpha * (i ? 1 : 0.85));
  });
}

// --- the tub is the plug now ---
async function silence(g, show) {
  const { kit, bus, sea, moon } = g;
  const steady = dt => {
    show.drawCamera();
    show.drawMoon(dt);
    show.tubAt(g.L.whirl.x, onTheHole(g.L), g.L.s);
  };
  sea.hole = sea.gap = null;
  sea.y = g.L.deep + 200;
  sea.h.fill(0);
  sea.u.fill(0);
  g.quiet = true;
  g.sounds.hush();
  bus.lean = -8;
  bus.squash.kick(-3);
  bus.cheering = false;
  bus.gaze = null;
  bus.mood('dizzy', 'oh', 1000);
  moon.mood('open', 'oh', 0);
  moon.lookAt({ x: moon.x, y: moon.y + 300 });
  g.guests.forEach(guest => { guest.stance('rest'); guest.feel('oh'); });
  kit.sfx('bubble', { pitch: 0.3 });
  kit.sfx('thud', { vol: 0.5, pitch: 0.8 });
  g.finger.use(null);
  Object.assign(g.beat, {
    flow: () => 0, rumble: () => 0, tick: steady,
    // One tiny drip, and a ripple in the wet sand.
    touch: pt => { kit.sfx('bubble', { pitch: 2, vol: 0.12 }); kit.ring(pt.x, pt.y, { color: '#C9BFE8' }); return true; },
  });
  await kit.wait(600);
  g.spray.burst(g.L.pitX + 118 * g.L.s, g.L.floor - 90 * g.L.s, 1, { up: 0, spread: 2, size: 0.7, floor: g.L.floor });
  kit.sfx('bubble', { pitch: 1.8, vol: 0.18 });
  await kit.wait(190);
  bus.ring(1);
  await kit.wait(230);
  g.sounds.glug(0.32, 0.5);
}

// --- something is coming ---
async function rattle(g, show) {
  const { kit, bus, moon } = g, s = { ms: 0, up: 0, strain: 0, glugAt: 0, pulled: false };
  g.quiet = false;
  bus.gaze = () => ({ x: bus.x, y: bus.y + 200 });
  g.guests.forEach(guest => guest.stance('lean'));
  moon.mood('open', 'tight', 6000);
  g.finger.use({
    drag: (p, d) => { if (d.y < 0) { s.up -= d.y; s.strain = Math.min(20, s.strain - d.y * 0.5); if (s.up >= 30) s.pulled = true; } },
    release: () => { s.strain = 0; },
  });
  await new Promise(resolve => {
    Object.assign(g.beat, {
      touch: () => false,
      advice: () => LINES.rattle,
      next: () => upFromTheTub(g),
      nearer: () => s.pulled,
      rumble: () => 0.08 + 0.12 * clamp(s.ms / 1000, 0, 1),
      tick: dt => {
        s.ms += dt * 1000;
        const k = clamp(s.ms / 1000, 0, 1);
        show.drawCamera();
        show.drawMoon(dt);
        s.shown = (s.shown || 0) + (s.strain - (s.shown || 0)) * Math.min(1, dt * 16);
        show.tubAt(g.L.whirl.x + Math.sin(g.now * 0.07) * 2.5 * k, onTheHole(g.L) - s.shown, g.L.s);
        bus.rot.x = -8 * (1 - k) + Math.sin(g.now * 0.055) * lerp(1, 5, k);
        if (s.ms > s.glugAt) { s.glugAt = s.ms + 1000 / lerp(4, 14, k); g.sounds.glug(lerp(0.3, 1.2, k) * kit.rand(0.9, 1.1), 0.6); }
        if (s.ms > 5000 || (s.pulled && s.ms >= 1000)) resolve();
      },
    });
  });
  bus.lean = 0;
}
export const upFromTheTub = g => {
  const p = { x: g.bus.x + g.cam.x, y: g.bus.y + g.cam.y };
  return { path: [p, { x: p.x, y: p.y - 420 }] };
};
