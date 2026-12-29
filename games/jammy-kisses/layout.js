// Every place in the picture, for both ways of holding the screen. In stage units.
export function createLayout(kit) {
  const pick = (a, b) => kit.pos(a, b);
  const L = {
    get portrait() { return kit.stage.portrait; },
    get w() { return kit.stage.w; },
    get h() { return kit.stage.h; },
    get hatch() { return pick({ x: 1040, y: 130 }, { x: 640, y: 135 }); },
    get lantern() { return pick({ x: 130, y: 120 }, { x: 110, y: 150 }); },
    get boardTop() { return pick(420, 560); },
    get wagon() {
      return pick(
        { left: 60, right: 1140, postTop: 440, quiltLeft: 84, quiltRight: 1116, quiltBottom: 776, plank: 768, plankH: 44, toes: 772, hubs: [330, 870], hubY: 872, r: 104 },
        { left: 14, right: 786, postTop: 600, quiltLeft: 24, quiltRight: 776, quiltBottom: 1090, plank: 1092, plankH: 52, toes: 1092, hubs: [170, 630], hubY: 1216, r: 116 },
      );
    },
    // The resting heads of a row of three or four.
    faceScale: n => (n === 4 ? 1.05 : 1.1),
    face(n, i) {
      if (n === 4) return pick({ x: [195, 465, 735, 1005][i], y: 548 }, { x: [110, 303, 497, 690][i], y: i % 2 ? 850 : 690 });
      return pick({ x: [260, 600, 940][i], y: 548 }, { x: [146, 400, 654][i], y: 740 });
    },
    circle: n => pick(n === 4 ? 134 : 150, n === 4 ? 125 : 132),
    get clampX() { return pick([105, 1095], [80, 720]); },
    get bruno() { return pick({ x: 600, y: 205, scale: 1 }, { x: 400, y: 312, scale: 1.1 }); },
    kissing(x) {
      const { lo, hi, y, top, lean } = pick({ lo: 250, hi: 950, y: 168, top: 140, lean: 8 }, { lo: 170, hi: 630, y: 275, top: 250, lean: 6 });
      const at = Math.max(lo, Math.min(hi, x));
      return { x: at, y, top, rot: Math.max(-lean, Math.min(lean, (at - x) * 0.06)) };
    },
    get post() { return pick({ x: 112, y: 254, scale: 0.72, bruno: 420 }, { x: 104, y: 455, scale: 0.72, bruno: 350 }); },
    get glass() { return pick({ x: 600, y: 560 }, { x: 400, y: 800 }); },
    get step1() { return pick({ x: 600, y: 290, scale: 1.6 }, { x: 400, y: 440, scale: 1.5 }); },
    get step2() { return pick({ x: 600, y: 330, scale: 2.25 }, { x: 400, y: 600, scale: 2 }); },
    get lipBox() { return pick([220, 980, 200, 620], [200, 600, 240, 960]); },
    get tongue() { return pick({ y: 690, touch: 670, duck: 630 }, { y: 1080, touch: 1060, duck: 1020 }); },
  };
  return L;
}
