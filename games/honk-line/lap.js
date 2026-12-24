// The lap of honour: the toy at its very best, with nine on the line and a wave for every loop.
import { puff as puffArt } from './art-things.js';
import { clamp, distance } from './rig.js';

const SESSION = 115e3; // a quick child gets a longer lap
const LAP = [25e3, 45e3];
const LONELY = 8000; // without a loop for this long, a wave starts by itself
const TUNE = ['C5', 'E5', 'G5', 'E5', 'F5', 'A5', 'C6', 'A5', 'G5', 'E5', 'D5', 'C5'];
const RING_COLORS = ['sun', 'coral', 'lagoon', 'lime', 'berry', 'grape', 'tangerine', 'leaf'];

export async function lapOfHonour(sky) {
  const { kit, places, flock, gerda, tricks, sounds, air, scenery, formations, layers, answer } = sky;
  formations.loose();
  tricks.whipQuietUntil = sky.now + 3000;
  const rings = [];
  let waving = false;
  let waves = 0;
  let lastKind = null;
  let loopAt = sky.now;
  let due = sky.now + clamp(SESSION - (sky.now - sky.startedAt), ...LAP);
  const latest = due + 10e3;
  let over = false;

  // --- waves ---
  const mooLikeGeese = m => m.honk({
    spikes: 0, width: 92,
    sound: () => sounds.event(() => (answer ? sounds.honkOf(answer) : sounds.moo(m.heavy ? 1 : kit.rand(1.3, 2.2), 0, 0.5))),
  });
  const WAVES = {
    honk: () => flock.callOut({ gap: 260, each: m => m.honk({ width: 100 }) }),
    moo: () => flock.callOut({ gap: 260, each: mooLikeGeese }),
    all: async () => {
      flock.members.forEach(m => m.honk({ width: 104, sound: () => {} }));
      gerda.honk();
      ['tall', 'tiny', 'umbrella', 'maureen'].forEach((n, i) => kit.after(i * 40, () => sounds.event(() => sounds.honkOf(n))));
      scenery.giggle(sounds.event);
      scenery.whirl();
      await kit.wait(700);
    },
    backwards: () => flock.callOut({ gap: 200, backwards: true }).then(() => gerda.honk({ width: 120 })),
    somersaults: () => {
      sounds.event(() => kit.sfx('slide'));
      return flock.callOut({ gap: 150, each: m => { m.somersault(); sounds.event(() => kit.sfx('slide', { vol: 0.35, pitch: kit.rand(0.9, 1.5) })); } });
    },
  };
  const ORDER = Object.keys(WAVES);

  async function wave() {
    waving = true;
    const kind = waves < ORDER.length ? ORDER[waves] : kit.pick(ORDER.filter(k => k !== lastKind));
    waves++;
    lastKind = kind;
    if (kind !== 'backwards' && kind !== 'all') gerda.honk({ width: 110 });
    await WAVES[kind]();
    await laugh();
    waving = false;
    loopAt = sky.now;
    if (sky.now > due) over = true;
  }

  async function laugh() {
    for (let i = 0; i < 3; i++) {
      sounds.event(() => kit.sfx('giggle', { pitch: 0.8 + 0.2 * i, vol: 0.5 }));
      flock.members.forEach(m => kit.chance(0.6) && m.sprite.wiggle());
      await kit.wait(460);
    }
  }

  tricks.onLoop = points => {
    if (waving || over) {
      air.ribbon(points);
      gerda.honk({ width: 84 });
      return true;
    }
    // This one stays in the sky.
    const tint = kit.color[RING_COLORS[(rings.length + sky.plays) % RING_COLORS.length]].light;
    const ribbon = air.ribbon(points, { tint, ms: 0, opacity: 0.85, on: layers.rings });
    ribbon.pop();
    rings.push(ribbon);
    if (rings.length > 8) {
      const oldest = rings[rings.length - 9];
      oldest.to({ opacity: 0 }, 600).then(() => oldest.remove());
    }
    kit.sparkle(gerda.x, gerda.y, { n: 10 });
    loopAt = sky.now;
    wave();
    return true;
  };

  // --- little puffs that ride round with the wind ---
  const riders = Array.from({ length: 6 }, (_, i) => newRider(i * 60));
  let burst = 0;
  function newRider(angle) {
    const far = kit.rand(0.75, 1.08);
    const sprite = kit.stage.add(puffArt(kit, 40), { scale: 0, rot: kit.rand(0, 90), parent: layers.back });
    sprite.to({ scale: 1 }, 400, 'back');
    return { angle, far, sprite, x: -9999, y: 0 };
  }
  function pop(r) {
    if (r.popped) return;
    r.popped = true;
    sounds.event(() => {
      kit.sfx('pop', { pitch: 1.1 });
      kit.note(TUNE[burst % TUNE.length], { vol: 0.35 });
    });
    burst++;
    kit.puff(r.x, r.y, { n: 9 });
    air.feathers(r, 2);
    r.sprite.remove();
    kit.after(3500, () => { if (!over) riders[riders.indexOf(r)] = newRider(r.angle + 180); });
  }
  const spots = riders.map((_, i) => ({ at: () => (riders[i].popped ? { x: -9999, y: 0 } : riders[i]), poke: () => pop(riders[i]) }));
  spots.forEach(s => tricks.spots.add(s));

  const stop = kit.frame(dt => {
    const { wind } = places.at;
    for (const r of riders) {
      if (r.popped) continue;
      r.angle -= dt * 0.016;
      Object.assign(r, places.ring({ a: wind.a * r.far, b: wind.b * r.far }, r.angle));
      r.sprite.set({ x: r.x, y: r.y + Math.sin(sky.now / 400 + r.far * 20) * 8 });
      if (distance(gerda, r) < 85 || (flock.members.some(m => distance(m, r) < 60) && sky.will.spend())) pop(r);
    }
    if (!waving && sky.now - loopAt > LONELY) wave();
    if (!waving && sky.now > due) loopAt = Math.min(loopAt, sky.now - LONELY);
    if (sky.now > latest) over = true;
  });

  // Rings that are still in the sky turn with the screen.
  const forgetTurn = places.onTurn(map => rings.forEach(r => { if (!r.removed) r.set(map(r)); }));

  sky.nextMove = () => {
    const { middle } = places.at;
    const start = (Math.atan2(gerda.y - middle.y, gerda.x - middle.x) * 180) / Math.PI;
    const loop = Array.from({ length: 17 }, (_, i) => places.fingerFor(places.ring({ a: 150, b: 150 }, start - i * 22.5)));
    return { path: [places.fingerFor(gerda), ...loop] };
  };

  await sky.until(() => over);
  await sky.until(() => !waving || sky.now > latest + 4000);
  sky.nextMove = null;
  stop();
  spots.forEach(s => tricks.spots.delete(s));
  riders.forEach(r => { if (!r.popped) r.sprite.to({ scale: 0 }, 300).then(() => r.sprite.remove()); });
  await flyOut(sky, rings);
  forgetTurn();
  tricks.onLoop = null;
}

// One last goose V, right through the rings the child has drawn.
async function flyOut({ kit, gerda, flock, formations, tricks, sounds }, rings) {
  tricks.whipQuietUntil = Infinity;
  formations.vee();
  flock.members.forEach((m, i) => kit.after(400 + i * 70, () => m.honk({ width: 100 })));
  rings.forEach((r, i) => kit.after(300 + i * 90, () => {
    if (r.removed) return;
    kit.sparkle(r.x, r.y, { n: 12 });
    sounds.event(() => kit.note(TUNE[i % TUNE.length], { vol: 0.3 }));
    r.to({ scale: 1.5, opacity: 0 }, 600).then(() => r.remove());
  }));
  await kit.wait(1300);
  gerda.honk({ width: 130 });
  await kit.wait(500);
}
