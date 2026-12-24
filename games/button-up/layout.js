// Where everything stands: [landscape 1200 x 800, portrait 800 x 1200], in stage units.
const row = (...x) => y => x.map(v => ({ x: v, y }));

const PLACES = {
  tower: [{ x: 610, y: 742, scale: 1 }, { x: 545, y: 800, scale: 0.92 }],
  body: [{ x: 610, y: 505, r: 275 }, { x: 545, y: 575, r: 265 }],
  head: [{ x: 610, y: 290, r: 215 }, { x: 545, y: 360, r: 210 }],
  dream: [{ x: 235, y: 215, r: 185 }, { x: 200, y: 205, r: 185 }],
  showDream: [{ x: 135, y: 215 }, { x: 103, y: 205 }],
  showTried: [{ x: 335, y: 215 }, { x: 297, y: 205 }],
  window: [{ x: 480, y: 105, r: 90, scale: 0.94 }, { x: 660, y: 115, r: 100, scale: 1.06 }],
  lantern: [{ x: 800, y: 130 }, { x: 755, y: 330 }],
  bubblePath: [[{ x: 480, y: 105 }, { x: 330, y: 135 }, { x: 170, y: 200 }, { x: 260, y: 290 }], [{ x: 660, y: 115 }, { x: 420, y: 135 }, { x: 170, y: 165 }, { x: 230, y: 290 }]],
  pavement: [{ y: 722, depth: 66 }, { y: 780, depth: 48 }],
  house: [{ x: 400, ground: 722 }, { x: 400, ground: 780 }],
  shop: [{ x: 1010, y: 40, w: 360, awning: 70, floor: 682, counter: 474 }, { x: 400, y: 850, w: 760, awning: 35, floor: 345, counter: 150 }],
  flowerShop: [{}, { counter: 245 }],
  counter: [{ x: 870, y: 500 }, { x: 720, y: 960 }],
  pegs3: [[{ x: 1010, y: 215 }, { x: 1010, y: 400 }, { x: 1010, y: 585 }], [{ x: 145, y: 1030 }, { x: 400, y: 1030 }, { x: 655, y: 1030 }]],
  // Pairs share a row in landscape and a column in portrait.
  pegs6: [
    [{ x: 920, y: 215 }, { x: 1100, y: 215 }, { x: 920, y: 400 }, { x: 1100, y: 400 }, { x: 920, y: 585 }, { x: 1100, y: 585 }],
    [{ x: 145, y: 958 }, { x: 145, y: 1106 }, { x: 400, y: 958 }, { x: 400, y: 1106 }, { x: 655, y: 958 }, { x: 655, y: 1106 }],
  ],
  queue: [[...row(345, 235, 95)(742)], [...row(290, 195, 80)(800)]],
  queueScale: [1, 0.92],
  stage: [[{ x: 905, y: 698 }, { x: 1100, y: 698 }], [{ x: 200, y: 1170 }, { x: 600, y: 1170 }]],
  ricochet: [[{ x: 800, y: 150 }, { x: 480, y: 105 }, { x: 1010, y: 75 }], [{ x: 755, y: 330 }, { x: 660, y: 115 }, { x: 400, y: 860 }]],
  tubaBounce: [{ x: 905, y: 610 }, { x: 200, y: 1080 }],
  // --- finale ---
  littleOnes: [[...row(150, 245, 340, 435)(692)], [...row(60, 160, 260, 360)(752)]],
  bigTower: [{ x: 600, y: 770, scale: 0.72 }, { x: 400, y: 840, scale: 0.76 }],
  zones: [
    [{ zone: 'head', x: 600, y: 200, r: 170 }, { zone: 'left', x: 452, y: 554, r: 135 }, { zone: 'right', x: 748, y: 554, r: 135 }, { zone: 'hands', x: 600, y: 400, r: 170 }, { zone: 'hands', x: 600, y: 600, r: 120 }, { zone: 'feet', x: 600, y: 745, r: 130 }],
    [{ zone: 'head', x: 400, y: 235, r: 190 }, { zone: 'left', x: 244, y: 612, r: 135 }, { zone: 'right', x: 556, y: 612, r: 135 }, { zone: 'hands', x: 400, y: 440, r: 170 }, { zone: 'hands', x: 400, y: 650, r: 130 }, { zone: 'feet', x: 400, y: 800, r: 140 }],
  ],
  coatFront: [{ x0: 495, x1: 705, y0: 273, y1: 712 }, { x0: 290, x1: 510, y0: 316, y1: 755 }],
  bigCoat: [{ x: 1100, y: 400, scale: 0.6 }, { x: 400, y: 1037, scale: 0.44 }],
  railPegs: [[...[165, 325, 485, 645].map(y => ({ x: 920, y }))], [{ x: 145, y: 960 }, { x: 145, y: 1115 }, { x: 655, y: 960 }, { x: 655, y: 1115 }]],
  farWindows: [[{ x: 74, y: 430 }, { x: 218, y: 430 }, { x: 362, y: 430 }], [{ x: 70, y: 470 }, { x: 190, y: 470 }, { x: 690, y: 470 }]],
  roosterWindow: [{ x: 790, y: 220 }, { x: 690, y: 230 }],
  frogAtLast: [[{ x: 1000, y: 770 }], [{ x: 690, y: 840 }]], // where the rail was
  finaleCrowd: [[{ x: 110, y: 770 }, { x: 225, y: 770 }], [{ x: 90, y: 840 }, { x: 690, y: 840 }]],
};

// place('tower') is the spot for the way the screen is held right now.
export const createLayout = kit => name => PLACES[name][kit.stage.portrait ? 1 : 0];
