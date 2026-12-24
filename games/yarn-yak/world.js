// The stage everybody shares: sky, clouds, places, and who may speak when.
import { sky, skyDefs, standCloud } from './art.js';
import { knitDefs } from './creatures.js';
import { tinyDefs } from './mup-art.js';
import { glide } from './motion.js';
import { LINES } from './lines.js';

// Where everybody sits, in the middle of their body: small creatures first, the big one last.
const SEATS = {
  yarn: { landscape: [[85, 120], [245, 120], [100, 290]], portrait: [[105, 870], [700, 870], [105, 1060]] },
  finale: { landscape: [[180, 215], [180, 590], [1015, 220], [1000, 590]], portrait: [[150, 230], [150, 1010], [650, 230], [580, 1020]] },
};
// How far below that middle the top of their cloud is.
const DROP = { yarn: [58, 58, 40, 0], finale: [84, 84, 58, 140] };

// Back to front. All but the stars, the creatures and the pom-pom live in here, so that a strand's
// wide touch area never steals a tap from an eye or a star.
const SLOTS = ['sky', 'stars', 'clouds', 'mup', 'yarn', 'trail', 'eyes'];

export function makeWorld(kit) {
  const { stage } = kit;
  stage.defs(skyDefs() + knitDefs(kit) + tinyDefs());
  const slots = Object.fromEntries(SLOTS.map(name => [name, stage.add('', { layer: 'back' })]));
  const world = { kit, slots, lines: LINES, move: null, colourNow: 'tangerine', stage: 'yarn' };

  // --- places ---

  const cloudSpots = {
    yarn: () => kit.pos({ x: 170, y: 735 }, { x: 400, y: 1165 }),
    finale: () => kit.pos({ x: 600, y: 650 }, { x: 400, y: 760 }),
    nest: () => kit.pos({ x: 600, y: 650 }, { x: 400, y: 850 }),
  };
  Object.assign(world, {
    colour: () => world.colourNow,
    frame: () => kit.pos({ x: 775, y: 400 }, { x: 400, y: 385 }),
    mupCloud: () => ({ x: cloud.x, y: cloud.y }),
    seat: i => () => {
      const { landscape, portrait } = SEATS[world.stage] || SEATS.finale;
      const [x, y] = kit.pos(landscape, portrait)[i];
      return { x, y };
    },
    skySpot: i => () => skySpots[i % skySpots.length],
  });

  // --- the stars that flew home ---

  let skySpots = [];
  // Everything that happens on a stage; stars keep clear of it.
  const busy = {
    yarn: () => [...[0, 1, 2].map(i => ({ ...world.seat(i)(), rx: 95, ry: 105 })), { ...world.frame(), rx: 400, ry: 330 }, { ...cloudSpots.yarn(), rx: 200, ry: 460 }],
    finale: () => [...[0, 1, 2].map(i => ({ ...world.seat(i)(), rx: 140, ry: 150 })), { ...world.seat(3)(), rx: 200, ry: 190 }, { ...cloudSpots.finale(), rx: 260, ry: 340 }],
    nest: () => [{ ...cloudSpots.nest(), rx: 400, ry: 440 }],
  };
  // Spreads the stars over the whole visible sky, wherever nothing is going on.
  function chooseSkySpots() {
    const { view } = stage;
    const dots = { x: view.x + view.w / 2, y: view.y, rx: 330, ry: Math.max(0, -view.y) };
    const taken = [...busy[world.stage](), dots];
    const spots = [];
    for (let relax = 1; spots.length < 23 && relax > 0.1; relax -= 0.1) {
      for (let i = 0; i < 260 && spots.length < 23; i++) {
        const p = {
          x: view.x + 40 + (view.w - 80) * ((i * 0.754877 + 0.31) % 1),
          y: view.y + 40 + (view.h - 80) * ((i * 0.569840 + 0.12) % 1),
        };
        const inside = taken.some(t => Math.abs(p.x - t.x) < t.rx * relax && Math.abs(p.y - t.y) < t.ry * relax);
        if (!inside && spots.every(s => Math.hypot(s.x - p.x, s.y - p.y) > 120 * relax)) spots.push(p);
      }
    }
    skySpots = spots;
  }
  function changeStage(next, ms) {
    world.stage = next;
    chooseSkySpots();
    world.homeStars.forEach(s => glide(kit, s.holder, s.place, ms));
  }

  // --- clouds ---

  const nightSky = stage.add('<rect x="-1500" y="-1500" width="4200" height="4200" fill="transparent"/>', { parent: slots.sky });
  kit.tap(nightSky, p => {
    world.quiet();
    kit.sparkle(p.x, p.y, { n: 5, color: kit.color.sun.light });
    kit.note(kit.pick(['C6', 'D6', 'E6', 'G6', 'A6']), { ms: 200, vol: 0.12 });
  });

  function makeCloud(markup, onTouch) {
    const c = stage.add(markup, { parent: slots.clouds });
    kit.tap(c, () => {
      world.quiet();
      c.react(620, k => {
        const a = Math.sin(k * Math.PI * 2.5) * (1 - k);
        return { sx: 1 + a * 0.22, sy: 1 - a * 0.45 };
      }, 'settle');
      kit.sfx('rustle');
      kit.puff(c.x, c.y + 10, { n: 4, color: '#E4DCFB' });
      onTouch?.();
    });
    return c;
  }
  function makePerch(i, width) {
    return makeCloud(standCloud(kit, width, { quiet: 0.12 }), () => world.sitters[i]?.poke());
  }
  const perchSpot = i => () => {
    const seat = world.seat(i)();
    return { x: seat.x, y: seat.y + (DROP[world.stage] || DROP.finale)[i] };
  };
  const drifters = [0, 1].map(i => makeCloud(kit.art.cloud(150, '#D9D2F5', '#B4A8E4')));
  drifters.forEach(c => c.set({ opacity: 0.35 }));
  const perches = [0, 1, 2].map(i => makePerch(i, 130));
  const cloud = makeCloud(standCloud(kit, 360), () => world.mup?.bounce?.());
  world.sitters = []; // creatures, by seat
  world.homeStars = []; // every star that is back in the sky

  kit.frame((_, t) => {
    const { view } = stage;
    drifters.forEach((c, i) => {
      const span = view.w + 300;
      c.x = view.x - 150 + ((t * (0.011 + i * 0.005) + span * (0.3 + i * 0.45)) % span);
      c.y = kit.pos([260, 60], [770, 60])[i];
      c.render();
    });
  });

  Object.assign(world, {
    cloud,
    cloudBump: i => perches[i].squash(),
    // Clears the stage for the finale: Mup's cloud goes to the middle, everybody else sits round it.
    async gather(ms) {
      changeStage('finale', ms);
      cloud.art(standCloud(kit, 480));
      cloud.squash();
      perches.push(makePerch(3, 330).set({ ...perchSpot(3)(), scale: 0 }));
      perches.forEach((c, i) => {
        c.to({ scale: i < 3 ? 1.4 : 1 }, ms, 'back');
        glide(kit, c, perchSpot(i), ms);
      });
      await glide(kit, cloud, cloudSpots.finale, ms);
    },
    // Whoever sat here has moved in with Mup.
    dropPerch(i) {
      const c = perches[i];
      kit.puff(c.x, c.y, { n: 6, color: '#E4DCFB' });
      c.to({ scale: 0, opacity: 0 }, 420, 'in');
    },
    // The last picture: Mup's cloud alone in the middle, and stars all round it.
    clearRoundMup(ms) {
      changeStage('nest', ms * 2.4);
      return glide(kit, cloud, cloudSpots.nest, ms);
    },
    widenCloud() {
      cloud.art(standCloud(kit, 760));
      cloud.squash();
    },
  });

  // --- shows: rows and counts that any touch ends at once ---

  let show = null;
  Object.assign(world, {
    showing: () => !!show,
    quiet() {
      const s = show;
      show = null;
      if (!s) return;
      s.over = true;
      s.tidy?.();
    },
    // play gets pause(ms), which resolves to false once the show has been interrupted.
    async show(play, tidy) {
      world.quiet();
      const mine = (show = { over: false, tidy });
      await play(async ms => { await kit.wait(ms); return !mine.over; });
      if (show === mine) world.quiet();
    },
  });

  // --- voice ---

  let line = null; // the one being spoken
  let weighty = false;
  const speak = say => {
    const mine = (line = {});
    return say().then(() => { if (line === mine) { line = null; weighty = false; } });
  };
  Object.assign(world, {
    talking: () => line !== null,
    // weighty: worth hearing to the end, so the next number waits its turn.
    talk(text, { queue = false, weighty: matters = false } = {}) {
      const spoken = speak(() => kit.say(text, { queue }));
      weighty = matters || (queue && weighty);
      return spoken;
    },
    // Tells the child what to do, and makes that what the voice button repeats.
    tell(text, options) {
      const spoken = speak(() => kit.instruction(text, options));
      weighty = true;
      return spoken;
    },
    // kit.cheer resolves before its line is over; 420 ms and 62 a letter is what the kit itself allows for one.
    cheer: text => speak(() => {
      kit.cheer(text);
      return kit.wait(420 + 62 * text.length);
    }),
    // Resolves as soon as nobody is speaking, so that one line never cuts another short.
    hushed(patience = 2600) {
      const until = kit.now() + patience;
      return new Promise(resolve => {
        const stop = kit.frame((_, t) => {
          if (line && t < until) return;
          stop();
          resolve();
        });
      });
    },
    // True once while something weighty is being spoken.
    important() {
      const was = weighty;
      weighty = false;
      return was;
    },
  });

  kit.onLayout(() => {
    stage.background(sky(kit));
    chooseSkySpots();
    perches.forEach((c, i) => { if (!c.gliding) c.set(perchSpot(i)()); });
    if (!cloud.gliding) cloud.set(cloudSpots[world.stage]());
    world.mup?.relayout();
    world.homeStars.forEach(s => s.relayout());
    world.sitters.forEach(c => c.relayout());
  });
  return world;
}
