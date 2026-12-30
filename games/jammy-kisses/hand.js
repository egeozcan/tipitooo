// The child's hand. kit.pointer hears every touch and says where the finger goes; whatever was pressed gets a handle
// {move(dx, dy, pt), up(), cancel()}. While one finger is down, an invisible sheet hears a second one, so that two
// thumbs drumming lose nothing.
export function createHand(world) {
  const { kit } = world;
  let handle = null, from = null;
  const hand = { down: false, last: -9999, press: () => null };

  const touched = () => { hand.last = kit.now(); };
  function lift(cancel = false) {
    const h = handle;
    handle = null;
    hand.down = false;
    if (cancel && h?.cancel) h.cancel(); else h?.up?.();
  }

  const sheet = kit.stage.add('<g></g>', { layer: 'front', x: 600, y: 600 });
  const second = kit.tap(sheet, pt => {
    touched();
    // The first finger lets go of what it holds, and the new one is an ordinary quick press.
    handle?.up?.();
    handle = null;
    hand.press(pt)?.up?.();
  }, { hit: 2600 });
  second.enabled = false;

  kit.pointer({
    down(pt) {
      touched();
      hand.down = true;
      from = pt;
      second.enabled = true;
      handle = hand.press(pt) || null;
    },
    move(pt) {
      touched();
      handle?.move?.(pt.x - from.x, pt.y - from.y, pt);
    },
    up() {
      touched();
      second.enabled = false;
      lift();
    },
  });

  hand.release = lift;
  hand.idle = () => kit.now() - hand.last;
  hand.front = () => sheet.front();
  return hand;
}
