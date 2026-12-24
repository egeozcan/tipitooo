// Sky, hills, sun and windmill. All of it answers a finger, and Gerda flying through it.
import { landscape, skyCloud, skyDefs, sun as sunArt, windmill as windmillArt } from './art-sky.js';
import { wisp as wispArt } from './art-things.js';
import { distance, ease, pose, show } from './rig.js';

// Share of the picture they start at, and which of the cloud shapes they are.
const CLOUDS = [
  { x: 0.16, y: 0.36, kind: 0, near: false, size: 0.8 }, { x: 0.55, y: 0.14, kind: 1, near: false, size: 0.75 }, { x: 0.92, y: 0.42, kind: 2, near: false, size: 0.7 },
  { x: 0.4, y: 0.6, kind: 2, near: true, size: 1.05 }, { x: 0.8, y: 0.68, kind: 0, near: true, size: 0.95 }, { x: 1.15, y: 0.24, kind: 1, near: true, size: 1.15 },
];

export function createScenery(sky, layer) {
  const { kit, places, sounds, gerda } = sky;
  const { stage } = kit;
  stage.defs(skyDefs(kit));

  const sun = stage.add(sunArt(kit), { parent: layer });
  const mill = stage.add(windmillArt(kit), { parent: layer });
  const sails = mill.find('.sails');
  const rays = sun.find('.rays');
  let millSpeed = 24;
  let millAngle = 0;
  let sunHappyUntil = 0;

  const clouds = CLOUDS.map(c => ({
    ...c, x: c.x * places.at.w, y: c.y * places.at.h, home: c.y, pushX: 0, pushY: 0, passed: false,
    sprite: stage.add(skyCloud(kit, c.kind, c.near), { scale: c.size, parent: layer }),
  }));
  const wisps = [0, 120, 240].map(angle => ({ angle, sprite: stage.add(wispArt(kit), { parent: layer }) }));

  const scenery = {
    giggle(heard = sounds.touch) {
      sunHappyUntil = sky.now + 1200;
      sun.squash();
      heard(() => kit.sfx('giggle', { pitch: 0.8 }));
    },
    whirl(ms = 2000) {
      millSpeed = 900;
      kit.after(ms, () => { millSpeed = 24; });
    },
    // The big honk blows every cloud aside.
    blowClouds(from, force = 900) {
      clouds.forEach(c => {
        const d = distance(c, from) || 1;
        c.pushX += ((c.x - from.x) / d) * force;
        c.pushY += ((c.y - from.y) / d) * force * 0.4;
      });
    },
  };

  const squish = c => {
    c.sprite.squash();
    kit.puff(c.x, c.y, { color: kit.mix(kit.color.ocean.light, '#ffffff', 0.8), n: 6 });
  };
  const spinMill = () => {
    scenery.whirl();
    mill.wiggle();
    sounds.touch(() => kit.sfx('whoosh', { pitch: 1.3 }));
  };

  scenery.spots = [
    { at: () => places.at.sun, poke: () => scenery.giggle() },
    { at: () => places.at.mill, poke: spinMill },
    ...clouds.map(c => ({ at: () => c, poke: () => { squish(c); sounds.touch(() => kit.sfx('rustle')); } })),
  ];

  // Once per pass, whatever she flies through reacts.
  const passing = new Map();
  function brush(key, at, reach, react) {
    const inside = distance(gerda, at) < reach;
    if (inside && !passing.get(key) && gerda.speed > 90) react();
    if (inside || distance(gerda, at) > reach + 40) passing.set(key, inside);
  }

  scenery.draw = (dt, t) => {
    const { w, h } = places.at;
    clouds.forEach(c => {
      c.x -= (c.near ? 28 : 12) * (dt / 1000) - c.pushX * (dt / 1000);
      c.y += c.pushY * (dt / 1000);
      c.y = ease(c.y, c.home * h, 0.35, dt);
      c.pushX = ease(c.pushX, 0, 1.6, dt);
      c.pushY = ease(c.pushY, 0, 1.6, dt);
      if (c.x < -400) c.x = Math.max(w, 1200) + 400;
      c.sprite.set({ x: c.x, y: c.y + Math.sin(t / 1900 + c.kind) * 5 });
      brush(c, c, 90, () => { squish(c); sounds.event(() => kit.sfx('rustle', { vol: 0.5 })); });
    });
    millAngle += (millSpeed * dt) / 1000;
    pose(sails, { rot: millAngle });
    pose(rays, { rot: t / 90 });
    const happy = sky.now < sunHappyUntil;
    show(sun.find('.eyes-open'), !happy);
    show(sun.find('.eyes-happy'), happy);
    brush(sun, places.at.sun, 100, () => scenery.giggle(sounds.event));
    brush(mill, places.at.mill, 90, () => { scenery.whirl(); sounds.event(() => kit.sfx('whoosh', { vol: 0.4, pitch: 1.3 })); });

    // Wisps ride on the wind, so it can be seen going round.
    wisps.forEach(({ angle, sprite }, i) => {
      const a = angle - t / 42;
      const p = places.ring(places.at.wind, a);
      const next = places.ring(places.at.wind, a - 4);
      const ahead = (Math.atan2(next.y - p.y, next.x - p.x) * 180) / Math.PI;
      sprite.set({ ...p, rot: ahead, scale: 0.9 + 0.2 * i, opacity: 0.55 + 0.35 * Math.sin(t / 900 + i * 2) });
    });
  };

  kit.onLayout(() => {
    const { ground, cow, mill: millAt, sun: sunAt } = places.at;
    stage.background(landscape(kit, { ground, cow: cow.x, mill: millAt.x }));
    sun.set(sunAt);
    mill.set({ x: millAt.x, y: ground - 86 });
  });
  places.onTurn(map => clouds.forEach(c => Object.assign(c, map(c))));
  return scenery;
}
