// Where everything stands, in stage units, for a wide and for a tall screen.
const at = (x, y) => ({ x, y });

export const SPOTS = {
  wide: {
    horizon: 300, edge: 530, fenceTo: 760,
    olga: at(340, 550),
    ask: at(735, 770), offstage: at(1560, 770), bubble: at(780, 320),
    cart: at(1010, 690), cartWidth: 350, haystack: { x: 0, w: 336, h: 118 }, cartBox: [-180, -230, 360, 330],
    seats: [at(890, 645), at(1010, 645), at(1130, 645), at(890, 565), at(1010, 565), at(1130, 565)],
    patch: at(975, 390),
    barn: at(85, 220),
    stroll: { y: 480, from: 1480, turn: 925 }, lookUnder: at(890, 510),
    waiting: at(1120, 480), finaleKey: at(960, 245),
    sun: at(1090, 90), clouds: [at(300, 80), at(830, 110)],
    tracks: [[905, 462], [700, 520], [430, 640]],
    tufts: [[60, 640, 1], [640, 610, 0.8], [830, 760, 0.9], [-160, 700, 1.3], [1330, 760, 1.4], [20, 790, 1.1], [690, 470, 0.6]],
    daisies: [[610, 690, 1], [645, 730, 0.8], [30, 700, 0.9], [-120, 780, 1.1], [1260, 640, 1], [850, 590, 0.7]],
  },
  tall: {
    horizon: 400, edge: 660, fenceTo: 470,
    olga: at(285, 750),
    ask: at(670, 985), offstage: at(1080, 985), bubble: at(625, 650),
    cart: at(400, 1130), cartWidth: 740, cartBox: [-370, -150, 740, 200],
    seats: [0, 1, 2, 3, 4, 5].map(i => at(100 + 120 * i, 1100)),
    patch: at(590, 480),
    barn: at(110, 330),
    stroll: { y: 555, from: 1080, turn: 560 }, lookUnder: at(510, 600),
    waiting: at(730, 555), finaleKey: at(590, 345),
    sun: at(690, 100), clouds: [at(130, 120), at(560, 200)],
    tracks: [[520, 552], [470, 640], [400, 840]],
    tufts: [[40, 900, 1], [560, 900, 0.8], [760, 860, 0.9], [-120, 1000, 1.3], [900, 1060, 1.4], [30, 1040, 1.1], [420, 640, 0.6]],
    daisies: [[600, 1000, 1], [560, 1040, 0.8], [40, 960, 0.9], [-90, 1100, 1.1], [780, 780, 0.8]],
  },
};
export const spots = kit => SPOTS[kit.stage.portrait ? 'tall' : 'wide'];
