// The show-piece: the straight outline puffs up into somebody.
import { makeCreature } from './creature.js';
import { faceOf, isTwins } from './creatures.js';
import { sproutTail } from './tail.js';
import { lerp } from './shapes.js';
import { scaleRound } from './motion.js';

// Resolves with the creature when its act is over.
export async function puffUp(world, { index, kind, colour }, { stars, strands, eyes, lead }) {
  const { kit, mup, lines } = world;
  const twins = isTwins(kind);
  const [fx, fy, gap, r] = faceOf(kind);
  const at = (ms, act) => kit.after(ms, act);
  const plump = twins ? 750 : 1150; // twins get the rest of their parts later, when they split

  strands.forEach((s, i) => at(i * 60, () => !s.removed && s.pluck(0.28)));
  if (lead) reelIn(world, lead, stars[0].place());
  await kit.wait(250);

  const creature = makeCreature(world, kind, colour);
  creature.puff(0, 16, 0);
  strands.forEach(s => s !== lead && s.remove());
  world.sitters[index] = creature;
  const sofar = world.homeStars.length;
  world.homeStars.push(...stars);
  stars.forEach((s, i) => at(i * 40, () => s.fly(world.skySpot(sofar + i), colour)));

  at(50, () => {
    kit.tween(700, (k, raw) => creature.puff(Math.min(1.12, k), lerp(16, 56, Math.min(1, raw * 1.7)), Math.min(1, raw * 4)), 'elastic');
    [0.7, 0.9, 1.2].forEach((pitch, i) => at(i * 130, () => kit.sfx('bubble', { pitch })));
  });
  at(250, async () => {
    const face = side => () => { const f = world.frame(); return { x: f.x + (twins ? side * 160 : fx), y: f.y + fy }; };
    await Promise.all(eyes.map(e => e.land(face(e.side), { gap, r })));
    creature.openEyes();
    creature.growPart(0);
    kit.sfx('pop', { pitch: 0.8 });
  });
  for (let i = 1; i < 7; i++) {
    at(650 + i * 110, () => { if (creature.growPart(i)) kit.sfx('pop', { pitch: 0.8 + i * 0.12 }); });
  }
  at(plump, () => {
    creature.look(0, 1);
    creature.jump(44);
    creature.say();
    if (index < 3) return;
    creature.look(-1, 0.6);
    creature.mood('happy', 600);
    kit.sfx('giggle', { pitch: 0.7 });
  });

  await kit.wait(plump + 100);
  if (twins) await split(world, creature, lines.reveal[kind]);
  else {
    at(200, () => world.cheer(lines.reveal[kind]));
    if (index === 1) await sproutTail(world, creature);
    else await Promise.all([creature.act(), kit.wait(1600)]);
  }
  creature.look(0, 0);
  return creature;
}

function reelIn({ kit, mup }, lead, start) {
  lead.sprite.el.setAttribute('pointer-events', 'none');
  kit.tween(240, k => {
    const end = mup.edge(start);
    lead.to = () => ({ x: lerp(start.x, end.x, k), y: lerp(start.y, end.y, k) });
  }, 'in').then(() => {
    lead.remove();
    mup.wobble(1.4);
  });
}

// The hourglass wriggles at its narrow waist, and then it is two.
async function split({ kit, cheer }, creature, line) {
  const joined = creature.body.find('.joined');
  kit.sfx('squeak', { pitch: 0.6 });
  creature.look(1, 0.2);
  await kit.tween(520, k => {
    const a = Math.sin(k * Math.PI * 7) * k;
    scaleRound(joined, 0, 0, 1 + 0.1 * a, 1 - 0.07 * a);
    [0, 1].forEach(i => creature.setTwin(i, { x: (i ? 1 : -1) * 22 * a, rot: (i ? 4 : -4) * a }));
  }, 'linear');
  const f = creature.place();
  creature.splitUp();
  kit.sfx('pop', { pitch: 0.6 });
  kit.sparkle(f.x, f.y, { n: 14, color: kit.color[creature.colour].light });
  creature.eyes[0].look(1, 0);
  creature.eyes[1].look(-1, 0);
  kit.after(150, () => cheer(line));
  await kit.tween(360, k => [0, 1].forEach(i => creature.setTwin(i, { x: (i ? 1 : -1) * 46 * Math.sin(k * Math.PI), y: -50 * Math.sin(k * Math.PI) })), 'linear');
  await creature.act();
}
