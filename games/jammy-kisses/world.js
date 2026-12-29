// Everything on the stage and the one clock that moves it.
import { barnDefs, barnSvg, lanternSvg } from './art-barn.js';
import { brunoDefs } from './art-bruno.js';
import { faceDefs, recipes } from './art-faces.js';
import { roosterDefs } from './art-rooster.js';
import { jarDefs } from './art-print.js';
import { Bruno } from './bruno.js';
import { createGlide } from './glide.js';
import { createHand } from './hand.js';
import { createKisser } from './kiss.js';
import { createLayout } from './layout.js';
import { createPull } from './pull.js';
import { createSounds } from './sounds.js';
import { createTalk } from './talk.js';

export function createWorld(kit) {
  const { stage } = kit;
  // Elements of the game's own, made from a piece of its own markup.
  const nursery = stage.add('', { layer: 'back', opacity: 0 });
  const svg = tag => { nursery.artEl.innerHTML = `<${tag}/>`; const el = nursery.artEl.firstChild; el.remove(); return el; };

  stage.defs(barnDefs(kit) + faceDefs() + brunoDefs() + jarDefs() + roosterDefs());
  const world = {
    kit, svg, L: createLayout(kit), glide: createGlide(kit), sound: createSounds(kit), recipes: recipes(kit),
    t: 0, phase: 'play', wagon: null, old: null, next: null, hush: false, post: null, rider: null, lump: null, given: [], clean: true, onGlass: false,
    onSmack: () => {}, move: () => null,
    sleepers: () => world.wagon?.sleepers || [],
  };
  world.talk = createTalk(kit);

  const night = stage.background('');
  world.lantern = stage.add(lanternSvg(kit), { layer: 'back' });
  world.lantern.el.setAttribute('pointer-events', 'none');
  world.bruno = new Bruno(world);

  const blobSprite = stage.add('<path/><path class="light" opacity=".35"/>', { layer: 'front' });
  world.blob = {
    el: blobSprite.el,
    set: d => { blobSprite.find('path').setAttribute('d', d); },
    color: c => blobSprite.find('path').setAttribute('fill', c),
  };
  // Behind the lips: the cheek is pulled by them.
  world.bruno.tube.el.before(blobSprite.el);
  world.gum = stage.add('', { layer: 'front' }).artEl;
  world.dim = stage.add(`<rect x="-1500" y="-1500" width="4200" height="4200" fill="${kit.color.ink.shade}"/>`, { layer: 'back', opacity: 0 });
  world.dim.el.setAttribute('pointer-events', 'none');

  world.kisser = createKisser(world);
  world.pull = createPull(world);
  world.hand = createHand(world);
  world.refreshLump = wagon => world.lump?.wagon === wagon && world.lump.refresh(wagon);
  world.drawLump = (wagon, t) => world.lump?.wagon === wagon && world.lump.draw(wagon, t);
  world.landed = () => world.sound.cabbage();
  world.kissPlace = (f, side = 0) => {
    const { L } = world;
    if (f.onPost) return { ...L.kissing(L.post.bruno), x: L.post.bruno, rot: L.portrait ? -5 : -7 };
    return L.kissing(f.rest().x + side * 46);
  };

  kit.onLayout(() => {
    night.innerHTML = barnSvg(kit, world.L);
    world.lantern.set(world.L.lantern);
    if (world.pull.held) world.pull.cancel();
    world.kisser.letGoAll();
    for (const w of new Set([world.wagon, world.old, world.next])) w?.build();
    world.post?.relayout();
    world.onTurn?.();
  });

  const steps = [];
  world.onStep = fn => { steps.push(fn); return () => steps.splice(steps.indexOf(fn), 1); };
  const step = (dt, t) => {
    world.t = t;
    world.kisser.step(dt);
    world.bruno.step(dt, t);
    for (const w of new Set([world.old, world.wagon, world.next])) w?.step(dt, t);
    world.post?.step(dt, t);
    world.pull.step(dt);
    world.rider?.step(dt, t);
    for (const fn of [...steps]) fn(dt, t);
  };
  kit.frame(step);
  world.settle = () => step(0, kit.now()); // puts everything in its place before the first picture

  // Resolves as soon as test() is true. Looks once per frame.
  world.until = test => new Promise(done => {
    if (test()) return done();
    const stop = kit.frame(() => { if (test()) { stop(); done(); } });
  });
  return world;
}
