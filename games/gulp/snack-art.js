// The four snacks, the layers they turn into, and the patterns those layers wear.
// Every snack stands on 0,0 with its middle around y -62, so stretching starts at its foot.
import { cut, line, blot } from './shapes.js';

const CARROT = 'M-36-82C-42-106-14-112 0-112C14-112 42-106 36-82C30-48 17-18 6-4C2 1-2 1-6-4C-17-18-30-48-36-82Z';

const carrot = ({ color, mix }) => `
  <g class="sn-leaves">
    <path d="M-4-104C-30-112-40-136-32-150C-16-146-4-130 0-108Z" fill="${color.leaf.base}"/>
    <path d="M4-104C30-112 42-132 34-148C16-144 6-130 0-108Z" fill="${color.leaf.shade}"/>
    <path d="M0-102C-16-126-12-154 2-164C16-150 14-124 0-102Z" fill="${mix(color.leaf.base, color.lime.base, 0.55)}"/>
  </g>
  ${cut('carrot', CARROT, color.tangerine.base, `
    <path d="M44-110C48-50 16 4-12 6C8-24 20-64 16-114Z" fill="${color.tangerine.shade}"/>
    <path d="M-29-88C-28-100-16-105-6-105" stroke="${color.tangerine.light}" stroke-width="9" stroke-linecap="round" fill="none"/>
    ${line('M-36-68Q-20-61-10-66', color.tangerine.shade, 5.5)}${line('M30-46Q18-40 10-44', color.cocoa.light, 5, 'opacity=".7"')}${line('M-20-32Q-10-26-4-30', color.tangerine.shade, 5)}`)}`;

const BERRY = 'M0-104C32-104 52-80 52-52C52-20 30 0 0 0C-30 0-52-20-52-52C-52-80-32-104 0-104Z';
const blueberry = ({ color, mix }) => `
  ${cut('blueberry', BERRY, color.ocean.base, `
    <path d="M54-80C64-10 10 20-40-6C16-10 40-46 26-104Z" fill="${color.ocean.shade}"/>
    <path d="M-42-46C-44-70-32-86-16-92C-24-78-32-64-32-44Z" fill="${color.ocean.light}"/>
    ${blot(-28, -30, 5, 7, color.ocean.light, 'opacity=".7"')}`)}
  <path d="M2-112L12-98L29-100L25-84L34-72L17-70L8-57L-4-68L-20-66L-16-81L-25-94L-8-96Z" fill="${mix(color.ocean.shade, color.ink.base, 0.45)}" stroke="${mix(color.ocean.shade, color.ink.base, 0.45)}" stroke-width="6" stroke-linejoin="round" transform="translate(1 0)"/>
  <path d="M5-94C14-94 18-88 17-82C15-75 6-74 0-77C-6-81-4-93 5-94Z" fill="${mix(color.ocean.shade, color.ink.base, 0.8)}"/>`;

const DOME = 'M-50-14C-52-50-44-96-24-104C-18-108-10-104-6-100C-2-104 6-104 10-100C16-106 24-106 28-100C46-90 52-50 50-14C30-4-30-4-50-14Z';
const jelly = ({ color, mix }) => `
  ${blot(0, -8, 66, 13, color.snow.shade)}${blot(-2, -11, 63, 11, color.snow.base)}
  <g class="sn-dome"><g opacity=".93">${cut('jelly', DOME, color.lime.base, `
    <path d="M56-90C64-20 30 6-40-6C14-10 34-50 24-108Z" fill="${color.lime.shade}"/>
    <path d="M-26-98C-34-70-36-40-32-10M-2-98C-3-70-3-40-2-8M24-98C30-70 34-40 30-10" stroke="${mix(color.lime.base, color.lime.shade, 0.7)}" stroke-width="6" fill="none"/>
    <path d="M-42-26C-44-54-38-82-28-94" stroke="${color.lime.light}" stroke-width="10" stroke-linecap="round" fill="none"/>
    ${blot(-15, -52, 5, 6, color.lime.light)}${blot(12, -72, 4, 5, color.lime.light)}${blot(14, -34, 6, 6.5, color.lime.light, 'opacity=".8"')}`)}</g>
    <path d="M-46-20C-30-10 30-10 47-20" stroke="${color.lime.light}" stroke-width="4" fill="none" opacity=".6" stroke-linecap="round"/>
    ${blot(2, -108, 13, 11, color.coral.base)}${blot(-2, -112, 4, 3.5, color.coral.light)}</g>`;

