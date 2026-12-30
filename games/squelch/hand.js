// The one hand on the glass. It feeds whatever mode the game is in: down, move, up, tap, lost.
const RISE = 25;           // a touch that has gone up this far is a pull, every other one is a tap
const SLACK = 14;          // a finger trembles; only going down further than this counts as down

export function createHand(world) {
  const { kit } = world;
  const hand = { held: false, pt: null, from: null, pulled: false, touches: 0, movedAt: 0, lifted: 0 };
  let low = 0, tapped = null, stale = false, still = null;

  const seen = () => { hand.movedAt = kit.now(); };

  kit.pointer({
    down(pt) {
      // The kit swapped a resting palm for this finger: the palm was no tap.
      tapped = null;
      stale = false;
      Object.assign(hand, { held: true, pt, from: pt, pulled: false });
      hand.touches++;
      low = pt.y;
      still = pt;
      seen();
      world.touched(pt);
      world.mode.down?.(pt);
    },
    move(pt) {
      if (stale) return;
      hand.pt = pt;
      if (!still || Math.hypot(pt.x - still.x, pt.y - still.y) > 8) { still = pt; seen(); }
      let up = 0;
      if (!hand.pulled) {
        if (hand.from.y - pt.y >= RISE) { hand.pulled = true; up = hand.from.y - pt.y; low = pt.y; }
      } else if (pt.y < low) { up = low - pt.y; low = pt.y; }
      else if (pt.y > low + SLACK) low = pt.y - SLACK;
      world.mode.move?.(pt, up);
    },
    up(pt) {
      if (stale) { stale = false; return; }
      hand.held = false;
      hand.lifted = kit.now();
      seen();
      const last = hand.pt;
      // A cancelled touch ends in the corner of the glass, or anywhere but where the finger was.
      const cut = cancelled(pt, last);
      world.mode.up?.(last);
      if (!hand.pulled && !cut) tapped = last;
    },
  });

  function cancelled(pt, last) {
    const { view } = kit.stage;
    return Math.hypot(pt.x - view.x, pt.y - view.y) < 3 && Math.hypot(pt.x - last.x, pt.y - last.y) > 60;
  }

  hand.tick = () => {
    if (!tapped) return;
    const pt = tapped;
    tapped = null;
    world.mode.tap?.(pt);
  };
  // The screen has turned under the finger: let go, without a tap.
  hand.lose = () => {
    tapped = null;
    if (!hand.held) return;
    hand.held = false;
    stale = true;
    world.mode.up?.(hand.pt);
  };
  hand.quietFor = () => kit.now() - hand.movedAt;
  return hand;
}
