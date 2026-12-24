// Drawing tools shared by all art modules. start() calls useKit() first, so the others can simply import
// art, color and mix from here.
export let art;
export let color;
export let mix;
export function useKit(kit) { ({ art, color, mix } = kit); }

let count = 0;
export const uid = () => `button-up-${++count}`;

const SHEET = 'M-3000-3000H3000V3000H-3000Z';

// Everything of a sheet of paper except a shifted copy of the shape: clipped to the shape, that leaves a crescent.
export const crescent = d => `${SHEET}${d}`;

// A cut-paper shape: base colour, a darker plane at the lower right and a lighter one at the upper left.
// `inside` is drawn on the shape and cut off at its edge; `soft` planes let it show through.
export function paper(d, c, { depth = 10, inside = '', soft = !!inside, light = true } = {}) {
  const id = uid();
  const plane = (dx, dy, fill, opacity) =>
    `<path d="${crescent(d)}" fill-rule="evenodd" fill="${fill}" opacity="${opacity}" transform="translate(${dx} ${dy})"/>`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path d="${d}" fill="${c.base}"/>${inside}` +
    plane(-depth * 0.75, -depth, soft ? color.ink.base : c.shade, soft ? 0.17 : 1) +
    (light ? plane(depth * 0.45, depth * 0.55, soft ? '#fff' : c.light, soft ? 0.3 : 1) : '') + '</g>';
}

export const at = (x, y, markup, more = '') => `<g transform="translate(${x} ${y}) ${more}">${markup}</g>`;
export const mirror = markup => `${markup}<g transform="scale(-1 1)">${markup}</g>`;
export const line = (d, stroke, width, more = '') =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
export const oval = (x, y, rx, ry, fill, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
export const roundRect = (x, y, w, h, r) =>
  `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;

// The part of a picture that decides between two cousins. It turns and grows around its own centre.
export const detail = (x, y, markup) => at(x, y, `<g class="detail">${markup}</g>`);

export const softShadow = (rx, ry, y = 0, x = 0) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color.ink.base}" opacity=".15"/>`;
