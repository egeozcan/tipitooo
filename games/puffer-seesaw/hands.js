// Poff's touch area and the fingers on it. It is one big rect that never moves, so nobody has to follow him.
// Every finger's touch counts; only one finger at a time can be held down (that is all the kit offers).
export function createHands(game) {
  const { kit } = game;
  const area = kit.stage.add('<rect fill="transparent"/>', { layer: 'front' });
  const hands = {
    area,
    down: false,
    resting: false, // still on the glass, but its job is done
    touches: 0,
    layout({ touch }) {
      const rect = area.find('rect');
      for (const [k, v] of Object.entries({ x: touch.x, y: touch.y, width: touch.w, height: touch.h })) rect.setAttribute(k, v);
    },
    rest() { hands.resting = hands.down; },
    get pressing() { return hands.down && !hands.resting; },
  };
  kit.tap(area, pt => {
    hands.touches++;
    kit.ring(pt.x, pt.y);
    game.touchPoff();
  });
  // The hold only tells whether that finger is still there; what it starts is started by the tap.
  kit.hold(area, {
    start() {
      hands.down = true;
      hands.resting = false;
    },
    end(ms) {
      const worked = !hands.resting;
      hands.down = hands.resting = false;
      if (worked) game.part.lift?.(ms);
    },
  });
  return hands;
}
