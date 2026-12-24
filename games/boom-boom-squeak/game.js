// Everything the scenes share: one clock, one street, one line of sleepers.
import { pyjamaPattern, PYJAMA_NAMES } from './art-patterns.js';
import { skyDefs } from './art-street.js';
import { Help } from './help.js';
import { Kerb } from './kerb.js';
import { Path } from './path.js';
import { makeSounds } from './sounds.js';
import { Talk } from './talk.js';
import { Walk } from './walk.js';
import { Walker } from './walker.js';
import { World } from './world.js';

export function createGame(kit) {
  const visits = kit.load('visits', 0);
  kit.save('visits', visits + 1);
  kit.stage.defs(skyDefs(kit) + pyjamaPattern(kit, PYJAMA_NAMES[visits % PYJAMA_NAMES.length]));

  const g = {
    kit, visits,
    now: 0,
    beat: 640,
    beatAt: 0,
    busy: false, // a scene is running: no hand, please
    walkers: [],
    line: [], // everybody behind Hugo, nearest first
    frames: [],
    landed: null, // (slot) => {}, after each of Hugo's steps
    override: null, // (pt) => {}, a scene that takes every touch
    move: () => null,
  };
  g.talk = new Talk(kit);
  g.sound = makeSounds(kit, g.talk);

  // Every touch answers, and every touch tells the helper that somebody is there.
  g.touched = () => g.help.touch();
  g.on = (sprite, fn, opts) => kit.tap(sprite, pt => {
    g.touched();
    if (g.override) g.override(pt, sprite);
    else fn(pt);
  }, opts);

  // For scenes that take every touch, wherever it lands. Returns the way out.
  g.anywhere = fn => {
    const sheet = kit.stage.add('<rect x="-1500" y="-1500" width="4200" height="4200" fill="transparent"/>', { layer: 'front' });
    g.override = fn;
    g.on(sheet, fn);
    return () => {
      g.override = null;
      sheet.remove();
    };
  };

  // Scenes run by the clock from their first moment, so that waits never add up.
  g.clock = () => {
    const began = g.now;
    return ms => kit.wait(Math.max(0, began + ms - g.now));
  };

  g.world = new World(g);
  g.path = new Path(g);
  g.kerb = new Kerb(g);
  g.help = new Help(g);
  g.walk = new Walk(g);
  g.addWalker = (kind, slot) => {
    const w = new Walker(g, kind, slot);
    g.walkers.push(w);
    // The mouse walks in front of everybody.
    g.walkers.find(o => o.kind === 'mouse')?.sprite.front();
    return w;
  };
  g.world.listen();

  kit.frame((dt, t) => {
    g.now = t;
    g.path.frame(dt, t);
    for (const w of g.walkers) w.frame(dt, t);
    g.world.frame(dt);
    g.kerb.frame(dt);
    g.help.frame(t);
    for (const f of g.frames) f(dt, t);
    if (g.help.holdsHand) kit.thaw();
  });
  return g;
}
