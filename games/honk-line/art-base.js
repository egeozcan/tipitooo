// Small drawing helpers shared by every art module of this game.

let clips = 0;

// A cut-paper shape: `d` in the shade colour, the same outline in the base colour pushed towards the
// light, and `inside` (highlights, patterns) on top. Everything is clipped to the outline.
export function paper(d, { base, shade }, { by = [-6, -8], inside = '', cls = '' } = {}) {
  const id = `honk-line-clip${clips++}`;
  return `<g${cls && ` class="${cls}"`}><clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${shade}"/>
    <g clip-path="url(#${id})"><path d="${d}" fill="${base}" transform="translate(${by})"/>${inside}</g></g>`;
}

export const stroke = (d, color, width, extra = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

export const group = (cls, markup, extra = '') => `<g class="${cls}" ${extra}>${markup}</g>`;

export const polar = (cx, cy, rx, ry, degrees) => {
  const a = (degrees * Math.PI) / 180;
  return { x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) };
};

// White things need a deeper shade than the palette's to stand out against a pale sky.
export const snowOf = ({ color, mix }) => ({ base: '#FFFFFF', shade: mix(color.snow.shade, color.stone.light, 0.55) });
