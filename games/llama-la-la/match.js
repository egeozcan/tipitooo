// Rounds 2 and 3: the Egg hums its tune, every note becomes a bubble, and the heads are pulled to them.
// In round 3 one note is swallowed by a cloud and has to be found by ear.
import { makeBubble } from './bubbles.js';
import { makeCurtain } from './curtain.js';
import { clamp, f } from './shapes.js';

const HUM_MS = 450;
const EGG_BREATH = 396; // from landing to the first note
const ROOM = 10; // a strain stops this far from the bubble
const SOLO = 350, GAP = 80, PAUSE = 470; // llama sings, the curtain answers
const NEAR = 0.5, NEAR_HELPED = 0.9, HOLD_MS = 300;
const ALREADY_MS = 2400; // held on the note since before it was hidden: Tipi says what is going on first

// Every head starts two or more notes away from its bubble, some above and some below.
const startFor = (kit, tune) => tune.map(t => [3, 4, kit.pick([0, 4]), 0, 1][t]);

export function makeMatch(world, { tune, hiding = [], onOut, onFound }) {
  const { kit, choir, egg, layout } = world;
  const { llamas } = choir;
  const starts = startFor(kit, tune);
  const jobs = []; // one per llama: { l, start, target, bubble, curtain, solved }
  let tuneOut = false; // the Egg has hummed all of it
  let needy = null;
  let misses = 0;
  let finish = null;
  const guide = makeGuide(world);

  const jobOf = l => jobs.find(j => j.l === l);
  const stuck = j => j && !j.solved;
  // A note can't be found before it is hidden.
  const ready = j => !j.curtain || (tuneOut && j.curtain.state === 'shut');
  const reached = j => Math.abs(j.l.note - j.target) < (misses >= 2 ? NEAR_HELPED : NEAR);

  function solve(j) {
    const { l } = j;
    j.solved = true;
    if (needy === j) needy = null;
    j.coming = false;
    l.act = null;
    l.home = j.target;
    if (l.pulling) l.lock = { note: j.target, raw: l.raw };
    l.sing(500);
    l.volume = 1;
    j.bubble.pop();
    wearFilm(l);
    egg.squash(5);
    egg.twitch();
    if (j.curtain) {
      j.curtain.burst();
      j.curtain.lookAt = l.at();
      onFound?.(jobs.filter(o => o.curtain && !o.solved).length);
    }
    if (jobs.length === llamas.length && jobs.every(o => o.solved)) finish?.();
  }

  // The film of the bubble sticks to its nose. It blinks at it, then licks it off.
  async function wearFilm(l) {
    const film = l.head.find('.film');
    film.setAttribute('display', 'inline');
    const mood = (l.mood = { cross: 0.8, lookY: 0.6, lid: 0 });
    await kit.wait(650);
    if (l.mood === mood) l.mood = { tongue: 0.55, open: 0.3, lid: 0.2 };
    kit.sfx('slide', { vol: 0.2, pitch: 1.6 });
    await kit.wait(260);
    film.setAttribute('display', 'none');
    await kit.wait(160);
    if (l.mood.tongue === 0.55) l.mood = {};
  }

  function strain(j, onFlop) {
    const { l, bubble } = j;
    const away = bubble.target().y - layout.headY(l.home); // plus = the bubble is below
    const room = (Math.abs(away) - bubble.reach - ROOM) / layout.step;
    l.strain(away < 0 ? 1 : -1, { size: clamp(room, 0.1, 0.6), onFlop });
    bubble.hum(900);
    bubble.sway();
    kit.sfx('hum', { pitch: 0.75, vol: 0.5 });
  }
  function missed(j) {
    needy = j;
    misses++;
    kit.after(240, () => {
      if (j.solved || j.l.held) return;
      if (j.curtain) return sayPair(j, () => { j.curtain.slip = 260; j.curtain.ripple(); kit.miss(); });
      strain(j, () => kit.miss());
    });
  }

  // --- the hiding note: first the llama's note, then the curtain's ---
  function sayPair(j, then) {
    j.pair = { t: 0, then };
  }
  function listen(j, dt, t) {
    const { l, curtain } = j;
    const track = (j.track ||= []);
    track.push({ t, note: l.note });
    while (t - track[0].t > 300) track.shift();
    const resting = Math.abs(l.note - track[0].note) < 0.15 && t - (j.grabbedAt || 0) > 300;
    const d = Math.abs(l.note - j.target);
    const close = d <= 1 ? 2 : d <= 2 ? 1 : 0;
    curtain.nerve = l.pulling || j.pair ? close : Math.min(close, 1);
    curtain.lookAt = close ? l.at() : null;
    curtain.help = misses >= 2;
    const loud = [0.25, 0.5, 0.8][close];

    if (l.pulling && !resting) {
      j.pair = null;
      l.volume = 1;
      curtain.loud = loud;
      return;
    }
    if (l.pulling) j.pair ||= { t: 0 };
    const p = j.pair;
    if (!p) {
      l.volume = 1;
      curtain.loud = 0;
      return;
    }
    p.t += dt;
    if (!l.pulling && p.t < SOLO) l.sing(60);
    l.volume = p.t < SOLO ? 1 : 0;
    curtain.loud = p.t > SOLO + GAP && p.t < SOLO * 2 + GAP ? Math.max(0.6, loud) : 0;
    if (p.t > SOLO * 2 + GAP && p.then) {
      p.then();
      p.then = null;
    }
    if (p.t > SOLO * 2 + GAP + PAUSE) j.pair = l.pulling ? { t: 0 } : null;
  }

  // By chance a head can rest where its bubble is going to be, because it was let go there before the bubble came,
  // or lay under a still finger. The bubble would hang unseen behind it, with nothing left to pull.
  function makeWay(j) {
    const { l } = j;
    const room = j.curtain && ready(j) ? 1 : 2;
    if (!l.pulling && !j.coming && Math.abs(l.home - j.target) < room) l.settle(j.start);
  }

  function watch(j, dt, t) {
    const { l } = j;
    j.bubble.step(dt, t);
    if (j.solved) return;
    makeWay(j);
    if (j.curtain) {
      if (!ready(j)) return;
      listen(j, dt, t);
      const there = reached(j) && (l.pulling || j.coming);
      j.needs ??= there ? ALREADY_MS : HOLD_MS;
      if (!there) j.needs = HOLD_MS;
      j.near = there ? (j.near || 0) + dt : 0;
      if (j.near > j.needs || (j.coming && there)) solve(j);
      return;
    }
    if (l.pulling) j.bubble.hum(60);
    if ((l.pulling || j.coming) && j.bubble.touches()) solve(j);
  }

  const match = {
    move() {
      const open = jobs.filter(j => stuck(j) && ready(j) && !j.coming);
      const j = open.find(o => o === needy) || open.find(o => !o.curtain) || open[0];
      return j ? { drag: [j.l.handle, j.l.target(j.target)] } : null;
    },
    // While nobody is pulled, everybody gazes at its own bubble.
    focus(l) {
      const j = jobOf(l);
      return stuck(j) && !j.curtain ? j.bubble.at() : null;
    },
    // One note short is close enough: from there the spring runs on to the bubble's note.
    snap(l, nearest) {
      const j = jobOf(l);
      if (!j) return nearest;
      if (j.solved) return j.target;
      const near = ready(j) && (j.curtain ? reached(j) || nearest === j.target : Math.abs(nearest - j.target) <= 1);
      j.coming = near;
      return near ? j.target : nearest;
    },
    onPull(l) {
      const j = jobOf(l);
      if (!j) return;
      j.coming = false;
      j.pair = null;
      j.grabbedAt = world.t;
    },
    onLetGo(l) {
      const j = jobOf(l);
      l.volume = 1;
      if (stuck(j) && !j.coming && ready(j)) missed(j);
    },
    poke(l, pt) {
      const j = jobOf(l);
      if (!stuck(j)) return false;
      if (j.curtain) {
        pokeCurtain(j);
        return false; // the llama itself answers as well
      }
      if (!j.bubble.covers(pt)) return false;
      pokeBubble(j);
      return true;
    },
    onSneeze(l) {
      const j = jobOf(l);
      if (!stuck(j) || j.curtain) return undefined;
      const room = (Math.abs(j.bubble.target().y - layout.headY(l.home)) - j.bubble.reach - ROOM) / layout.step;
      l.sneeze(clamp(room, 0.1, 0.5));
      return true;
    },
    step(dt, t) {
      for (const j of jobs) watch(j, dt, t);
      const j = needy && misses >= 2 && !needy.curtain ? needy : null;
      guide.show(j && !j.l.pulling ? { from: j.l.at(), to: j.bubble.target() } : null, t);
    },
    unsolved: () => !tuneOut || jobs.some(stuck),
    hidden: () => jobs.filter(j => stuck(j) && j.curtain).length,
    // Heads spring to where they have to start. One that is being pulled stays with the child.
    setUp() { llamas.forEach((l, i) => { if (!l.pulling) l.settle(starts[i]); }); },

    // The Egg hums its tune in silence, note by note.
    async sing() {
      const curtains = {};
      egg.flat = 1.22;
      kit.sfx('whoosh', { vol: 0.25, pitch: 0.7 });
      hiding.forEach(i => {
        curtains[i] = makeCurtain(world, llamas[i], tune[i]);
        curtains[i].come();
      });
      await kit.wait(EGG_BREATH);
      for (let i = 0; i < tune.length; i++) {
        const j = { l: llamas[i], start: starts[i], target: tune[i], bubble: makeBubble(world, llamas[i], tune[i]), solved: false, curtain: null };
        jobs.push(j);
        j.bubble.onPoke = () => { if (stuck(j) && !j.curtain) pokeBubble(j); };
        if (curtains[i]) hide(j, curtains[i]);
        egg.hum = tune[i];
        egg.flat = 1.1 - 0.05 * (i % 2) + tune[i] * 0.015;
        egg.lean = i % 2 ? 5 : -5;
        await kit.wait(HUM_MS - 40);
        egg.hum = null;
        await kit.wait(40);
      }
      egg.flat = 1;
      egg.lean = 0;
      tuneOut = true;
      onOut?.();
    },
    async solved() {
      if (jobs.every(j => j.solved) && jobs.length === llamas.length) return;
      await new Promise(resolve => { finish = resolve; });
    },
    end() {
      guide.show(null);
      llamas.forEach(l => { l.volume = 1; });
    },
  };

  function hide(j, curtain) {
    j.curtain = curtain;
    curtain.onPoke = () => { if (stuck(j)) pokeCurtain(j); };
    kit.after(330, async () => {
      j.bubble.hidden = true;
      await curtain.swallow();
    });
  }
  function pokeBubble(j) {
    needy = j;
    if (!j.l.pulling) strain(j);
  }
  function pokeCurtain(j) {
    if (!ready(j)) return;
    needy = j;
    j.curtain.ripple();
    if (!j.l.pulling) sayPair(j);
  }
  return match;
}

// A dotted, stretchy neck that shows the way after two misses.
export function makeGuide(world) {
  const { kit, groups } = world;
  const dots = (stroke, width) => `<path fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-dasharray="1 40"/>`;
  const sprite = kit.stage.add(dots(kit.color.lagoon.base, 30) + dots('#fff', 20), { parent: groups.trail, opacity: 0 });
  const paths = sprite.findAll('path');
  return {
    show(way, t = 0) {
      if (!way) return sprite.set({ opacity: 0 });
      for (const path of paths) {
        path.setAttribute('d', `M${f(way.from.x)} ${f(way.from.y)}L${f(way.to.x)} ${f(way.to.y)}`);
        path.setAttribute('stroke-dashoffset', f((-t / 16) % 41));
      }
      sprite.set({ opacity: 0.75 + 0.2 * Math.sin(t / 220) });
    },
  };
}
