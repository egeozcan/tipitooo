// What Olga is made of. olga.js moves these parts; nothing here knows about time.
import { art, circle, color, crescent, line, mix } from './paper.js';

export const LUMP_R = 78;
export const plum = () => {
  const base = mix(color.ink.light, color.grape.shade, 0.3);
  return { base, shade: mix(base, color.ink.base, 0.5), light: mix(base, color.stone.base, 0.32), pale: mix(base, color.stone.light, 0.5), bump: mix(base, color.grape.light, 0.27) };
};
export const pink = () => ({ base: color.berry.light, shade: mix(color.berry.light, color.berry.base, 0.42), light: mix(color.berry.light, '#FFFFFF', 0.4) });

const plume = (rot, s) => `<g transform="rotate(${rot}) scale(${s})">
  <path d="M0 0C-26-30-96-44-132-26C-150-14-146 2-130 4C-138 12-126 24-112 18C-108 28-92 30-84 20C-70 30-52 28-48 18C-30 22-10 14 0 0Z" fill="${color.snow.shade}"/>
  <path d="M0-2C-26-30-96-44-132-26C-146-16-140-4-126-6C-90-10-40-12 0-2Z" fill="#fff"/></g>`;

const feather = (x, y, w, stroke) => line(`M${x - w} ${y}Q${x - w * 0.9} ${y + w * 0.95} ${x} ${y + w}Q${x + w * 0.9} ${y + w * 0.95} ${x + w} ${y}`, stroke, 7);

const scallops = stroke => [[-96, -92], [20, -30], [-86, 46], [88, 58], [-10, -112], [-58, -30], [98, -44], [-178, -70], [-128, 96], [130, 104]]
  .map(([x, y]) => feather(x, y, 22, stroke)).join('');

const lump = (i, c) => `<g class="lump" display="none">
  <path d="M-60 50A78 78 0 0 0 56-54A84 84 0 0 1-44 78Z" transform="translate(8 9)" fill="${c.shade}"/>
  <circle r="${LUMP_R}" fill="${c.bump}"/>
  <clipPath id="excuse-me-olga-lump${i}"><circle r="${LUMP_R}"/></clipPath>
  <g clip-path="url(#excuse-me-olga-lump${i})">${crescent(LUMP_R, mix(c.base, c.shade, 0.35), 0.12)}</g>
  <path d="M-62-14C-58-44-40-60-14-64C-32-50-46-36-50-10Q-56 0-62-14Z" fill="${c.pale}" opacity=".75"/>
  <g class="ghost" opacity="0"></g>
  <g class="strokes">${feather(10, -34, 16, c.pale)}${feather(-20, 0, 16, c.pale)}${feather(24, 12, 16, c.pale)}</g></g>`;

const headlight = x => `<g transform="translate(${x} 26)"><circle r="74" fill="${color.sun.base}" opacity=".35"/><circle r="50" fill="${color.sun.light}" opacity=".75"/><circle r="30" fill="#fff"/></g>`;

const eye = (x, y, name) => `<g transform="translate(${x} ${y})">
  <circle class="white" r="22" fill="#fff"/>
  <g clip-path="url(#excuse-me-olga-${name}-eye)">
    <path d="M22 0A22 22 0 0 1-14 17A26 26 0 0 0 18-13Z" fill="${color.snow.shade}"/>
    <g class="pupil"><circle r="11.5" fill="${color.ink.base}"/><circle cx="-4" cy="-4.5" r="4" fill="#fff"/><circle cx="4" cy="4.5" r="2" fill="#fff" opacity=".8"/></g>
    <g class="lid"><path d="M-30-60H30V-22Q0-14-30-22Z" fill="${pink().shade}"/></g></g>
  <g class="lash"><path d="M-22-20Q0-12 23-20" fill="none" stroke="${color.ink.base}" stroke-width="6" stroke-linecap="round"/>${line('M9-17L15-31M17-18L27-30M22-20L36-26', color.ink.base, 5)}</g></g>`;

const head = name => {
  const skin = pink();
  return `<g class="head"><g transform="scale(1.12)">
  <g class="tuft">${line('M-12-46C-22-66-34-68-40-62M-4-50C-6-74-14-84-24-82M6-50C12-72 6-86-2-90', plum().base, 7)}</g>
  <g class="beak-low"><path d="M16 12C46 30 78 28 96 18C100 10 96 8 90 8L20 0Z" fill="${color.tangerine.shade}"/></g>
  <path class="gullet" d="M22-2L78 6L22 16Z" fill="${color.ink.shade}"/>
  <path d="M-46-4C-48-38-26-56 2-56C30-56 48-36 46-6C46 22 26 38-2 38C-28 38-44 24-46-4Z" fill="${skin.base}"/>
  <g class="puff" display="none"><circle cx="-18" cy="16" r="42" fill="${skin.shade}"/><circle cx="-21" cy="12" r="38" fill="${skin.base}"/></g>
  <path d="M46-6C46 22 26 38-2 38C-18 38-30 33-37 23C0 32 28 14 34-34C42-28 46-18 46-6Z" fill="${skin.shade}"/>
  <path d="M-40-12C-40-34-26-48-6-51C-20-40-28-28-30-8Z" fill="${skin.light}"/>
  <g class="beak-up"><path d="M18-22C48-28 84-14 108 4C110 12 100 14 92 10C70 6 44 10 20 10Z" fill="${color.tangerine.base}"/><path d="M22-19C46-22 72-12 90-2C66-8 42-10 22-8Z" fill="${color.tangerine.light}"/>
    <ellipse cx="60" cy="-5" rx="6" ry="3" fill="${color.tangerine.shade}" transform="rotate(16 60 -5)"/></g>
  <circle class="cheek" cx="-14" cy="14" r="13" fill="${color.berry.base}" opacity=".42"/>
  <g class="eyes-open">${eye(-14, -34, name)}${eye(26, -36, name)}</g>
  <g class="eyes-happy" display="none">${line('M-32-28Q-14-54 4-28M12-30Q27-54 42-30', color.ink.base, 8)}</g>
  <g class="eyes-shut" display="none">${line('M-32-38Q-14-18 4-38M12-40Q27-20 42-40', color.ink.base, 8)}${line('M-2-34L6-24M36-34L46-28', color.ink.base, 5)}</g>
  <path class="sweat" d="M-44-52C-56-34-56-24-46-22C-36-22-34-34-44-52Z" fill="${color.ocean.light}" opacity="0"/></g></g>`;
};

