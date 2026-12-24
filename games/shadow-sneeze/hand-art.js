// The last shadow: a hand that can fold itself into a rabbit, a dog or a bird.
// A pose is five fingers, thumb first: [baseX, baseY, angle from straight up, length, width].
import { stroke } from './drawing.js';
import { shadowColour } from './goo-art.js';

export const POSES = {
  open: [[-38, 46, -62, 62, 30], [-28, 8, -16, 84, 28], [-6, 0, -3, 94, 28], [16, 4, 10, 84, 27], [36, 18, 26, 64, 24]],
  hug: [[-38, 46, -62, 62, 30], [-28, 8, -16, 84, 28], [0, 0, 95, 100, 28], [16, 4, 102, 90, 27], [36, 26, 108, 100, 24]],
  wind: [[-38, 46, -62, 62, 30], [-28, 8, 5, 84, 28], [0, 0, 30, 100, 28], [16, 4, 55, 84, 27], [36, 26, 85, 70, 24]],
  // Flat and closed, the thumb alongside: lying on its side on Magnus's head it must not hang over his face.
  pat: [[-28, 44, -10, 56, 28], [-24, 8, -9, 84, 28], [-5, 0, -2, 94, 28], [14, 4, 5, 84, 27], [32, 18, 13, 64, 24]],
  rabbit: [[30, 60, 120, 20, 28], [-12, 6, -14, 100, 28], [14, 6, 12, 100, 28], [-34, 38, -100, 34, 34], [-30, 60, -112, 24, 26]],
  dog: [[10, 0, -6, 52, 28], [-30, 14, -84, 88, 32], [-30, 30, -88, 90, 32], [-30, 44, -92, 84, 30], [-28, 62, -120, 70, 24]],
  // Thumb and index finger pinch a beak, the other three lie close together as one wing.
  bird: [[-26, 62, -76, 82, 28], [-26, 23, -103, 83, 28], [10, 10, 38, 118, 36], [18, 20, 50, 104, 34], [24, 34, 62, 88, 32]],
};
export const PUPPETS = ['rabbit', 'dog', 'bird'];

POSES.spread = POSES.open.map(([x, y, a, l, w]) => [x, y, a * 1.4, l * 1.15, w]);

// The artwork is drawn larger than the numbers and up from the touch point: palm under the real finger.
const HAND = { scale: 1.5, x: 30, y: -50 };
export const fingertip = ([x, y, angle, length], beyond = 0) => {
  const a = (angle * Math.PI) / 180;
  const l = length + beyond / HAND.scale;
  return { x: HAND.x + (x + Math.sin(a) * l) * HAND.scale, y: HAND.y + (y - Math.cos(a) * l) * HAND.scale };
};

const PALM = 'M-46 36C-46 2-24-10 6-10C38-10 50 14 48 42C46 66 38 78 34 92C30 112 30 124 22 132C12 140-8 140-16 132C-26 122-22 108-28 92C-36 78-46 62-46 36Z';

function fingerPath([x, y, angle, length]) {
  const a = (angle * Math.PI) / 180;
  // A slight bend keeps a finger from looking like a stick.
  const bend = length * 0.06 * Math.sign(angle || -1);
  const midX = x + Math.sin(a) * length * 0.55 + Math.cos(a) * -bend, midY = y - Math.cos(a) * length * 0.55 - Math.sin(a) * bend;
  return `M${x.toFixed(1)} ${y.toFixed(1)}Q${midX.toFixed(1)} ${midY.toFixed(1)} ${(x + Math.sin(a) * length).toFixed(1)} ${(y - Math.cos(a) * length).toFixed(1)}`;
}

export function drawHand(kit) {
  const { grape } = kit.color;
  const layer = (name, fill) => `<g class="${name}" fill="${fill}" stroke="${fill}" stroke-linecap="round"><path stroke="none" d="${PALM}"/>${POSES.open.map(() => '<path class="finger" fill="none"/>').join('')}</g>`;
  return `<g class="hand-all"><g transform="translate(${HAND.x} ${HAND.y}) scale(${HAND.scale})"><g transform="translate(-2.5 -3)">${layer('rim', grape.base)}</g>${layer('goo', shadowColour(kit))}
    ${stroke('M-32 40C-32 24-26 14-16 8', 6, grape.light, ' opacity=".55"')}<g class="goo-eyes"></g></g></g>`;
}

// fingers: the paths of both layers, thumb first.
export function poseHand(fingers, pose) {
  fingers.forEach((el, i) => {
    const f = pose[i % 5];
    el.setAttribute('d', fingerPath(f));
    el.setAttribute('stroke-width', f[4].toFixed(1));
  });
}
