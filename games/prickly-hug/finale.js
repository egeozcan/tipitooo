// The first hug that goes "eeek" instead of "pop", and the lantern lullaby after it.
import { SHAPES } from './art-shapes.js';
import { FLOWERS, flowerStem, threadPath } from './art-things.js';
import { LINES } from './lines.js';

const HUG_REACH = 330;
const LULLABY = ['E4', 'G4', 'A4', 'C5', 'A4', 'G4', 'C5'];
const LANTERNS = [
  [{ x: 150, y: 640 }, { x: 85, y: 660 }], [{ x: 95, y: 450 }, { x: 75, y: 480 }], [{ x: 130, y: 265 }, { x: 95, y: 300 }],
  [{ x: 255, y: 105 }, { x: 205, y: 160 }], [{ x: 850, y: 110 }, { x: 400, y: 100 }], [{ x: 1040, y: 240 }, { x: 595, y: 160 }],
  [{ x: 1100, y: 430 }, { x: 705, y: 310 }],
];

// Pim has learnt his lesson: he waits until the child brings him.
export async function bringPimOver(game) {
  const { kit, pim, bubble } = game;
  pim.mood.set('hopeful');
  pim.gazeAt = null;
  bubble.mood.set('full');
  bubble.gazeAt = () => pim.center;
  bubble.sprite.nod();
  kit.instruction(LINES.send, { queue: true });
  game.next = () => ({ drag: [pim.sprite, bubble.sprite] });
  await new Promise(resolve => {
    const drag = kit.drag(pim.sprite, {
      hit: 130,
      lift: 1.05,
      home: pim.spot('home'),
      targets: () => [{ ...bubble.center, r: HUG_REACH }],
      onGrab: () => pim.mood.set('joy'),
      onMiss: () => pim.mood.set('hopeful'),
      onDrop: () => {
        resolve();
        return true;
      },
    });
    game.alsoPlace = () => { drag.home = pim.spot('home'); };
  });
  game.next = () => null;
  game.alsoPlace = null;
}

export async function quietHug(game, flower) {
  const { kit, pim, bubble, sky, sounds } = game;
  sky.everywhere(pt => {
    kit.ring(pt.x, pt.y);
    kit.sfx('tap', { vol: 0.15 });
  });
  sky.hush(true);
  pim.sprite.to({ scale: 1 }, 200);
  bubble.gazeAt = pim.gazeAt = null;
  await pim.mover.go('hug', 260, { height: 30 });
  bubble.mood.set('squeezed');
  pim.mood.set('squeezed');
  bubble.springs.bounce.kick(4);
  await kit.wait(1200);
  sounds.eeek();
  bubble.springs.bounce.kick(1.5);
  await kit.wait(400);
  bubble.mood.set('peeking');
  await kit.wait(450);
  bubble.mood.set('glad');
  bubble.gazeAt = () => pim.at(0, -100);
  pim.mood.set('oh');
  await kit.wait(500);
  bloom(game, flower);
  bubble.mood.set('bliss');
  pim.mood.set('bliss');
  pim.leanIn(0.5);
  sky.hush(false);
  await kit.wait(450);
  sky.everywhere(null);
}

function bloom({ kit, pim }, flower) {
  pim.els.bud.setAttribute('display', 'none');
  const bed = pim.sprite.find('.stuck');
  kit.stage.add(flowerStem(kit), { parent: bed, x: 130, y: -255 });
  const head = kit.stage.add(FLOWERS[flower](kit), { parent: bed, x: 130, y: -255 });
  head.sway(5, 2600);
  head.findAll('.petal').forEach((petal, i) => {
    petal.setAttribute('transform', 'scale(0)');
    kit.after(i * 26, () => kit.tween(380, k => petal.setAttribute('transform', `scale(${Math.max(0, k).toFixed(3)})`), 'back'));
  });
  head.pop();
  kit.sfx('pop', { pitch: 0.9 });
  kit.sfx('sparkle');
  const at = pim.at(130, -255);
  kit.sparkle(at.x, at.y, { n: 16 });
}

// ---- floating home, with the child's own patches as lanterns ----

