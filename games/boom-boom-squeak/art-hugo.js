import { arm, body, button, leg, lids, mouths, url } from './art-parts.js';

export const hugoSkin = ({ color, mix }) => ({
  base: mix(color.stone.base, color.grape.light, 0.35),
  shade: mix(color.stone.shade, color.grape.base, 0.35),
  light: mix(color.stone.light, color.grape.light, 0.15),
});

// Tiptoe: heel high, three toenails on the ground. Origin at the ankle, the ground is 28 below.
const tiptoe = (skin, nail) => `
  <path d="M-13-10H13C14 2 24 8 36 10C50 13 50 29 36 29H16C2 29-4 20-9 13C-17 8-17-2-13-10Z" fill="${skin.shade}"/>
  <path d="M-13-10H11C12 0 22 6 33 11C43 15 41 23 33 23H17C6 22-1 15-6 9C-14 5-16-3-13-10Z" fill="${skin.base}"/>
  <path d="M14 29C12 18 22 18 24 29ZM26 29C25 18 36 18 36 29ZM38 29C38 19 49 20 47 26Q44 29 38 29Z" fill="${nail}"/>`;

const BODY = 'M-56-214C-94-190-118-148-115-104C-112-58-64-33 2-33C70-33 121-60 121-106C121-150 98-188 66-214Z';

