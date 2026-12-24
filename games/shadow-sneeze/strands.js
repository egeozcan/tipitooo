// The stretchy goo between a shadow's puddle and whatever it is stuck to.
import { shadowColour } from './goo-art.js';
import { lerp } from './motion.js';

const STEPS = 14;
const FOOT = 46; // half widths
const GRIP = 28;

// A band along a curve from a to b that bows through mid: wide at both ends, thin in the middle.
function band(a, mid, b, thin, foot, grip) {
  const c = { x: 2 * mid.x - (a.x + b.x) / 2, y: 2 * mid.y - (a.y + b.y) / 2 };
  const left = [], right = [], shine = [];
  for (let i = 0; i <= STEPS; i++) {
    const t = i / STEPS, u = 1 - t;
    const x = u * u * a.x + 2 * u * t * c.x + t * t * b.x;
    const y = u * u * a.y + 2 * u * t * c.y + t * t * b.y;
    const tx = 2 * u * (c.x - a.x) + 2 * t * (b.x - c.x), ty = 2 * u * (c.y - a.y) + 2 * t * (b.y - c.y);
    const l = Math.hypot(tx, ty) || 1;
    const w = thin + (foot - thin) * u ** 5 + (grip - thin) * t ** 5;
    // At the puddle the band lies flat on the ground, whichever way it runs.
    const flat = Math.max(0, 1 - t * 4);
    const nx = lerp(ty / l, b.y > a.y ? 1 : -1, flat) * w, ny = lerp(-tx / l, 0, flat) * w;
    const ground = b.y > a.y ? Infinity : a.y + 6; // no corner may poke out below the puddle
    left.push(`${(x + nx).toFixed(1)} ${Math.min(ground, y + ny).toFixed(1)}`);
    right.push(`${(x - nx).toFixed(1)} ${Math.min(ground, y - ny).toFixed(1)}`);
    if (i > 1 && i < STEPS - 1) shine.push(`${(x + nx * 0.5).toFixed(1)} ${(y + ny * 0.5).toFixed(1)}`);
  }
  return { outline: `M${left.join('L')}A${grip} ${grip} 0 0 1 ${right.reverse().join('L')}Z`, shine: `M${shine.join('L')}` };
}

export function createStrands(kit) {
  const { stage, color } = kit;
  const host = stage.add('');
  host.el.setAttribute('pointer-events', 'none');
  const dark = shadowColour(kit);

  function add() {
    const trail = stage.add(
      `<ellipse class="puddle-rim" fill="${color.grape.base}"/><ellipse class="puddle" fill="${dark}"/><path class="band" fill="${dark}"/>` +
      `<path class="shine" fill="none" stroke="${color.grape.light}" stroke-width="5" stroke-linecap="round" opacity=".55"/>`,
      { parent: host });
    const [rim, puddle] = ['.puddle-rim', '.puddle'].map(s => trail.find(s));
    const bandEl = trail.find('.band'), shineEl = trail.find('.shine');
    let mid = null, v = { x: 0, y: 0 }, shown = false;

    function showBand(on) {
      if (on === shown) return;
      shown = on;
      bandEl.setAttribute('display', on ? 'inline' : 'none');
      shineEl.setAttribute('display', on ? 'inline' : 'none');
    }
    bandEl.setAttribute('display', 'none');
    shineEl.setAttribute('display', 'none');

    // The middle of the strand is a weight on a spring: it lags, overshoots and hums like rubber.
    function sag(a, b, dt) {
      const to = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + 10 };
      mid ||= { ...to };
      for (let left = Math.min(dt, 200); left > 0; left -= 8) {
        const h = Math.min(left, 8) / 1000;
        for (const k of ['x', 'y']) {
          v[k] += ((to[k] - mid[k]) * 160 - v[k] * 9) * h;
          mid[k] += v[k] * h;
        }
      }
    }

    function drawPuddle({ x, y }, size, big) {
      for (const [el, off, grow] of [[rim, -3, 1.02], [puddle, 0, 1]]) {
        el.setAttribute('cx', (x + off).toFixed(1));
        el.setAttribute('cy', (y + off).toFixed(1));
        el.setAttribute('rx', Math.max(0, (big ? 118 : 72) * size * grow).toFixed(1));
        el.setAttribute('ry', Math.max(0, (big ? 22 : 15) * size * grow).toFixed(1));
      }
    }

    // From the puddle at a to b, or only the puddle.
    function link(dt, a, b, { puddle: size = 1, big = false, arm = 1, foot = FOOT } = {}) {
      drawPuddle(a, size, big);
      showBand(!!b);
      if (!b) {
        mid = null;
        v = { x: 0, y: 0 };
        return;
      }
      sag(a, b, dt);
      const d = Math.hypot(b.x - a.x, b.y - a.y);
      const { outline, shine } = band(a, mid, b, Math.max(7, 24 - 0.025 * d) * arm, foot * arm, GRIP * arm);
      bandEl.setAttribute('d', outline);
      shineEl.setAttribute('d', shine);
    }

    return {
      link,
      draw(dt, goo, home, away) {
        const root = goo.root(home);
        link(dt, root, tipOf(goo, root, away), { puddle: goo.puddle, big: goo.feet > 100, arm: goo.wearer || away > 12 ? 1 : 0.65 });
      },
      remove: () => trail.remove(),
    };
  }

  // Where the strand ends: at its wearer, at the shadow that was pulled away, or reaching out like an arm.
  function tipOf(goo, root, away) {
    if (goo.wearer) return goo.wearer.anchor();
    if (away > 12) return goo.root();
    if (goo.reach > 0.02 && goo.reachFor) {
      const to = goo.reachFor.anchor();
      return { x: lerp(root.x, to.x, goo.reach), y: lerp(root.y, to.y, goo.reach) };
    }
    return null;
  }

  return { host, add };
}
