// The small signs of how the house feels: tears on its wall, and what comes out of its chimney.
const TEAR_MS = 1500;
const PUFF_MS = 1500;
const CHIMNEY = { x: 142, y: -182 }; // above the eaves
const GLAD = ['happy', 'bliss', 'smile'];

export function createSigns(g) {
  const { kit, view, house, rig } = g;
  const drops = [...house.add('.marks', `<g>${house.art.marks.tears()}</g>`).children];
  let puffAt = 0;

  // They swell on the flower box, let go, and run down the wall.
  function drawTears(t, amount) {
    for (const el of drops) {
      const side = Number(el.dataset.side);
      const lag = Number(el.dataset.lag);
      const k = (t / TEAR_MS + lag + (side > 0 ? 0.23 : 0)) % 1;
      const run = Math.max(0, (k - 0.3) / 0.7);
      const size = amount * Math.min(1, k / 0.25) * (run > 0.9 ? (1 - run) * 10 : 1);
      el.setAttribute('transform', `translate(${(side * (126 - lag * 50)).toFixed(1)} ${(-116 + 106 * run * run).toFixed(1)}) scale(${(size * 1.25).toFixed(3)} ${(size * (1.25 + run * 0.3)).toFixed(3)})`);
    }
  }

  // A glad chimney puffs hearts, and a hat on top of it hops with every puff.
  function puff() {
    const { x, y } = view.P(CHIMNEY.x, house.roofY + CHIMNEY.y - (g.hatOn ? 26 : 30));
    const heart = g.prop(kit.art.heart(20, kit.color.berry.light), { x, y, scale: 0 });
    const size = view.now.S * kit.rand(0.8, 1.15);
    const drift = kit.rand(-26, 34);
    kit.tween(1300, k => heart.set({
      x: x + drift * k + Math.sin(k * 7) * 7, y: y - 84 * view.now.S * k,
      scale: size * Math.min(1, k * 4), opacity: k < 0.6 ? 1 : (1 - k) / 0.4,
    }), 'out').then(() => heart.remove());
    hopHat();
  }
  function hopHat() {
    const el = g.hatOn;
    if (!el) return;
    kit.tween(460, k => {
      const a = Math.sin(Math.PI * k);
      el.setAttribute('transform', `translate(141 ${(-178 - 24 * a).toFixed(1)}) rotate(${(9 * a * Math.sin(k * 9)).toFixed(1)}) scale(.75)`);
    }, 'linear');
  }

  return {
    frame(dt, t) {
      drawTears(t, rig.now.tears);
      if (t - puffAt < PUFF_MS) return;
      puffAt = t;
      if (GLAD.includes(rig.name) && rig.now.tears < 0.1) puff();
    },
  };
}
