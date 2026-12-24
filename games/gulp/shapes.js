// Small helpers shared by all the drawings.

// A shape with its shade and light planes cut off at its own edge.
export const cut = (name, d, fill, planes) =>
  `<clipPath id="gulp-${name}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"/><g clip-path="url(#gulp-${name})">${planes}</g>`;

export const group = (cls, inner, transform = '') =>
  `<g class="${cls}"${transform && ` transform="${transform}"`}>${inner}</g>`;

export const line = (d, stroke, width, extra = '') =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

export const blot = (x, y, rx, ry, fill, extra = '') =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;

export const move = (el, x, y, rot = 0, sx = 1, sy = sx) =>
  el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);

export const show = (el, visible) => {
  if (visible) el.removeAttribute('display');
  else el.setAttribute('display', 'none');
};

// Where a sprite waits until its first frame puts it in its place.
export const OFFSTAGE = -3000;

export function append(parent, markup) {
  parent.insertAdjacentHTML('beforeend', markup);
  return parent.lastElementChild;
}