export function hugoHead(kit) {
  const { color } = kit;
  const skin = hugoSkin(kit);
  const ink = color.ink.base;
  const ear = (x, y, rot, s) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    <path d="M-17 8C-30-22-18-52 2-60C22-48 30-18 17 10Z" fill="${skin.shade}"/>
    <path d="M-15 6C-27-20-17-48 0-56C14-44 18-16 10 8Z" fill="${skin.base}"/>
    <path d="M-6 0C-13-16-7-34 2-40C10-30 12-12 6 2Z" fill="${color.berry.light}" opacity=".75"/></g>`;
  return `
    ${ear(46, -284, 24, 0.82)}
    <path d="M-68-212C-76-262-46-300 2-302C36-303 56-288 72-274C88-262 104-264 120-256C146-243 156-220 150-196C144-168 114-157 84-157C52-157 36-163 12-163C-28-163-62-176-68-212Z" fill="${skin.shade}"/>
    <path d="M-68-212C-76-262-46-300 2-302C36-303 56-288 72-274C88-262 104-264 118-257C140-246 147-226 141-206C132-180 108-176 80-178C50-179 28-172 4-174C-34-177-64-186-68-212Z" fill="${skin.base}"/>
    <path d="M-56-226C-60-262-36-290 2-291C24-291 40-284 52-274C18-280-28-266-56-226Z" fill="${skin.light}" opacity=".75"/>
    ${ear(-34, -282, -28, 1)}
    <path d="M62-214C60-242 84-256 112-250C138-244 152-224 147-200C141-172 114-160 88-164C68-168 63-190 62-214Z" fill="${skin.light}" opacity=".5"/>
    <ellipse cx="96" cy="-216" rx="6.5" ry="8.5" fill="${skin.shade}" transform="rotate(18 96 -216)"/><ellipse cx="130" cy="-215" rx="6" ry="8" fill="${skin.shade}" transform="rotate(-14 130 -215)"/>
    ${lids(42, -238, 62, 13, ink)}
    <ellipse cx="0" cy="-206" rx="17" ry="11.5" fill="${color.coral.base}" opacity=".42"/>
    <g transform="translate(108 -184)">${mouths(0, 0, 1.15, { ink, inside: color.coral.base })}</g>
    <path d="M46-270C48-286 54-298 66-306C72-294 72-282 68-270C62-264 52-264 46-270Z" fill="${color.sand.shade}"/><path d="M48-272C50-286 56-296 65-303C64-290 62-278 58-268Z" fill="${color.sand.light}"/>
    <path d="M86-250C96-276 106-314 134-340C142-312 146-280 146-244C130-232 98-236 86-250Z" fill="${color.sand.shade}"/>
    <path d="M87-251C97-277 107-313 133-338C126-306 124-274 124-240C108-238 94-243 87-251Z" fill="${color.sand.light}"/>
    <g class="foamHorn" display="none" fill="#fff"><circle cx="104" cy="-262" r="16"/><circle cx="138" cy="-258" r="17"/><circle cx="122" cy="-272" r="15"/></g>
    ${nightcap(kit, { x: 132, y: -334 })}
    <g class="beard" display="none" fill="#fff"><circle cx="66" cy="-164" r="19" fill="${color.snow.shade}"/><circle cx="142" cy="-168" r="17" fill="${color.snow.shade}"/><circle cx="86" cy="-154" r="23"/><circle cx="124" cy="-156" r="21"/><circle cx="104" cy="-138" r="21"/></g>`;
}

// The brim sits round the horn; everything beyond the fold swings from its tip.
const nightcap = ({ color }, { x, y }) => {
  const c = color.lagoon;
  return `
  <path d="M${x - 25} ${y + 46}C${x - 26} ${y + 20} ${x - 18} ${y - 8} ${x - 2} ${y - 16}C${x + 12} ${y - 18} ${x + 18} ${y - 4} ${x + 14} ${y + 12}L${x + 13} ${y + 50}Z" fill="${c.base}"/>
  <path d="M${x - 17} ${y + 36}Q${x - 17} ${y + 12} ${x - 7} ${y - 3}" stroke="${c.light}" stroke-width="7" stroke-linecap="round" fill="none" opacity=".8"/>
  <g class="cap"><g transform="translate(${x} ${y})">
    <path d="M-10-12C4-24 24-16 27 6C31 32 28 54 21 78L7 78C6 50-4 24-14 12Z" fill="${c.shade}"/>
    <path d="M-10-12C4-24 18-14 20 8C22 32 19 54 14 78L7 78C6 50-4 24-14 12Z" fill="${c.base}"/>
    <path d="M22 26Q14 32 3 30M23 48Q16 54 7 52" stroke="${color.sun.light}" stroke-width="7" fill="none"/>
    <circle cx="14" cy="90" r="20" fill="${color.sun.base}"/><circle cx="11.500" cy="87" r="16.500" fill="${color.sun.light}"/>
  </g></g>
  <path d="M${x - 33} ${y + 40}Q${x - 6} ${y + 50} ${x + 17} ${y + 44}Q${x + 25} ${y + 54} ${x + 17} ${y + 63}Q${x - 10} ${y + 70} ${x - 38} ${y + 58}Q${x - 42} ${y + 45} ${x - 33} ${y + 40}Z" fill="${color.sun.light}"/>
  <path d="M${x - 39} ${y + 54}Q${x - 10} ${y + 64} ${x + 21} ${y + 56}Q${x + 20} ${y + 60} ${x + 17} ${y + 63}Q${x - 10} ${y + 70} ${x - 38} ${y + 58}Z" fill="${color.sun.base}"/>`;
};

export function hugo(kit) {
  const { color } = kit;
  const skin = hugoSkin(kit);
  const dark = color.ink.shade;
  const cloth = url('pyjamas');
  const cuff = color.lagoon.base;
  const limb = { fill: cloth, cuff, skin: skin.base, skinShade: skin.shade };
  const trousers = { fill: cloth, cuff, foot: tiptoe(skin, color.sand.light) };
  return body(kit, {
    behind: arm('B', limb) + leg('B', trousers) + leg('F', trousers),
    torso: `
        <path d="${BODY}" fill="${cloth}"/>
        <g class="belly"><ellipse cx="24" cy="-110" rx="86" ry="70" fill="${cloth}"/>
          <path d="M46-190C56-150 58-104 48-44" stroke="${dark}" stroke-width="4" opacity=".22" fill="none" stroke-linecap="round"/>${button(53, -100, 17, color.berry)}</g>
        <path d="M66-214C98-188 121-150 121-106C121-60 70-33 2-33C-44-33-81-45-101-67C-30-44 64-52 90-108C104-142 88-184 66-214Z" fill="${dark}" opacity=".16"/>
        <path d="M-56-214C-94-190-118-148-115-104C-106-146-80-184-36-206Z" fill="#fff" opacity=".4"/>`,
    puff: ball(cloth, 135, color, dark),
    front: arm('F', limb),
    head: hugoHead(kit),
    foam: { w: 246, h: 92, back: { w: 206, h: 126, x: -18 } },
  });
}

// The blown-up pyjamas, resting on the ground, seams and one very brave button.
export const ball = (cloth, r, { berry }, dark, c = berry) => `<g transform="scale(${r / 135})">
  <circle cx="0" cy="-132" r="135" fill="${cloth}"/>
  <path d="M96-227A135 135 0 1 1-124-80A150 150 0 0 0 96-227Z" fill="${dark}" opacity=".15"/>
  <path d="M-112-168C-96-216-54-246-8-250C-46-226-84-196-112-168Z" fill="#fff" opacity=".5"/>
  <path d="M34-262C66-200 70-70 38-4" stroke="${dark}" stroke-width="4" fill="none" opacity=".22"/>${button(62, -128, 22, c)}</g>`;

export const HUGO = {
  kind: 'hugo', height: 300, width: 230, foam: 246, mid: 150,
  neck: null, headDrop: 88, headPivot: [10, -176], headUp: 92,
  armLen: 120, legLen: 28,
  shoulder: { rest: { F: [22, -142], B: [50, -146] }, open: { F: [-72, -178], B: [84, -178] } },
  hip: { F: [32, -56], B: [-32, -56] },
  capPivot: [132, -334], caps: 1, swing: 13,
};
