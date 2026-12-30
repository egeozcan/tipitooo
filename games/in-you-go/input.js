// One finger does everything: a doll can be tapped and carried, so both start here. The nearest body wins.
const MOVED = 60; // a finger that moved less than this was a tap
const RISE = 30;

export function makeInput(world) {
  const { kit, layout, sound, street, moves } = world;

  const box = (d, at = d.mid()) => ({ x: at.x, y: at.y, w: d.half[0], h: d.half[1] });
  // The one under the finger, a little generously; relative to his size, so a small one next to a big one can be hit.
  function under(p, list) {
    let best = null, least = 1.0001;
    for (const d of list) {
      const b = box(d), far = Math.max(Math.abs(p.x - b.x) / (Math.max(75, b.w) * 1.15), Math.abs(p.y - b.y) / (Math.max(75, b.h) * 1.15));
      if (far < least) { least = far; best = d; }
    }
    return best;
  }
  // Whose body does his body touch? The one nearest to his middle has him.
  function touching(a, list) {
    const m = a.mid();
    let best = null, least = Infinity;
    for (const d of list) {
      if (d === a) continue;
      const b = box(d);
      const dx = Math.abs(m.x - b.x), dy = Math.abs(m.y - b.y);
      if (dx >= b.w + a.half[0] || dy >= b.h + a.half[1]) continue;
      const gap = Math.hypot(Math.max(0, dx - b.w), Math.max(0, dy - b.h));
      if (gap < least) { least = gap; best = d; }
    }
    return best;
  }

  const carried = () => world.roots().filter(d => d.who !== 'G' && world.isLoose(d));
  function hostFor(a) { return touching(a, world.roots().filter(d => d !== a && world.isLoose(d) && !d.flight)); }

  let action = null;
  const palm = kit.stage.add('<rect x="-1500" y="-1500" width="4200" height="4200" fill="transparent"/>', { layer: 'front' });
  const second = kit.tap(palm, () => { sound.tok(1.5, 0.6); });
  const allowSecond = on => { second.enabled = on; palm.el.setAttribute('pointer-events', on ? 'auto' : 'none'); };
  allowSecond(false);

  function grab(d, p) {
    return { doll: d, start: p, from: null, rest: d.base(), air: !!d.flight, moved: 0, over: null, atRim: false };
  }
  function carry(p) {
    const { held } = action, d = held.doll;
    held.moved = Math.max(held.moved, Math.hypot(p.x - held.start.x, p.y - held.start.y));
    if (held.moved < 15) return;
    if (!held.up) {
      // Now he is really in the hand, also out of the middle of a jump.
      held.up = true;
      world.held = held;
      d.flight = null;
      d.shaded = false;
      world.streetEl.append(d.el);
      kit.sfx('grab');
      d.kick('grab', 220, k => ({ sx: -0.06 * Math.sin(Math.PI * k), sy: 0.08 * Math.sin(Math.PI * k) }));
      world.rules?.lift?.(d);
      d.set({ spin: 0, tilt: 0 });
      held.from = { x: d.p.x, y: d.p.y };
      held.grip = p;
    }
    d.set({ x: held.from.x + p.x - held.grip.x, y: held.from.y + p.y - held.grip.y - RISE });
    const m = d.mid(), rim = layout.rimY(m.x), hits = m.y - d.half[1] < rim + 20;
    if (hits && !held.atRim) world.rules?.rim ? world.rules.rim(d) : street.tok(m.x);
    held.atRim = hits;
    if (action?.held !== held) return; // the rules took him
    const over = world.rules ? null : hostFor(d);
    held.over = over;
    moves.preview(d, over);
  }

  kit.pointer({
    down(p) {
      world.touched?.();
      world.lastTouch = kit.now();
      allowSecond(true);
      action = { start: p };
      if (world.custom) { action.custom = true; return world.custom.down(p); }
      const free = world.phase === 'play' || world.phase === 'light';
      const list = [...(world.rules?.extra?.() || []), ...carried(), world.dolls.G].filter(Boolean);
      const d = under(p, [...list].reverse().sort((a, b) => (a.who === 'G') - (b.who === 'G')));
      if (!d) return street.touch(p);
      sound.tok(d.who === 'G' ? 1 : 1.3, 0.7);
      if (d.who === 'G') {
        if (world.phase === 'light') return world.rules.knock();
        if (world.phase === 'scene') { moves.dust(d); d.hopTop(30); d.squashDown(0.08); return sound.sing('G', { ms: 200 }); }
        return moves.knock();
      }
      d.squashDown(0.12, 300);
      if (!free) { d.hopTop(30); return sound.sing(d.who, { ms: 200 }); }
      action.held = grab(d, p);
    },
    move(p) {
      if (action?.custom) return world.custom?.move(p);
      if (action?.held) carry(p);
    },
    up(p) {
      allowSecond(false);
      const a = action;
      action = null;
      world.touched?.();
      if (a?.custom) return world.custom?.up(p, Math.hypot(p.x - a.start.x, p.y - a.start.y));
      const held = a?.held;
      if (!held) return;
      const d = held.doll;
      world.held = null;
      if (held.moved < MOVED) {
        // The finger slid a little, so he is in the hand already: he always comes down to the ground again.
        if (world.rules) {
          if (held.up && held.air) return world.rules.drop(d, null);
          if (held.up) { d.set(held.rest); d.shaded = true; }
          return world.rules.tap(d);
        }
        if (held.up) moves.comeDown(d);
        moves.preview(null);
        return moves.tryAlone(d);
      }
      if (world.feet?.who === d.who) world.feet = null;
      if (world.rules) return world.rules.drop(d, touching(d, [world.dolls.G]));
      const over = world.phase === 'play' ? hostFor(d) : null;
      if (over) return moves.commit(d, over);
      moves.preview(null);
      kit.sfx('boing', { vol: 0.3 });
      moves.hopHome(d);
    },
  });

  return {
    under,
    get down() { return !!action; },
    // A cutscene begins: whatever is in the hand glides home.
    letGo() {
      const held = action?.held;
      if (action) action.held = null;
      world.held = null;
      if (held?.up) { moves.preview(null); moves.hopHome(held.doll); }
      return held;
    },
    // The held one flies off by himself; the finger keeps nothing.
    release() { if (action) action.held = null; world.held = null; },
  };
}
