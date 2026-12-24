// Round 1: three sleepers. Any pull wakes one, and any height is right.
import { clamp } from './shapes.js';

const DEMO = [3, 1, 4]; // where the hint hand pulls them: a valley, so the first tune has a shape
const REST_MS = 300, PATIENCE = 4000;

export async function wakeTheChoir(world) {
  const { kit, choir, egg } = world;
  const { llamas } = choir;
  let lastWake = 0;
  const sleeper = () => llamas.find(l => l.asleep);

  llamas.forEach(l => { l.asleep = true; l.slump = 1; });
  egg.pose = 'tap';
  kit.after(1200, () => { if (llamas[0].asleep && !llamas[0].held) yawn(llamas[0]); });
  const stopSnoring = kit.every(3100, () => {
    const l = kit.pick(llamas);
    if (l.asleep && !l.held && !l.act) kit.sfx('snore', { vol: 0.35, pitch: kit.rand(0.9, 1.4) });
  });
  const stopBegging = kit.every(6500, () => { const l = sleeper(); if (l && !choir.held) yawn(l); });

  function yawn(l) {
    kit.sfx('hum', { pitch: 1.1, vol: 0.7 });
    l.yawn(2);
  }
  function wake(l) {
    l.asleep = false;
    l.flap = 420;
    l.head.pop();
    kit.sfx('bubble');
    kit.sfx('giggle', { vol: 0.5, pitch: kit.rand(0.8, 1.2) });
    lastWake = world.t;
    egg.squash(8);
  }

  world.scene = {
    onPull: l => { if (l.asleep) wake(l); },
    // A tap is not enough: a snort, and one eye half open.
    snort(l) {
      kit.sfx('snore', { vol: 0.5, pitch: 1.7 });
      l.head.nod();
      l.body.squash();
      l.mood = { lid: 0.62 };
      kit.after(650, () => { l.mood = {}; });
    },
    onSneeze: () => true,
    move() {
      const l = sleeper();
      if (!l) return null;
      const i = llamas.indexOf(l);
      return { drag: [l.handle, l.target(DEMO[i])] };
    },
    step() {
      const next = sleeper();
      const p = choir.pulled || next;
      egg.lean = p ? clamp((p.head.x - egg.x) / 90, -3, 9) : 0;
    },
  };

  let restedAt = null;
  await new Promise(resolve => {
    const stop = kit.frame((dt, t) => {
      if (sleeper()) return;
      if (choir.held) restedAt = null;
      else restedAt ??= t;
      if ((restedAt !== null && t - restedAt > REST_MS) || t - lastWake > PATIENCE) {
        stop();
        resolve();
      }
    });
  });
  stopSnoring();
  stopBegging();
  egg.lean = 0;
}