export const bowMarkup = (bowColor = color.coral) => `<g class="bow">
  <path d="M0 0C-14-34-46-38-54-26C-60-14-60 14-54 26C-46 38-14 34 0 0Z" fill="${bowColor.base}"/><path d="M0 0C-14 34-46 38-54 26C-57 20-58 12-59 4C-40 14-18 12 0 0Z" fill="${bowColor.shade}"/>
  <path d="M0 0C14-34 46-38 54-26C60-14 60 14 54 26C46 38 14 34 0 0Z" fill="${bowColor.base}"/><path d="M0 0C14 34 46 38 54 26C60 14 60-14 54-26C50-6 30 4 0 0Z" fill="${bowColor.shade}"/>
  <g fill="#fff"><circle cx="-40" cy="-14" r="5"/><circle cx="-28" cy="4" r="5"/><circle cx="-46" cy="12" r="5"/><circle cx="38" cy="-16" r="5"/><circle cx="26" cy="2" r="5"/><circle cx="44" cy="8" r="5"/></g>
  <circle r="14" fill="${bowColor.shade}"/><circle cx="-3" cy="-3" r="8" fill="${bowColor.light}"/></g>`;

const quill = (rot, length, fill) => `<path transform="rotate(${rot})" d="M0-18H${-length}a18 18 0 0 0 0 36H0Z" fill="${fill}"/>`;

const wing = () => `<g class="wing">
  <g transform="translate(-92 -6)">${quill(-34, 76, color.snow.shade)}${quill(-14, 92, '#fff')}${quill(8, 74, color.snow.shade)}</g>
  <path d="M18-6C10-48-60-60-116-42C-142-32-148-10-136 4a22 22 0 0 0 36 12a23 23 0 0 0 40 10a23 23 0 0 0 42 0C-4 34 18 18 18-6Z" fill="${plum().shade}"/>
  <path d="M8-14C-6-42-60-50-110-34C-126-28-132-18-128-8C-86-26-40-26 8-14Z" fill="${plum().light}" opacity=".7"/>
  ${line('M-98 6Q-90 12-80 8M-60 14Q-50 20-40 14', plum().light, 6)}</g>`;

const leg = side => `<g class="leg-${side}"><path class="limb" fill="none" stroke-width="19" stroke-linecap="round" stroke-linejoin="round" stroke="${side === 'near' ? pink().base : pink().shade}"/>
  <circle class="knee" r="15" fill="${side === 'near' ? pink().shade : mix(pink().shade, color.berry.base, 0.4)}"/>
  <path class="foot" d="M-14-16C-4-22 8-20 12-14L58-8Q68-2 58 2H-16Q-24-4-14-16Z" fill="${side === 'near' ? pink().base : pink().shade}"/></g>`;

// name keeps the clip shapes of two ostriches apart.
export const olgaMarkup = ({ name, bow: bowColor, hump, inside }) => {
  const c = plum();
  return `
  <clipPath id="excuse-me-olga-${name}-body"><path class="body-line"/></clipPath>
  <clipPath id="excuse-me-olga-${name}-neck"><path class="neck-line"/></clipPath>
  <clipPath id="excuse-me-olga-${name}-eye"><circle r="22"/></clipPath>
  <g class="shadow" transform="translate(0 245)">${art.shadow(200, 26)}</g>
  <g class="tail" transform="translate(-196 -52)">${plume(34, 0.92)}${plume(-14, 0.95)}${plume(8, 1.1)}</g>
  ${leg('far')}${leg('near')}
  <g class="neck"><path class="neck-line" fill="${pink().base}"/><g clip-path="url(#excuse-me-olga-${name}-neck)"><path class="neck-shade" fill="${pink().shade}"/><path class="neck-light" fill="none" stroke="${pink().light}" stroke-width="9" stroke-linecap="round" opacity=".8"/></g></g>
  ${head(name)}
  ${bowMarkup(bowColor)}
  <g class="body">${hump}
    <path class="body-line" fill="${c.base}"/>
    <g clip-path="url(#excuse-me-olga-${name}-body)">
      <path class="body-shade" fill-rule="evenodd" fill="${c.shade}"/>
      <path class="body-light" fill="${c.light}" opacity=".55"/>
      ${scallops(c.light)}
      <g class="glow" opacity="0">${headlight(-112)}${headlight(128)}</g>
      <g class="sunshine" transform="translate(0 30)" opacity="0"><circle r="270" fill="url(#excuse-me-olga-warmth)"/><circle r="88" fill="${color.sun.light}"/><circle r="72" fill="${mix(color.sun.light, '#FFFFFF', 0.55)}"/></g>
      ${[0, 1, 2].map(i => lump(`${name}${i}`, c)).join('')}
      ${inside}
    </g>
    <path class="collar-shade" fill="${color.snow.shade}"/><path class="collar" fill="#fff"/>
  </g>
  ${wing()}`;
};
