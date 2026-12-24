// Puts everybody in their places and keeps what the chapters of the story share.
import { makeSpace, FRIEND } from './layout.js';
import { Scenery } from './scenery.js';
import { Rack } from './rack.js';
import { Pile } from './pile.js';
import { Trudy } from './trudy.js';
import { Friend } from './friend.js';
import { Phone } from './phone.js';
import { Cord } from './cord.js';
import { bendDefs } from './bend.js';
import { chooseVisitor, visitorNoise } from './visitors.js';

export const ROUND_TONES = ['tangerine', 'lagoon', 'berry', 'leaf'];

export function buildWorld(kit) {
  const space = makeSpace(kit);
  kit.stage.defs(bendDefs(kit, ['jelly', 'snip', 'twirl']));
  const sand = tapSand(kit);
  const scenery = new Scenery(kit, space);
  const rack = new Rack(kit, space);
  const visitor = chooseVisitor(kit);

  const world = {
    kit, space, scenery, rack, visitor,
    friends: {},
    lines: [],         // the shape drawn in each round, for the rope and the last joke
    move: () => null,  // what the child should do now
  };
  world.pile = new Pile(kit, space, () => {
    visitorNoise(kit, visitor.id, 0.3);
    world.trudy.glance({ x: world.trudy.x, y: -900 });
  });
  // Behind Trudy's back: friends come out from there.
  const home = () => space.toStage(FRIEND);
  for (const id of ['jelly', 'snip', 'twirl']) {
    const hidden = () => ({ ...space.place('trudy'), scale: 0.5 });
    world.friends[id] = new Friend(kit, id, id === 'jelly' ? home : hidden);
    if (id !== 'jelly') world.friends[id].sprite.set({ opacity: 0 });
  }
  world.home = home;
  world.trudy = new Trudy(kit, space);
  world.phone = new Phone(kit, space);
  world.pile.onBonk = () => { world.trudy.sprite.squash(); world.trudy.setEyes('shut'); kit.after(260, () => world.trudy.setEyes()); };
  world.watchPhone = () => { world.trudy.watch = () => world.phone.body.center(); };
  world.watchPhone();

  world.newCord = tone => {
    const stroke = world.phone.startLine();
    world.cord = new Cord(kit, space, kit.color[tone], stroke, () => world.trudy.hand());
    return world.cord;
  };
  sand.onTap = pt => pokeSand(world, pt);
  return world;
}

// One touch area over everything visible, at the very back.
function tapSand(kit) {
  const s = kit.stage.add('<rect fill="transparent"/>', { layer: 'back' });
  const rect = s.find('rect');
  kit.onLayout(() => {
    const { x, y, w, h } = kit.stage.view;
    for (const [k, v] of Object.entries({ x, y, width: w, height: h })) rect.setAttribute(k, v);
  });
  kit.tap(s, pt => s.onTap?.(pt));
  return s;
}

const LOST = 8000; // two taps on bare sand within this time ask for the hint hand
function pokeSand(world, pt) {
  const { kit, phone } = world;
  kit.puff(pt.x, pt.y, { color: kit.color.sand.light, n: 6 });
  kit.ring(pt.x, pt.y);
  kit.sfx('tap', { pitch: 0.7 });
  if (!phone.live || phone.dragging) return;
  phone.beckon(pt);
  if (phone.t - (world.lastSand ?? -LOST) < LOST) kit.showHint();
  world.lastSand = phone.t;
}
