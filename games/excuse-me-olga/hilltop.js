// The road ends on a hilltop. Everybody looks at the sunset, Olga most elegantly of all.
// There are three last jokes, a different one three plays running, and the child's poke is the punchline.
import { Acting } from './acting.js';
import { Farmer, Friend, travel } from './cast.js';
import { FRIENDS } from './friends.js';
import { LINES } from './lines.js';
import { BEAK, lerp, measure, up } from './neck.js';
import { Olga } from './olga.js';
import { plum } from './olga-art.js';
import { color, line, mix } from './paper.js';
import { Wagon } from './ride.js';
import * as scenery from './scenery.js';

const SPOT = {
  wide: { crest: 560, olga: { x: 250, y: 545, scale: 0.7 }, helga: { x: 670, y: 545, scale: 0.7 }, sun: { x: 1040, y: 230 }, wagon: { x: 860, y: 575, scale: 0.5 }, friend: i => ({ x: 480 + 125 * i, y: 760 }), farmer: { x: 395, y: 742 } },
  tall: { crest: 790, olga: { x: 230, y: 800, scale: 0.7 }, helga: { x: 590, y: 824, scale: 0.6 }, sun: { x: 600, y: 230 }, wagon: { x: 560, y: 800, scale: 0.4 }, friend: i => ({ x: 100 + 120 * i, y: 1090 }), farmer: { x: 405, y: 1000 } },
};
const LAST_ONE_WAITS = 6000;

const hillside = crest => {
  const grass = mix(color.leaf.light, color.sun.light, 0.35), front = mix(color.leaf.light, color.sun.base, 0.22);
  return `<rect x="-1500" y="-1500" width="4200" height="4200" fill="url(#excuse-me-olga-dusk)"/>
  <path d="M-1500 ${crest - 30}Q-900 ${crest - 190}-300 ${crest - 60}T900 ${crest - 90}T2700 ${crest - 40}V${crest + 400}H-1500Z" fill="${mix(mix(color.berry.light, color.grape.light, 0.45), color.sand.light, 0.35)}"/>
  <path d="M-1500 ${crest + 190}C-700 ${crest + 40} 100 ${crest - 30} 620 ${crest - 6}S1800 ${crest + 60} 2700 ${crest + 210}V2700H-1500Z" fill="${grass}"/>
  <path d="M-1500 ${crest + 330}C-700 ${crest + 180} 100 ${crest + 110} 640 ${crest + 120}S1800 ${crest + 180} 2700 ${crest + 330}V2700H-1500Z" fill="${front}"/>
  ${[[40, 200, 1], [560, 70, 0.7], [1160, 130, 1], [-160, 260, 1.2], [1360, 260, 1.3]].map(([x, y, k]) => scenery.tuft(x, crest + y, k, mix(front, color.leaf.base, 0.5))).join('')}
  ${[[110, 230, 1], [700, 100, 0.7], [1090, 250, 1]].map(([x, y, k]) => scenery.daisy(x, crest + y, k)).join('')}`;
};

// Helga, the sister. There is a barn under her feathers, weathercock and all.
const barnHump = () => {
  const c = plum();
  return `<path d="M-150-60L-108-196L0-262L108-196L150-60Z" fill="${c.base}"/><path d="M50-232L108-196L150-60H70Z" fill="${c.shade}"/><path d="M-120-150L-96-190L-20-238Q-70-190-92-140Z" fill="${c.light}" opacity=".6"/>
    ${line('M0-258V-310M-20-294H20', color.ink.light, 6)}<path d="M-22-312C-10-310-4-322 10-320C16-330 26-322 21-316L28-311L18-307C11-298-11-298-22-312Z" fill="${color.sun.shade}"/>`;
};
const barnInside = () => {
  const c = plum();
  return `<g transform="translate(0 8)"><path d="M-116 140V-122L-92-150H92L116-122V140Z" fill="${c.light}" opacity=".28"/>${line('M-112 130V-120M112 130V-120', c.pale, 9)}${line('M-108-10H-60M60-10H108M-108 50H-60M60 50H108', c.light, 7)}
    <path d="M-52 134V14H52V134Z" fill="${c.light}" opacity=".45"/>${line('M-52 134V14H52V134M-48 18L48 130M48 18L-48 130', c.pale, 7)}
    <g class="window"><rect x="-26" y="-112" width="52" height="44" rx="6" fill="${c.shade}"/><rect class="pane" x="-26" y="-112" width="52" height="44" rx="6" fill="${color.sun.light}" opacity="0"/>${line('M0-112V-68M-26-90H26', c.pale, 6)}</g></g>`;
};

