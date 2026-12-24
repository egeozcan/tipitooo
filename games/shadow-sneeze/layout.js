// Where everything is, in stage units: [landscape, portrait].

const SPOTS = { // on the grass; a sprite's centre
  solo: [[780, 630], [480, 1010]],
  left: [[440, 630], [140, 1010]],
  mid: [[725, 630], [375, 1010]],
  right: [[1010, 630], [610, 1010]],
  giant: [[280, 636], [175, 770]],
  near: [[700, 640], [355, 1040]],
  far: [[980, 640], [580, 1040]],
  patting: [[345, 600], [350, 905]],
  waiting: [[520, 640], [520, 960]],
  bear: [[165, 432], [165, 770]],
};

const SLOTS = { // up in the air
  solo: [[780, 200], [480, 500]],
  left: [[470, 185], [150, 360]],
  mid: [[780, 155], [400, 320]],
  right: [[1080, 185], [650, 360]],
  giant: [[400, 215], [215, 235]],
  near: [[790, 175], [465, 300]],
  far: [[1080, 200], [680, 370]],
};

// Shadows on the ground and animals in the air share these names: the same name is the same column.
export const COLUMNS = ['left', 'mid', 'right'];

const point = ([x, y]) => ({ x, y });

export function createLayout(kit) {
  const { pos } = kit;
  const from = table => name => point(pos(...table[name]));
  return {
    spot: from(SPOTS),
    slot: from(SLOTS),
    // Feet, not centre. On an upright screen seven on the log sit shoulder to shoulder. When each of them is to be
    // tickled (roomy), every other one stands on the grass in front of it instead.
    seat: (i, roomy) => pos({ x: 400 + 122 * i, y: 462 }, roomy ? { x: 372 + 60 * i, y: i % 2 ? 800 : 676 } : { x: 352 + 68 * i, y: 676 }),
    seatScale: roomy => pos(0.56, roomy ? 0.6 : 0.5),
    horizon: () => pos(440, 600),
    sun: round => pos({ x: 360, y: 110 + 80 * round }, { x: 250, y: 120 + 115 * round }),
    log: () => pos({ x: 765, y: 486, length: 850 }, { x: 555, y: 700, length: 480 }),
    logTouch: () => pos({ x: 340, y: 340, w: 850, h: 180 }, { x: 315, y: 550, w: 480, h: 180 }),
    overSitters: y => pos(y > 296 && y < 676, y > 510 && y < 970), // so close that the hand covers them
    trunks: () => pos([{ x: -110, y: 500 }, { x: 1310, y: 520 }], [{ x: -50, y: 660 }, { x: 860, y: 680 }]),
    zone: () => pos(150, 180),
    lastShadow: () => pos({ x: 700, y: 620 }, { x: 440, y: 1010 }),
    plant: () => pos({ x: 500, y: 600 }, { x: 320, y: 1000 }),
    handBox: () => pos({ x1: 235, x2: 940, y1: 385, y2: 720 }, { x1: 235, x2: 560, y1: 385, y2: 1120 }), // the whole hand fits, with everybody on it
    aside: () => pos({ x: 383, y: 600 }, { x: 185, y: 1050 }), // out of the way of the heap
    goodbye: () => pos({ x: 400, y: 620 }, { x: 150, y: 1055 }),
    heap: () => pos({ x: 760, y: 600 }, { x: 510, y: 960 }),
    // The two strings of animals that hold on to the hand, measured from the plant point.
    strings: () => pos(
      { scale: 0.6, gap: 105, first: { x: 190, y: -20, up: -180 }, second: { x: 275, y: 60, up: -20 } },
      { scale: 0.5, gap: 85, first: { x: 165, y: -20, up: -180 }, second: { x: 248, y: 60, up: -20 } },
    ),
  };
}
