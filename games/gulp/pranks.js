// The small pigeon's ideas. He mixes a wrong snack in, swaps two layers, or plugs the glass,
// and one rule covers it all: poke him and it is undone.
import { snackArt } from './snack-art.js';
import { wrongSnack } from './plan.js';
import { LINES } from './lines.js';
import { fly, until } from './motion.js';

const AT_WORK = 1.25;

export function createPranks(town) {
  const { kit, glass, recipe, talk, sounds } = town;
  const thief = town.pigeons.small;
  const rim = () => { const top = glass.top(); return { x: top.x - 40, y: top.y + 4 }; };
  let plotting = null; // the prank of this round, until it has been played or is too late
  let mixed = null; // his layer, while it is in the glass
  let swapped = null; // resolves the wait for a poke
  let plug = false;
  let striking = false; // on his way to mix something in, and Tipi has not said so yet

  const pranks = {
    busy: () => striking,
    culprit: () => (thief.home ? null : thief),
    move: () => (swapped ? { tap: thief.sprite } : null),

    start(kind, spoken) {
      plotting = kind;
      if (kind === 'mix') mix(spoken);
      if (kind === 'plug') plugIn(spoken);
    },

    // The moment before the straw comes out. A swap happens here, and lasts until it is undone.
    async beforeStraw() {
      const kind = plotting;
      plotting = null;
      if (plug) unplug();
      if (kind === 'swap') await swap();
      else if (!thief.home && !thief.eating && !mixed) thief.goHome();
    },

    strawOut() {
      if (!thief.home && !thief.eating) thief.goHome();
    },

    // His layer flies out, straight into his own beak.
    throwOut(band) {
      if (mixed === band) mixed = null;
      const slot = recipe.bands.indexOf(band);
      const from = glass.middleOf(Math.max(0, slot));
      if (band.layer) glass.drop(band.layer);
      kit.sfx('pop', { pitch: 0.7, vol: 1.2 });
      kit.sfx('boing', { pitch: 1.2, vol: 0.6 });
      taste(band.snack, from);
      if (!town.stops.some(s => s.busy)) talk.say(LINES.fixed);
    },

    // The glass is full, but whatever bounces off it hits him.
    bounced: () => swapped?.(),

    // Anything that lands while he sits there sends him off.
    landed(band) {
      if (plug && !band.byPigeon) unplug();
    },
  };

  thief.onPoke = () => {
    if (swapped) {
      thief.squawk();
      swapped();
      return true;
    }
    if (mixed && !mixed.drunk) {
      const band = mixed, i = recipe.bands.indexOf(band);
      thief.squawk();
      thief.feathers();
      pranks.throwOut(band);
      if (i >= 0) recipe.bands[i] = null;
      return true;
    }
    if (plug) {
      unplug();
      if (!town.announcing) talk.say(LINES.fixed); // who comes first is the more important sentence
      return true;
    }
    return false;
  };

  // --- he mixes ---
  async function mix(spoken) {
    const { bernard, shelf } = town;
    // Not into a jump, a hand, a sentence or the scene at the jam. Only a jump the child has asked for is fair game.
    const calm = () => !town.running && !talk.busy && !town.jamDue() && !town.jamShowing && (bernard.activity !== 'jump' || bernard.poking)
      && !shelf.snacks.some(s => s.held) && recipe.bands.every(b => !b || b.landed);
    await Promise.all([spoken, until(kit, () => recipe.coming === 0)]);
    await kit.wait(700);
    await until(kit, () => plotting !== 'mix' || calm());
    await kit.wait(400);
    await until(kit, () => plotting !== 'mix' || calm());
    if (plotting !== 'mix') return;
    plotting = null;
    striking = true;
    [0, 170, 340].forEach((ms, i) => kit.after(ms, () => kit.note(['E6', 'G6', 'E6'][i], { type: 'flute', ms: 110, vol: 0.25 })));
    await thief.flyToWork(rim, 520, { near: AT_WORK });
    const i = recipe.bands[0] === null ? 0 : recipe.waiting;
    if (i < 0 || town.running) {
      striking = false;
      return sulk();
    }
    const band = (recipe.bands[i] = mixed = { snack: wrongSnack(kit, recipe.door(i)), landed: false, byPigeon: true });
    thief.to({ lean: 24, beak: 1 }, 130).then(() => thief.to({ lean: 0, beak: 0 }, 220));
    const beak = thief.sprite.center();
    await town.send(band, { x: beak.x + 40, y: beak.y - 30 }, { ms: 180, arc: 40 });
    if (mixed !== band) { // caught in the act
      striking = false;
      return;
    }
    thief.set({ look: 0 });
    glass.squeeze = 1;
    talk.say(recipe.full ? LINES.hey : LINES.mixed);
    striking = false;
    // Very pleased with himself.
    while (!thief.home && mixed === band && !band.drunk) {
      await thief.to({ lean: -7 }, 220);
      await thief.to({ lean: 7 }, 220);
    }
  }

  // Too late. He scratches his head and leaves.
  async function sulk() {
    kit.sfx('hum', { pitch: 0.9, vol: 0.5 });
    for (let i = 0; i < 2; i++) {
      await thief.to({ lean: 14 }, 110);
      await thief.to({ lean: 4 }, 110);
    }
    thief.goHome();
  }

  // --- he swaps ---
  async function swap() {
    const [a, b] = recipe.bands;
    await thief.flyToWork(rim, 420, { near: AT_WORK });
    kit.sfx('thud', { pitch: 1.8, vol: 0.4 });
    const fun = recipe.bands.length === 2 && recipe.fits(a.snack, 0) && recipe.fits(b.snack, 1) && !(recipe.fits(b.snack, 0) && recipe.fits(a.snack, 1));
    if (!fun) return sulk();
    const crossing = (from, to) => {
      kit.sfx('slide', { pitch: 1.3, vol: 0.4 });
      recipe.bands = [recipe.bands[1], recipe.bands[0]];
      return Promise.all([glass.slideTo(from, 1, 480), glass.slideTo(to, 0, 480)]);
    };
    thief.to({ lean: 20 }, 160);
    await crossing(a.layer, b.layer);
    thief.to({ lean: 0, look: 0 }, 160);
    town.stops.forEach(s => s.main.act(async () => {
      s.main.mood({ big: true }, 'oh');
      await s.main.to({ lx: -70, ly: -60, rx: 70, ry: -60 }, 160, 'back');
      await kit.wait(900);
    }));
    talk.task(LINES.swapped);
    await new Promise(resolve => { swapped = resolve; });
    swapped = null;
    thief.feathers();
    thief.goHome();
    await crossing(b.layer, a.layer);
    talk.task(LINES.order(recipe.door(0), recipe.door(1)));
    // Tipi says it once more, and the layers point at themselves while she does.
    [a, b].forEach((band, i) => kit.after(i * 900, () => {
      glass.jump(band.layer);
      sounds.motif(band.snack, 0.6);
      town.stickers[i]?.hop();
    }));
    await kit.wait(1150);
  }

  // --- he plugs ---
  async function plugIn(spoken) {
    const mouth = () => { const top = glass.top(); return { x: top.x - 8, y: top.y + 42 }; };
    await thief.flyToWork(mouth, 480, { near: AT_WORK + 0.1 });
    if (plotting !== 'plug') return thief.goHome();
    plug = true;
    thief.to({ leg: 0 }, 120);
    glass.squeeze = 1;
    kit.sfx('thud', { pitch: 1.5, vol: 0.5 });
    thief.sleepy = true;
    // He can wait until Tipi has said who comes first, and by then he may be gone.
    spoken.then(() => plug && talk.say(LINES.plugged, { queue: true }));
    while (plug) {
      kit.sfx('snore', { pitch: 1.5, vol: 0.25 });
      await thief.to({ sqy: 1.06, sqx: 0.97 }, 700, 'inOut');
      await thief.to({ sqy: 0.96, sqx: 1.03 }, 700, 'inOut');
    }
  }

  function unplug() {
    plug = false;
    plotting = null;
    thief.sleepy = false;
    kit.sfx('pop', { pitch: 0.5, vol: 1.4 });
    thief.squawk();
    thief.feathers();
    thief.set({ sqx: 1, sqy: 1, roll: 0, leg: 14 });
    thief.to({ roll: 360 }, 600).then(() => thief.set({ roll: 0 }));
    thief.goHome(700);
  }

  // Whatever he put in, he gets a taste of it.
  async function taste(snack, from) {
    thief.eating = true;
    const flyer = kit.stage.add(`<g transform="translate(0 60)">${snackArt(kit, snack)}</g>`, { ...from, layer: 'front', scale: 0.7 });
    const beak = () => { const c = thief.sprite.center(); return { x: c.x + 44, y: c.y - 34 }; };
    thief.to({ beak: 1 }, 100);
    await fly(kit, flyer, () => from, beak, 330, { arc: 190, spin: 400, scale: [0.7, 0.3] });
    flyer.remove();
    thief.set({ beak: 0 });
    kit.sfx('bubble', { pitch: 0.8 });
    sounds.motif(snack);
    await TASTES[snack]();
    thief.eating = false;
    if (!thief.home) await thief.goHome(400);
    thief.to({ leg: 14, size: 0.9, roll: 0 }, 300, 'back');
  }

  const TASTES = {
    async carrot() {
      await thief.to({ leg: 160 }, 260, 'back');
      await thief.flyTo(thief.seat, 900, { near: 0.62 });
    },
    async blueberry() {
      await thief.to({ size: 0.36 }, 200, 'back');
      sounds.buzz();
      kit.after(350, () => sounds.buzz());
      const zig = side => () => { const s = thief.seat(), r = rim(); return { x: (s.x + r.x) / 2 + side * 90, y: (s.y + r.y) / 2 }; };
      await thief.flyTo(zig(-1), 330, { arc: -30 });
      await thief.flyTo(zig(1.6), 330, { arc: 50 });
      await thief.flyTo(thief.seat, 330, { near: 0.62 });
    },
    async jelly() {
      const third = k => () => { const s = thief.seat(), r = rim(); return { x: r.x + (s.x - r.x) * k, y: r.y + (s.y - r.y) * k }; };
      for (const k of [0.33, 0.7, 1]) {
        kit.sfx('boing', { pitch: 0.9 + k * 0.6, vol: 0.5 });
        thief.set({ sqx: 1.3, sqy: 0.7 });
        thief.to({ sqx: 1, sqy: 1 }, 330, 'elastic');
        await thief.flyTo(third(k), 380, { arc: 130 });
      }
    },
    async cream() {
      thief.to({ roll: 180 }, 400, 'inOut');
      await thief.flyTo(thief.seat, 1300, { near: 0.62, arc: 20 });
      thief.pose.flap = 0;
    },
  };

  return pranks;
}