export async function hilltop(kit, yard, ending) {
  const { stage } = kit, { sounds, air } = yard;
  const spot = () => SPOT[stage.portrait ? 'tall' : 'wide'];
  let now = 0, touch = null, next = null;

  // --- the picture ---
  const back = stage.add('', { layer: 'back' });
  const blue = stage.add(`<rect x="-1500" y="-1500" width="4200" height="4200" fill="${mix(color.ocean.light, color.grape.light, 0.4)}"/>`, { layer: 'back', opacity: 0 });
  const sun = stage.add(scenery.sun(), { layer: 'back' });
  const hill = stage.add('', { layer: 'back' });
  const chill = stage.add(`<rect x="-1500" y="-1500" width="4200" height="4200" fill="${mix(color.ocean.base, color.grape.base, 0.4)}"/>`, { layer: 'back', opacity: 0 }); // evening on the grass
  const halo = stage.add('<circle r="560" fill="url(#excuse-me-olga-warmth)"/>', { layer: 'back', opacity: 0 });
  const wagon = new Wagon(kit, yard, spot().wagon, { crew: false });
  const olga = new Olga(kit);
  const acting = new Acting(kit, olga, sounds);
  const birds = [[olga, acting]];
  let helga = null, helgaActs = null;
  if (ending === 1) {
    helga = new Olga(kit, { name: 'helga', bow: color.lagoon, hump: barnHump(), inside: barnInside() });
    helgaActs = new Acting(kit, helga, sounds);
    helgaActs.build = { w: 1.35, h: 1.06 };
    helga.sprite.back();
    birds.push([helga, helgaActs]);
  }
  wagon.sprite.back();
  const farmer = new Farmer(kit);
  farmer.holds(false);
  farmer.arms([-62, -78], [62, -78]);
  const friends = Object.keys(FRIENDS).map(who => new Friend(kit, sounds, who));
  friends.forEach((f, i) => {
    f.appear(spot().friend(i), { scale: 0.55 });
    if (yard.friends.cow.capped && f.who === 'rooster') f.find('.cap').setAttribute('display', 'none');
    if (yard.friends.cow.capped && f.who === 'cow') f.find('.head').insertAdjacentHTML('beforeend', `<g transform="translate(-10 -46)">${yard.friends.cow.capped}</g>`);
  });
  const crowd = [...friends.map(f => f.sprite), farmer.sprite];

  let sunTaken = false;
  const arrange = () => {
    const s = spot(), [sky, land] = splitHill(hillside(s.crest));
    back.art(sky);
    hill.art(land);
    if (!sunTaken) sun.set(s.sun);
    olga.sprite.set(s.olga);
    halo.set({ x: s.olga.x, y: s.olga.y + 20 }); // the swallowed sun shines from her belly
    helga?.sprite.set(s.helga);
    acting.settle();
    helgaActs?.settle();
    if (!wagon.gone) wagon.sprite.set(s.wagon);
    friends.forEach((f, i) => f.sprite.set(s.friend(i)));
    if (!farmer.gone) farmer.sprite.set({ ...s.farmer, scale: 0.55 });
  };
  kit.onLayout(arrange);
  kit.frame((dt, t) => {
    now = t;
    for (const [bird, acts] of birds) {
      acts.step(dt, t);
      bird.draw();
    }
  });

  // --- touches ---
  const hopNearest = p => {
    const f = [...friends].sort((a, b) => Math.hypot(a.sprite.x - p.x, a.sprite.y - 60 - p.y) - Math.hypot(b.sprite.x - p.x, b.sprite.y - 60 - p.y))[0];
    kit.sfx('squeak', { vol: 0.5 });
    f.sprite.hop(f.sprite.x, f.sprite.y, 200, 40);
  };
  kit.pointer({ down: p => (touch ? touch(p) : hopNearest(p)) });
  yard.next = () => next && { tap: next() };
  const tummy = () => acting.world({ x: 0, y: 40 });
  const onBird = (bird, p) => Math.hypot(p.x - bird.sprite.x, p.y - bird.sprite.y) < Math.max(130, 260 * bird.sprite.scale);

  // Waits for the punchline: a touch that counts, or some time.
  const punchline = (counts, where, patience, answer = hopNearest) => new Promise(resolve => {
    next = where;
    const end = () => { touch = null; next = null; resolve(); };
    touch = p => (counts(p) ? end() : answer(p));
    kit.after(patience, () => { if (touch) end(); });
  });

  // Everybody climbs down and stands still. Even a masher gets a beat of silence.
  await climbDown();
  touch = () => { kit.sfx('rustle', { vol: 0.15 }); acting.jiggle(0.6); };
  acting.show({ x: 0.6, y: -0.6, lid: 0.35 }, 3000);
  await kit.wait(600);

  await [driveOff, sister, notTheSun][ending]();

  // Slowly, they all look at Olga.
  touch = hopNearest;
  crowd.forEach((s, i) => kit.after(i * 40, () => s.to({ rot: -5 }, 500, 'back')));
  await kit.wait(600);
  birds.forEach(([, acts]) => acts.hide(2000));
  if (ending !== 1) kit.say(LINES.excuse);
  await kit.wait(1450);
  touch = null;
  yard.next = null;

  async function climbDown() {
    crowd.forEach((s, i) => {
      const home = i < 6 ? spot().friend(i) : spot().farmer, from = spot().wagon;
      s.set({ x: from.x - 120 + i * 20, y: from.y - 80 });
      kit.after(i * 60, () => travel(kit, s, () => ({ x: from.x - 120 + i * 20, y: from.y - 80, scale: 0.4 }), () => ({ ...home, ...(i < 6 ? spot().friend(i) : spot().farmer), scale: 0.55 }), 520, { steps: 1, hop: 90, lean: 0 }));
    });
    kit.sfx('thud', { vol: 0.5, pitch: 1.4 });
    await kit.wait(900);
  }

  // Ending 0: hic. Beep-beep. The tractor drives off all by itself.
  async function driveOff() {
    await punchline(() => true, tummy, 2500);
    sounds.touch(() => sounds.thing('key', { clear: 0.7 }));
    kit.sfx('squeak', { pitch: 0.6 });
    acting.hop(1.2);
    acting.headlights();
    crowd.forEach(s => s.squash());
    await kit.wait(500);
    wagon.gone = farmer.gone = true;
    sounds.thing('tractor', { vol: 1 });
    kit.after(950, () => sounds.thing('tractor', { vol: 0.7 }));
    const ms = 2000;
    kit.tween(ms, k => { wagon.sprite.set({ ...spot().wagon, x: spot().wagon.x + 1500 * k * k, rot: 1.5 * Math.sin(k * 40) }); wagon.roll(3000 * k * k); }, 'linear');
    farmer.arms([-80, -200], [80, -200]);
    kit.after(260, () => travel(kit, farmer.sprite, () => ({ ...spot().farmer, scale: 0.55 }), () => ({ x: spot().farmer.x + 1500, y: spot().farmer.y - 60, scale: 0.5 }), ms, { steps: 14, hop: 26, lean: 9, ease: 'in' }));
    await kit.wait(1100);
  }

  // Ending 1: there sits Helga, Olga's sister, and whistles at the sky.
  async function sister() {
    helgaActs.whistle();
    kit.after(1500, () => { if (touch) sounds.say(LINES.helga, { task: true }); });
    const point = p => {
      if (!onBird(olga, p)) return hopNearest(p);
      acting.stretchTo(helgaActs.world({ x: -120, y: -150 }), 200, 0.8).then(() => kit.wait(250)).then(() => acting.snapUp());
      kit.sfx('squeak', { pitch: 0.8 });
    };
    await punchline(p => onBird(helga, p), () => helgaActs.world({ x: 0, y: 40 }), LAST_ONE_WAITS, point);
    helgaActs.jiggle(3);
    sounds.touch(() => sounds.creak(900));
    kit.after(700, () => kit.sfx('thud', { vol: 0.5, pitch: 1.4 }));
    await kit.wait(700);
    helga.sprite.find('.pane').setAttribute('opacity', 1);
    helgaActs.show({ x: -0.3, y: -0.9, lid: 0, size: 1.4 }, 1800);
    helgaActs.wish.sweat = 1;
    kit.sfx('ding', { vol: 0.5 });
    kit.say(LINES.barn);
    await kit.wait(900);
  }

  // Ending 2: her neck goes up, and up, and up.
  async function notTheSun() {
    acting.lookAt(acting.local(spot().sun), 1500, { size: 1.5 });
    acting.wish.beak = 1;
    const stretch = ms => acting.stretchTo({ x: spot().sun.x - 60, y: spot().sun.y }, ms);
    await stretch(1200);
    if (acting.pose !== 'reach') await stretch(300); // the screen turned under her beak
    sunTaken = true;
    kit.sfx('slide', { pitch: 1.4 });
    const from = { x: sun.x, y: sun.y };
    await kit.tween(200, k => sun.set({ x: lerp(from.x, from.x - 60, k), scale: 1 - 0.8 * k }), 'in');
    sun.set({ opacity: 0 });
    kit.sfx('pop', { pitch: 0.6 });
    acting.wish.beak = 0;
    dusk(1);
    acting.snapUp(300);
    await kit.wait(300);
    await sunDown();
    acting.whistle();
    kit.say(LINES.sun);
    await punchline(p => onBird(olga, p), tummy, LAST_ONE_WAITS);
    sounds.touch(() => sounds.burp('cowbell'));
    acting.pulse('beak', 1, 500);
    acting.jiggle(5);
    acting.show({ mood: 'shut' }, 500);
    shine(0);
    const head = olga.look.pose[3], beak = acting.world({ x: head.x + BEAK.x, y: head.y });
    sun.set({ ...beak, scale: 0.2, opacity: 1 });
    dusk(0);
    await air.throwTo(sun, () => ({ ...spot().sun, scale: 1 }), 700, { height: 60 });
    sunTaken = false;
    kit.sfx('ding');
    kit.sparkle(spot().sun.x, spot().sun.y);
    const rooster = friends.find(f => f.who === 'rooster');
    sounds.mouth([{ dur: 0.16, f: [500, 620] }, { from: 0.18, dur: 0.14, f: [560, 640] }, { from: 0.34, dur: 0.5, f: [640, 820], roll: 0 }]);
    rooster.call();
  }
  async function sunDown() {
    const neck = () => measure(up(stage.portrait));
    kit.sfx('slide', { pitch: 0.6 });
    await kit.tween(800, k => {
      const { length } = neck();
      olga.look.swells = k < 0.75 ? [{ s: length * (1 - k / 0.75), size: 46 }] : [];
    }, 'inOut');
    olga.look.swells = [];
    acting.jiggle(3);
    shine(1);
  }
  function dusk(k) {
    blue.to({ opacity: k }, 700);
    chill.to({ opacity: 0.38 * k }, 700);
  }
  // The swallowed sun shines through the feathers.
  function shine(k) {
    halo.to({ opacity: 0.6 * k }, 350);
    kit.tween(350, t => olga.sprite.find('.sunshine').setAttribute('opacity', k ? t : 1 - t));
  }
}
// The sky stays behind the sun, the hills go in front of it.
function splitHill(markup) {
  const cutAt = markup.indexOf('<path');
  return [markup.slice(0, cutAt), markup.slice(cutAt)];
}
