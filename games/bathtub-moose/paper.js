// Cut-paper drawing helpers shared by all art modules. Games may only import their own files,
// so index.js hands the kit over once, before anything is drawn.
export let art;
export let color;
export let mix;
let stage;
const clips = new Set();

export function usePaper(kit) {
  ({ art, color, mix, stage } = kit);
  clips.clear();
}

export const fill = (d, f, more = '') => `<path d="${d}" fill="${f}" ${more}/>`;
export const line = (d, stroke, w, more = '') =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
export const oval = (x, y, rx, f, ry = rx, rot = 0) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}/>`;
export const group = (name, markup, transform = '') =>
  `<g class="${name}"${transform ? ` transform="${transform}"` : ''}>${markup}</g>`;

// A shape in its base colour whose shade and light planes never spill over its edge.
// The clip lives in the stage's defs: a clip inside a hidden group would stop working.
export function cut(name, d, base, planes) {
  const id = `bathtub-moose-${name}`;
  if (!clips.has(id)) {
    clips.add(id);
    stage.defs(`<clipPath id="${id}"><path d="${d}"/></clipPath>`);
  }
  return `<path d="${d}" fill="${base}"/><g clip-path="url(#${id})">${planes}</g>`;
}

// The body of `d` again, pushed up and to the left: what it leaves uncovered is the shade plane.
export const lit = (d, f, dx = -7, dy = -6) => `<path d="${d}" fill="${f}" transform="translate(${dx} ${dy})"/>`;
