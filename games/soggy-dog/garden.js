// The patch: three slots and, for the last round, a strip with five holes.
// Each plant shows what it needs, and answers what it gets.
import { patchArt, turfArt, moundArt, beakArt, sproutDroopy, budArt, PLANTS, smallFlower } from './garden-art.js';
import { FLOWER_TINT } from './bits-art.js';
import { clamp, lerp } from './spring.js';

const HOLES = 5;
const STRINGS = ['C5', 'D5', 'E5', 'G5', 'A5'];
const f = v => v.toFixed(2);

export function createGarden(kit, layout, farm) {
  const { stage, color } = kit;
  const layer = farm.layers.garden;
  const add = (markup, opts) => stage.add(markup, { parent: layer, ...opts });
  const bed = add('');
  const turf = addTurf(); // grass over the patch, wherever the ground is green by now
  const lastSoil = add('');
  const lastTurf = addTurf();
  lastTurf.set({ opacity: 0 });
  for (const s of [bed, lastSoil]) kit.tap(s, pt => farm.dig(pt, true));
  const strip = add('');
  untouchable(strip); // its flowers answer through one big touch area
  // Far to near: the middle slot stands a little further back.
  const rows = [1, 0, 2].reduce((o, i) => ({ ...o, [i]: add('') }), {});
  const slots = [0, 1, 2].map(i => ({ i, at: () => ({ x: layout.slot(i).x - 30, y: layout.slot(i).y }), row: rows[i], stage: 'none' }));
  const holes = Array.from({ length: HOLES }, (_, i) => ({ i, at: () => layout.hole(i), stage: 'none', small: true }));
  const garden = { slots, holes, strip: false, active: -1, bed };

  // Lets a finger through to whatever lies beneath. Without it, art that has no answer of its own swallows the touch.
  function untouchable(s) { s.el.setAttribute('pointer-events', 'none'); return s; }
  function addTurf() { return untouchable(add('<g clip-path="url(#soggy-dog-green)"><g class="grass"></g></g>')); }
  function lay(sod, size, x, y) {
    const grass = sod.find('.grass');
    if (sod.wide !== size.w) { grass.innerHTML = turfArt(kit, size); sod.wide = size.w; }
    grass.setAttribute('transform', `translate(${x} ${y})`);
  }

  const seen = () => (garden.active === 3 ? holes : garden.active >= 0 ? [slots[garden.active]] : []);
  garden.current = seen;
  garden.target = () => {
    const p = garden.active === 3 ? kit.pick(holes).at() : slots[Math.max(0, garden.active)].at();
    return { x: p.x + kit.rand(-34, 34), y: p.y - kit.rand(4, 40) };
  };

  // --- making things ---
  function open(slot) {
    const parent = slot.small ? strip : slot.row;
    slot.mound = untouchable(stage.add(moundArt(kit, false, slot.small ? 46 : 78), { parent, ...slot.at() }));
    slot.thing = stage.add('', { parent, ...slot.at() });
    slot.stage = 'empty';
  }
  garden.openSlot = (i, kind, sprouted) => {
    const slot = slots[i];
    garden.active = i;
    slot.kind = kind;
    open(slot);
    farm.addHit(slot.thing, -30, 80);
    kit.tap(slot.thing, () => garden.onTouch?.(slot));
    slot.mound.set({ scale: 0 });
    slot.mound.to({ scale: 1 }, 350, 'back');
    if (sprouted) { slot.thing.art(sproutDroopy(kit)); slot.stage = 'droopy'; }
  };
  garden.openStrip = kinds => {
    garden.active = 3;
    garden.strip = true;
    holes.forEach((h, i) => {
      h.kind = kinds[i % kinds.length];
      open(h);
      h.mound.set({ scale: 0 });
      kit.after(i * 90, () => { h.mound.to({ scale: 1 }, 350, 'back'); kit.sfx('pop', { pitch: 0.6 + i * 0.1, vol: 0.4 }); });
    });
    place();
    // One touch area for the whole strip.
    const size = layout.stripSize();
    garden.stripTouch = stage.add(`<rect class="strip-touch" x="${-size.w / 2}" y="${-size.h / 2 - 40}" width="${size.w}" height="${size.h + 40}" rx="50" fill="transparent"/>`, { parent: layer, ...layout.strip() });
    kit.tap(garden.stripTouch, pt => garden.onTouch?.(holes.reduce((a, b) => (Math.hypot(a.at().x - pt.x, a.at().y - pt.y) < Math.hypot(b.at().x - pt.x, b.at().y - pt.y) ? a : b))));
  };

  // --- what it does with a load ---
  garden.seedsIn = (slot, delay = 0) => kit.after(delay, () => {
    slot.stage = 'beaks';
    const many = slot.small ? [[0, 0.72, 1]] : [[-38, 0.72, 1], [36, 0.76, 0.9], [0, 0.94, 0.8]];
    slot.thing.art(many.map(([x, s], i) => `<g class="chick" data-i="${i}" transform="translate(${x} ${x ? -6 : 4}) scale(${s})"><g class="nest" transform="scale(0)">${beakArt(kit)}</g></g>`).join(''));
    slot.thing.findAll('.nest').forEach((n, i) => kit.after(i * 110, () => {
      kit.sfx('pluck', { pitch: many[i][2] * (slot.small ? 1.1 + slot.i * 0.08 : 1), vol: 0.8 });
      kit.puff(slot.at().x + many[i][0], slot.at().y - 10, { n: 3, color: color.cocoa.light });
      kit.tween(320, k => n.setAttribute('transform', `translate(0 ${f(-46 * (1 - k))}) scale(${f(Math.min(1.1, k * 1.3))} ${f(k)})`), 'bounce');
    }));
  });

  // Three gulps, soil going dark. The sprout shows them travelling up its stem.
  garden.drink = async slot => {
    slot.gulping = true;
    slot.mound.art(moundArt(kit, true, slot.small ? 46 : 78));
    const bump = slot.stage === 'droopy' ? [[0, 0], [-3, -50], [-24, -102], [-62, -84]] : null;
    if (bump) slot.thing.find('.droop').insertAdjacentHTML('beforeend', `<circle class="gulp" r="0" fill="${color.lime.light}"/>`);
    for (let g = 0; g < 3; g++) {
      if (!slot.small || slot.i === 0) kit.sfx('bubble', { pitch: 1 + g * 0.2 });
      slot.thing.react(230, k => ({ sx: 1 + Math.sin(k * Math.PI) * 0.1, sy: 1 - Math.sin(k * Math.PI) * 0.08 }), 'settle');
      await kit.tween(230, k => {
        if (!bump) return;
        const s = clamp(k * 3, 0, 2.99), i = Math.floor(s), c = slot.thing.find('.gulp');
        c?.setAttribute('cx', f(lerp(bump[i][0], bump[i + 1][0], s - i)));
        c?.setAttribute('cy', f(lerp(bump[i][1], bump[i + 1][1], s - i)));
        c?.setAttribute('r', f(6 + Math.sin(Math.PI * k) * 9));
      }, 'linear');
    }
    slot.gulping = false;
  };

  const setGrow = (slot, tall, wide = 1 + (1 - tall) * 0.35) => slot.thing.find('.grow')?.setAttribute('transform', `scale(${f(wide)} ${f(Math.max(0.01, tall))})`);
  function setBloom(slot, k) {
    const b = slot.thing.find('.bloom');
    const [x, y] = b.dataset.at.split(' ');
    b.setAttribute('transform', `translate(${x} ${y}) scale(${f(Math.max(0.001, k))}) translate(${-x} ${-y})`);
  }

  // Trembles, shoots up in three jerks past its full height, sways back, opens.
  garden.shootUp = async (slot, { onJerk } = {}) => {
    const { thing } = slot;
    thing.react(300, k => ({ x: Math.sin(k * 40) * 4 }), 'settle');
    kit.sfx('rustle', { vol: 0.6 });
    await kit.wait(260);
    slot.stage = 'grown';
    thing.set({ rot: 0 });
    thing.art(`<g class="grow">${PLANTS[slot.kind](kit)}</g>`);
    setBloom(slot, 0.12);
    let from = 0.12;
    const jerks = [0.42, 0.76, 1.14];
    for (let i = 0; i < 3; i++) {
      kit.sfx('slide', { pitch: 0.75 + i * 0.25, vol: 0.8 });
      onJerk?.(i, jerks[i]);
      kit.puff(slot.at().x, slot.at().y - 8, { n: 4, color: color.cocoa.light });
      await kit.tween(170, k => setGrow(slot, lerp(from, jerks[i], k)), 'back');
      from = jerks[i];
      if (i < 2) await kit.wait(70);
    }
    kit.tween(700, k => setGrow(slot, lerp(1.14, 1, k)), 'elastic');
    thing.react(900, k => ({ rot: Math.sin(k * Math.PI * 4) * 6 * (1 - k) }), 'settle');
    await kit.wait(120);
    kit.sfx('sparkle');
    const top = slot.at();
    kit.sparkle(top.x + 20, top.y - (slot.kind === 'pumpkin' ? 100 : 230), { n: 16 });
    kit.tween(620, k => setBloom(slot, k), 'elastic').then(() => thing.sway(1.2, 3400));
    await kit.wait(260);
  };

  garden.budUp = async (slot, delay = 0) => {
    await kit.wait(delay);
    slot.stage = 'bud';
    slot.thing.art(`<g class="grow" transform="scale(1 0)">${budArt(kit, color[FLOWER_TINT[slot.kind]].base)}</g>`);
    slot.thing.set({ scale: slot.small ? 0.66 : 1 });
    kit.sfx('slide', { pitch: 1.1 + (slot.small ? slot.i * 0.1 : 0), vol: 0.5 });
    await kit.tween(420, k => setGrow(slot, k), 'back');
  };
  garden.warm = async slot => {
    slot.stage = 'warm';
    slot.thing.react(700, k => ({ sy: 1 + Math.sin(k * Math.PI) * 0.22, sx: 1 - Math.sin(k * Math.PI) * 0.1 }), 'settle');
    kit.sfx('hum', { pitch: 1.6 });
    await kit.wait(680);
  };
  // The strip's flowers open behind the big fluff.
  garden.bloomStrip = () => {
    lastTurf.set({ opacity: 1 }); // the last brown corner
    holes.forEach(openHole);
  };
  const openHole = h => {
    h.stage = 'grown';
    h.thing.set({ scale: 1, rot: 0 });
    h.thing.art(smallFlower(kit, h.kind, 88 + (h.i % 2) * 22));
    h.thing.sway(3, 2600);
    h.mound.art(moundArt(kit, true, 46));
  };

  // "This is what I need": bigger than what it does all the time.
  garden.actOut = slot => {
    const t = slot.thing;
    if (slot.stage === 'droopy') { t.react(600, k => ({ rot: -Math.sin(k * Math.PI) * 14, x: -Math.sin(k * Math.PI) * 14 }), 'settle'); kit.sfx('rustle', { pitch: 0.6 }); slot.eager = 600; }
    if (slot.stage === 'empty') { slot.mound.squash(); kit.puff(slot.at().x, slot.at().y - 26, { n: 6, color: color.sand.base }); kit.sfx('rustle'); }
    if (slot.stage === 'beaks') { slot.eager = 600; t.react(420, k => ({ y: -Math.abs(Math.sin(k * Math.PI * 3)) * 12 }), 'settle'); [0, 110, 220].forEach((d, i) => kit.after(d, () => { kit.sfx('click'); kit.sfx('squeak', { pitch: 1.5 + i * 0.1, vol: 0.5 }); })); }
    if (slot.stage === 'bud') { slot.eager = 600; for (let i = 0; i < 5; i++) kit.after(i * 80, () => kit.sfx('click', { pitch: 1.2, vol: 0.6 })); }
    if (slot.stage === 'warm') { t.wiggle(); kit.sfx('giggle', { pitch: 1.5 }); }
    if (slot.stage === 'grown') enjoy(slot);
  };
  // A grown plant belongs to its guest, who answers with it; the last flowers are plucked like strings.
  function enjoy(slot) {
    slot.thing.wiggle();
    if (slot.guest?.saved) slot.guest.touch();
    else kit.note(STRINGS[slot.small ? slot.i : kit.int(0, 4)], { type: 'pluck', vol: 0.7 });
  }
  garden.cough = slot => { slot.thing.react(420, k => ({ x: Math.sin(k * 26) * 7 * (1 - k), sy: 1 - Math.sin(k * Math.PI) * 0.12 }), 'settle'); kit.sfx('sneeze', { pitch: 1.9, vol: 0.4 }); };

  // --- never quite still ---
  let peeped = 0;
  garden.step = (dt, t) => {
    const sun = layout.sun();
    for (const slot of [...slots, ...holes]) {
      if (!slot.thing || slot.stage === 'none') continue;
      const eager = (slot.eager = Math.max(0, (slot.eager || 0) - dt)) > 0 ? 1 : 0;
      if (slot.stage === 'droopy') {
        slot.thing.find('.pant')?.setAttribute('transform', `translate(0 8) scale(1 ${f(1 + Math.abs(Math.sin(t / (eager ? 60 : 150))) * (eager ? 0.9 : 0.4))}) translate(0 -8)`);
        slot.thing.find('.droop')?.setAttribute('transform', `rotate(${f(Math.sin(t / 700) * 2 - 1)})`);
      }
      if (slot.stage === 'beaks') slot.thing.findAll('.gape').forEach((g, i) => {
        const wide = slot.gulping ? Math.abs(Math.sin(t / 73)) : 0.35 + 0.65 * Math.abs(Math.sin(t / (eager ? 70 : 230) + i * 1.3 + slot.i));
        g.setAttribute('transform', `scale(1 ${f(wide)})`);
      });
      if (slot.stage === 'bud') {
        const way = Math.sign(sun.x - slot.at().x) || 1;
        slot.thing.set({ rot: way * (9 + Math.sin(t / 900) * 3 + eager * 8) + Math.sin(t / (eager ? 18 : 26) + slot.i) * (1.6 + eager * 2) });
      }
    }
    if (seen().some(s => s.stage === 'beaks' && !s.gulping) && (peeped += dt) > 900) { peeped = 0; kit.sfx('squeak', { pitch: 1.6, vol: 0.27 }); }
  };

  function place() {
    const p = layout.patch();
    bed.set({ x: p.x, y: p.y });
    if (bed.wide !== p.w) { bed.art(patchArt(kit, p)); bed.wide = p.w; }
    lay(turf, p, p.x, p.y);
    if (garden.strip) placeStrip();
    for (const s of [...slots, ...holes]) { s.mound?.set(s.at()); s.thing?.set(s.at()); s.onPlace?.(); }
  }
  function placeStrip() {
    const size = layout.stripSize(), mid = layout.strip();
    const corner = { x: mid.x - size.w / 2, y: mid.y - size.h / 2 };
    if (lastSoil.wide !== size.w) { lastSoil.art(patchArt(kit, size)); lastSoil.wide = size.w; }
    lastSoil.set(corner);
    lay(lastTurf, size, corner.x, corner.y);
    const touch = garden.stripTouch?.set(mid).find('.strip-touch');
    touch?.setAttribute('x', -size.w / 2);
    touch?.setAttribute('width', size.w);
  }
  garden.place = place;
  place();
  return garden;
}
