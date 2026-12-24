// The child's finger. It only ever says where Gerda should fly; everything else is an answer to a touch.
import { clamp, distance } from './rig.js';

const EFFORT = 60; // finger movement that counts as much as a new touch
const RESTING = 60; // a finger that has been interrupted by another must move this far to steer again

export function createHand(kit, places, layer) {
  const watchers = { touch: new Set(), effort: new Set(), lift: new Set() };
  const tell = (kind, arg) => [...watchers[kind]].forEach(fn => fn(arg));
  const on = kind => fn => {
    watchers[kind].add(fn);
    return () => watchers[kind].delete(fn);
  };

  const hand = {
    goal: { ...places.at.start },
    bounds: null, // {left, right, top, bottom} narrows where Gerda may go
    held: false,
    touches: 0,
    // Counts every touch and every 60 units of movement: whoever needs the child to be playing compares it.
    effort: 0,
    onTouch: on('touch'),
    onEffort: on('effort'),
    onLift: on('lift'),
  };

  let wanted = { ...hand.goal };
  let last = null;
  let travelled = 0;
  let restingAt = null;

  const steerTo = p => {
    wanted = places.flyable({ x: p.x, y: p.y - places.lift });
    applyBounds();
  };
  const applyBounds = () => {
    const b = hand.bounds;
    hand.goal = b ? { x: clamp(wanted.x, b.left, b.right), y: clamp(wanted.y, b.top, b.bottom) } : wanted;
  };
  const exert = () => {
    hand.effort++;
    travelled = 0;
    tell('effort');
  };
  const touch = p => {
    hand.touches++;
    last = p;
    steerTo(p);
    exert();
    tell('touch', p);
  };

  kit.pointer({
    down(p) {
      hand.held = true;
      sheetTap.enabled = true;
      restingAt = null;
      touch(p);
    },
    move(p) {
      if (restingAt && distance(p, restingAt) < RESTING) return;
      restingAt = null;
      travelled += distance(p, last);
      last = p;
      steerTo(p);
      if (travelled >= EFFORT) exert();
    },
    up() {
      hand.held = false;
      sheetTap.enabled = false;
      restingAt = null;
      tell('lift');
    },
  });

  // kit.pointer follows one finger only. This sheet hears a second one that lands while the first
  // is busy steering, and answers it like any touch. A thumb or palm that merely rests on the glass
  // is let go by the kit (`up`) before the new touch arrives: then the sheet must be out of the way,
  // so that the new finger falls through to kit.pointer and steers from there on, circles and all.
  const sheet = kit.stage.add('<rect x="-1500" y="-1500" width="4200" height="4200" fill="transparent"/>', { layer });
  const sheetTap = kit.tap(sheet, p => {
    restingAt = last;
    const held = last;
    touch(p);
    last = held;
  });
  sheetTap.enabled = false;

  hand.limit = bounds => {
    hand.bounds = bounds;
    applyBounds();
  };
  places.onTurn(map => {
    wanted = places.flyable(map(wanted));
    applyBounds();
  });
  return hand;
}

// True once per touch (or 60 units of movement): nothing is caught or scared by a line that merely hangs there.
export function createWill(hand) {
  let used = hand.effort;
  return {
    get fresh() { return hand.effort > used; },
    spend() {
      if (hand.effort <= used) return false;
      used = hand.effort;
      return true;
    },
  };
}
