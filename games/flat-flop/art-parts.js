// Small pieces shared by everybody in the sea.

// An eye that can look, shut and widen; see Eye in rigs.js. lid > 0 gives a stern half lid, and skin is
// the colour of the closed lid, for eyes that don't sit on a face.
export const eyeMarkup = (name, x, y, r, { lid = 0, skin = '' } = {}) => `
  <g class="eye eye-${name}" data-r="${r}" transform="translate(${x} ${y})">
    <g class="open tp-eyes"><g${lid ? ` clip-path="inset(${lid * 100}% 0 0 0)"` : ''}><circle r="${r}" fill="#fff"/><circle r="${r}" fill="none" stroke="#2B2350" stroke-opacity=".12" stroke-width="2"/>
      <g class="pupil"><circle r="${(r * 0.64).toFixed(1)}" fill="#2B2350"/><circle cx="${(-r * 0.2).toFixed(1)}" cy="${(-r * 0.24).toFixed(1)}" r="${(r * 0.22).toFixed(1)}" fill="#fff"/></g></g></g>
    <g class="shut" display="none">${skin && `<circle r="${r}" fill="${skin}"/>`}<path d="M${-r * 0.95}-${r * 0.05}Q0 ${r * 0.85} ${r * 0.95}-${r * 0.05}" fill="none" stroke="#2B2350" stroke-width="${Math.max(4, r * 0.36).toFixed(1)}" stroke-linecap="round"/></g>
  </g>`;

// A party cone standing on 0,0.
export const cone = (paint, dots, h, w) => {
  const x = k => (w * k).toFixed(1), y = k => (-h * k).toFixed(1);
  return `<path d="M${x(-1)} ${y(0)}Q0 ${y(-0.16)} ${x(1)} ${y(0)}L${x(0.1)} ${y(0.98)}Q0 ${y(1.06)} ${x(-0.1)} ${y(0.98)}Z" fill="${paint.base}"/>
    <path d="M${x(0.2)} ${y(-0.075)}Q${x(0.6)} ${y(-0.07)} ${x(1)} ${y(0)}L${x(0.1)} ${y(0.98)}Q${x(0.04)} ${y(1.03)} 0 ${y(1.02)}Z" fill="${paint.shade}"/>
    <g fill="${dots}"><circle cx="${x(-0.38)}" cy="${y(0.16)}" r="${x(0.17)}"/><circle cx="${x(0.3)}" cy="${y(0.28)}" r="${x(0.17)}"/><circle cx="${x(-0.16)}" cy="${y(0.52)}" r="${x(0.15)}"/><circle cx="${x(0.12)}" cy="${y(0.75)}" r="${x(0.09)}"/></g>
    <circle cx="0" cy="${y(1.04)}" r="${x(0.34)}" fill="#F0A41C"/><circle cx="${x(-0.06)}" cy="${y(1.08)}" r="${x(0.28)}" fill="#FFE08A"/>`;
};
