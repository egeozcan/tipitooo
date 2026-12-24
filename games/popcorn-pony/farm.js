// Sets the stage: everybody and everything on the farm, in the right order from back to front.
import { audienceDefs } from './art-audience.js';
import { chickDefs, GEAR } from './art-chick.js';
import { farmDefs, fenceSvg, sceneSvg, skies, yardSvg } from './art-farm.js';
import { ponyDefs } from './art-pony.js';
import { createAudience } from './audience.js';
import { createChicks } from './chicks.js';
import { createEffects } from './effects.js';
import { createLayout } from './layout.js';
import { createManners } from './manners.js';
import { createPony } from './pony.js';
import { createPopcorn } from './popcorn.js';
import { createRides } from './rides.js';
import { createSounds } from './sounds.js';
import { createStack } from './stack.js';
import { createTalk } from './talk.js';

const NEAR_FINGER = 75;

export function createFarm(kit) {
  const { stage } = kit;
  stage.defs(farmDefs(kit.pick(skies(kit))) + ponyDefs + chickDefs + audienceDefs);

  const layout = createLayout(kit);
  const sounds = createSounds(kit);
  const talk = createTalk(kit);
  const effects = createEffects(kit);

  // Touches on nothing in particular end up on the ground, the lowest thing there is.
  const ground = stage.add('<rect x="-1500" y="-1500" width="4200" height="4200" fill="transparent"/>', { layer: 'back' });
  const fence = stage.add('');
  const stack = createStack(kit, layout, sounds);
  const stackTouch = stage.add('');
  const yard = stage.add('');
  // Night and snow of the finale go in front of the farm, but behind popcorn, chicks and Dumpling.
  const dusk = stage.add(`<rect x="-1500" y="-1500" width="4200" height="4200" fill="${kit.color.grape.shade}" pointer-events="none"/>`, { opacity: 0 });
  dusk.el.setAttribute('display', 'none');
  const settled = stage.add('');
  const pony = createPony(kit, layout);
  const audience = createAudience(kit, { layout, pony, sounds });
  const popcorn = createPopcorn(kit, layout, pony.shadow);
  stack.tagsAbove = pony.shadow;
  const chicks = createChicks(kit, { layout, pony, stack, sounds });
  const manners = createManners(kit, { pony, audience, sounds });
  const rides = createRides(kit, { layout, pony, manners, stack, chicks, popcorn, audience, sounds, talk, effects });
  const gears = [...kit.shuffle(GEAR.filter(g => g !== 'sledge')), 'sledge'];
  gears.forEach(gear => chicks.add(gear));

  const farm = { layout, sounds, talk, effects, stack, pony, audience, popcorn, chicks, manners, rides, dusk, settled, riding: false, tray: null };
  chicks.quiet = () => farm.riding;

  kit.onLayout(() => {
    const place = layout.place();
    stage.background(sceneSvg(kit, place));
    yard.art(yardSvg(kit, place));
    fence.art(fenceSvg(kit, place.fence));
    seatAudience();
    stackTouch.art(`<path d="${stairs()}" fill="transparent"/>`);
    stack.rebuild();
    audience.rebuild();
    popcorn.relayout();
    farm.tray?.relayout();
  });

  // On a wide screen they watch from the yard, on a tall one from the hill far behind fence and hay.
  function seatAudience() {
    const behind = stage.portrait ? fence.el : dusk.el;
    for (const w of [audience.cow, ...audience.ducks]) behind.parentNode.insertBefore(w.sprite.el, behind);
  }

  // The outline of the whole stack as one touch area.
  function stairs() {
    const { ground: g, stack: { x, w, h } } = layout.place();
    const n = 5;
    const steps = Array.from({ length: n }, (_, i) => `V${g - (h / n) * (i + 1)}H${x + (w / n) * (i + 1)}`).join('');
    return `M${x} ${g + 6}${steps}V${g + 6}Z`;
  }

  kit.tap(ground, pt => {
    kit.ring(pt.x, pt.y);
    kit.sfx('rustle');
    effects.straw(pt.x, pt.y, 1);
    popcorn.hopNear(pt, NEAR_FINGER);
  });
  kit.tap(pony.touch, () => { rides.poke(); });
  kit.tap(stackTouch, pt => { tapBale(pt); });
  kit.tap(stack.vaneTouch, () => {
    stack.press(layout.bales + 2, { vol: 0.4 });
    kit.sfx('click');
  });
  stack.clouds.forEach((cloud, i) => kit.tap(cloud, () => {
    stack.press(layout.bales + 3 + i, { vol: 0.4 });
    kit.sfx('bubble', { pitch: 0.6, vol: 0.5 });
  }));
  kit.tap(audience.cow.sprite, () => { audience.moo(); });
  audience.ducks.forEach((duck, i) => kit.tap(duck.sprite, () => { audience.quack(i); }));
  kit.tap(audience.mouse.sprite, () => { audience.peek(); });

  // Every bale answers with its note, and with how many pops it takes to get there.
  function tapBale(pt) {
    const i = layout.baleAt(pt.x);
    stack.press(i);
    popcorn.hopOnBale(i);
    if (farm.riding || i <= pony.k) return;
    stack.tag(i, i - pony.k, 1500);
    talk.count(i - pony.k);
  }

  return farm;
}
