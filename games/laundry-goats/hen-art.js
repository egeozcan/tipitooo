// A hen looking right, standing on y 0 with her toes round the rope.
import { relief } from './shapes.js';

const BODY = 'M-46-40C-48-58-34-64-24-70C-14-88 6-92 20-86C38-78 48-58 48-38C48-12 26 0 0 0C-28 0-44-14-46-40Z';

export const henDefs = () => `<clipPath id="laundry-goats-hen"><path d="${BODY}"/></clipPath>`;

export function henSvg(kit, coat) {
  const { color, mix, art } = kit;
  const { coral, sun, ink, snow } = color;
  const wing = mix(coat.base, coat.shade, 0.75);
  const wingAt = (x, side) => `<g transform="translate(${x} -44) scale(${side} 1)"><g class="wing">
    <path d="M2-10C-16-14-40-4-50 14C-44 14-42 16-42 20C-34 18-32 20-30 25C-24 21-20 23-16 27C2 24 12 8 2-10Z" fill="${wing}"/>
    <path d="M0-4C-12-6-28 0-36 10C-22 6-8 6 2 4Z" fill="${coat.light}" opacity=".6"/></g></g>`;
  return `<g class="hen">
    <g class="legs" fill="none" stroke="${color.tangerine.shade}" stroke-width="6" stroke-linecap="round"><path d="M-12-4V5M-19 8Q-12 2-5 8"/><path d="M14-4V5M7 8Q14 2 21 8"/></g>
    <g class="plump">
      <path d="M-30-34C-48-44-58-60-56-78C-48-76-44-72-41-66C-40-76-36-82-30-86C-20-74-16-56-18-40Z" fill="${coat.shade}"/>
      <g class="comb"><path d="M-6-80C-14-98 2-106 6-94C8-110 24-108 23-94C32-104 42-92 32-78Z" fill="${coral.base}"/><path d="M12-80C14-92 24-96 23-94C32-104 42-92 32-78Z" fill="${coral.shade}" opacity=".7"/></g>
      <path d="${BODY}" fill="${coat.base}"/>
      <path d="M2-4C-14-20-8-44 12-46C32-46 46-36 47-26C42-8 22 2 2-4Z" fill="${coat.light}" opacity=".75"/>
      ${relief(BODY, 'laundry-goats-hen', { dx: 9, dy: 7, shade: 0.12, light: 0.25 })}
      <g class="look"><g class="awake">${art.eyes(16, -60, 32, 10, { white: true })}</g>
        <g class="asleep" display="none">${art.eyes(16, -58, 32, 9, { asleep: true })}</g>
        <g class="shock" display="none"><circle cx="-1" cy="-62" r="15" fill="${snow.base}"/><circle cx="33" cy="-62" r="15" fill="${snow.base}"/><circle cx="-1" cy="-61" r="6" fill="${ink.base}"/><circle cx="33" cy="-61" r="6" fill="${ink.base}"/></g></g>
      <path d="M12-38C6-28 8-20 14-18C20-20 22-28 18-38Z" fill="${coral.base}"/>
      <g class="beak"><path d="M7-48Q16-58 26-48Q30-42 34-42Q28-34 16-34Q6-38 7-48Z" fill="${sun.shade}"/><path d="M8-47Q16-56 25-47Q29-42 33-41Q20-42 8-40Z" fill="${sun.base}"/></g>
      <g class="gawp" display="none"><path d="M6-46Q17-58 30-46L18-42Z" fill="${sun.base}"/><path d="M8-42Q18-26 29-42L18-40Z" fill="${sun.shade}"/></g>
      ${wingAt(-14, 1)}
      <g class="far-wing" display="none">${wingAt(34, -1)}</g>
    </g></g>`;
}

export const featherSvg = coat =>
  `<path d="M-4 18C-16 6-14-18 6-26C16-10 12 10 0 18L-4 28Z" fill="${coat.base}"/><path d="M-3 24C0 6 2-8 6-24" fill="none" stroke="${coat.shade}" stroke-width="3" stroke-linecap="round"/>`;

export const teacupSvg = ({ color, mix }) =>
  `<path d="M14-10Q28-12 26 0Q24 8 12 6" fill="none" stroke="${mix(color.lagoon.light, '#ffffff', 0.4)}" stroke-width="6"/><path d="M-18-16H18Q18 14 0 14Q-18 14-18-16Z" fill="${mix(color.lagoon.light, '#ffffff', 0.4)}"/>
   <path d="M6-16H18Q18 14 0 14Q10 6 6-16Z" fill="${color.lagoon.base}" opacity=".35"/><ellipse cy="-15" rx="16" ry="4" fill="${color.cocoa.light}"/>`;
