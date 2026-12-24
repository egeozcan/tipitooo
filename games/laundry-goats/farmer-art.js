// The farmer: feet on y 0, about 340 tall, first in underwear and basket, then in pyjamas.
import { relief } from './shapes.js';

const TORSO = 'M-40-232C-62-214-72-168-70-124C-66-96 66-96 70-124C72-168 62-214 40-232C20-242-20-242-40-232Z';
export const PARTS = {
  trousers: 'M-72-138H72C76-90 76-50 72-14Q70-4 56-4H22Q10-4 9-16L2-78H-2L-9-16Q-10-4-22-4H-56Q-70-4-72-14C-76-50-76-90-72-138Z',
  shirt: 'M-38-234C-66-214-80-168-80-112Q-80-100-66-98C-24-90 24-90 66-98Q80-100 80-112C80-168 66-214 38-234C20-244-20-244-38-234Z',
  cap: 'M-60-306C-58-358-14-390 34-376C76-366 102-330 104-296Q100-288 92-294C84-314 72-324 58-322C62-314 62-310 60-304C24-318-24-318-60-306Z',
};

export const farmerDefs = () => Object.entries({ ...PARTS, torso: TORSO }).map(([name, d]) =>
  `<clipPath id="laundry-goats-farmer-${name}"><path d="${d}"/></clipPath>`).join('');

const cloth = { dx: 14, dy: 12, shade: 0.13, light: 0.3, tint: '#37437E' };

