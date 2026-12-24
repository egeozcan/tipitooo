// What flies through the air for a moment: visible calls, gusts, feathers, ribbons.
import * as art from './art-things.js';
import { middleOf, smoothPath } from './rig.js';

export function createAir(sky, layer) {
  const { kit } = sky;
  const { stage, color } = kit;
  const add = (markup, opts) => stage.add(markup, { ...opts, parent: layer });

  // A picture of a sound at the caller's beak, so the joke also works on a muted tablet.
  // `at` gives the beak, and `facing` if the call should clear the face it comes from.
  async function show(at, { width = 90, spikes = 12, ms = 500, inside = '', to = null, on = layer } = {}) {
    const mouth = () => {
      const p = at();
      return { x: p.x + (p.facing || 0) * width * 0.4, y: p.y - (p.facing ? width * 0.3 : 0) };
    };
    const start = mouth();
    const bubble = stage.add(art.call(kit, width, spikes, inside), { ...start, scale: 0, parent: on });
    const round = spikes < 8;
    let left = start;
    await kit.tween(ms, (_, k) => {
      const p = to && k > 0.3 ? left : (left = mouth());
      const travel = to ? Math.max(0, (k - 0.3) / 0.7) : 0;
      const glide = 1 - (1 - travel) ** 2;
      const goal = to?.() || p;
      const grow = round ? Math.min(1, k * 3.2) : Math.min(1, k * 6);
      const bounce = round ? grow * (1 + Math.sin(k * 16) * 0.08 * (1 - k)) : grow * (1 + Math.sin(Math.PI * Math.min(1, k * 3)) * 0.25);
      bubble.set({
        x: p.x + (goal.x - p.x) * glide,
        y: p.y + (goal.y - p.y) * glide + (round && !to ? k * k * 22 : 0),
        scale: Math.max(0.01, bounce * (k > 0.85 ? 1 - (k - 0.85) * (round ? 2 : 5) : 1)),
        rot: round ? Math.sin(k * 9) * 5 : k * 14,
      });
    }, 'linear');
    if (round) kit.puff(bubble.x, bubble.y + width * 0.2, { color: spikes ? color.lime.light : color.lagoon.light, n: 5 });
    bubble.remove();
  }

  function feathers(at, n = 3, fill) {
    for (let i = 0; i < n; i++) {
      const s = add(art.feather(kit, fill), { x: at.x + kit.rand(-40, 40), y: at.y + kit.rand(-30, 30), scale: kit.rand(0.6, 1.1), rot: kit.rand(0, 360) });
      const from = { x: s.x, y: s.y, rot: s.rot };
      const drift = kit.rand(-170, 170);
      const swing = kit.rand(20, 45);
      kit.tween(kit.rand(1100, 1900), (_, k) => s.set({
        x: from.x + drift * (1 - (1 - k) ** 2) + Math.sin(k * 11) * swing * k,
        y: from.y - 90 * Math.sin(Math.min(1, k * 2.2) * Math.PI * 0.5) + 260 * k * k,
        rot: from.rot + Math.sin(k * 11) * 50,
        opacity: Math.min(1, (1 - k) * 3),
      }), 'linear').then(() => s.remove());
    }
  }

  // Three curls of wind with bits of leaf in them, which show which way they blow.
  function gust(from, to, { ms = 620, n = 3, size = 1 } = {}) {
    for (let i = 0; i < n; i++) {
      kit.after(i * 110, () => {
        const a = from();
        const s = add(art.gust(kit), { ...a, opacity: 0 });
        const streak = s.find('.streak');
        const side = (i - (n - 1) / 2) * 46 * size;
        kit.tween(ms, (_, k) => {
          const b = to();
          const angle = Math.atan2(b.y - a.y, b.x - a.x);
          const arc = Math.sin(Math.PI * k) * (side + 24);
          s.set({
            x: a.x + (b.x - a.x) * k - Math.sin(angle) * (arc + side * 0.4),
            y: a.y + (b.y - a.y) * k + Math.cos(angle) * (arc + side * 0.4),
            rot: (angle * 180) / Math.PI + Math.cos(Math.PI * k) * 14,
            scale: size * (0.8 + 0.7 * Math.sin(Math.PI * k)),
            opacity: Math.min(1, k * 6, (1 - k) * 4),
          });
          streak.setAttribute('stroke-dashoffset', (0.55 - 1.1 * k).toFixed(3));
        }, 'inOut').then(() => s.remove());
      });
    }
  }

  const ribbonArt = (d, tint, width) => `<path d="${d}" fill="none" stroke="${tint}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

  // The way Gerda has just flown hangs in the air. ms = 0: until the caller removes it.
  function ribbon(points, { tint = '#ffffff', ms = 1200, opacity = 0.5, on = layer } = {}) {
    const centre = middleOf(points);
    const around = points.map(p => ({ x: p.x - centre.x, y: p.y - centre.y }));
    const s = stage.add(ribbonArt(smoothPath(around), tint, 14), { ...centre, opacity, parent: on });
    if (ms) s.to({ opacity: 0 }, ms, 'in').then(() => s.remove());
    return s;
  }

  function streaks() {
    const { x, y, w, h } = stage.view;
    for (let i = 0; i < 12; i++) {
      kit.after(i * 55, () => {
        const row = y + h * kit.rand(0.08, 0.85);
        const s = add(art.gust(kit), { x: x + w + 120, y: row, scale: -1.3, rot: 0, opacity: 0.9 });
        s.find('.streak').setAttribute('stroke-dasharray', '1 1');
        s.to({ x: x - 160, y: row - kit.rand(10, 90) }, kit.rand(420, 650), 'linear').then(() => s.remove());
      });
    }
  }

  // One of the rings that run out from the big honk.
  function shockwave(at, i) {
    const s = add(`<circle r="100" fill="none" stroke="${[color.sun.base, '#ffffff', color.lagoon.light][i % 3]}" stroke-width="${26 - i * 6}"/>`, { x: at.x, y: at.y, scale: 0.3, opacity: 0.95 });
    s.to({ scale: 7.5, opacity: 0 }, 1100, 'out').then(() => s.remove());
  }

  return { add, show, feathers, gust, ribbon, streaks, shockwave };
}
