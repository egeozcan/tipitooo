// The world of the game: who is in it, what everybody notices, and the one loop that moves them all.
import { createLayout } from './layout.js';
import { createScene } from './scene.js';
import { createSounds } from './sounds.js';
import { createStrands } from './strands.js';
import { createTalk } from './talk.js';
import { Critter } from './actor.js';
import { Magnus } from './magnus.js';
import { BEAR_GOO, drawBearSilhouette } from './magnus-art.js';
import { Show } from './moves.js';
import { gooEyes, shadowColour } from './goo-art.js';
import { stroke } from './drawing.js';
import { Spring, dist } from './motion.js';

// Cast shadows grow sideways as the sun sinks: flip is their height, slant how far they lean to the right.
const CASTS = [[0.4, 0.4], [0.45, 0.5], [0.5, 0.6], [0.4, 0.8], [0.4, 0.4]];

export function createForest(kit) {
  const { stage } = kit;
  const layout = createLayout(kit);
  const flip = new Spring(8, 6, CASTS[0][0]), slant = new Spring(8, 6, CASTS[0][1]);
  let shows = [];

  const forest = {
    kit, layout, now: 0, actors: [], arriving: false, roomy: false, critters: [], goos: [],
    talk: createTalk(kit),
    sounds: createSounds(kit),
    scene: createScene(kit, layout),
    strands: createStrands(kit),
  };
  forest.leaves = forest.scene.leaves;

  // Every tap and drag of rounds 1–4 is remembered, because round 5 listens to the whole screen instead.
  const handles = [];
  forest.tap = (sprite, fn, opts) => { handles.push(kit.tap(sprite, fn, opts)); };
  forest.drag = (sprite, opts) => { const h = kit.drag(sprite, opts); handles.push(h); return h; };
  forest.hush = () => handles.forEach(h => { h.enabled = false; });

  // --- who is where ---
  Object.assign(forest, {
    sitters: () => forest.critters.filter(c => c.status === 'log'),
    floating: () => forest.everybody().filter(c => c.status === 'air'),
    everybody: () => [...forest.critters, forest.magnus],
    loose: () => forest.goos.filter(g => g.status === 'loose'),
    heldCritter: () => forest.everybody().find(c => c.held) || null,
    castOf: actor => (actor.kind === 'bear' ? { flip: flip.x / 2, slant: slant.x / 2 } : { flip: flip.x, slant: slant.x }),
    add(kind, props) {
      const critter = new Critter(forest, kind);
      Object.assign(critter, props);
      critter.sprite.set(critter.home());
      forest.critters.push(critter);
      return critter;
    },
    setHour(hour) {
      [flip.to, slant.to] = CASTS[hour];
      forest.scene.setHour(hour);
    },
    bearGoo: () => `<g transform="translate(-4 -5)">${drawBearSilhouette(kit, kit.color.grape.base)}</g>${drawBearSilhouette(kit, shadowColour(kit))}` +
      `${stroke(BEAR_GOO.gloss, 14, kit.color.grape.light, ' opacity=".55"')}<g class="goo-eyes">${gooEyes(kit, BEAR_GOO)}</g>`,
  });

  // --- what everybody notices ---
  const leanAway = (actor, deg, ms) => {
    actor.lean.to = deg;
    kit.after(ms, () => { actor.lean.to = 0; });
  };
  Object.assign(forest, {
    // The same move at the same moment for all of them. Resolves when it is over or cut short.
    perform(kind, actors, opts = {}) {
      const show = new Show(forest, kind, actors, opts);
      shows.push(show);
      return show.finished;
    },
    gust({ from, leaves, size = 1 }) {
      forest.leaves.blow(leaves, { ...from, force: size });
      for (const c of forest.sitters()) { leanAway(c, 20, 700); c.gape(700); }
    },
    borrowedSneeze() {
      const wearer = forest.actors.find(a => a.show?.kind === 'bear' && a.anchor);
      if (!wearer) return;
      const { x, y } = wearer.sprite;
      forest.leaves.blow(9, { x: x - 60, y, spread: 60, force: 0.8 });
      kit.puff(x - 90, y, { n: 8 });
      for (const c of forest.sitters()) leanAway(c, 14, 500);
    },
    flutter() {
      for (const c of forest.floating()) { c.lean.kick(170); c.gape(700); }
      for (const g of forest.loose()) { g.squish.kick(5); kit.sfx('giggle', { pitch: g.pitch, vol: 0.4 }); }
    },
    thump(except, height = 14) {
      for (const a of forest.actors) if (a !== except && !a.held && a.status !== 'falling') a.bounce(height);
      forest.scene.rattle();
    },
    rattleLog(height) {
      for (const c of forest.sitters()) c.bounce(height);
      forest.scene.rattle();
    },
    laugh() {
      forest.sitters().forEach((c, i) => kit.after(i * 130, () => {
        c.squish.kick(4);
        c.bounce(12);
        if (i < 3) kit.sfx('giggle', { pitch: c.pitch, vol: 0.45 });
      }));
    },
    nearest: (list, pt) => list.reduce((best, a) => (!best || dist(a.sprite, pt) < dist(best.sprite, pt) ? a : best), null),
  });

  // --- who is in front of whom ---
  const RANK = { log: 0, front: 0.5, magnus: 1, strands: 2, homing: 3, critter: 4, goo: 5 };
  const rankOf = a => {
    if (a === forest.magnus) return RANK.magnus;
    if (forest.goos.includes(a)) return a.status === 'homing' ? RANK.homing : RANK.goo;
    if (a.status !== 'log') return RANK.critter;
    return forest.roomy && a.seat % 2 ? RANK.front : RANK.log;
  };
  let wasHeld = null;
  forest.restack = () => {
    const held = forest.actors.find(a => a.held);
    const order = [{ el: forest.strands.host.el, rank: RANK.strands }, ...forest.actors.filter(a => a !== held).map(a => ({ el: a.sprite.el, rank: rankOf(a) }))]
      .sort((a, b) => a.rank - b.rank).map(o => o.el);
    const parent = forest.strands.host.el.parentNode;
    // Re-inserting the held one could make a touch screen drop the finger.
    const last = held ? held.sprite.el : null;
    if (order.every((el, i) => el.nextSibling === (order[i + 1] || last))) return;
    for (const el of order) parent.insertBefore(el, last);
  };

  forest.magnus = new Magnus(forest);

  kit.frame((dt, t) => {
    forest.now = t;
    flip.step(dt);
    slant.step(dt);
    shows = shows.filter(show => show.step(t));
    // Animals first: the strands are tied to where they are now.
    for (const a of [...forest.actors]) if (!forest.goos.includes(a)) a.tick(dt, t);
    for (const g of [...forest.goos]) g.tick(dt, t);
    const held = forest.actors.find(a => a.held) || null;
    if (wasHeld && wasHeld !== held) forest.restack();
    wasHeld = held;
  });

  kit.onLayout(() => {
    for (const a of forest.actors) {
      if (a.drag) a.drag.home = pointOf(a.home());
      if (!a.held) a.sprite.set(a.home());
    }
  });

  return forest;
}

export const pointOf = ({ x, y }) => ({ x, y });
