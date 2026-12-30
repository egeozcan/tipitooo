// The one hand on the glass. It feeds whatever mode the game is in: down, move, up, tap, lost.
const RISE = 25;           // a touch that has gone up this far is a pull, every other one is a tap
const SLACK = 14;          // a finger trembles; only going down further than this counts as down

export function createHand(world) {
  const { kit } = world;
  const hand = { held: false, pt: null, from: null, pulled: false };
  let low = 0, tapped = null, stale = false;

  kit.pointer({
    down(pt) {
      // The kit swapped a resting palm for this finger: the palm was no tap.
      tapped = null;
      stale = false;
      Object.assign(hand, { held: true, pt, from: pt, pulled: false });
      low = pt.y;
      world.touched(pt);
      world.mode.down?.(pt);
    },
    move(pt) {
      if (stale) return;
      hand.pt = pt;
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
      const last = hand.pt;
      world.mode.up?.(last);
      if (!hand.pulled && !lost(pt, last)) tapped = last;
    },
  });

  // A finger that is taken away (a notification, another window) comes back as the very point it had last,
  // a touch the system cancels ends in the corner of the glass. Neither is a tap.
  function lost(pt, last) {
    const { view } = kit.stage;
    return pt === last || (Math.hypot(pt.x - view.x, pt.y - view.y) < 3 && Math.hypot(pt.x - last.x, pt.y - last.y) > 60);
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
  return hand;
}