const tier = (y, w, h) => `M${-w} ${y}C${-w - 14} ${y - h * 0.9} ${-w * 0.5} ${y - h * 1.15} 0 ${y - h}C${w * 0.6} ${y - h * 1.2} ${w + 16} ${y - h * 0.8} ${w} ${y - 4}C${w * 0.8} ${y + 13} ${-w * 0.7} ${y + 16} ${-w} ${y}Z`;
const cream = ({ color, mix }) => {
  const dim = mix(color.snow.shade, color.lagoon.light, 0.35);
  const step = (n, y, w, h) => cut(`cream${n}`, tier(y, w, h), color.snow.base, `
    <path d="M${w + 20} ${y - h * 1.2}C${w + 24} ${y + 30} ${-w * 0.2} ${y + 24} ${-w} ${y + 10}C${w * 0.3} ${y + 4} ${w * 0.62} ${y - h * 0.4} ${w * 0.5} ${y - h * 1.3}Z" fill="${dim}"/>`);
  const cup = cut('cup', 'M-50-34H50L38-3C34 3-34 3-38-3Z', color.berry.base, `
    <path d="M-34-36L-26 4M-12-36L-9 4M12-36L9 4M34-36L26 4" stroke="${color.berry.light}" stroke-width="9"/>
    <path d="M54-40V8H4C24-4 34-18 34-40Z" fill="${color.berry.shade}" opacity=".6"/>`);
  return `${cup}<g transform="translate(0 -20)">${step(3, -14, 52, 34)}${step(2, -40, 38, 32)}${step(1, -66, 24, 28)}
    <path d="M-15-84C-10-102 4-108 0-124C18-118 24-96 13-84C6-78-10-78-15-84Z" fill="${color.snow.base}"/>
    <path d="M0-124C18-118 24-96 13-84C10-81 5-80 0-80C10-92 10-108 0-124Z" fill="${dim}"/>
    ${line('M-42-24Q-10-14 22-19', dim, 5)}${line('M-28-51Q-6-43 14-47', dim, 4.5)}</g>`;
};

const ART = { carrot, blueberry, jelly, cream };
export const SNACKS = Object.keys(ART);
export const snackArt = (kit, name) => ART[name](kit);

export const snackColor = ({ color }, name) => ({
  carrot: color.tangerine.base, blueberry: color.ocean.base, jelly: color.lime.base, cream: color.snow.base,
}[name]);

// The four fillings differ in pattern as well as in colour.
export const snackPatterns = ({ color, mix }) => {
  const swirl = mix(color.lagoon.light, color.snow.shade, 0.45);
  const tile = (name, w, h, inner, extra = '') => `<pattern id="gulp-fill-${name}" width="${w}" height="${h}" patternUnits="userSpaceOnUse" ${extra}>${inner}</pattern>`;
  return tile('carrot', 26, 26, `<rect width="26" height="26" fill="${color.tangerine.base}"/><rect width="10" height="26" fill="${color.tangerine.light}"/>`, 'patternTransform="rotate(28)"')
    + tile('blueberry', 36, 36, `<rect width="36" height="36" fill="${color.ocean.base}"/><circle cx="9" cy="9" r="6.5" fill="${color.ocean.light}"/><circle cx="27" cy="27" r="6.5" fill="${color.ocean.light}"/>`)
    + tile('jelly', 48, 44, `<rect width="48" height="44" fill="${color.lime.base}"/><circle cx="12" cy="13" r="7" fill="none" stroke="${color.lime.light}" stroke-width="4"/><circle cx="35" cy="31" r="9" fill="none" stroke="${color.lime.light}" stroke-width="4"/><circle cx="34" cy="7" r="3.5" fill="${color.lime.light}"/><circle cx="9" cy="35" r="4" fill="${color.lime.shade}"/>`)
    + tile('cream', 46, 40, `<rect width="46" height="40" fill="${color.snow.base}"/><path d="M8 14C8 4 24 4 24 14C24 22 14 22 14 15M31 34C31 24 47 24 47 34M-15 34C-15 24 1 24 1 34C1 42-9 42-9 35" stroke="${swirl}" stroke-width="5" fill="none" stroke-linecap="round"/>`);
};
