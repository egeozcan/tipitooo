// Where everything stands. The child's line lives in one logic space (u, v) of 1200 x 800:
// landscape shows it as it is, portrait stands it on end, with Trudy at the bottom.
export const START = { u: 340, v: 400 };
export const FRIEND = { u: 1085, v: 400 };
export const HANDOVER = { u: 1035, v: 400 };
export const LANES = [140, 400, 660];

const L = (x, y, scale = 1) => ({ x, y, scale });

// name: [landscape, portrait]; lists are places next to each other.
const PLACES = {
  trudy: [L(150, 400), L(400, 1010, 0.8)],
  rack: [L(140, 715), L(120, 1105)],
  bubble: [L(300, 185), L(640, 880)],
  pile: [[L(300, 670), L(392, 700), L(318, 742)], [L(670, 1050), L(735, 1100), L(655, 1148)]],
  bench: [[L(520, 715, 0.6), L(700, 722, 0.6), L(880, 715, 0.6)], [L(715, 680, 0.6), L(735, 500, 0.6), L(715, 320, 0.6)]],
  weedA: [L(1152, 770), L(752, 1186, 0.8)],
  weedB: [L(42, 150, 0.8), L(56, 770, 0.8)],
  rocks: [L(1010, 772, 0.7), L(60, 560, 0.7)],
  star: [L(640, 60, 0.8), L(64, 370, 0.8)],
  // the finale, seen from the side
  floor: [600, 720],
  skipper: [L(470, 504, 0.7), L(400, 604, 0.8)],
  skipFriends: [[L(245, 560, 0.7), L(695, 560, 0.7), L(470, 353, 0.7)], [L(185, 668, 0.8), L(615, 668, 0.8), L(400, 432, 0.8)]],
  waiting: [[L(500, 716, 0.6), L(640, 716, 0.6), L(780, 716, 0.6)], [L(80, 900, 0.6), L(195, 805, 0.6), L(700, 870, 0.6)]],
  posts: [[L(90, 370), L(850, 370)], [L(60, 460), L(740, 460)]],
  thought: [L(480, 285), L(410, 345)],
  crank: [L(1030, 570), L(400, 1000)],
  visitor: [L(600, 560), L(400, 680)],
  heapFriends: [[L(380, 565, 0.7), L(820, 565, 0.7), L(600, 215, 0.7)], [L(170, 690, 0.7), L(630, 690, 0.7), L(400, 307, 0.7)]],
  heapTrudy: [L(600, 362, 0.7), L(400, 472, 0.8)],
  bow: [L(600, 700), L(400, 850)],
};
export const ROPE = { height: [250, 280], floor: [640, 760] };

export function makeSpace(kit) {
  const portrait = () => kit.stage.portrait;
  return {
    toStage: p => (portrait() ? { x: p.v, y: 1200 - p.u } : { x: p.u, y: p.v }),
    toLogic: p => (portrait() ? { u: 1200 - p.y, v: p.x } : { u: p.x, v: p.y }),
    place(name, i) {
      const spot = PLACES[name][portrait() ? 1 : 0];
      return i === undefined ? spot : spot[i];
    },
    of: pair => pair[portrait() ? 1 : 0],
    // How far the hint hand goes from one point of its path to the next: 23 pixels, on any screen.
    handStep: () => 23 / (kit.stage.toClient(1, 0).x - kit.stage.toClient(0, 0).x),
  };
}
