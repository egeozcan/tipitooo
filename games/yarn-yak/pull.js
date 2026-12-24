// The toy: a pom-pom on a rubber band of wool. This file is only about how pulling feels;
// what the yarn catches on is decided by the round, which hears every movement of the finger.
import { pomSvg, fluffSvg } from './art.js';
import { makeStrand, crosses } from './yarn.js';
import { makeGrip } from './grip.js';
import { slices, unit } from './motion.js';
import { clamp, dist, lerp } from './shapes.js';
import { tick, twang } from './sounds.js';

const SNAP = 110; // stiffness of the rubber band
const CALM = 11;
const STEP = 90; // units of stretch per note of the scale

// Beckoning: the pom-pom reaches out as if somebody pulled it, strains for a moment and snaps back.
const REACH = 125;
const REACH_OUT = 480;
const STRAIN = 1050;

// from: where the live strand starts, given the pom-pom. rest: where the pom-pom hangs, and round what it swings.
export function makePull(world, { colour, from, rest, strands, onGrab, onFinger, onRelease }) {
  const { kit, slots, mup } = world;
  const first = rest();
  // Only the picture grows, so that the pom-pom can be grabbed from the first frame.
  const pom = kit.stage.add(`<g class="fluff">${pomSvg(kit, colour)}</g>`, { x: first.x, y: first.y, layer: 'front' });
  const fluff = pom.find('.fluff');
  kit.tween(380, k => fluff.setAttribute('transform', `scale(${Math.max(0, k).toFixed(3)})`), 'back');
  const live = makeStrand(kit, slots.yarn, { colour, playable: false, from: () => from(pom), to: () => pom });
  const speed = { x: 0, y: 0 };
  const pull = { pom, live, rest, held: false, finger: null, still: 0, removed: false };
  let grabbedAt = null;
  let touch = null; // where a finger came down on the pom-pom
  let beckon = null;
  let grip = null;
  let slide = 0;
  let notes = 0;
  let time = 0;

  function grab(p) {
    world.quiet();
    if (pull.held) letGo();
    pull.held = true;
    pull.finger = p;
    beckon = null;
    grabbedAt = { x: pom.x, y: pom.y };
    slide = 0;
    notes = stretchStep();
    pom.squash();
    kit.sfx('squeak', { vol: 0.25, pitch: 0.6 });
    onGrab?.();
  }

  const stretch = () => dist(from(pom), pom);
  const stretchStep = () => Math.floor(stretch() / STEP);

  // In the first moment the pom-pom slides under the finger and then stays there: one point decides.
  function follow() {
    const before = { x: pom.x, y: pom.y };
    pom.set({ x: lerp(grabbedAt.x, pull.finger.x, slide), y: lerp(grabbedAt.y, pull.finger.y, slide) });
    const now = stretchStep();
    if (now !== notes) tick(kit, now);
    notes = now;
    for (const s of strands) {
      if (!s.removed && !s.trembling() && crosses(before, pom, s.ends())) s.pluck(0.3);
    }
  }

  function moved(p) {
    if (pull.removed || !pull.held) return;
    pull.finger = p;
    follow();
    onFinger(p, 0);
  }

  function letGo() {
    pull.held = false;
    mup.letGo();
    if (!pull.removed) onRelease(pull.finger || pom);
  }

  // How far the beckoning pom-pom is from where it hangs, right now.
  function reaching(dt) {
    if (!beckon) return { x: 0, y: 0 };
    beckon.time += dt;
    if (beckon.time > STRAIN) {
      beckon = null;
      mup.letGo();
      mup.wobble(0.5);
      live.shake(22);
      twang(kit, 0, 0.14);
      return { x: 0, y: 0 };
    }
    mup.leanTo(pom);
    const k = 1 - (1 - clamp(beckon.time / REACH_OUT, 0, 1)) ** 2;
    return { x: beckon.x * k, y: beckon.y * k };
  }

  function hang(dt) {
    time += dt;
    const spot = rest();
    const out = reaching(dt);
    const sway = Math.sin(time / 520) * 6 * (Math.PI / 180);
    const dx = spot.x - spot.round.x, dy = spot.y - spot.round.y;
    const goal = { x: spot.round.x + dx * Math.cos(sway) - dy * Math.sin(sway) + out.x, y: spot.round.y + dx * Math.sin(sway) + dy * Math.cos(sway) + out.y };
    slices(dt, s => {
      speed.x += ((goal.x - pom.x) * SNAP - speed.x * CALM) * s;
      speed.y += ((goal.y - pom.y) * SNAP - speed.y * CALM) * s;
      pom.x += speed.x * s;
      pom.y += speed.y * s;
    });
    pom.set({ x: pom.x, y: pom.y, rot: clamp(speed.x * 0.03, -40, 40) });
    pull.still = !beckon && Math.hypot(speed.x, speed.y) < 90 ? pull.still + dt : 0;
  }

  const stop = kit.frame(dt => {
    if (pull.held && !pom.dragging && !grip.holding()) letGo();
    if (pull.removed) return;
    if (pull.held) {
      slide = Math.min(1, slide + dt / 150);
      if (pull.finger) follow();
      speed.x = speed.y = 0;
      pull.still = 0;
      mup.leanTo(pom);
      onFinger(pull.finger || pom, dt);
    } else {
      hang(dt);
    }
    if (pull.removed) return;
    const far = stretch();
    live.width = lerp(16, 8, clamp(far / 700, 0, 1));
    live.sag = 40 * clamp((170 - far) / 40, 0, 1);
    live.shiver = far > 170 && (pull.held || beckon) ? 3 : 0;
  });

  kit.tap(pom, p => {
    grip.giveWay();
    touch = p;
  });
  kit.drag(pom, {
    keep: true,
    hit: 115,
    lift: 1.12,
    // The whole sky is one target, so that letting go stays silent and the rubber band does the rest.
    targets: () => [{ x: 0, y: 0, r: 1e9 }],
    onDrop: () => false,
    onGrab: () => grab(touch),
    onMove: moved,
  });
  grip = makeGrip(world, { onTug: grab, onMove: moved });

  return Object.assign(pull, {
    // Flies back through the open sky.
    snapHome() {
      live.shake(30);
      twang(kit, 0, 0.35);
      mup.wobble(1);
      mup.chinUp();
    },
    // Shows with its whole body where it wants to go, but leaves the last bit to the child.
    beckon(p) {
      if (pull.held || beckon) return;
      const from = rest();
      const d = unit(from, p);
      const reach = Math.min(REACH, dist(from, p) - 95);
      beckon = { x: d.x * reach, y: d.y * reach, time: 0 };
      pom.squash();
      tick(kit, 2);
    },
    beckoning: () => !!beckon,
    // From the first star on, only the pom-pom itself can be pulled.
    leaveMup: () => grip.letGo(),
    settle() {
      if (!pull.held) pom.set(rest());
    },
    burst() {
      if (pull.removed) return;
      pull.removed = true;
      pull.leaveMup();
      mup.letGo();
      stop();
      scatterFluff(world, colour, pom);
      live.remove();
      pom.remove();
    },
  });
}

function scatterFluff({ kit, slots }, colour, at) {
  kit.puff(at.x, at.y, { color: kit.color[colour].light, n: 8 });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + kit.rand(0, 0.5);
    const far = kit.rand(70, 170);
    const bit = kit.stage.add(fluffSvg(kit, colour, kit.rand(8, 15)), { parent: slots.trail, x: at.x, y: at.y });
    bit.el.setAttribute('pointer-events', 'none');
    const from = { x: at.x, y: at.y };
    kit.tween(900, k => bit.set({ x: from.x + Math.cos(a) * far * k, y: from.y + Math.sin(a) * far * k + 90 * k * k, opacity: 1 - k ** 4 })).then(() => bit.remove());
  }
}
