// The row of llamas. Mabel always stands at the right end, so every tune ends on her.
import { makeLlama } from './llama.js';
import { clamp } from './shapes.js';

export function makeChoir(world) {
  const { kit } = world;
  const llamas = []; // from left to right
  let glance = null;

  const choir = {
    llamas,
    look: null, // the story can make everybody stare: l => point or null
    get mabel() { return llamas[llamas.length - 1]; },
    get pulled() { return llamas.find(l => l.pulling); },
    get held() { return llamas.find(l => l.held); },
    notes: () => llamas.map(l => clamp(Math.round(l.note), 0, 4)),
    homes: () => llamas.map(l => l.home),
    fill(names) {
      names.forEach((name, i) => llamas.push(makeLlama(world, name, { n: names.length, i })));
      return llamas;
    },
    // A newcomer drops from the sky. The row makes room first, or is shoved aside when it lands.
    async squeezeIn(name, i, { note = 0, ms = 420, shove = false } = {}) {
      const n = llamas.length + 1;
      const l = makeLlama(world, name, { n, i });
      llamas.splice(i, 0, l);
      const makeRoom = ms => llamas.forEach((other, at) => { if (other !== l) other.moveTo({ n, i: at }, ms); });
      if (!shove) makeRoom(520);
      const high = () => Math.max(900, world.layout.bodyY + 110 * l.scale() - world.layout.top); // its feet are out of the picture, too
      l.jumpTo(note);
      l.aloft = high();
      l.step(0, world.t); // stands in its place before it is painted for the first time
      await kit.tween(ms, k => { l.aloft = high() * (1 - k); }, 'in');
      if (shove) makeRoom(260);
      l.press(34);
      l.body.squash();
      kit.sfx('boing', { pitch: 0.8 });
      kit.puff(l.x(), world.layout.bodyY + 40, { n: 10 });
      llamas.forEach(other => { if (other !== l) other.nudge(Math.sign(other.x() - l.x()) * 170); });
      return l;
    },
    glance(pt, ms = 700) { glance = { pt, left: ms }; },
    focus(l) {
      if (choir.look) return choir.look(l);
      const p = choir.pulled;
      if (p) return p === l ? null : p.at();
      if (glance) return glance.pt;
      const wish = world.scene?.focus?.(l);
      if (wish) return wish;
      return world.egg.gone ? null : world.egg.at();
    },
    // Is somebody else singing? Mabel finds that very boring.
    busy: l => llamas.some(o => o !== l && o.level > 0.3) && !(l.level > 0.1),
    step(dt, t) {
      if (glance && (glance.left -= dt) <= 0) glance = null;
      for (const l of llamas) l.step(dt, t);
    },
    resting: () => new Set(llamas.filter(l => !l.asleep && !l.aloft && Math.abs(l.note - Math.round(l.note)) < 0.12).map(l => Math.round(l.note))),
  };
  return choir;
}
