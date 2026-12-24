// Where everything stands, in stage units. Everybody reads these numbers afresh each frame,
// so turning the screen in the middle of a somersault needs no extra code.
const LAND = {
  ground: 570,
  stops: [
    { k: 1.15, x: [780] },
    { k: 1.1, x: [610, 965] },
    { k: 1, x: [510, 775, 1040] },
  ],
  entry: [390, 390, 335],
  glass: { x: 175, y: 785, sticker: -100, sniff: [200, 50] }, // sniff: where the straw reaches, from the rim
  snacks: [[640, 695], [850, 695], [430, 695], [1060, 695]],
  boards: [768],
  counter: 610,
  wire: { x: 250, y: 60, gap: 90 },
  finale: { x: 640, y: 570, k: 1.15, parcel: [840, 505], windows: [420, 590, 760, 930, 1100], windowY: 230 },
  giant: { x: 190, y: 785 },
  flight: { x: 480, y: 330, roof: 640 },
};
const TALL = {
  ground: 770,
  stops: [
    { k: 1.4, x: [490] },
    { k: 1.2, x: [265, 610] },
    { k: 0.85, x: [215, 440, 665] },
  ],
  entry: [180, 90, 90],
  glass: { x: 150, y: 1180, sticker: -98, sniff: [186, -96] },
  snacks: [[420, 900], [660, 900], [420, 1085], [660, 1085]],
  boards: [975, 1160],
  counter: 830,
  wire: { x: 300, y: 90, gap: 90 },
  finale: { x: 480, y: 770, k: 1.3, parcel: [690, 705], windows: [120, 260, 400, 540, 680], windowY: 330 },
  giant: { x: 165, y: 1185 },
  flight: { x: 400, y: 500, roof: 930 },
};

export function createLayout(kit) {
  const layout = {
    count: 1,
    refresh() {
      Object.assign(layout, kit.pos(LAND, TALL));
      layout.k = layout.streetOf(layout.count).k;
    },
    // How many doors the street has now.
    setCount(count) {
      layout.count = count;
      layout.refresh();
    },
    // The street that is sliding away keeps its own size, so everybody asks for theirs.
    streetOf: count => layout.stops[count - 1],
    entryX: () => layout.entry[layout.count - 1],
  };
  kit.onLayout(layout.refresh);
  return layout;
}
