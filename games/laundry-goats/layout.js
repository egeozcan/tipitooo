// Where everything goes, in stage units. A goat's x,y is the ground between its feet.
// zone: where a goat catches washing. Its centre lies between belly and mouth; r is generous.

const LANDSCAPE = {
  ropes: [{ a: { x: 70, y: 165 }, b: { x: 1130, y: 165 } }],
  slots: {
    3: [[0, 0.28], [0, 0.5], [0, 0.72]],
    5: [[0, 0.12], [0, 0.31], [0, 0.5], [0, 0.69], [0, 0.88]],
    6: [[0, 0.1], [0, 0.26], [0, 0.42], [0, 0.58], [0, 0.74], [0, 0.9]],
  },
  hens: { rope: 0, s: [0.2, 0.5, 0.8] },
  solo: { x: 570, y: 745, scale: 1.05, facing: 1, zone: { x: 620, y: 590, r: 290 } },
  goats: {
    meh: { x: 215, y: 745, scale: 1, facing: 1, zone: { x: 270, y: 585, r: 200 } },
    mih: { x: 600, y: 745, scale: 0.72, facing: -1, zone: { x: 555, y: 625, r: 180 } },
    muh: { x: 975, y: 745, scale: 1, facing: -1, zone: { x: 900, y: 585, r: 200 } },
  },
  underGarment: 190, // from the middle of a garment down to the mouth that waits for it
  scarf: { rope: 0, over: [0.36, 0.64], ends: [{ x: 380, y: 350 }, { x: 820, y: 350 }], pompom: { x: 600, y: 290 } },
  tight: { mouths: [{ x: 330, y: 500 }, { x: 860, y: 500 }], pompom: { x: 595, y: 470 } },
  bonk: { x: 600, y: 480 },
  house: { x: 600, y: 660, w: 1120, h: 250, from: 2200 },
  // The boxes stand close together on the left, so that the farmer gets a free place and never hides a face.
  nests: {
    meh: { x: 195, y: 700, w: 300, h: 230 },
    mih: { x: 545, y: 700, w: 260, h: 230 },
    muh: { x: 880, y: 700, w: 240, h: 230 },
  },
  piles: { meh: { x: 195, y: 770 }, mih: { x: 545, y: 770 }, muh: { x: 872, y: 770 }, row: 38, scale: 1 },
  farmer: { x: 1045, y: 790, scale: 0.92, from: { x: -420, y: 700 } },
  barn: { x: 88, y: 520, h: 420, doorAt: -48, hooks: [[-18, -355]] },
  tree: { x: 1128, y: 520, h: 420, grips: [-355], crown: [96, -480], apples: { x: 1098, y: 772, step: 38 } },
};

const PORTRAIT = {
  ropes: [{ a: { x: 50, y: 170 }, b: { x: 750, y: 170 } }, { a: { x: 50, y: 480 }, b: { x: 750, y: 480 } }],
  slots: {
    3: [[1, 0.2], [1, 0.5], [1, 0.8]],
    5: [[1, 0.2], [0, 0.33], [1, 0.5], [0, 0.67], [1, 0.8]],
    6: [[0, 0.2], [1, 0.2], [0, 0.5], [1, 0.5], [0, 0.8], [1, 0.8]],
  },
  hens: { rope: 1, s: [0.2, 0.5, 0.8] },
  solo: { x: 380, y: 1090, scale: 1.15, facing: 1, zone: { x: 440, y: 910, r: 330 } },
  goats: {
    meh: { x: 155, y: 1015, scale: 0.85, facing: 1, zone: { x: 200, y: 890, r: 195 } },
    mih: { x: 410, y: 1060, scale: 0.68, facing: -1, zone: { x: 400, y: 945, r: 170 } },
    muh: { x: 630, y: 1015, scale: 0.85, facing: -1, zone: { x: 590, y: 890, r: 195 } },
  },
  underGarment: 165,
  scarf: { rope: 1, over: [0.34, 0.66], ends: [{ x: 210, y: 660 }, { x: 590, y: 660 }], pompom: { x: 400, y: 610 } },
  tight: { mouths: [{ x: 280, y: 810 }, { x: 525, y: 810 }], pompom: { x: 400, y: 790 } },
  bonk: { x: 400, y: 800 },
  house: { x: 400, y: 890, w: 760, h: 240, from: 1500 },
  nests: {
    meh: { x: 190, y: 935, w: 300, h: 230 },
    mih: { x: 400, y: 1120, w: 200, h: 160 },
    muh: { x: 610, y: 935, w: 240, h: 230 },
  },
  piles: { meh: { x: 215, y: 1005 }, mih: { x: 190, y: 1178 }, muh: { x: 558, y: 1005 }, row: 30, scale: 0.8 },
  farmer: { x: 676, y: 1185, scale: 0.76, from: { x: 960, y: 1100 } },
  barn: { x: 62, y: 765, h: 660, doorAt: -52, hooks: [[-12, -595], [-12, -285]] },
  tree: { x: 742, y: 765, h: 720, grips: [-595, -285], crown: [70, -800], apples: { x: 505, y: 1180, step: 36 } },
};

export const layoutFor = kit => kit.pos(LANDSCAPE, PORTRAIT);
export const GARMENT_DROP = 92; // from the rope down to the middle of a garment
