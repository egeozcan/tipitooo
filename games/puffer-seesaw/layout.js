// Every place in the game, for both ways of holding the screen. World units: the rounds show the world 1:1.

const LANDSCAPE = {
  portrait: false,
  ground: 730, pivot: { x: 600, y: 616 }, half: 400, thick: 44, arm: 300, tilt: 14,
  room: 300, head: 317,
  step: { top: 653, left: 630, right: 4700 },
  near: S => 640 + 1.07 * S, far: S => 1195 - 1.07 * S, aside: 1060,
  offstage: 1700,
  clam: { x: 130, y: 776 }, anemone: { x: 850, y: 786 },
  touch: { x: 40, y: 60, w: 560, h: 660 },
  wide: { x: 276, y: 356, z: 0.54 }, wideRoom: 430, sway: 150,
  bigBubble: { x: 900, y: 88 }, lifted: 0,
  wait: { x: 25, y: 65, z: 0.85 },
  top: { z: 0.85, x: 600, y: 330 },
  sky: { bubble: { x: 600, y: -1620 }, cam: { x: 276, y: 1275, z: 0.54 } },
  last: { cam: { x: 150, y: 1350, z: 0.75 }, heads: [-60, 130, 370, 680, 1080] },
};

const PORTRAIT = {
  portrait: true,
  ground: 1010, pivot: { x: 400, y: 900 }, half: 290, thick: 44, arm: 200, tilt: 18,
  room: 200, head: 459,
  step: { top: 928, left: 430, right: 4700 },
  near: S => 436 + 1.07 * S, far: S => 796 - 1.07 * S, aside: 720,
  offstage: 1200,
  clam: { x: 120, y: 1130 }, anemone: { x: 470, y: 1150 },
  touch: { x: 30, y: 60, w: 370, h: 940 },
  wide: { x: 136, y: 463, z: 0.66 }, wideRoom: 300, sway: 90,
  bigBubble: { x: 480, y: 372 }, lifted: 200,
  wait: { x: 60, y: 111, z: 0.85 },
  top: { z: 0.85, x: 400, y: 450 },
  sky: { bubble: { x: 400, y: -1560 }, cam: { x: 136, y: 1660, z: 0.66 } },
  last: { cam: { x: 136, y: 1560, z: 0.66 }, heads: [-130, 16, 204, 440, 745] },
};

export const SURFACE = -1000; // where the sea ends and the sky begins
export const layoutOf = stage => (stage.portrait ? PORTRAIT : LANDSCAPE);

// Poff alone weighs his end down this far. His seat is then exactly as high as the coral step.
export const ALONE = 0.8;

const RAD = Math.PI / 180;
// Where the middle of a seat is. side -1: Poff's, 1: the friend's. tilt 1: Poff's end on the sand, -1: the friend's.
export function seatAt(L, side, tilt) {
  const a = tilt * L.tilt * RAD;
  const lift = L.thick / 2;
  return {
    x: L.pivot.x + side * L.arm * Math.cos(a) - lift * Math.sin(a),
    y: L.pivot.y - side * L.arm * Math.sin(a) - lift * Math.cos(a),
  };
}

// Same size, same height: squeezed by the room there is, a body grows tall instead of wide and keeps its area.
export function bodyOf(S, room, head = Infinity) {
  let rx = Math.min(1.07 * S, room);
  let ry = (S * S) / rx;
  if (ry > head) {
    ry = head;
    rx = (S * S) / ry;
  }
  return { rx, ry };
}
