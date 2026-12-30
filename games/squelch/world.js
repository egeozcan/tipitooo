// The stage of the game: layers, the Mud, the wood, the hand, and who is standing where.
import { createDrops } from './drops.js';
import { createHand } from './hand.js';
import { layoutFor, lerp } from './layout.js';
import { createMud } from './mud.js';
import { createScenery } from './scenery.js';
import { createSounds } from './sounds.js';
import { createTalk } from './talk.js';

// From the bottom to the top. 'back' is the grass behind the puddle, 'fore' the grass in front of it.
const LAYERS = ['sky', 'wood', 'meadow', 'ground', 'light', 'back', 'puddle', 'eyes', 'lipBack', 'well', 'giant', 'arms', 'lip', 'wreath', 'air', 'fore', 'edge', 'top'];
const NOBODY = { next: () => null };

export function createWorld(kit) {
  const { stage } = kit;
  const world = {
    kit, L: layoutFor(stage), layers: {},
    guests: [],                     // everybody who is drawn
    resting: new Map(),             // guest -> { place: L => ({x, y, k}) } for those on the grass
    mode: NOBODY,
    painters: new Set(),            // (ms, now) => puts something in its place
    slipped: false,                 // has anybody lost his boots yet?
  };
  for (const name of LAYERS) world.layers[name] = stage.add('');
  // What is below the front of the lip can't be seen.
  stage.defs('<clipPath id="squelch-surface"><rect x="-1500" y="-3000" width="4200" height="3000"/></clipPath>');
  const surface = world.layers.wood.el.ownerSVGElement.querySelector('#squelch-surface rect');
  world.layers.well.el.setAttribute('clip-path', 'url(#squelch-surface)');
  world.layers.pillar = stage.add('', { parent: world.layers.well });

  world.sounds = createSounds(kit);
  world.talk = createTalk(kit);
  world.mud = createMud(world);
  world.scenery = createScenery(world);
  world.drops = createDrops(world, world.layers.top);
  world.setSurface = y => surface.setAttribute('y', y - 3000);

  world.setMode = mode => {
    world.mode = mode || NOBODY;
    if (world.hand.held) world.mode.down?.(world.hand.pt, true);     // the finger was already there
    return world.mode;
  };
  // Whatever moves with the layout is placed here, every frame and at once when the screen turns. Returns a cancel function.
  world.paint = fn => { world.painters.add(fn); return () => world.painters.delete(fn); };
  // On to the grass: from now on the layout says where he is.
  world.rest = (guest, place) => {
    world.resting.set(guest, { place, hop: 0, high: 1 });
    guest.kick = 0;
    guest.live(world.L.p ? 'fore' : 'back');
  };
  world.unrest = guest => world.resting.delete(guest);
  world.hopOnGrass = guest => {
    const r = world.resting.get(guest);
    if (!r || r.hop > 0.4) return;
    r.hop = r.high = 1;
    world.sounds.voice(guest.who);
    world.drops.burst(guest.x, guest.feet.y - guest.boots.h * guest.k, { n: 5, speed: 300, floor: guest.feet.y });
  };

  // Whatever lies under the finger answers at once.
  world.touched = pt => {
    world.somebody = true;
    if (world.mode.answers?.(pt)) return;
    const { mud, L } = world;
    for (const [guest] of world.resting) if (guest.contains(pt)) { world.hopOnGrass(guest); return; }
    const lily = mud.lilyAt();
    if (mud.shown > 0.9 && !mud.faceless) {
      if (Math.hypot(pt.x - lily.x, pt.y - lily.y + 14) < 62) {
        mud.bounceLily(0.8);
        if (mud.frogHome) mud.hopFrog(); else kit.sfx('bubble', { pitch: 1.3 });
        return;
      }
      if (mud.flowerAt(pt)) return;
      for (const i of [0, 1]) {
        const e = mud.eyeAt(i);
        if (Math.hypot(pt.x - e.x, pt.y - e.y) < 80) {
          mud.wink[i] = 'shut';
          world.sounds.blup(1.3);
          kit.after(420, () => { mud.wink[i] = null; });
          return;
        }
      }
    }
    if (((pt.x - L.cx) / L.rx) ** 2 + ((pt.y - L.S) / L.ry) ** 2 < 1 && mud.shown > 0.9) {
      kit.ring(pt.x, pt.y, { color: '#B0729A' });
      mud.jolt(0.8);
      world.sounds.blup(kit.rand(0.8, 1.2));
      if (kit.chance(0.4)) world.sounds.giggle(0.7);
      return;
    }
    if (world.scenery.touch(pt)) return;
    if (pt.y > L.bank) { world.drops.print(pt); world.sounds.hiss({ type: 'lowpass', from: 700, to: 250, ms: 90, vol: 0.2 }); return; }
    kit.ring(pt.x, pt.y);
    kit.sfx('bubble', { vol: 0.5, pitch: 1.5 });
  };

  world.hand = createHand(world);

  kit.onLayout(() => {
    const before = world.L.p;
    world.L = layoutFor(stage);
    world.scenery.draw();
    world.mud.build();
    world.giant?.build();
    world.setSurface(world.L.S + 34);
    if (before !== world.L.p) {
      world.hand.lose();
      world.drops.clear();
      for (const [guest] of world.resting) guest.live(world.L.p ? 'fore' : 'back');
      world.mode.turned?.(world.L);
    }
    // everything has been drawn anew and must be in its place before the next frame
    paint(0, kit.now());
  });

  kit.frame((ms, t) => {
    const dt = Math.min(ms, 100) / 1000;
    world.hand.tick();
    world.mode.tick?.(dt, t);
    paint(dt, t);
  });

  function paint(dt, t) {
    for (const [guest, r] of world.resting) {
      const p = r.place(world.L);
      if (r.hop > 0) r.hop = Math.max(0, r.hop - dt * 2.4);
      const up = Math.abs(Math.sin(r.hop * Math.PI * 2)) * 46 * r.high * (r.hop > 0.5 ? 1 : 0.4);
      guest.stand(p, up);
      guest.ears = lerp(0.95, guest.ears, Math.exp(-dt * 5));
      guest.wave = lerp(r.hop > 0 || world.cheering ? 1 : -0.2, guest.wave, Math.exp(-dt * 7));
    }
    world.giant?.tick(dt, t);
    for (const fn of world.painters) fn(dt * 1000, t);
    for (const g of world.guests) g.draw(t);
    world.mud.tick(dt);
    world.scenery.tick(dt, t);
    world.drops.tick(dt);
  }
  return world;
}