// Nobody has to explain the jam: the big pigeon tries what every child would.
export async function showJam(town, stop, speak) {
  const { kit, sounds, pigeons, talk } = town;
  const p = pigeons.big;
  const at = (x, y) => () => stop.at(x, y);
  const strings = stop.find('n-string');
  p.pose.flap = 1;
  await p.flyTo(at(-128, 4), 380, { near: 1.05 });
  kit.sfx('boing', { pitch: 1.2, vol: 0.5 });
  await p.flyTo(at(-34, 14), 330, { arc: 70 });
  kit.sfx('splash', { pitch: 0.6, vol: 0.7 });
  const jam = kit.mix(kit.color.coral.shade, kit.color.berry.shade, 0.55);
  const spot = stop.at(-34, 10);
  kit.puff(spot.x, spot.y, { color: jam, n: 9 });
  p.set({ sqx: 1.25, sqy: 0.8 });
  p.to({ sqx: 1, sqy: 1 }, 300, 'elastic');
  if (speak) talk.say(LINES.jam);
  await kit.wait(260);
  await p.to({ lean: -16, lift: 26 }, 380);
  strings.setAttribute('d', `M-34 14L-34 -10`);
  sounds.schlup();
  await p.to({ lift: 4, lean: 0 }, 110, 'in');
  // Then he remembers how a puff of cream does it.
  town.shelf.find('cream')?.trick(town.plan.first ? 1 : 0.6);
  p.to({ roll: 180 }, 500, 'inOut');
  strings.setAttribute('d', '');
  await p.flyTo(at(20, -170), 480, { arc: 10 });
  p.pose.flap = 0;
  await p.flyTo(at(150, -60), 460, { arc: 20 });
  p.to({ roll: 360 }, 500, 'inOut');
  p.goHome(700);
}

