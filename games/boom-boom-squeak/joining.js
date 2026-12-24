// The noise wakes nobody. It only makes the neighbours sleepwalk too.
import { LINES } from './lines.js';
import { add, pose } from './pose.js';
import { TOP } from './art-things.js';

const DOORSTEP = -30;

// Between two rounds: a cheer, a door, somebody new at the end of the line.
export async function join(g, kind, slot, cheer) {
  const { kit, world, talk } = g;
  const at = g.clock();
  g.busy = true;
  kit.cheer(cheer);
  await at(100);
  world.openDoor(slot);
  await at(330);
  const arrived = comeOut(g, kind, slot);
  await at(850);
  talk.say(LINES.join[kind], { queue: true });
  await arrived;
  world.shutDoor(slot);
  sway(g);
  await at(1850);
  g.busy = false;
}

// The longer line finds its balance, and is still at it when the walk goes on.
function sway({ kit, walkers }) {
  walkers.forEach((w, i) => { w.extra = t => pose({ lean: Math.sin(t / 260 + i * 0.5) * 3 }); });
  kit.after(1200, () => walkers.forEach(w => { w.extra = null; }));
}

// Heavy steps, a gigantic shadow in the biggest door of the street... and then the mouse.
export async function mouseJoins(g, slot, cheer) {
  const { kit, world, talk, sound } = g;
  const at = g.clock();
  g.busy = true;
  kit.cheer(cheer);
  world.openDoor(slot, 480);
  const shadow = world.addShadow(slot);
  talk.say(LINES.who, { queue: true });
  for (let i = 1; i <= 3; i++) {
    await at(200 + i * 300);
    heavyStep(g, slot);
    shadow.to({ y: 250 - i * 83, scale: 0.72 + i * 0.12 }, 200, 'back');
  }
  await at(1420);
  shadow.to({ y: 40, scale: 0.12 }, 260, 'in').then(() => shadow.remove());
  await at(1580);
  comeOut(g, 'mouse', slot).then(() => world.shutDoor(slot));
  await at(1900);
  sound.mip();
  await at(2130);
  talk.say(LINES.mouse);
  g.busy = false;
}

// The house jumps, and the whole line trembles in its sleep.
function heavyStep({ kit, world, walkers }, slot) {
  kit.sfx('thud', { pitch: 0.7, vol: 1 });
  kit.sfx('drum', { pitch: 0.45, vol: 0.5 });
  walkers.forEach((w, j) => kit.after(j * 40, () => w.sprite.shake()));
  world.door(slot).sprite.nod();
}

// Ducked under the door frame, then up to full height with a first trick on its new step.
export async function comeOut(g, kind, slot, ms = 620) {
  const { kit, path, sound } = g;
  const w = g.addWalker(kind, slot);
  const { spec } = w;
  const duck = Math.min(1, 195 / spec.height);
  const ducked = k => pose({ sx: 0.04 * k, sy: spec.neck ? -0.08 * k : (duck - 1) * k, neck: spec.neck ? -spec.neck.len * 0.92 * k : 0, headY: spec.neck ? -26 * k : 0 });
  const step = path.get(slot)?.step;
  const top = () => -(step?.top ?? TOP.mat);
  const steps = 3;
  await w.act(ms, k => {
    const walk = Math.min(1, k / 0.72), up = Math.max(0, (k - 0.72) / 0.28);
    const y = DOORSTEP - 4 + 26 * walk;
    return {
      x: 150 * slot + 6 * Math.sin(k * 20), scale: 0.86 + 0.14 * k,
      y: up ? y + (top() - y) * up - 46 * Math.sin(Math.PI * up) : y - Math.abs(Math.sin(walk * Math.PI * steps)) * 10,
      pose: add(ducked(1 - up), pose({ lean: Math.sin(walk * Math.PI * steps) * 5, legF: 24 * Math.sin(walk * Math.PI * steps), legB: -24 * Math.sin(walk * Math.PI * steps) })),
    };
  });
  w.sprite.set({ scale: 1 });
  g.line.push(w);
  if (!step || step.kind === 'mat') return w;
  step.hit();
  w.play(step.kind);
  w.fling();
  sound.trick(step.kind, { who: kind, vol: 1.6 });
  await kit.wait(500);
  return w;
}
