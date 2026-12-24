// Drawing helpers shared by all pictures of this game.

const ID = 'popcorn-pony';
const EVERYWHERE = 'M-900-900H900V900H-900Z';

// Every named outline becomes a clip path, so shade and light planes can be cut from the shape itself.
export const clipDefs = outlines => Object.entries(outlines)
  .map(([name, d]) => `<clipPath id="${ID}-${name}"><path d="${d}"/></clipPath>`).join('');

export const clipped = (name, markup) => `<g clip-path="url(#${ID}-${name})">${markup}</g>`;

// A cut-paper shape: base colour, a shade plane on the lower right, a light plane on the upper left.
export function paper(outlines, name, tone, { dx = 9, dy = 8, light = 0.5, attrs = '' } = {}) {
  const d = outlines[name];
  const inverse = `${EVERYWHERE}${d}`;
  return `<path ${attrs} d="${d}" fill="${tone.base}"/>` + clipped(name,
    `<path transform="translate(${-dx} ${-dy})" fill-rule="evenodd" d="${inverse}" fill="${tone.shade}"/>` +
    (light ? `<path transform="translate(${dx * light} ${dy * light})" fill-rule="evenodd" d="${inverse}" fill="${tone.light}"/>` : ''));
}

// Paths that differ only in their numbers can be blended into each other.
export function blend(from, to) {
  const numbers = d => d.match(/-?\d+(\.\d+)?/g).map(Number);
  const [a, b] = [numbers(from), numbers(to)];
  return k => {
    let i = 0;
    return from.replace(/-?\d+(\.\d+)?/g, () => {
      const v = a[i] + (b[i] - a[i]) * k;
      i++;
      return ` ${v.toFixed(1)}`;
    });
  };
}

export const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ink = '#2B2350';
