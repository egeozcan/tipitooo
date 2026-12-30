// What everybody shares: who is there, who sits in whom, whose turn it is, and where everybody looks.
import { castFor } from './cast.js';
import { Doll } from './doll.js';
import { makeLayout } from './layout.js';
import { makeSounds } from './sounds.js';
import { SKIES } from './art-parts.js';
import { chain, goal, outside, roots } from './state.js';

export function makeWorld(kit, plays) {
  const day = castFor(plays);
  const world = {
    kit, day,
    layout: makeLayout(kit),
    sound: makeSounds(kit),
    sky: SKIES[day.sky],
    dolls: {},
    inside: {}, // host -> guest, always up to date; the pictures follow
    phase: 'scene', // 'scene' | 'play' | 'knock' | 'light': what the child can do now
    warm: false, // the light has fallen on the street
    held: null,
    lastTouch: 0,
    flew: 0, // how many had to come out again in this round
    feet: null, // who stands at somebody's feet after a tap: { who, tries, host }
    ready: () => true, // may the hand point at something yet?
    depth: 0, // how many layers a knock opens; 0 = all of them
    thinking: false, // the first help of this round is still to come, and it is a comparison
    showing: false, // that comparison is on
    tower: false, // the last round: the big guest takes the others first
    hooks: {},
    tilt: () => 0, // everybody rocks to the tune
  };
  const layer = kit.stage.add('');
  world.streetEl = layer.artEl;

  // --- one picture after the other ---
  let queue = Promise.resolve(), waiting = 0;
  world.enqueue = fn => {
    waiting++;
    queue = queue.then(fn).then(() => { waiting--; if (!waiting) world.refresh?.(); });
    return queue;
  };
  Object.defineProperty(world, 'busy', { get: () => waiting > 0 });
  // A moment to look at something; a touch cuts it short.
  world.pause = (ms, least = 350) => {
    const start = kit.now(), gone = () => kit.now() - start;
    return world.until(() => gone() >= ms || (gone() >= least && world.lastTouch > start));
  };
  world.until = test => new Promise(done => { const stop = kit.frame(() => { if (test()) { stop(); done(); } }); });

  // --- who is where ---
  world.cast = () => Object.keys(world.dolls);
  world.add = (who, kind, at) => {
    const d = (world.dolls[who] = new Doll(world, who, kind));
    d.set(at || world.layout.home(who)).step(kit.now());
    world.streetEl.append(d.el);
    return d;
  };
  world.outside = () => outside(world.cast(), world.inside);
  world.roots = () => roots(world.cast(), world.inside).map(w => world.dolls[w]);
  world.goal = who => goal(world.cast(), world.inside, who, world.tower);
  // Where he stands when nobody holds him: at the feet of whoever he jumped at, else at his own place.
  world.stand = who => (world.feet?.who === who ? world.layout.feet(who, world.feet.host) : world.layout.home(who));
  world.nest = who => chain(world.inside, who);
  world.isLoose = d => !d.host && !d.leaving && world.roots().includes(d);
  world.airborne = () => Object.values(world.dolls).filter(d => d.flight?.toy);
  world.isCold = d => d.who !== 'G' && !world.warm && !d.host;

  // --- faces ---
  world.lookUp = (ms = 800, at = null) => { world.up = { until: kit.now() + ms, at }; };
  world.face = (d, o, ms) => { d.told = { o, until: kit.now() + ms }; };
  function lookAt(d, target) {
    const m = d.mid();
    const dx = target.x - m.x, dy = target.y - m.y, len = Math.hypot(dx, dy) || 1;
    const q = v => Math.round((v / len) * 4) / 4;
    return [q(dx), q(dy)];
  }
  function gaze(now) {
    const { layout } = world, up = world.up && now < world.up.until, held = world.held?.doll;
    const all = Object.values(world.dolls);
    const cold = all.filter(d => world.isLoose(d) && d.who !== 'G');
    for (const d of all) {
      const m = d.mid();
      let look = [0, 0];
      if (up) look = world.up.at ? lookAt(d, world.up.at) : [0, -1];
      else if (held && held !== d) look = lookAt(d, held.mid());
      else if (held === d) look = lookAt(d, { x: layout.home('G').x, y: layout.home('G').y - 300 });
      else if (d.who === 'G' && cold.length) look = lookAt(d, cold[Math.floor(now / 1900) % cold.length].mid());
      else if (d.who !== 'G' && !d.host && Math.floor(now / 1500 + d.phase) % 4) look = lookAt(d, { x: layout.home('G').x, y: m.y - 40 });
      d.look = look;
      const eyes = { look }, told = d.told && now < d.told.until ? d.told.o : null;
      d.shivers = world.isCold(d) && d !== held && !d.flight && !d.calm && !d.leaving && d.isOpen !== 'full' && d.isOpen !== 'hat' && !told?.puff;
      if (told) d.express(told.eyes ? told : { ...told, eyes });
      else if (world.phase === 'light' && d.who === 'G') d.express({ mouth: 'o', eyes });
      else if (world.phase === 'light' && !d.host && d !== held && !d.flight) d.express({ mouth: 'open', eyes: { look: [look[0], -1] } });
      else if (d === held || (d.leaving && !d.host && !d.flight)) d.express({ mouth: 'open', eyes });
      else if (d.flight?.face) d.express({ ...d.flight.face, eyes: d.flight.face.eyes || eyes });
      else if (d.host && d.standing) d.express({ mouth: 'open', eyes: { look: [look[0], -0.75] } });
      else if (d.host) d.express({ mouth: 'smile', puff: true, eyes: { happy: true } });
      else if (d.shivers) d.express({ cold: true, mouth: 'shiver', eyes });
      else d.express({ mouth: 'smile', eyes });
    }
  }
  let looked = 0;
  kit.frame((dt, now) => {
    if (!world.ownFaces && now - looked > 90) { looked = now; gaze(now); }
    const lean = world.tilt(now);
    for (const d of Object.values(world.dolls)) {
      d.sway = !d.host && d !== world.held?.doll && !d.flight && !d.calm ? lean : 0;
      d.step(now);
    }
  });

  return world;
}
