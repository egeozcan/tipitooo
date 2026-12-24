// Where everything stands, in stage units: ground points, and for Waffle his middle.
export function createLayout(kit) {
  const at = (landscape, portrait) => () => { const [x, y] = kit.pos(landscape, portrait); return { x, y }; };
  const slots = {
    landscape: [[680, 520], [880, 475], [1080, 520]],
    portrait: [[160, 520], [400, 520], [640, 520]],
  };
  const shaking = { landscape: [[660, 674], [860, 674], [960, 674], [900, 580]], portrait: [[235, 704], [400, 704], [560, 704], [400, 580]] };
  // The other piglet looks over the fence between two posts, next to where the beanstalk lifts Piglet for that slot,
  // on the side where neither the scarecrow nor the edge of the screen is in the way.
  const friend = { landscape: [790, 984, 1022], portrait: [94, 340, 575] };
  const pair = ([x, y]) => ({ x, y });

  const layout = {
    horizon: () => kit.pos(270, 250),
    fence: () => kit.pos(285, 265),
    barn: at([1010, 266], [610, 246]),
    scarecrow: at([495, 400], [250, 408]),
    bucket: at([100, 395], [700, 1140]),
    pond: at([180, 520], [400, 1085]),
    seeds: at([350, 705], [140, 900]),
    sun: at([320, 345], [660, 900]),
    beam: () => kit.pos(330, 130),
    home: at([430, 530], [400, 840]),
    slot: i => pair(kit.pos(slots.landscape, slots.portrait)[i]),
    friend: i => ({ x: kit.pos(friend.landscape, friend.portrait)[i], y: layout.fence() }),
    // Where he stands to shake for each round: beside the outer plants, so that a soaked dog and his POOF stay in the picture.
    shaking: round => pair(kit.pos(shaking.landscape, shaking.portrait)[round]),
    strip: at([900, 700], [400, 690]),
    stripSize: () => kit.pos({ w: 540, h: 130 }, { w: 680, h: 110 }),
    hole: i => pair(kit.pos([690 + i * 105, 700], [120 + i * 140, 690])),
    // Wim's two holes, in the front row of the patch; for the strip he sits right behind it.
    wim: i => ({ x: pair(kit.pos(slots.landscape, slots.portrait)[i > 2 ? 1 : i]).x - 42, y: i > 2 ? 618 : 652 }),
    patch: () => kit.pos({ x: 565, y: 420, w: 630, h: 248 }, { x: 40, y: 446, w: 720, h: 222 }),
    onPatch: (p, room = 0) => {
      const { x, y, w, h } = layout.patch();
      return p.x > x - room && p.x < x + w + room && p.y > y - room && p.y < y + h + room;
    },
    inPatchZone: p => kit.pos(p.x >= 560, p.y <= 740),
    // He never ends up under a button or half off the screen.
    clamp(p, wide = 120) {
      const { w, h } = kit.stage;
      return { x: Math.max(wide, Math.min(w - wide, p.x)), y: Math.max(330, Math.min(h - 90, p.y)) };
    },
    clampNap: p => {
      const [x0, x1, y0, y1] = kit.pos([250, 950, 330, 640], [200, 600, 400, 950]);
      return { x: Math.max(x0, Math.min(x1, p.x)), y: Math.max(y0, Math.min(y1, p.y)) };
    },
  };
  return layout;
}
