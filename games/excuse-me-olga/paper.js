// The cut-paper look: the kit's palette plus two drawing helpers, shared by all art modules.
// Games may only import their own files, so index.js hands the kit over once, at the start.
export let art;
export let color;
export let mix;
export const usePaper = kit => { ({ art, color, mix } = kit); };

// A shape in its base colour, with shade and light planes that never spill over its edge.
export function cut(name, d, fill, planes) {
  return `<path d="${d}" fill="${fill}"/><clipPath id="excuse-me-olga-${name}"><path d="${d}"/></clipPath>` +
    `<g clip-path="url(#excuse-me-olga-${name})">${planes}</g>`;
}

export const line = (d, stroke, width) =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

export const circle = r => `M${-r} 0A${r} ${r} 0 1 1 ${r} 0A${r} ${r} 0 1 1 ${-r} 0Z`;

// The shade plane of a ball: everything a circle pushed to the upper left leaves uncovered.
export const crescent = (r, fill, push = 0.16) =>
  `<path fill-rule="evenodd" fill="${fill}" d="M${-2 * r}${-2 * r}H${2 * r}V${2 * r}H${-2 * r}ZM${-r * (1 + push)}${-r * push}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z"/>`;
