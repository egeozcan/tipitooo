// Where everything is. Points are the middle of somebody's base; x, y in stage units.
export function makeLayout(kit) {
  const { stage } = kit;
  const HOMES = {
    wide: { G: [640, 760], T: [1015, 760], S: [1015, 760], B: [283, 760], P: [105, 760] },
    tall: { G: [240, 790], T: [600, 790], S: [600, 790], B: [235, 1110], P: [590, 1110] },
  };
  const pt = ([x, y]) => ({ x, y });
  const rim = () => (stage.portrait ? { mid: 400, low: 200, bend: 0.0006 } : { mid: 600, low: 210, bend: 0.0003 });
  return {
    home: who => pt(HOMES[stage.portrait ? 'tall' : 'wide'][who]),
    // Just off the right side, however wide the screen is.
    enter: () => ({ x: stage.view.x + stage.view.w + 100, y: kit.pos(760, 790) }),
    // At Auntie Pom's feet, on the side where he lives.
    feet(who) {
      const all = HOMES[stage.portrait ? 'tall' : 'wide'], g = pt(all.G);
      return { x: g.x + (all[who][0] < g.x ? -90 : 90), y: g.y + 15 };
    },
    rim,
    rimY: x => { const r = rim(); return r.low - r.bend * (x - r.mid) ** 2; },
    mark: () => kit.pos({ x: 385, y: 160 }, { x: 618, y: 128 }),
    crack: () => kit.pos(30, 45),
    horizon: () => kit.pos(560, 700),
    lamp: () => kit.pos({ x: 830, y: 620 }, { x: 775, y: 760 }),
    giant: () => kit.pos(
      { x: 740, y: 785, scale: 3.7, held: 281, squash: 0.6, open: 0.25, down: { dx: -444, lift: 96, rot: 17 }, face: [8, 8], over: -230 },
      { x: 400, y: 1150, scale: 3.9, held: 358, squash: 0.72, open: 0.33, down: { dx: 0, lift: 305, rot: -7 }, face: [3, 12], over: null },
    ),
  };
}
