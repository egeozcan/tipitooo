// The far cloud with the lost geese on it. It is so light that the wind of Gerda's own wings blows it away.
import { GOOSE, neckPath, sittingGoose } from './art-birds.js';
import { pillow, pillowFront } from './art-things.js';
import { createWill } from './hand.js';
import { clamp, distance, ease, lerp, nearest, pose, unit } from './rig.js';

const SCARED = 220;
const SEATS = { tall: { x: -74, y: -46 }, round: { x: 2, y: -40 }, tiny: { x: 72, y: -36 } };
const GOOSE_SIZE = 0.54;

export function createCloud(sky, layer) {
  const { kit, places, gerda, hand, sounds, air } = sky;
  const sprite = kit.stage.add(`<g class="fluff">${pillow(kit)}</g>`, { ...places.at.farCloud[0], scale: 0, parent: layer });
  const front = kit.stage.add(pillowFront(kit), { parent: sprite });
  const will = createWill(hand);

  const cloud = {
    x: places.at.farCloud[0].x, y: places.at.farCloud[0].y,
    size: 0,
    sprite,
    geese: [],
    timid: true, // blown away by Gerda
    onBlown: null,
    spot: 0,
  };
  let flight = null;
  let awaySince = 0;
  let dodge = { x: 0, y: 0 };
  let sway = 0;

  // One goose sitting in the fluff. Coordinates are the cloud's own.
  function perch(kind) {
    const s = kit.stage.add(sittingGoose(kit, kind), { ...SEATS[kind], scale: 0, parent: sprite });
    const g = {
      kind, sprite: s, x: SEATS[kind].x, y: SEATS[kind].y,
      arm: s.find('.arm'), head: s.find('.head'), necks: s.findAll('.neck'), scarf: s.find('.scarf-tail'),
      top: s.find('.beak-top'), low: s.find('.beak-low'), gape: 0, wave: 0, reach: null, size: GOOSE_SIZE, tilt: 0, facing: 1,
    };
    g.at = () => ({ x: cloud.x + g.x * cloud.size, y: cloud.y + g.y * cloud.size });
    g.beak = () => {
      const p = g.at();
      return { x: p.x + g.facing * 66 * cloud.size, y: p.y - 60 * cloud.size, facing: g.facing };
    };
    g.honk = ({ sound = () => sounds.event(() => sounds.honkOf(kind)), width } = {}) => {
      sound();
      s.squash();
      kit.tween(360, (_, k) => { g.gape = Math.sin(Math.PI * k); }, 'linear').then(() => { g.gape = 0; });
      air.show(g.beak, { width: width || Math.max(80, 90 * cloud.size) });
    };
    cloud.geese.push(g);
    front.front();
    return g;
  }
  cloud.perch = async kind => {
    const g = perch(kind);
    g.sprite.to({ scale: GOOSE_SIZE }, 260, 'back');
    sprite.squash();
    return g;
  };

  cloud.waveAll = (ms = 1500) => cloud.geese.forEach(g => { g.wave = sky.now + ms; });
  cloud.gooseNear = (p, r) => nearest(p, cloud.geese.map(g => ({ ...g.at(), g })), r)?.g;
  cloud.poke = g => {
    g.honk({ sound: () => sounds.touch(() => sounds.honkOf(g.kind)) });
    cloud.waveAll();
  };

  cloud.grow = async size => {
    const from = cloud.size;
    await kit.tween(900, k => { cloud.size = lerp(from, size, k); }, 'elastic');
  };

  // Sails on a curve that bulges away from the middle, so it never crosses the action.
  function sailTo(spot, ms) {
    const from = { x: cloud.x, y: cloud.y };
    cloud.spot = spot;
    const mine = (flight = {});
    kit.tween(ms, k => {
      if (flight !== mine) return;
      const to = places.at.farCloud[spot];
      const { middle } = places.at;
      const mid = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
      const out = unit(middle, mid);
      const bulge = Math.sin(Math.PI * k) * 60;
      cloud.x = clamp(lerp(from.x, to.x, k) + out.x * bulge, 90, places.at.w - 90);
      cloud.y = clamp(lerp(from.y, to.y, k) + out.y * bulge, 90, places.at.h);
    }, 'inOut').then(() => {
      if (flight === mine) flight = null;
      awaySince = sky.now;
    });
  }

  // Maureen's backwards wind: the cloud comes along by itself, geese tumbling for joy.
  cloud.suckIn = async ms => {
    flight = null;
    const from = { x: cloud.x, y: cloud.y, size: cloud.size };
    cloud.waveAll(ms + 800);
    cloud.geese.forEach((g, i) => [0, 1, 2].forEach(n => kit.after(150 + i * 170 + n * 460, () => g.honk())));
    await kit.tween(ms, (_, k) => {
      const e = k * k * (3 - 2 * k);
      const { middle } = places.at;
      sway = 0.7;
      cloud.x = lerp(from.x, middle.x, e);
      cloud.y = lerp(from.y, middle.y, e) - Math.sin(Math.PI * k) * 60;
      cloud.size = lerp(from.size, sky.CLOUD_SIZES[4], e);
    }, 'linear');
    cloud.held = true;
    sprite.squash();
  };

  function blowAway() {
    air.gust(() => ({ x: gerda.x + unit(gerda, cloud).x * 60, y: gerda.y - 10 }), () => cloud, { size: 0.9 });
    sounds.event(() => kit.sfx('whoosh', { pitch: 0.8 }));
    gerda.beat();
    sway = 1;
    sailTo(1 - cloud.spot, 900);
    cloud.geese.forEach((g, i) => kit.after(90 * i, () => g.honk()));
    cloud.waveAll(900);
    // She squints the other way and sees nothing.
    gerda.lookAt(() => ({ x: 2 * gerda.x - cloud.x, y: gerda.y + 60 }), 900);
    cloud.onBlown?.();
  }

  const tooClose = () => {
    const d = distance(gerda, cloud);
    return d < SCARED || (distance(hand.goal, cloud) < SCARED && d < 500);
  };

  cloud.update = (dt, t) => {
    if (cloud.timid && !flight && cloud.size > 0.2) {
      if (tooClose() && will.spend()) blowAway();
      else if (cloud.spot === 1 && t - awaySince > 2500 && distance(gerda, cloud) > 350 && distance(gerda, places.at.farCloud[0]) > 350 && distance(hand.goal, places.at.farCloud[0]) > 350) {
        sailTo(0, 2200);
        cloud.waveAll(2600);
      }
    }
    // Chased in mid-air it slips aside.
    const push = cloud.timid && flight ? Math.max(0, 200 - distance(gerda, cloud)) : 0;
    const away = unit(gerda, cloud);
    dodge = { x: ease(dodge.x, away.x * push, 10, dt), y: ease(dodge.y, away.y * push, 10, dt) };
    sway = ease(sway, 0, 1.2, dt);
    sprite.set({
      x: cloud.x + dodge.x, y: cloud.y + dodge.y + Math.sin(t / 700) * 5,
      scale: Math.max(0.001, cloud.size), rot: Math.sin(t / 110) * 9 * sway + Math.sin(t / 900) * 1.5,
    });
    cloud.geese.forEach(g => drawGoose(g, dt, t));
  };

  function drawGoose(g, dt, t) {
    const waving = sky.now < g.wave;
    const i = cloud.geese.indexOf(g);
    const rest = GOOSE[g.kind].head;
    const stretch = g.reach ? 14 : 0;
    const y = rest.y + Math.sin(t / 420 + i * 2) * 3 - (waving ? 6 : 0);
    g.necks.forEach(n => n.setAttribute('d', neckPath(rest.x + stretch, y)));
    pose(g.head, { x: rest.x + stretch, y, rot: -14 * g.gape + Math.sin(t / 500 + i) * 3 });
    pose(g.top, { rot: -20 * g.gape });
    pose(g.low, { rot: 26 * g.gape });
    pose(g.scarf, { x: -10, y: 4, rot: Math.sin(t / 130 + i) * (8 + 22 * sway) });
    const arm = g.reach ? g.reach(t) : { rot: waving ? -62 + Math.sin(t / 75 + i) * 26 : 58 + Math.sin(t / 700 + i) * 5, sx: waving ? 1 : 0.82 };
    pose(g.arm, arm);
    g.sprite.set({ x: g.x, y: g.y, rot: g.tilt + Math.sin(t / 140 + i) * 9 * sway, scale: g.size });
    pose(g.sprite.find('.flip'), { sx: g.facing });
  }

  const spots = ['tall', 'round', 'tiny'].map((kind, i) => ({
    at: () => cloud.geese[i]?.at() || { x: -9999, y: 0 },
    poke: () => cloud.poke(cloud.geese[i]),
  }));
  cloud.spots = spots;

  places.onTurn(() => {
    flight = null;
    Object.assign(cloud, cloud.held ? places.at.middle : places.at.farCloud[cloud.spot]);
  });
  return cloud;
}
