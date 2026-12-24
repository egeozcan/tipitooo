// The help clock. A child who sits still is thinking, so the clue comes before the answer:
// first the feeling's world (only when the face came alone), then where the eyes look, then the kit's hand.
const WORLD_AFTER = 5000;
const CLUE_AFTER_STILL = 5000;
const CLUE_AFTER_ALL = 15000;
const WIGGLE_EVERY = 1500;

export function createHelp(g) {
  const { kit } = g;
  const help = { clueOut: false, misses: 0 };
  let running = false;
  let still = 0;
  let total = 0;
  let toWorld = null; // ms until the world joins the face, or null if it is already there
  let bringWorld = null;
  let wiggle = 0;
  let onClue = () => {};

  // A new question. `world` brings the feeling's world in later, if the face comes alone.
  help.prepare = ({ world = null, clue }) => {
    Object.assign(help, { clueOut: false, misses: 0 });
    running = false;
    bringWorld = world;
    toWorld = null;
    onClue = clue;
    kit.thaw();
  };
  // Counting starts when the question has been heard to its end.
  help.start = () => {
    running = true;
    still = total = wiggle = 0;
    toWorld = bringWorld ? WORLD_AFTER : null;
    kit.thaw();
  };
  help.stop = () => {
    running = help.clueOut = false;
    bringWorld = toWorld = null;
  };
  help.touched = () => { still = 0; };

  // Returns true if the world was still missing.
  help.worldNow = () => {
    if (!bringWorld) return false;
    const bring = bringWorld;
    bringWorld = null;
    toWorld = null;
    still = total = 0;
    kit.thaw();
    bring();
    return true;
  };
  help.giveClue = () => {
    if (help.clueOut) return;
    help.clueOut = true;
    wiggle = WIGGLE_EVERY;
    kit.thaw();
    onClue();
  };

  help.frame = dt => {
    if (!running || g.hands.busy || g.cart.inHand || g.lodger.inHand) return;
    if (toWorld !== null) {
      toWorld -= dt;
      if (toWorld <= 0) help.worldNow();
      return;
    }
    still += dt;
    total += dt;
    if (!help.clueOut) {
      if (still > CLUE_AFTER_STILL || total > CLUE_AFTER_ALL) help.giveClue();
      return;
    }
    wiggle += dt;
    if (wiggle < WIGGLE_EVERY) return;
    wiggle = 0;
    g.nudge?.();
  };
  return help;
}
