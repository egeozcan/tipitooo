// Pieces every sleepwalker is made of. All of them face right. Limbs hang from a joint at 0,0,
// so the rig only has to move and turn the group they sit in.

export const ID = 'boom-boom-squeak';
export const url = name => `url(#${ID}-${name})`;

const SHADE = '#1B1538';

// A sleeve pointing right, with its cuff, and a limp mitten hanging from the wrist.
export function arm(part, { len = 120, w = 44, fill, cuff, skin, skinShade }) {
  const h = w / 2;
  const hand = h * 0.86;
  const c = Math.min(15, len * 0.22);
  return `<g class="arm${part}">
    <path d="M${-h * 0.6} ${-h * 0.9}C${len * 0.3} ${-h * 1.12} ${len * 0.7} ${-h} ${len - 6} ${-h * 0.9}L${len - 2} ${h * 0.95}C${len * 0.7} ${h * 1.08} ${len * 0.3} ${h * 1.15} ${-h * 0.6} ${h}C${-h * 1.25} ${h * 0.5} ${-h * 1.25} ${-h * 0.5} ${-h * 0.6} ${-h * 0.9}Z" fill="${SHADE}" opacity=".16" transform="translate(2 ${h * 0.4})"/>
    <g class="hand${part}"><g transform="translate(${len - 6} 0)">
      <path d="M-4 ${-hand}C${hand * 0.8} ${-hand * 1.3} ${hand * 2.3} ${-hand * 0.95} ${hand * 2.4} ${hand * 0.05}C${hand * 2.4} ${hand * 1.1} ${hand} ${hand * 1.35} -4 ${hand}Z" fill="${skinShade}"/>
      <path d="M-4 ${-hand}C${hand * 0.8} ${-hand * 1.3} ${hand * 2.2} ${-hand * 0.95} ${hand * 2.25} ${-hand * 0.1}C${hand * 1.9} ${hand * 0.75} ${hand} ${hand} -4 ${hand * 0.75}Z" fill="${skin}"/>
      <path d="M${hand * 0.3} ${-hand * 0.95}C${hand * 0.4} ${-hand * 1.9} ${hand * 1.35} ${-hand * 1.9} ${hand * 1.3} ${-hand * 0.95}Z" fill="${skin}"/>
    </g></g>
    <path d="M${-h * 0.6} ${-h * 0.9}C${len * 0.3} ${-h * 1.12} ${len * 0.7} ${-h} ${len - 6} ${-h * 0.9}L${len - 2} ${h * 0.95}C${len * 0.7} ${h * 1.08} ${len * 0.3} ${h * 1.15} ${-h * 0.6} ${h}C${-h * 1.25} ${h * 0.5} ${-h * 1.25} ${-h * 0.5} ${-h * 0.6} ${-h * 0.9}Z" fill="${fill}"/>
    <path d="M${-h * 0.5} ${h * 0.35}C${len * 0.3} ${h * 0.5} ${len * 0.7} ${h * 0.45} ${len - 3} ${h * 0.4}L${len - 2} ${h * 0.95}C${len * 0.7} ${h * 1.08} ${len * 0.3} ${h * 1.15} ${-h * 0.6} ${h}Z" fill="${SHADE}" opacity=".14"/>
    <path d="M${len - c} ${-h * 1.02}Q${len - c / 3} ${-h * 1.12} ${len + 1} ${-h}L${len + 2} ${h}Q${len - c / 3} ${h * 1.2} ${len - c * 0.87} ${h * 1.08}Q${len - c * 0.6} 0 ${len - c} ${-h * 1.02}Z" fill="${cuff}"/>
  </g>`;
}

// A trouser leg pointing down with a foot on the end. The tube stretches, the foot never does.
export function leg(part, { len = 30, w = 44, fill, cuff, foot }) {
  const h = w / 2;
  return `<g class="leg${part}">
    <g class="foot${part}">${foot}</g>
    <g class="tube${part}">
      <path d="M${-h} -14L${-h * 0.72} ${len}H${h * 0.72}L${h} -14Z" fill="${fill}"/>
      <path d="M${h * 0.2} -14L${h * 0.2} ${len}H${h * 0.72}L${h} -14Z" fill="${SHADE}" opacity=".15"/>
      <path d="M${-h * 0.84} ${len - 8}Q0 ${len - 3} ${h * 0.84} ${len - 8}L${h * 0.8} ${len + 3}Q0 ${len + 8} ${-h * 0.8} ${len + 3}Z" fill="${cuff}"/>
    </g>
  </g>`;
}

