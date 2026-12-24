// The outlines a child strings from star to star, and the maths that puffs them up.
//
// p:    corners, clockwise, in units around the middle of the frame
// b:    how far edge i bulges, as a fraction of its length (plus = outwards)
// bl:   ellipses [x, y, rx, ry] of the same wool that swell with it (heads, ears, feet)
// face: x, y, gap and radius of the eyes; `twin` faces sit left and right
// e0:   where the bodiless eyes wait in the dark
// s:    the corner that is star 1 in [landscape, portrait]: the one nearest to Mup
export const SHAPES = {
  duck: { p: [[-200, 180], [-150, -200], [290, -70], [180, 190]], b: [0.10, -0.16, 0.16, 0.10], bl: [[-140, -150, 105, 100]], face: [-150, -170, 80, 28], e0: [20, 20], s: [0, 0] },
  owl: { p: [[-170, 200], [-190, -200], [190, -200], [170, 200]], b: [0.14, -0.14, 0.14, 0.05], bl: [], face: [0, -70, 150, 30], e0: [0, 0], s: [0, 0] },
  frog: { p: [[-270, 150], [-150, -130], [150, -130], [270, 150]], b: [0.08, 0.06, 0.08, 0.10], bl: [[-110, -165, 78, 78], [110, -165, 78, 78]], face: [0, -175, 220, 30], e0: [0, 20], s: [0, 0] },

  fox: { p: [[-230, 40], [-190, -250], [190, -250], [230, 40], [0, 240]], b: [0.04, -0.2, 0.04, 0.12, 0.12], bl: [], face: [0, -10, 170, 24], e0: [0, -20], s: [0, 4] },
  mouse: { p: [[-200, 150], [-170, -180], [170, -180], [200, 150], [0, 250]], b: [0.12, 0.05, 0.12, 0.05, 0.05], bl: [[-215, -195, 118, 118], [215, -195, 118, 118]], face: [0, -40, 150, 26], e0: [0, 0], s: [0, 4] },
  monkey: { p: [[-180, 190], [-240, -90], [0, -260], [240, -90], [180, 190]], b: [0.05, 0.14, 0.14, 0.05, 0.06], bl: [[-265, -60, 70, 70], [265, -60, 70, 70]], face: [0, -80, 130, 26], e0: [0, -20], s: [0, 0] },

  twins: { p: [[-270, 190], [-270, -190], [0, -90], [270, -190], [270, 190], [0, 110]], b: [0.12, 0.10, 0.10, 0.12, 0.10, 0.10], bl: [], face: [160, -20, 90, 20], e0: [150, 0], s: [0, 0] },

  cat: { p: [[-230, 250], [-310, 40], [-270, -210], [-40, -210], [110, -60], [310, -20], [290, 240], [40, 260]], b: [0.1, 0.04, -0.16, -0.03, 0.14, 0.12, 0.06, 0.06], bl: [], face: [-155, -40, 130, 28], e0: [-60, 50], s: [1, 7] },
  bear: { p: [[-180, 270], [-300, 80], [-230, -140], [-95, -270], [95, -270], [230, -140], [300, 80], [180, 270]], b: [0.08, 0.04, 0.1, 0.08, 0.1, 0.04, 0.08, 0.03], bl: [[-185, -235, 62, 62], [185, -235, 62, 62], [-170, 255, 85, 60], [170, 255, 85, 60]], face: [0, -130, 140, 28], e0: [0, 0], s: [1, 0] },
  dino: { p: [[-150, 250], [-160, 50], [-310, -130], [-180, -265], [20, -70], [200, -80], [310, 130], [130, 250]], b: [0.02, -0.06, 0.2, -0.1, 0.2, -0.04, -0.05, -0.08], bl: [[-245, -200, 95, 78], [50, 70, 190, 140], [-110, 230, 60, 55], [110, 230, 60, 55]], face: [-250, -215, 76, 22], e0: [60, 90], s: [0, 0] },
};

// Where a copycat slips in, by the corner the yarn has just been hooked to. Every spot is nearer than
// the right star, yet at least 105 off the straight way to it.
export const COPYCATS = {
  cat: { cw: { 0: [-160, 65], 2: [-155, -85], 3: [110, -240], 7: [-65, 90] }, ccw: { 0: [-95, 150], 6: [170, 130], 4: [140, -255], 2: [-145, -25] } },
  bear: { cw: { 1: [-130, -30], 2: [-70, -80], 4: [70, -85], 7: [0, 165] }, ccw: { 7: [140, 65], 5: [70, -80], 3: [-70, -85] } },
  dino: { cw: { 1: [-320, 55], 3: [0, -260], 4: [110, 45] }, ccw: { 7: [100, 65], 6: [110, 45], 4: [0, -260] } },
};

export const lerp = (a, b, k) => a + (b - a) * k;
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

const f = n => n.toFixed(1);

// The outline with its edges bulged out by k: 0 = the straight yarn, 1 = plump.
export function outline({ p, b }, k) {
  const edges = p.map(([x, y], i) => {
    const [nx, ny] = p[(i + 1) % p.length];
    // The outward normal (dy, -dx) is as long as the edge, so b stays a fraction of its length.
    const cx = (x + nx) / 2 + (ny - y) * 2 * b[i] * k;
    const cy = (y + ny) / 2 - (nx - x) * 2 * b[i] * k;
    return `Q${f(cx)} ${f(cy)} ${f(nx)} ${f(ny)}`;
  });
  return `M${f(p[0][0])} ${f(p[0][1])}${edges.join('')}Z`;
}

export const ellipse = (x, y, rx, ry) => `M${f(x - rx)} ${f(y)}a${f(rx)} ${f(ry)} 0 1 0 ${f(rx * 2)} 0a${f(rx)} ${f(ry)} 0 1 0 ${f(-rx * 2)} 0Z`;

export const blobs = ({ bl }, k, size = 1) => bl.map(([x, y, rx, ry]) => ellipse(x, y, rx * k * size, ry * k * size)).join('');

// Which corner carries number 1, 2, 3...
export const numbering = ({ p, s }, portrait, step) =>
  p.map((_, i) => (s[portrait ? 1 : 0] + step * i + p.length * p.length) % p.length);
