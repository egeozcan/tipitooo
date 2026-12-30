// What sticks to the inside of the screen: flattened lips, prints, smears, fog and the enormous tongue.
import { LIPS } from './art-print.js';

export const glassDefs = () =>
  '<radialGradient id="jammy-kisses-fog"><stop stop-color="#fff" stop-opacity=".42"/><stop offset=".6" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
  '<clipPath id="jammy-kisses-wipe"><path d="M-6000-6000H6000V6000H-6000Z"/></clipPath>';

// Bruno's lips squashed flat, about 420 wide, middle at 0,0.
export function flatLipsSvg({ color, mix }) {
  const { berry, snow } = color, rim = mix(berry.light, snow.base, 0.45);
  const up = 'M-208 4C-214-50-150-112-66-104C-34-101-14-88 0-74C14-88 34-101 66-104C150-112 214-50 208 4C140-14 60-20 0-6C-60-20-140-14-208 4Z';
  const low = 'M-204 16C-140-2-60-6 0 8C60-6 140-2 204 16C200 84 110 122 0 118C-110 122-200 84-204 16Z';
  return `<g class="crescent" fill="#fff" opacity=".3"><path d="M-236-40C-226-120-110-160-40-146C-120-136-200-100-236-40ZM236 50C226 120 110 160 40 152C120 140 200 110 236 50Z"/></g>` +
    `<path d="${up}" fill="${rim}"/><path d="${low}" fill="${rim}"/><path d="${up}" fill="${berry.base}" transform="translate(0 -4) scale(.93 .87)"/><path d="${low}" fill="${berry.base}" transform="translate(0 8) scale(.93 .87)"/>` +
    `<path d="M-150 8Q-60-8 0 2Q60-8 150 8" stroke="${berry.shade}" stroke-width="9" fill="none" stroke-linecap="round"/>` +
    `<g stroke="${berry.shade}" stroke-width="7" stroke-linecap="round" opacity=".55"><path d="M-110-62L-100-26M-60-76L-54-32M60-76L54-32M110-62L100-26M-110 44L-98 80M-40 40L-36 88M40 40L36 88M110 44L98 80"/></g>` +
    `<path d="M-160-30Q-140-66-96-74M-150 50Q-130 78-90 90" stroke="#fff" stroke-width="13" stroke-linecap="round" fill="none" opacity=".8"/>`;
}

export function dripSvg({ color }) {
  return `<path d="M-9 0C-9 30-14 44-14 56A14 14 0 0 0 14 56C14 44 9 30 9 0Z" fill="${color.berry.shade}"/><path d="M-9 0C-9 30-13 42-12 54A11 11 0 0 0 6 60C-4 40 0 20 0 0Z" fill="${color.berry.base}"/><path d="M-6 44V54" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>`;
}

// As wide as the picture; its tip at 0,0, half is half its width.
export const tongueEdge = half => `M${-half} 130C${-half * 0.82} 34 ${-half * 0.42} 0 0 0C${half * 0.42} 0 ${half * 0.82} 34 ${half} 130`;
export function tongueSvg({ color, mix }, half) {
  const { coral, snow } = color, base = mix(coral.light, coral.base, 0.12);
  const bumps = [];
  for (let i = 0; i < 26; i++) { const x = -half * 0.8 + ((i * 197) % 100) / 100 * half * 1.6; if (Math.abs(x) > 60) bumps.push(`<ellipse cx="${x.toFixed(0)}" cy="${150 + (i * 83) % 420}" rx="17" ry="11"/>`); }
  return `<path d="${tongueEdge(half)}V3000H${-half}Z" fill="${mix(coral.base, coral.shade, 0.3)}"/><path d="${tongueEdge(half)}V3000H${-half}Z" transform="translate(-10 14)" fill="${base}"/>` +
    `<g fill="${mix(coral.light, snow.base, 0.3)}" opacity=".6">${bumps.join('')}</g>` +
    `<path d="M0 70C-8 300 8 800 0 3000" stroke="${mix(coral.base, coral.shade, 0.25)}" stroke-width="24" fill="none" stroke-linecap="round" opacity=".75"/>` +
    `<path d="M${-half * 0.62} 66C${-half * 0.42} 36 ${-half * 0.24} 28 ${-half * 0.12} 28" stroke="#fff" stroke-width="18" stroke-linecap="round" fill="none" opacity=".55"/>`;
}
export { LIPS };
