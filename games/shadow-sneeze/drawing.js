// The cut-paper way of drawing: a base colour, a darker plane on the lower right, a lighter one on
// the upper left. The same parts in one flat colour make a shadow, so a shadow always fits its owner.
export const ID = 'shadow-sneeze';

// A filled part. `inlay` is markup that stays inside its outline (a belly, stripes, a light plane).
export const shape = (d, tone, { inlay = '', depth = 9 } = {}) => ({ d, tone, inlay, depth });
// A part drawn as a thick line: legs, necks, arms.
export const limb = (d, width, tone) => ({ d, width, tone });

const line = (d, width, stroke, extra = '') =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;

export function flat(part, fill) {
  return part.width ? line(part.d, part.width, fill) : `<path d="${part.d}" fill="${fill}"/>`;
}

export function solid(part, name) {
  const { d, tone, width, inlay, depth } = part;
  if (width) {
    const off = -width * 0.12;
    return line(d, width, tone.shade) + line(d, width * 0.68, tone.base, ` transform="translate(${off} ${off})"`);
  }
  const clip = `${ID}-${name}`;
  return `<clipPath id="${clip}"><path d="${d}"/></clipPath><path d="${d}" fill="${tone.shade}"/>` +
    `<g clip-path="url(#${clip})"><path d="${d}" fill="${tone.base}" transform="translate(${-depth * 0.8} ${-depth})"/>${inlay}</g>`;
}

export const stroke = line;

// Groups are what can move on its own: { name, pivot: [x, y], parts, marks }.
const group = (g, inside) =>
  `<g class="${g.name}"${g.pivot ? ` data-pivot="${g.pivot.join(' ')}"` : ''}>${inside}</g>`;

export const drawSolid = (groups, name) =>
  groups.map(g => group(g, (g.under || '') + g.parts.map((p, i) => solid(p, `${name}-${g.name}-${i}`)).join('') + (g.marks || ''))).join('');

export const drawFlat = (groups, fill) =>
  groups.map(g => group(g, g.parts.map(p => flat(p, fill)).join(''))).join('');