export async function lanterns(game) {
  const { kit, pim, bubble, sky, sounds } = game;
  const praised = kit.say(LINES.worked);
  sky.sink(2500);
  bubble.mover.go('coda', 2500);
  pim.mover.go('coda', 2500);
  bubble.mood.set('glad');
  bubble.gazeAt = null;
  await kit.wait(250);
  const lights = bubble.holes.map((hole, i) => hangLantern(game, hole, i));
  game.alsoPlace = () => lights.forEach(l => l.settled && l.sprite.set(l.spot()));
  kit.frame(() => lights.forEach(l => l.thread.setAttribute('d', threadPath(l.sprite, bubble.center))));
  kit.instruction(LINES.coda, { queue: true });
  let lit = 0;
  let quiet = 0;
  game.next = () => {
    const dark = lights.find(l => !l.lit && l.settled);
    return dark ? { tap: dark.sprite } : null;
  };

  // The wait for the first tap starts when Tipi asks for it.
  praised.then(() => { quiet = 0; });
  await new Promise(resolve => {
    const light = lantern => {
      if (lantern.lit) return void lantern.sprite.wiggle();
      glow(kit, lantern);
      kit.note(LULLABY[lit], { type: 'bell', ms: 500, vol: 0.6 });
      quiet = 0;
      if (++lit === lights.length) resolve();
    };
    lights.forEach(lantern => kit.tap(lantern.sprite, () => light(lantern), { hit: 75 }));
    // Nobody is left waiting: after a while they light up by themselves, one by one.
    kit.frame(dt => {
      quiet += dt;
      if (quiet < 5000 || lit === lights.length) return;
      light(lights.find(l => !l.lit));
      quiet = 4100;
    });
  });
  game.endTurn();
  bubble.mood.set('bliss');
  pim.mood.set('bliss');
  ['C4', 'E4', 'G4', 'C5'].forEach(pitch => kit.note(pitch, { type: 'choir', ms: 1500, vol: 0.4 }));
  await kit.wait(350);
  sounds.eeek(0.1);
  pim.leanIn(0.9);
  bubble.springs.sway.kick(-30);
  await kit.wait(1000);
}

function hangLantern({ kit, bubble }, hole, i) {
  const { stage, color } = kit;
  const from = hole.sprite.center();
  const spot = () => kit.pos(...LANTERNS[i]);
  const night = hole.slots.map(s => `<path d="${SHAPES[s.shape].d}" transform="translate(${s.x} ${s.y})"/>`).join('');
  const thread = stage.add(`<path fill="none" stroke="${color.snow.base}" stroke-width="4" opacity=".7"/>`, { layer: 'back' }).find('path');
  const sprite = stage.add(`
    <g class="halo" opacity="0"><circle r="135" fill="${color.sun.light}" opacity=".22"/><circle r="105" fill="${color.sun.light}" opacity=".35"/></g>
    ${hole.sprite.find('.placed').innerHTML}
    <g class="night" fill="${color.ink.base}" opacity=".5">${night}</g>`, { ...from, scale: hole.badgeSize * bubble.size, layer: 'front' });
  hole.sprite.remove();
  const lantern = { sprite, thread, spot, lit: false, settled: false };
  kit.wait(i * 70).then(() => {
    kit.sfx('pop', { pitch: 1.1 + i * 0.08, vol: 0.4 });
    return sprite.to({ ...spot(), scale: hole.picture ? 0.5 : 0.75 }, 750, 'back');
  }).then(() => {
    lantern.settled = true;
    sprite.set(spot());
    sprite.float(7, 2600 + i * 170);
  });
  return lantern;
}

function glow(kit, lantern) {
  const { sprite } = lantern;
  lantern.lit = true;
  sprite.pop();
  const halo = sprite.find('.halo');
  const night = sprite.find('.night');
  kit.tween(420, k => {
    halo.setAttribute('opacity', k);
    night.setAttribute('opacity', 0.5 * (1 - k));
  });
  kit.sparkle(sprite.x, sprite.y, { color: kit.color.sun.light, n: 10 });
}
