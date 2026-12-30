// Where everything is, in stage units, for a screen on its side and upright.
export const SIZE = 1.25; // small Oskar's usual scale

const LANDSCAPE = {
  horizon: 0, shore: 235, sand: 300, low: 700, island: [250, 34, 1], sail: [815, 30, 0.8], cloud: [1010, -34, 0.5],
  oskar: { x: 600, y: 600 },
  squiggle: { x0: 560, x1: 750, y: 674 },
  field: [60, 1140, 330, 770],
  sausage: { len: 492, x: 500, wide: 0, y: 560, leg: { x: 400, y0: 594, y1: 735 }, show: { x: 990, y: 739, flip: -1 }, first: { x: 190, y: 745 }, second: { x: 1000, y: 739 } },
  baldy: { x: 700, cy: 570, crown: 405, y: 745, plant: { x: 504, y: 508 }, first: { x: 350, y: 715 }, second: { x: 1010, y: 715 }, hairs: [[872, 747, 74], [1000, 749, 94], [1100, 740, 70]] },
  big: { scale: 1.5, x: 630, y: 590 },
  seat: { up: 105, back: 146 }, // small Oskar's seat: above the underside, and towards the tail
  wave: { w: 750 },
  parade: { x: 600, y: 420, leg: 100, scale: 1.25, rider: 0.9, feet: 505, gap: 235, size: 165, free: 530 },
  sea: Array.from({ length: 6 }, (_, i) => ({ x: [125, 315, 505, 700, 885, 1075][i], y: 192, size: 145 })),
  aside: Array.from({ length: 6 }, (_, i) => ({ x: [60, 170, 280, 920, 1030, 1140][i], y: 192, size: 100 })),
  paths: { free: [600, 690], sausage: [560, 565], baldy: [700, 350], march: [560, 680] },
};
const PORTRAIT = {
  horizon: 0, shore: 350, sand: 420, low: 1040, island: [190, 26, 1.1], sail: [650, 34, 0.9], cloud: [610, -90, 0.8],
  oskar: { x: 400, y: 800 },
  squiggle: { x0: 360, x1: 550, y: 874 },
  field: [40, 760, 760, 1165],
  sausage: { len: 382, x: 470, wide: 20, y: 930, leg: { x: 380, y0: 964, y1: 1095 }, show: { x: 160, y: 1150, flip: 1 }, first: { x: 180, y: 1120 }, second: { x: 640, y: 800 } },
  baldy: { x: 500, cy: 900, crown: 735, y: 1080, plant: { x: 304, y: 838 }, first: { x: 184, y: 1050 }, second: { x: 170, y: 700 }, hairs: [[672, 1082, 74], [672, 1130, 94], [560, 1140, 70]] },
  big: { scale: 1.7, x: 440, y: 960 },
  seat: { up: 126, back: 158 },
  wave: { w: 750 },
  parade: { x: 400, y: 490, leg: 130, scale: 1.5, rider: 1, feet: 610, gap: 262, size: 190, free: 640 },
  sea: Array.from({ length: 6 }, (_, i) => ({ x: [135, 400, 665][i % 3], y: i < 3 ? 316 : 160, size: 165 })),
  aside: null,
  paths: { free: [400, 960], sausage: [500, 935], baldy: [500, 680], march: [400, 950] },
};
PORTRAIT.aside = PORTRAIT.sea;

export const layout = kit => kit.pos(LANDSCAPE, PORTRAIT);
