// The pay-off: out of her wool Mup is tiny, cold, and sees the stars for the first time.
import { makeTiny } from './tiny.js';
import { makeWardrobe } from './wear.js';
import { puffUp } from './show.js';
import { curledBehind, curledFront } from './curled.js';
import { dist } from './shapes.js';
import { glide } from './motion.js';
import { ooh, twang, NOISES } from './sounds.js';

const GROWN = 1.9;
const SMALL = 0.36; // the creatures' sizes, now that they all have a part
const BIG = 0.5;

export async function playFinale(world, { spec, hung, pants, steps }) {
  const { kit, lines } = world;
  world.crew = () => world.sitters.slice(0, 3);
  let moving = false; // everybody is on the way to their place, across each other
  const tiny = await undress();
  kit.after(700, () => { kit.sfx('giggle'); world.talk(lines.pants[pants]); });
  kit.after(700, tiny.drift);
  await kit.wait(1400);

  // The big one puffs up meanwhile, but her eyes can be tapped as soon as she has landed.
  const woken = eyesOpen(tiny, kit.wait(1700));
  await puffUp(world, spec, hung);
  await moveIn(tiny);
  await woken;
  await dressWarm(tiny);
  await curlUp(tiny);
  kit.progress(steps, steps);
  world.talk(lines.end);
  await kit.wait(2600);
  tiny.smile();
  await kit.wait(1100);

  // Three tugs whizz the last wool off, and pop.
  async function undress() {
    const { mup } = world;
    const wool = kit.color[spec.colour];
    for (let i = 0; i < 3; i++) {
      twang(kit, i, 0.4);
      kit.puff(mup.root.x, mup.root.y, { color: wool.base, n: 6 });
      mup.wobble(1.4);
      mup.shrinkTo(56 - i * 8);
      mup.twirl(230);
      await kit.wait(260);
    }
    const at = mup.place();
    mup.remove();
    kit.sfx('pop', { pitch: 0.5 });
    kit.puff(at.x, at.y, { n: 20, color: wool.base });
    const small = makeTiny(world, { pants, at });
    small.body.set({ scale: 0.5 });
    small.body.to({ scale: 1 }, 420, 'elastic');
    let hit = kit.tap(small.holder, () => { world.quiet(); small.snapWaistband(); }, { hit: 75 });
    small.onTap = (fn, size) => { hit.off(); hit = kit.tap(small.holder, fn, { hit: size }); };
    return small;
  }

  async function moveIn(small) {
    moving = true;
    small.body.to({ scale: GROWN }, 900, 'back');
    world.sitters.forEach((c, i) => c.settleAt(world.seat(i), i < 3 ? SMALL : BIG));
    await world.gather(900);
    moving = false;
    small.wobble(0.8);
  }

  // Her lids lift a crack again and again, and everybody stares at them: tap those eyes.
  async function eyesOpen(small, ready) {
    await ready;
    world.move = () => (moving ? null : { tap: small.holder });
    // Not before everybody has heard who the big one is.
    kit.wait(800).then(() => world.hushed()).then(() => small.waking || world.tell(lines.eyes));
    const flutter = kit.every(1500, () => {
      kit.note('E6', { ms: 300, vol: 0.12 });
      world.sitters.forEach(c => {
        const side = Math.sign(small.holder.x - c.holder.x) || 1;
        c.look(side, 0.3);
        if (!c.busy) c.body.react(1200, k => ({ rot: side * 7 * Math.sin(k * Math.PI), sx: 1 + 0.03 * Math.sin(k * Math.PI) }), 'settle');
      });
      kit.tween(620, (_, k) => {
        const crack = Math.sin(k * Math.PI) * (0.6 + 0.4 * Math.sin(k * 22));
        if (!small.waking) small.setLids(1 - 0.32 * Math.max(0, crack));
      });
    });
    await new Promise(resolve => {
      small.onTap(() => {
        if (small.waking) return small.snapWaistband();
        small.waking = true;
        world.quiet();
        resolve();
      }, 130);
    });
    flutter();
    world.move = null;
    kit.sfx('pop', { pitch: 1.4 });
    small.wobble(0.6);
    small.setLids(1);
    await small.openEye(0);
    small.look(-1, 0);
    await kit.wait(420);
    kit.sfx('pop', { pitch: 1.7 });
    await small.openEye(1);
    await kit.wait(260);
    small.look(1, 0.1);
    await kit.wait(260);
    small.look(0, -1);
    await kit.wait(200);
    ooh(kit);
    small.wobble(-0.7);
    lightTheSky(small.holder);
    await kit.wait(1900);
  }

  // Every star the child strung comes up to full brightness, in a wave that starts at her.
  function lightTheSky(from) {
    const far = Math.max(...world.homeStars.map(s => dist(s.holder, from)));
    world.homeStars.forEach(s => kit.after((dist(s.holder, from) / far) * 900, s.shine));
    ['C4', 'E4', 'G4'].forEach((p, i) => kit.note(p, { type: 'choir', ms: 1900, vol: 0.5, delay: i * 60 }));
    world.sitters.forEach(c => c.look(0, -1));
  }

  async function dressWarm(small) {
    small.shiver = 3;
    small.look(0, 0);
    world.tell(lines.cold);
    const wardrobe = makeWardrobe(world, small);
    const crew = world.crew();
    let turn = 0;
    // They jump up and down in turn: pick me!
    const calls = kit.every(900, () => {
      const waiting = crew.filter(c => !c.worn);
      const c = waiting[turn++ % (waiting.length || 1)];
      if (!c) return;
      c.jump(80);
      if (turn % 2) c.say(1 + 0.1 * (turn % 3));
    });
    const big = world.sitters[3];
    world.move = () => {
      const next = crew.find(c => !c.worn);
      return next ? { tap: next.holder } : null;
    };
    kit.tap(big.holder, () => {
      world.quiet();
      if (big.busy) return;
      big.mood('asleep', 900);
      big.say(0.7);
      big.body.react(1000, k => ({ sx: 1 + 0.1 * Math.sin(k * Math.PI), sy: 1 - 0.12 * Math.sin(k * Math.PI) }), 'settle');
    }, { hit: 150 });
    const wearing = [];
    await new Promise(resolve => crew.forEach((c, i) => {
      kit.tap(c.holder, () => {
        if (c.worn) return;
        c.worn = true;
        world.quiet();
        world.talk(lines.worn[c.kind]);
        world.dropPerch(i);
        wearing.push(wardrobe[i](c));
        if (wearing.length === crew.length) resolve();
      }, { hit: 110 });
    }));
    calls();
    world.move = null;
    await Promise.all(wearing);
  }

  // The last one is a blanket.
  async function curlUp(small) {
    const big = world.sitters[3];
    world.tell(lines.blanket, { queue: true });
    const calls = kit.every(1500, () => { big.jump(50); big.say(); });
    await new Promise(resolve => {
      kit.tap(big.holder, () => { world.quiet(); resolve(); }, { hit: 150 });
      world.move = () => ({ tap: big.holder });
    });
    calls();
    world.move = null;
    big.holder.handlers.tap.off();
    big.say();
    world.dropPerch(3);
    const { cloud } = world;
    world.slots.clouds.artEl.append(big.holder.el); // it jumps behind her
    big.stand.to({ scale: 0.62 }, 620);
    world.clearRoundMup(640);
    await glide(kit, big.holder, () => ({ x: cloud.x, y: cloud.y - 150 }), 640, { arc: 200 });
    world.widenCloud();
    kit.sfx('thud', { vol: 0.5 });
    kit.puff(cloud.x, cloud.y - 60, { n: 14, color: kit.color[spec.colour].light });
    small.wobble(1.6);
    big.remove();
    world.sitters.length = 0;

    const behind = kit.stage.add(curledBehind(kit, spec.kind, spec.colour), { parent: world.slots.clouds, x: cloud.x, y: cloud.y, scale: 0.8 });
    const front = kit.stage.add(curledFront(kit, spec.kind, spec.colour), { layer: 'front', x: cloud.x, y: cloud.y, opacity: 0 });
    kit.frame(() => [behind, front].forEach(s => { s.x = cloud.x; s.y = cloud.y; s.render(); }));
    const purr = pitch => { NOISES[spec.kind](kit, pitch); behind.squash(); front.squash(); };
    [behind, front].forEach(s => kit.tap(s, () => { world.quiet(); purr(kit.rand(0.6, 0.8)); }));
    behind.to({ scale: 1 }, 520, 'elastic');
    await kit.wait(260);
    front.set({ opacity: 1, scale: 1.25, rot: -14 });
    await front.to({ scale: 1, rot: 0 }, 520, 'back');
    behind.breathe(0.018, 2600);
    small.shiver = 0;
    small.look(0.5, 0.4);
    kit.sfx('hum', { pitch: 0.5 });
    kit.after(700, () => kit.sfx('hum', { pitch: 0.45, vol: 0.8 }));
    twinkle();
  }

  function twinkle() {
    kit.every(420, () => {
      const s = kit.pick(world.homeStars);
      s.body.react(700, k => { const q = 1 + 0.35 * Math.sin(k * Math.PI); return { sx: q, sy: q }; }, 'settle');
    });
  }
}
