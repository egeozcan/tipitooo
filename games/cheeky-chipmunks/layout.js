// Where everything stands, in stage units.

const LANDSCAPE = {
  land: 0,
  cloud: { wet: { x: 440, y: 30, scale: 1 }, dry: { x: 60, y: 40, scale: 0.55 }, storm: { x: 640, y: -30, scale: 2.1 } },
  bonk: { x: 1046, y: 290 },
  hole: 1046, // where the first ray breaks through the cloud
  crumpet: { x: 440, y: 385, scale: 1 },
  table: { y: 200, scale: 1, gap: { 2: 200, 3: 170, 4: 145 } },
  bubble: { one: { x: 1090, y: 115 }, two: { x: 1050, y: 110 }, dots: [{ x: 985, y: 196, r: 13 }, { x: 958, y: 222, r: 8 }] },
  seats: [165, 430, 695].map(x => ({ x, y: 545, scale: 1 })),
  log: { x: 40, y: 650, w: 1140, h: 110 },
  nub: { x: 925, y: 600, scale: 1 },
  sun: { x: 1072, y: 140, scale: 0.86 },
  encore: { x: 1090, y: 560, scale: 1 },
  flowers: [[1030, 776], [70, 772], [220, 778], [380, 772], [540, 778], [700, 772], [870, 780], [1165, 776]].map(([x, y]) => ({ x, y })),
  puddles: [{ x: 300, y: 790 }, { x: 950, y: 792 }],
  bunting: { left: { x: -70, y: 16 }, right: { x: 1270, y: 16 }, sag: 46 },
  horizon: 520,
};

const PORTRAIT = {
  land: 120,
  cloud: { wet: { x: 300, y: 50, scale: 1 }, dry: { x: 60, y: 60, scale: 0.55 }, storm: { x: 400, y: 30, scale: 1.4 } },
  bonk: { x: 475, y: 293 },
  hole: 596,
  crumpet: { x: 278, y: 551, scale: 0.84 },
  table: { y: 392, scale: 0.9, gap: { 2: 190, 3: 155, 4: 130 } },
  bubble: { one: { x: 465, y: 210 }, two: { x: 420, y: 210 }, dots: [{ x: 552, y: 296, r: 13 }, { x: 584, y: 334, r: 8 }] },
  seats: [155, 400, 645].map(x => ({ x, y: 745, scale: 0.95 })),
  log: { x: 20, y: 845, w: 760, h: 95 },
  nub: { x: 330, y: 1010, scale: 1.2 },
  stump: { x: 420, y: 1095 },
  sun: { x: 610, y: 170, scale: 130 / 120 },
  encore: { x: 520, y: 985, scale: 1 },
  flowers: [[640, 1150], [60, 1000], [700, 1000], [80, 1110], [190, 1160], [736, 1070], [560, 1168], [340, 1172]].map(([x, y]) => ({ x, y })),
  puddles: [{ x: 110, y: 1050 }, { x: 700, y: 1130 }],
  bunting: { left: { x: -40, y: 196 }, right: { x: 840, y: 196 }, sag: 70 },
  horizon: 640,
};

export const spots = kit => (kit.stage.portrait ? PORTRAIT : LANDSCAPE);

export function tableSpot(kit, slot, of) {
  const { table, crumpet } = spots(kit);
  return { x: crumpet.x + (slot - (of - 1) / 2) * table.gap[of], y: table.y, scale: table.scale, rot: 0 };
}
