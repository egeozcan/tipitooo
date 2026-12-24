// The farm as a place: ground and sky that answer to a finger, the props and their jokes,
// and the three spots where a dog can be dipped.
import * as art from './farm-art.js';
import { seedArt, LOST, LOST_SOUND, sproutArt } from './bits-art.js';
import { moo, wind } from './sounds.js';
import { spring } from './spring.js';

const POSTS = 15;
const SCALE = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'];
const PENTA = [1, 1.26, 1.5, 2];

export function createFarm(kit, layout) {
  const { stage, color, mix } = kit;
  stage.defs(art.farmDefs(kit));

  // --- layers of the back, far to near ---
  const sheet = () => stage.add('', { layer: 'back' });
  const land = stage.add('<rect class="sky-touch" x="-1500" y="-1500" width="4200" height="4200" fill="transparent"/>', { layer: 'back' });
  const [barnyard, behind, far, meadow, near, garden, front] = Array.from({ length: 7 }, () => sheet());
  const layers = { behind, far, meadow, near, garden, front };

  const farm = { layers, props: [], spots: {}, onTouch: null };
  let volume = 1;
  const sfx = (name, o = {}) => kit.sfx(name, { ...o, vol: (o.vol ?? 1) * volume });

  kit.tap(land, pt => {
    if (pt.y > layout.horizon() - 6) { farm.dig(pt); return; }
    wind(kit);
    kit.puff(pt.x, pt.y, { n: 5 });
    farm.onTouch?.(pt);
  });
  // Bare ground, the patch too: it rustles, puffs in its own colour, and a few crumbs or blades hop up.
  farm.dig = (pt, soil = false) => {
    const green = farm.isGreen(pt);
    sfx('rustle');
    kit.puff(pt.x, pt.y, { n: 4, color: green ? color.leaf.light : soil ? mix(color.cocoa.light, color.sand.base, 0.6) : color.sand.base });
    if (green || soil) farm.crumbs?.(pt, green ? 'blade' : 'clod');
    farm.onTouch?.(pt);
  };

  // prop: { sprite, spot(): where blobs land, touch(pt), splat(kind) }
  function prop(sprite, { hit, dy = 0, touch, splat = touch }) {
    const p = { sprite, spot: () => ({ x: sprite.x, y: sprite.y + dy }), touch, splat };
    if (hit) kit.tap(sprite, pt => { touch(pt); farm.onTouch?.(pt); }, {});
    if (hit) addHit(sprite, dy, hit);
    farm.props.push(p);
    return p;
  }
  // The kit's invisible touch circle sits on 0,0; ours stand on their feet.
  function addHit(sprite, dy, r) {
    sprite.hit(r);
    sprite.hitEl.setAttribute('cy', dy);
  }
  farm.addHit = addHit;

  // --- fence: a xylophone ---
  const posts = Array.from({ length: POSTS }, (_, i) => {
    const s = stage.add(art.postArt(kit, 120), { parent: far });
    const p = prop(s, { hit: 60, dy: -45, touch() { kit.note(SCALE[(i + 60) % 8], { type: 'marimba', vol: 0.55 * volume }); s.react(420, k => ({ rot: Math.sin(k * Math.PI * 5) * 6 * (1 - k) }), 'settle'); } });
    p.post = i;
    return s;
  });

  // --- barn: rattles, and somebody is in ---
  const barn = stage.add(art.barnArt(kit), { parent: barnyard });
  let cowOut = 0;
  const doors = barn.findAll('.door');
  const openDoors = k => doors.forEach(d => d.setAttribute('transform', `translate(${d.dataset.side * 68 * k} 0) scale(${1 - k * 0.55} 1)`));
  farm.barn = prop(barn, {
    hit: 100, dy: -90,
    async touch() {
      sfx('drum', { pitch: 1.4, vol: 0.5 });
      sfx('click', { vol: 0.8 });
      const id = ++cowOut;
      await kit.tween(260, k => id === cowOut && doors.forEach(d => d.setAttribute('transform', `translate(${Math.sin(k * 20) * 5 * (1 - k)} 0)`)), 'linear');
      if (id !== cowOut) return;
      const cow = barn.find('.cow');
      cow.setAttribute('display', 'inline');
      if (volume === 1) moo(kit);
      await kit.tween(260, k => { if (id === cowOut) { openDoors(k); cow.setAttribute('transform', `translate(0 ${20 - 20 * k})`); } }, 'back');
      await kit.wait(1000);
      if (id !== cowOut) return;
      await kit.tween(200, k => id === cowOut && openDoors(1 - k));
      if (id === cowOut) { cow.setAttribute('display', 'none'); sfx('thud', { vol: 0.2, pitch: 1.5 }); }
    },
  });

  // --- scarecrow with a hen on his hat ---
  const crow = stage.add(art.scarecrowArt(kit), { parent: near });
  const LEAVES = [[-96, -124, -50], [92, -122, 40], [-68, -150, -20], [66, -150, 24], [-40, -58, -80], [44, -58, 90]];
  let leaves = 0;
  const crowTouch = () => {
    crow.react(620, k => ({ rot: Math.sin(k * Math.PI * 4) * 7 * (1 - k) }), 'settle');
    sfx('rustle');
    if (leaves < LEAVES.length) {
      const [x, y, r] = LEAVES[leaves++];
      crow.find('.leaves').insertAdjacentHTML('beforeend', `<g transform="translate(${x} ${y}) rotate(${r})">${sproutArt(kit)}</g>`);
      sfx('pluck', { pitch: 1 + leaves * 0.12 });
    }
  };
  farm.crow = prop(crow, { hit: 90, dy: -105, touch: crowTouch });

  const hen = stage.add(art.henArt(kit), { parent: near });
  const eggs = []; // the lost things she sits on
  let ruffled = 0;
  const henArt = (fluffy, awake) => {
    hen.find('.hen-body').setAttribute('display', fluffy ? 'none' : 'inline');
    hen.find('.hen-fluff').setAttribute('display', fluffy ? 'inline' : 'none');
    hen.find('.hen-open').setAttribute('display', awake ? 'inline' : 'none');
    hen.find('.hen-shut').setAttribute('display', awake ? 'none' : 'inline');
  };
  async function henTouch() {
    const id = ++ruffled;
    henArt(true);
    hen.pop();
    sfx('hum', { pitch: 1.6 });
    kit.puff(hen.x, hen.y - 30, { n: 4, color: color.tangerine.light });
    await kit.wait(700);
    if (id !== ruffled) return;
    henArt(false, true);
    hen.squash();
    await kit.wait(900);
    if (id === ruffled) henArt(false, farm.henAwake);
  }
  farm.hen = Object.assign(prop(hen, { hit: 65, dy: -26, touch: henTouch }), {
    awake(on) { farm.henAwake = on; henArt(false, on); },
  });
  farm.henArt = henArt;
  hen.breathe(0.03);

  // Lost things roll to the hen, who tucks them under herself.
  farm.findLost = async (from, kind = null) => {
    const left = Object.keys(LOST).filter(k => !eggs.some(e => e.kind === k));
    const what = kind || (left.length ? kit.pick(left) : null);
    if (!what) return null;
    const thing = stage.add(LOST[what](kit), { parent: near, x: from.x, y: from.y, scale: 0.3 });
    const egg = { kind: what, sprite: thing, tucked: false };
    eggs.push(egg);
    const [sound, pitch] = LOST_SOUND[what];
    const speak = () => sfx(sound, { pitch, vol: what === 'trumpet' ? 0.4 : 0.8 });
    let rest = 900; // how long it still lies there; whoever plays with it gets a little more
    kit.tap(thing, pt => {
      speak();
      thing.react(460, k => ({ y: -Math.sin(k * Math.PI) * (egg.tucked ? 10 : 44), rot: Math.sin(k * Math.PI * 4) * 16 * (1 - k) }), 'settle');
      if (egg.tucked) henTouch(); else rest = Math.max(rest, 700);
      farm.onTouch?.(pt);
    }, { hit: 65 });
    thing.to({ scale: 1 }, 200);
    const [side, spot] = besideHim(from);
    await thing.hop(spot.x, spot.y, 380, 130);
    speak();
    for (; rest > 0; rest -= 100) await kit.wait(100);
    const roll = kit.tween(700, k => thing.set({ rot: 360 * 2 * k * -side }), 'inOut');
    const at = eggSpot(eggs.indexOf(egg));
    await thing.to({ x: at.x, y: at.y + 60 }, 650, 'inOut');
    await roll;
    egg.tucked = true;
    thing.hitEl.setAttribute('r', 30); // the hen and her hat want to be touched, too
    thing.set({ rot: 0 });
    thing.hop(at.x, at.y, 260, 60);
    await hen.to({ y: henY() - 40 }, 220);
    await hen.to({ y: henY() }, 260, 'bounce');
    henTouch();
    return what;
  };
  // To his left or right, where a child can see it and grab it: in the picture, and in front of the patch, not under it.
  function besideHim(from) {
    const side = kit.shuffle([-1, 1]).find(s => from.x + s * 165 > 60 && from.x + s * 165 < stage.w - 60) || 1;
    const p = { x: from.x + side * 165, y: Math.min(from.y + 95, stage.h - 50) };
    const patch = layout.patch();
    if (layout.onPatch(p, 30)) p.y = patch.y + patch.h + 48;
    return [side, p];
  }
  const hatTop = () => { const c = layout.scarecrow(); return { x: c.x + 2, y: c.y - 240 }; };
  const eggSpot = i => { const h = hatTop(); return { x: h.x + [0, -26, 26, -8, 18, -20][i], y: h.y - 14 - Math.floor(i / 1) * 9 }; };
  const henY = () => hatTop().y - (eggs.filter(e => e.tucked).length ? 16 + eggs.filter(e => e.tucked).length * 9 : 0);

  // --- bucket: sings higher the fuller it is, the fourth splat is too much ---
  const bucket = stage.add(art.bucketArt(kit), { parent: front });
  let full = 0;
  farm.bucket = prop(bucket, {
    hit: 70, dy: -45,
    async touch() {
      sfx('ding', { pitch: 0.7 * PENTA[full % 4] });
      bucket.react(320, k => ({ rot: Math.sin(k * Math.PI * 4) * 6 * (1 - k) }), 'settle');
      const water = bucket.find('.fill');
      full++;
      water.setAttribute('opacity', full ? 1 : 0);
      water.setAttribute('ry', 3 + full * 1.6);
      if (full < 4) return;
      full = 0;
      const tip = bucket.find('.tip');
      await kit.tween(260, k => tip.setAttribute('transform', `rotate(${70 * k} 35 0)`), 'in');
      sfx('splash');
      water.setAttribute('opacity', 0);
      farm.spill?.({ x: bucket.x + 90, y: bucket.y + 4 });
      await kit.wait(420);
      await kit.tween(380, k => tip.setAttribute('transform', `rotate(${70 * (1 - k)} 35 0)`), 'bounce');
    },
  });

  // --- the three spots ---
  function spot(kind, sprite, opts) {
    const s = (farm.spots[kind] = { kind, sprite, open: false, hint: false, center: () => opts.at(), get x() { return opts.at().x; }, get y() { return opts.at().y; }, r: 120, ...opts });
    addHit(sprite, 0, 100);
    kit.tap(sprite, pt => { s.touch(pt); farm.onTouch?.(pt); if (s.open) farm.onSpot?.(s); });
    return s;
  }

  const pond = stage.add(art.pondArt(kit), { parent: near });
  const lip = stage.add(art.lipArt(kit), { layer: 'front', opacity: 0 });
  lip.el.setAttribute('pointer-events', 'none');
  const fish = stage.add(`<path d="M-26 0C-18-16 12-16 24 0C12 14-18 14-26 0Z" fill="${color.tangerine.base}"/><path d="M-20 0L-40-13Q-34 0-40 13Z" fill="${color.tangerine.shade}"/><circle cx="12" cy="-3" r="4" fill="${color.ink.base}"/>`, { parent: near, opacity: 0 });
  fish.el.setAttribute('pointer-events', 'none');
  const ripple = pond.find('.ripples');
  kit.frame((_, t) => ripple.setAttribute('transform', `translate(${(Math.sin(t / 900) * 7).toFixed(1)} ${(Math.sin(t / 1300) * 3).toFixed(1)})`));
  spot('water', pond, {
    open: true, at: layout.pond, pose: 'soak',
    bath: () => { const p = layout.pond(); return { x: p.x, y: p.y - 26 }; },
    touch() { sfx('bubble', { pitch: kit.rand(0.7, 1.3) }); sfx('splash', { vol: 0.3, pitch: 1.4 }); pond.react(300, k => ({ sx: 1 + Math.sin(k * Math.PI * 3) * 0.03 * (1 - k) }), 'settle'); farm.bubble({ x: pond.x + kit.rand(-50, 50), y: pond.y }); },
    async perform() {
      const p = layout.pond();
      sfx('bubble');
      await kit.tween(760, k => fish.set({ x: p.x - 80 + 160 * k, y: p.y + 6 - Math.sin(Math.PI * k) * 120, rot: -70 + 140 * k, opacity: k < 1 ? 1 : 0 }), 'linear');
      sfx('splash', { vol: 0.4, pitch: 1.5 });
      kit.puff(p.x + 80, p.y, { n: 5, color: color.lagoon.light });
    },
  });
  let lapping = false;
  farm.lip = on => { if (on === lapping) return; lapping = on; lip.to({ opacity: on ? 1 : 0 }, 160); };
  // full: 0..1, how far the dog in it has swollen. Returns how much wider and longer the water is now.
  const brim = spring(0, { k: 90, c: 11 });
  const basins = [pond, lip].map(s => s.find('.basin'));
  farm.swell = (full, dt) => {
    brim.goal = full;
    if (Math.abs(brim.step(Math.min(dt, 50) / 1000) - full) + Math.abs(brim.v) < 0.002) brim.set(full);
    const size = { w: 1 + brim.value * 0.36, h: 1 + brim.value * 0.14 };
    if (size.w !== farm.pondWidth) basins.forEach(b => b.setAttribute('transform', `scale(${size.w.toFixed(3)} ${size.h.toFixed(3)})`));
    farm.pondWidth = size.w;
    return size;
  };

  const heap = stage.add('', { parent: near });
  const sack = stage.add(art.sackArt(kit, false), { parent: near });
  spot('seeds', heap, {
    at: layout.seeds, pose: 'wriggle',
    bath: () => { const p = layout.seeds(); return { x: p.x, y: p.y - 62 }; },
    touch() {
      if (!this.open) { sfx('rustle'); sack.wiggle(); return; }
      sfx('shaker'); heap.squash(); farm.scatter();
    },
    async perform() { heap.react(500, k => ({ sy: 1 + Math.sin(k * Math.PI) * 0.18, y: -Math.sin(k * Math.PI) * 10 }), 'settle'); farm.scatter(); sfx('shaker', { vol: 0.5 }); },
  });
  addHit(sack, -30, 90);
  kit.tap(sack, pt => { farm.spots.seeds.touch(); farm.onTouch?.(pt); });
  farm.openSack = async () => {
    const s = farm.spots.seeds;
    sfx('pluck', { pitch: 1.6 });
    sack.react(460, k => ({ sy: 1 + Math.sin(k * Math.PI * 4) * 0.14 * (1 - k) }), 'settle');
    await kit.wait(460);
    sack.art(art.sackArt(kit, true));
    const goal = sackSpot(true);
    sack.to({ ...goal, rot: -64 }, 300, 'back');
    await kit.wait(170);
    heap.art(art.seedHeap(kit, seedArt(kit)));
    heap.set({ scale: 0.2 });
    s.open = true;
    heap.to({ scale: 1 }, 420, 'back');
    sfx('thud', { vol: 0.5 });
    sfx('shaker', { vol: 1 });
    farm.scatter();
    await kit.wait(260);
    farm.sackDown = true;
    sfx('rustle');
  };
  const sackSpot = down => { const p = layout.seeds(); return down ? { x: p.x + kit.pos(118, 112), y: p.y + 14 } : { x: p.x, y: p.y + 10 }; };

  const beam = stage.add('', { parent: near, opacity: 0 });
  beam.el.setAttribute('pointer-events', 'none');
  const pool = stage.add(art.poolArt(kit), { parent: near, scale: 0 });
  const cloud = stage.add(art.cloudArt(kit), { parent: near });
  spot('sun', pool, {
    at: layout.sun, pose: 'bask',
    bath: () => { const p = layout.sun(); return { x: p.x, y: p.y - 58 }; },
    touch() { ['C5', 'E5'].forEach(n => kit.note(n, { type: 'choir', ms: 500, vol: 0.35 * volume })); pool.squash(); kit.sparkle(pool.x, pool.y - 20, { n: 5, color: color.sun.light }); },
    async perform() { pool.react(700, k => { const z = 1 + Math.sin(k * Math.PI) * 0.16; return { sx: z, sy: z }; }, 'settle'); kit.ring(pool.x, pool.y, { color: color.sun.light }); },
  });
  kit.frame((_, t) => farm.spots.sun.open && pool.find('.glare')?.setAttribute('transform', `scale(${(1 + Math.sin(t / 600) * 0.03).toFixed(3)})`));

  // --- the cloud: a cushion first, weather later ---
  farm.cloud = { sprite: cloud, up: false, busy: false };
  const face = name => ['asleep', 'awake', 'content'].forEach(k => cloud.find(`.${k}`).setAttribute('display', k === name ? 'inline' : 'none'));
  farm.cloud.face = face;
  prop(cloud, {
    hit: 80,
    touch() {
      if (farm.cloud.up) {
        cloud.squash();
        sfx('squeak', { pitch: 0.7, vol: 0.5 });
        [-30, 0, 30].forEach((dx, i) => kit.after(i * 90, () => farm.rain?.({ x: cloud.x + dx, y: cloud.y + 30 })));
      } else { sfx('boing', farm.cloud.busy ? { pitch: 1.5 } : {}); cloud.squash(); }
    },
  });
  cloud.breathe(0.05, 3200);
  farm.liftCloud = async () => {
    farm.cloud.busy = true;
    face('awake');
    sfx('hum', { pitch: 1.8 });
    cloud.pop();
    await kit.wait(400);
    cloud.to({ y: cloud.y - 60 }, 1500);
    const out = stage.view.x + stage.view.w + 160;
    cloud.to({ x: out }, 1600, 'in').then(async () => {
      farm.cloud.up = true;
      const goal = skySpot();
      cloud.set({ x: -240 + stage.view.x, y: goal.y, scale: 0.72 });
      farm.cloud.busy = false;
      face('content');
      await cloud.to({ x: goal.x }, 5000, 'out');
    });
    await kit.wait(300);
    farm.sunOn();
  };
  farm.sunOn = () => {
    const s = farm.spots.sun;
    s.open = true;
    pool.to({ scale: 1 }, 600, 'back');
    beam.to({ opacity: 1 }, 700);
    ['C4', 'E4', 'G4'].forEach((n, i) => kit.note(n, { type: 'choir', ms: 1100, vol: 0.4, delay: i * 90 }));
  };
  const skySpot = () => kit.pos({ x: 620, y: 96 }, { x: 330, y: 80 });
  // The beam can go for a walk: it rests on the sleeping dog.
  farm.moveBeam = to => { farm.beamAt = to; place(true); };

  // --- little shared effects, given a spray by the game ---
  farm.bubble = p => kit.puff(p.x, p.y - 10, { n: 2, color: color.lagoon.light });
  farm.scatter = () => {};
  farm.splash = p => { kit.puff(p.x, p.y, { n: 8, color: color.lagoon.light }); };
  farm.quiet = on => { volume = on ? 0.5 : 1; };

  // --- colours: greener ground, clearer sky ---
  const greens = [0, 0, 0, 0];
  const greenGoal = i => i === 3 ? { x: stage.w / 2, y: stage.h * 0.6, rx: 2600, ry: 2200 }
    : { x: layout.slot(i).x, y: layout.slot(i).y + 70, rx: kit.pos(250, 210), ry: kit.pos(190, 240) };
  function paintGreen(i) {
    const e = stage.defsEl.querySelector(`.green${i}`);
    const g = greenGoal(i);
    for (const [k, v] of Object.entries({ cx: g.x, cy: g.y, rx: g.rx * greens[i], ry: g.ry * greens[i] })) e.setAttribute(k, v.toFixed(0));
  }
  farm.isGreen = p => greens.some((k, i) => { const g = greenGoal(i); return k > 0 && Math.hypot((p.x - g.x) / g.rx, (p.y - g.y) / g.ry) < k; });
  farm.green = (i, ms = 700) => kit.tween(ms, k => { greens[i] = k; paintGreen(i); }, i === 3 ? 'inOut' : 'back');
  farm.clearSky = k => {
    stage.defsEl.querySelector('.sky-top').setAttribute('stop-color', mix(mix('#9AD4F2', color.sand.base, 0.55), '#7CC9F4', k));
    stage.defsEl.querySelector('.sky-low').setAttribute('stop-color', mix(color.sand.light, '#D8F1FB', k));
  };

  // --- layout ---
  let backdropFor = null;
  function place(gliding = false) {
    const shape = stage.portrait;
    if (backdropFor !== shape) { stage.background(art.backdrop(kit, layout.horizon())); backdropFor = shape; }
    greens.forEach((_, i) => paintGreen(i));
    posts.forEach((p, i) => p.set({ x: -330 + i * 120, y: layout.fence() }));
    barn.set(layout.barn());
    crow.set(layout.scarecrow());
    hen.set({ x: hatTop().x, y: henY() });
    eggs.forEach((e, i) => e.tucked && e.sprite.set(eggSpot(i)));
    bucket.set(layout.bucket());
    pond.set(layout.pond());
    lip.set({ x: layout.pond().x, y: layout.pond().y + 2 });
    heap.set(layout.seeds());
    sack.set({ ...sackSpot(farm.sackDown || farm.spots.seeds.open), rot: farm.spots.seeds.open ? -64 : 0 });
    pool.set(layout.sun());
    const tall = layout.beam();
    if (beam.tall !== tall) { beam.art(art.beamArt(kit, tall)); beam.tall = tall; }
    const b = farm.beamAt ? farm.beamAt() : layout.sun();
    if (gliding) beam.to(b, 900, 'inOut'); else beam.set(b);
    if (!farm.cloud.busy) cloud.set(farm.cloud.up ? skySpot() : { x: layout.sun().x, y: layout.sun().y - 8 });
  }
  farm.place = place;
  farm.dim = need => {
    for (const s of Object.values(farm.spots)) {
      const o = need && s.kind !== need ? 0.6 : 1;
      if (s.sprite.opacity !== o) s.sprite.to({ opacity: o }, 300);
    }
  };
  place();
  return farm;
}
