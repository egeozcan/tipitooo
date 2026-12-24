// Mrs Slug squeezes in. Her suitcase stays on the step, giggling, until somebody taps it.
import { STEP, createDoorstep } from './doorstep.js';
import { LINES } from './lines.js';

const CROWD = 14;

export function createSlugArrival(g) {
  const { kit, view, house, rig, friends, talk, sounds } = g;
  const { sfx, wait, color } = kit;
  const step = createDoorstep(g);
  const arrival = {
    waiting: () => step.waiting,
    tapped: step.tapped,
    frame: step.frame,
    near: pt => kit.near(pt, step.suitcaseAt(), 140),
    touch: step.touchSuitcase,
    nextMove: () => (step.waiting ? { tap: step.suitcaseAt() } : null),
  };

  arrival.comeIn = async () => {
    await step.squeezeIn();
    upTheStairs();
    step.onSuitcase = step.tap;
    step.waitForTap(giggleFit);
  };
  // Outside she is gone; the same drawing climbs the stairs inside.
  function upTheStairs() {
    const inside = house.add('.hall', `<g>${friends.mrsSlug({ withCase: false })}</g>`);
    [0, 1, 2, 3, 4].forEach(i => kit.after(i * 130, () => sfx('tap', { pitch: 1 + i * 0.15, vol: 0.5 })));
    kit.tween(760, k => {
      const bob = Math.abs(Math.sin(k * Math.PI * 4)) * 8;
      inside.setAttribute('transform', `translate(${(4 + 62 * k).toFixed(1)} ${(-62 - 108 * Math.max(0, k - 0.15) - bob).toFixed(1)}) scale(-.5 .62)`);
    }, 'linear').then(() => inside.remove());
  }
  // A little fatter every time, and somebody looks out from under the lid.
  function giggleFit() {
    const { suitcase } = step;
    step.size = Math.min(1.8, step.size + 0.11);
    sfx('giggle', { pitch: 1.7 + kit.rand(0, 0.3), vol: 0.8 });
    suitcase.wiggle();
    kit.tween(620, k => {
      if (!step.waiting) return;
      const a = Math.sin(Math.PI * k);
      suitcase.find('.caseLid').setAttribute('transform', `translate(0 ${(-15 * a).toFixed(1)}) rotate(${(6 * a * Math.sin(k * 20)).toFixed(1)})`);
      suitcase.find('.peep').setAttribute('transform', `translate(0 ${(-13 * a).toFixed(1)})`);
    }, 'linear');
    rig.glance(() => [0.5, 0.8], 700);
  }

  // One tiny baby. Nothing. Then a flood.
  arrival.everybodyIn = async ride => {
    step.openSuitcase();
    await smallestFirst();
    rig.look(() => [0.5, 0.7]);
    await wait(560);
    talk.comment(LINES.flood.slug);
    kit.after(900, () => rig.look(() => [0, -1]));
    kit.after(1100, ride);
    const tones = [color.berry.light, color.leaf.light, color.ocean.light, color.tangerine.light, color.sun.light];
    await Promise.all(Array.from({ length: CROWD }, async (_, i) => {
      await wait(i * 86);
      await tumbleIn(tones[i % tones.length], i);
    }));
    // The mouth turns into a huge smile that glows from inside.
    rig.face('happy', { ms: 420 });
    step.clearAway();
  };
  async function smallestFirst() {
    kit.note('C6', { vol: 0.4 });
    const smallest = baby(color.lime.light, 0.62);
    rig.look(g.drop.lookAt(smallest));
    const lookOut = k => { const p = view.P(STEP, -26 - 18 * k); smallest.set({ x: p.x, y: p.y, scale: 0.62 * view.now.S * k }); };
    await kit.tween(240, lookOut, 'back');
    sounds.voice([[620, 40], [780, 120]], 900, 1800, 0.1);
    smallest.nod();
    await kit.tween(420, () => lookOut(1));
    await toDoor(smallest, 420, 40);
    smallest.remove();
    sfx('pop', { pitch: 1.6 });
  }
  const baby = (tone, scale) => {
    const p = view.P(STEP, -30);
    return g.prop(friends.babySlug(tone), { layer: 'front', x: p.x, y: p.y, scale: scale * view.now.S });
  };
  // In an arc through the door, and smaller once it is inside.
  const toDoor = (sprite, ms, height, x = 0) => {
    const from = view.local(sprite);
    const size = sprite.scale / view.now.S;
    return kit.tween(ms, k => {
      const p = view.P(from.x + (x - from.x) * k, from.y + (-4 - from.y) * k - Math.sin(Math.PI * k) * height);
      sprite.set({ x: p.x, y: p.y, scale: size * view.now.S * (k > 0.85 ? 1 - (k - 0.85) * 4 : 1) });
    }, 'linear');
  };
  async function tumbleIn(tone, i) {
    const one = baby(tone, 1);
    one.find('.oh').style.display = 'inline';
    one.find('.shut').style.display = 'none';
    sfx('giggle', { pitch: 1.3 + (i % 5) * 0.16, vol: 0.45 });
    one.to({ rot: i % 2 ? -360 : 20 }, 440, 'linear');
    await toDoor(one, 440, 70 + (i % 4) * 34, (i % 3 - 1) * 16);
    sfx('pop', { pitch: 1 + (i % 6) * 0.1, vol: 0.5 });
    if (i % 2) rig.squash();
    one.remove();
  }
  return arrival;
}
