// His go: one clock for the whole game. It runs from the moment the finger lifts, and any touch starts it again.
// Whoever scribbles without a break never leaves him that long: then nine lines are enough, he hurries,
// and every gap between two touches counts. Whoever draws with care has fourteen.
const PLENTY = 14;
const QUICK = { lines: 9, gap: 400 };
const CLOCK = { sneak: 0, beak: 1500, ask: 1700, feet: 2700, done: 3300 };
const SHORT = { sneak: 0, beak: 300, feet: 500, done: 1100 };

export function makeTurn(w) {
  let owner = null, t = 0, next = 0, full = false, marks = [], waited = 0;

  const turn = {
    get running() { return !!owner; },
    get owner() { return owner; },
    get hurried() { return full; },
    // The time a stage lasts, so that everything in it can fit.
    span(name) {
      const c = full ? SHORT : CLOCK, names = Object.keys(c), i = names.indexOf(name);
      return (c[names[i + 1]] ?? c[name]) - c[name];
    },
    // who: { sneak(), beak(), ask(), feet(), done() }, with `lines` drawn so far.
    start(who, lines) {
      const again = owner === who;
      if (!again) { full = false; waited = 0; }
      else if (!full) waited += t;
      if (!full || !again) {
        full = lines >= PLENTY || (lines >= QUICK.lines && waited < QUICK.gap * lines);
        t = next = 0;
      } else if (next) next--; // picks up again where he was
      owner = who;
      marks = Object.entries(full ? SHORT : CLOCK);
    },
    // No time left to ask: he gets on with it.
    hurry(who) { turn.start(who, PLENTY); },
    // A touch that drew nothing still made him a statue; he goes on with what he was about to do.
    again() { if (owner && next) next--; },
    // The screen was turned: everything lies somewhere else now.
    restart() { if (owner) t = next = 0; },
    stop() { owner = null; },
    tick(dt) {
      if (!owner || w.drawing) return;
      t += dt;
      while (owner && next < marks.length && t >= marks[next][1]) {
        const [name] = marks[next++];
        if (name === 'done') {
          const who = owner;
          owner = null;
          who.done();
        } else owner[name]?.(turn.span(name));
      }
    },
  };
  return turn;
}
