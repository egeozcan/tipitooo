// Loose shadows: ink-purple jelly with a rim of light, one glossy streak and two startled eyes.
import { drawSilhouette, gooFace } from './critters.js';
import { stroke } from './drawing.js';

export const shadowColour = ({ mix, color }) => mix(color.ink.base, color.grape.shade, 0.4);

// look: where the eyes point. wide: startled. shut: fast asleep.
export function gooEyes(kit, { eyes: [x, y], gap = 36, r = 12 }, { look = [0, 0], wide = false, shut = false } = {}) {
  return kit.art.eyes(x, y, gap * (wide ? 1.1 : 1), r * (wide ? 1.25 : 1), shut ? { asleep: true, tint: '#fff' } : { white: true, look });
}

export function drawGoo(kit, kind, rolled) {
  const face = gooFace(kind, rolled);
  const rim = drawSilhouette(kit, kind, kit.color.grape.base, rolled);
  const body = drawSilhouette(kit, kind, shadowColour(kit), rolled);
  return `<g transform="translate(-3 -4)">${rim}</g><g>${body}</g>` +
    stroke(face.gloss, 8, kit.color.grape.light, ' opacity=".55"') +
    `<g class="goo-eyes">${gooEyes(kit, face)}</g>`;
}
