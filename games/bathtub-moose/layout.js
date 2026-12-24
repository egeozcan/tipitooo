// Every place in the game, for both ways of holding the screen. y grows downwards.
const WIDE = {
  portrait: false, s: 1,
  floor: 680, lo: 665, hi: 355, deep: 785, start: 613, latch: 710, horizon: 545,
  moon: { x: 1112, r: 80, off: 175, deepY: 600, plugTop: 40 },
  tub: { home: 340, dock: 812, pit: 800, windup: 320, bonkRim: 375, bonkCap: 341, bonkSwap: 430 },
  ledge: { top: 420, right: 185, x: 125, scale: 1 },
  pier: { left: 515, right: 645, top: 290, under: 370, x: 585, scale: 1 },
  bucket: 110, sinkers: [480, 635], shoved: [440, 560],
  floaters: [715, 810, 905], washed: [215, 310, 405],
  pit: [1012, 1212], plugY: 742, coil: { rx: 36, ry: 10, n: 2, rx2: 24, ry2: 7 },
  goals: { ledge: { min: 410, max: 550, aim: 480 }, floor: { min: 640, max: 900, aim: 665 }, deck: { min: -900, max: 420, aim: 385 }, gap: { min: 510, max: 624, aim: 567 } },
  strips: { left: -20, right: 1220, outer: 1330, bottom: 760, plug: [900, 1330] },
  whirl: { x: 600, sea: 520, R: 420, moonY: 160, moonR: 80, hat: 0.6 },
  climb: { y: 640, follow: 40 },
  tickle: { y: 745, moonY: 254, r: 135, hat: 0.7, bounce: 40 },
  onMoon: { scale: 0.7, angles: [-0.78, 0.74, 1.32] },
  picnic: { y: 745, moonY: 360, r: 185, hat: 0.9 },
  scale: 1,
};
const TALL = {
  portrait: true, s: 0.8,
  floor: 1040, lo: 1025, hi: 620, deep: 1160, start: 907, latch: 1070, horizon: 905,
  moon: { x: 705, r: 80, off: 400, deepY: 985, plugTop: 40 },
  tub: { home: 205, dock: 576, pit: 436, windup: 196, windupHigh: 165, bonkRim: 231, bonkCap: 204, bonkSwap: 722 },
  ledge: { top: 740, right: 90, x: 60, scale: 0.76 },
  pier: { left: 345, right: 440, top: 610, under: 700, x: 402, scale: 0.8 },
  bucket: 52, sinkers: [340, 410], shoved: [115, 225],
  floaters: [490, 570, 650], washed: [60, 170, 280],
  pit: [625, 785], plugY: 1125, coil: { rx: 42, ry: 11, n: 3, rx2: 26, ry2: 8 },
  goals: { ledge: { min: 730, max: 844, aim: 788 }, floor: { min: 1005, max: 1300, aim: 1025 }, deck: { min: -900, max: 714, aim: 670 }, gap: { min: 812, max: 995, aim: 903 } },
  strips: { left: 30, right: 770, outer: 885, bottom: 1160, plug: [480, 885] },
  whirl: { x: 400, sea: 760, R: 300, moonY: 200, moonR: 80, hat: 0.8 },
  climb: { y: 860, follow: 60 },
  tickle: { y: 900, moonY: 365, r: 200, hat: 0.9, bounce: 50 },
  onMoon: { scale: 0.78, angles: [-0.72, 0.62, 1.1] },
  picnic: { y: 930, moonY: 545, r: 185, hat: 0.9 },
  scale: 1,
};

const lerp = (a, b, k) => a + (b - a) * k;

// Where the sea wants to be for a height of the Moon, and back. Below `lo` the Moon has less
// way to go than the water, so the slope changes there.
function withLevels(L) {
  const { lo, hi, deep } = L, { off, deepY } = L.moon, turn = lo - off;
  const slope = (deep - lo) / (deepY - turn);
  return {
    ...L,
    seaAt: y => (y <= turn ? y + off : lo + (y - turn) * slope),
    moonAt: sea => (sea <= lo ? sea - off : turn + (sea - lo) / slope),
    // A level that means the same whichever way the screen is held: 1 at the top, 0 at the floor, -1 at the pit's bottom.
    q: sea => (sea <= lo ? (lo - sea) / (lo - hi) : (lo - sea) / (deep - lo)),
    level: q => (q >= 0 ? lo - q * (lo - hi) : lo - q * (deep - lo)),
    ground: L.floor - 52 * L.s, // the waterline of a tub that stands on the sand
    pitX: (L.pit[0] + L.pit[1]) / 2,
  };
}
const wide = withLevels(WIDE), tall = withLevels(TALL);
export const layoutFor = kit => kit.pos(wide, tall);
export { lerp };