export function farmerSvg(kit) {
  const { color, mix, art } = kit;
  const { snow, sand, cocoa, coral, ink, stone } = color;
  const skin = mix(cocoa.light, sand.base, 0.4);
  const skinDark = mix(skin, cocoa.base, 0.35);
  const wicker = mix(sand.shade, cocoa.light, 0.3);

  const leg = (x, side) => `<g transform="translate(${x} 0)">
    <path d="M-17-130H17L15-60H-15Z" fill="${skin}"/><path d="M4-130H17L15-60H6Z" fill="${skinDark}" opacity=".6"/>
    <path d="M-17-86Q0-92 17-86L18-34Q21-26 17-18Q24-14 ${side > 0 ? 34 : 24}-10Q38 0 26 0H-20Q-24-10-17-18Q-21-26-18-34Z" fill="${snow.base}"/>
    <path d="M6-89L17-86L18-34Q21-26 17-18Q24-14 34-10Q38 0 26 0H8Z" fill="${snow.shade}"/>
    <path d="M-18-36Q0-28 18-36M-18-24Q0-16 18-24" fill="none" stroke="${stone.light}" stroke-width="5" stroke-linecap="round"/></g>`;

  const arm = (side, name) => `<g transform="translate(${side * 54} -208) scale(${side} 1)"><g class="arm ${name}">
    <path d="M0 0C10 26 14 50 12 78" fill="none" stroke="${skin}" stroke-width="28" stroke-linecap="round"/>
    <path d="M2 8C-2 20 14 40 4 74" fill="none" stroke="${skinDark}" stroke-width="6" stroke-linecap="round" opacity=".35"/>
    <g class="sleeve" display="none"><path d="M-2-2C10 24 14 40 12 62" fill="none" stroke="${snow.shade}" stroke-width="42" stroke-linecap="butt"/><path d="M-4-4C6 22 8 40 7 62" fill="none" stroke="${snow.base}" stroke-width="32" stroke-linecap="butt"/>
      <circle cx="-2" cy="-2" r="20" fill="${snow.base}"/><path class="sleeve-coat" d="M-2-2C10 24 14 40 12 62" fill="none" stroke="none" stroke-width="42"/></g>
    <circle cx="12" cy="86" r="18" fill="${skin}"/><path d="M-2 82Q-8 72-2 68" stroke="${skin}" stroke-width="11" stroke-linecap="round" fill="none"/></g></g>`;

  const part = name => `<g class="${name}" display="none"><path d="${PARTS[name]}" fill="${snow.base}"/>
    <g class="wash" clip-path="url(#laundry-goats-farmer-${name})"></g>${relief(PARTS[name], `laundry-goats-farmer-${name}`, cloth)}
    ${name === 'shirt' ? `<path d="M0-236V-96" stroke="${stone.light}" stroke-width="4"/><g fill="${stone.base}"><circle cx="0" cy="-200" r="6"/><circle cx="0" cy="-166" r="6"/><circle cx="0" cy="-132" r="6"/></g>
      <path d="M-34-238Q-16-214 0-222Q16-214 34-238Q0-252-34-238Z" fill="${snow.base}"/><path d="M-32-236Q-16-214 0-222Q16-214 32-236" fill="none" stroke="${stone.light}" stroke-width="4"/>` : ''}
    ${name === 'cap' ? `<path d="M-66-304Q0-330 66-304Q74-296 66-288Q0-312-66-288Q-74-296-66-304Z" fill="${snow.shade}"/><circle class="tassel" cx="100" cy="-284" r="17" fill="${snow.shade}"/><circle cx="96" cy="-288" r="11" fill="${snow.base}"/>` : ''}</g>`;

  const weave = [-150, -130, -110].map((y, i) => `<path d="M${-82 + i * 5} ${y}Q0 ${y + 14} ${82 - i * 5} ${y}" fill="none" stroke="${cocoa.light}" stroke-width="5" opacity=".7"/>`).join('') +
    [-60, -30, 0, 30, 60].map(x => `<path d="M${x} -160L${x * 0.86}-86" stroke="${cocoa.light}" stroke-width="5" opacity=".7"/>`).join('');
  const basket = `<g class="basket"><path d="M-34-234L-46-160M34-234L46-160" stroke="${coral.base}" stroke-width="13"/>
    <path d="M-90-166Q0-148 90-166L74-84Q0-66-74-84Z" fill="${wicker}"/>${weave}
    <path d="M40-158L90-166L74-84Q52-78 34-76Z" fill="${cocoa.base}" opacity=".28"/>
    <path d="M-94-170Q0-150 94-170" fill="none" stroke="${mix(wicker, cocoa.light, 0.5)}" stroke-width="15" stroke-linecap="round"/></g>`;

  const curl = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
  const head = `<g class="skull"><g fill="${snow.shade}">${curl(-52, -288, 20)}${curl(52, -288, 20)}${curl(-50, -314, 20)}${curl(50, -314, 20)}</g>
      <g fill="${snow.base}">${curl(-54, -292, 17)}${curl(48, -292, 16)}${curl(-51, -318, 17)}${curl(46, -319, 16)}${curl(-34, -340, 18)}${curl(28, -342, 18)}${curl(-4, -348, 19)}</g>
      <path d="M-50-290C-52-334-24-346 0-346C26-346 52-332 50-288C48-250 24-236 0-236C-26-236-48-252-50-290Z" fill="${skin}"/>
      <path d="M26-338C44-328 51-310 50-288C48-250 24-236 0-236C-10-236-18-238-26-243C20-244 40-280 26-338Z" fill="${skinDark}" opacity=".5"/>
      <g fill="${snow.base}">${curl(-30, -334, 13)}${curl(-10, -340, 14)}${curl(12, -340, 13)}</g>
      <g class="farmer-eyes awake">${art.eyes(0, -300, 44, 8)}</g><g class="farmer-eyes glad" display="none">${art.eyes(0, -298, 44, 9, { happy: true })}</g>
      ${art.cheeks(0, -276, 68, 12)}
      <path class="mouth sad" d="M-14-256Q0-266 14-256" fill="none" stroke="${ink.base}" stroke-width="5" stroke-linecap="round"/>
      <g class="mouth smile" display="none">${art.smile(0, -262, 34, { open: true })}</g>
      <circle cx="0" cy="-280" r="16" fill="${mix(skin, coral.base, 0.35)}"/><circle cx="-5" cy="-285" r="5" fill="#fff" opacity=".5"/></g>`;

  return `${art.shadow(84, 16)}
    <g class="man"><g class="bare-legs">${leg(-32, -1)}${leg(32, 1)}</g>
      ${part('trousers')}
      <g class="slippers" display="none"><path d="M-62-10Q-62-22-44-22Q-14-20-12 0H-62Z" fill="${stone.light}"/><path d="M12 0Q14-20 44-22Q62-22 62-10V0Z" fill="${stone.light}"/></g>
      <g class="vest"><path d="${TORSO}" fill="${snow.base}"/><path d="M-22-240Q0-206 22-240L16-246H-16Z" fill="${skin}"/>${relief(TORSO, 'laundry-goats-farmer-torso', cloth)}
        <path d="M-40-150Q-30-144-18-148M12-146Q26-142 38-148" stroke="${stone.light}" stroke-width="4" fill="none" stroke-linecap="round"/></g>
      ${part('shirt')}${basket}
      <path d="M-18-250H18V-232Q0-222-18-232Z" fill="${skinDark}"/>
      <g class="noggin">${head}${part('cap')}</g>
      ${arm(-1, 'left')}${arm(1, 'right')}
    </g>`;
}