export const show = on => (on ? '' : ' display="none"');

// Two closed lids: heavier than a smile line, so nobody takes them for laughing eyes.
export const lids = (x, y, gap, r, ink) => [-gap / 2, gap / 2].map(dx => `
  <path d="M${x + dx - r} ${y - r * 0.15}Q${x + dx} ${y + r * 0.95} ${x + dx + r} ${y - r * 0.15}" fill="none" stroke="${ink}" stroke-width="${r * 0.46}" stroke-linecap="round"/>`).join('');

// Three mouths, one shown at a time.
export const mouths = (x, y, s, { ink, inside }) => `
  <path class="shut" d="M${x - 11 * s} ${y}Q${x} ${y + 7 * s} ${x + 11 * s} ${y - 2 * s}" fill="none" stroke="${ink}" stroke-width="${4.5 * s}" stroke-linecap="round"/>
  <g class="o" display="none"><ellipse cx="${x}" cy="${y + 2 * s}" rx="${11 * s}" ry="${13 * s}" fill="${ink}"/><ellipse cx="${x}" cy="${y + 9 * s}" rx="${6.5 * s}" ry="${4.5 * s}" fill="${inside}"/></g>
  <path class="smack" display="none" d="M${x - 8 * s} ${y - 3 * s}q${5 * s} ${4 * s} ${8 * s} ${3 * s}q${4 * s} ${-1 * s} ${8 * s} ${-4 * s}M${x - 5 * s} ${y + 6 * s}q${5 * s} ${3 * s} ${11 * s} ${-1 * s}" fill="none" stroke="${ink}" stroke-width="${4 * s}" stroke-linecap="round"/>`;

export const button = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.shade}"/><circle cx="${x - r * 0.08}" cy="${y - r * 0.1}" r="${r * 0.87}" fill="${c.base}"/>
  <g fill="${c.shade}"><circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.15}"/><circle cx="${x + r * 0.26}" cy="${y - r * 0.35}" r="${r * 0.15}"/><circle cx="${x - r * 0.3}" cy="${y + r * 0.2}" r="${r * 0.15}"/><circle cx="${x + r * 0.26}" cy="${y + r * 0.2}" r="${r * 0.15}"/></g>`;

// Puts a sleepwalker together in the one order the rig relies on.
export const body = ({ color }, { behind, torso, puff, front, neck = '', head, foam }) => {
  const suds = { snow: '#fff', shade: color.snow.shade };
  const { back } = foam;
  return `<g class="rig">
    <g class="trunk">${behind}<g class="torso">${torso}</g><g class="puff" display="none">${puff}</g>${front}</g>
    ${neck}
    <g class="foamBack" display="none"><g transform="translate(${back.x} 0)">${foamHeap(back.w, back.h, 6, suds)}</g></g>
    <g class="head">${head}</g>
    <g class="foam" display="none"><g transform="translate(0 5)">${foamHeap(foam.w, foam.h, 7, suds)}</g></g>
  </g>`;
};

// A heap of foam: scalloped on top, flat below. Origin at the bottom middle.
export function foamHeap(w, h, n, { snow, shade }) {
  const r = v => v.toFixed(1);
  const size = (w / n) * 0.74;
  const bumps = Array.from({ length: n }, (_, i) => {
    const a = Math.PI * (i / (n - 1));
    const wobble = 1 + 0.12 * Math.sin(i * 2.4 + n);
    return { x: -Math.cos(a) * (w / 2 - size), y: -size - Math.sin(a) * (h - 2 * size) * wobble, r: size * wobble };
  });
  const body = `M${r(size - w / 2)} -2${bumps.map(b => `L${r(b.x)} ${r(b.y)}`).join('')}L${r(w / 2 - size)} -2Z`;
  const heap = `<path d="${body}"/>${bumps.map(b => `<circle cx="${r(b.x)}" cy="${r(b.y)}" r="${r(b.r)}"/>`).join('')}`;
  const curl = b => `<path d="M${r(b.x - b.r * 0.1)} ${r(b.y + b.r * 0.62)}A${r(b.r * 0.62)} ${r(b.r * 0.62)} 0 0 0 ${r(b.x + b.r * 0.62)} ${r(b.y)}"/>`;
  return `<g fill="${shade}">${heap}</g><g fill="${snow}" transform="translate(-3 -5) scale(.96 .94)">${heap}</g>
    <g fill="none" stroke="${shade}" stroke-width="5" stroke-linecap="round">${bumps.filter((_, i) => i % 2).map(curl).join('')}</g>`;
}
