// Small shared pieces: snowflakes, faces, the open bowl, and the lining of a top, which looks like the sky.

// One path per flake keeps the drawing light.
export function flakeD(r) {
  const at = (a, x, y) => `${(x * Math.cos(a) - y * Math.sin(a)).toFixed(1)} ${(x * Math.sin(a) + y * Math.cos(a)).toFixed(1)}`;
  let d = '';
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3;
    d += `M0 0L${at(a, 0, -r)}M${at(a, -r * 0.3, -r * 0.75)}L${at(a, 0, -r * 0.45)}L${at(a, r * 0.3, -r * 0.75)}`;
  }
  return d;
}
export const flake = (r, w = r * 0.24, extra = '') => `<path d="${flakeD(r)}" fill="none" stroke="#fff" stroke-width="${w.toFixed(1)}" stroke-linecap="round" ${extra}/>`;

// The sky of each day. The linings of all tops have the same colours.
export const SKIES = {
  noon: { base: '#8FC1EE', edge: '#6FA6DC' },
  evening: { base: '#F7A6BC', edge: '#E2839F' },
  stars: { base: '#4C52A0', edge: '#383C82' },
};

export const line = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

// Pip, Bo and Auntie Pom have the same face in three sizes; s is half the width of the face.
// o: mouth 'smile' | 'open' | 'o' | 'shiver' | 'shut', eyes {look, happy, asleep}, cold, puff
export function faceOf(kit, x, y, s, o = {}) {
  const { art, color: C } = kit;
  const mouth = {
    o: `<ellipse cy="${s * 0.5}" rx="${s * 0.14}" ry="${s * 0.18}" fill="${C.ink.shade}"/>`,
    shiver: line(`M${-s * 0.26} ${s * 0.48}l${s * 0.13} ${-s * 0.1}l${s * 0.13} ${s * 0.1}l${s * 0.13} ${-s * 0.1}l${s * 0.13} ${s * 0.1}`, C.ink.base, s * 0.07),
    shut: line(`M${-s * 0.12} ${s * 0.46}h${s * 0.24}`, C.ink.base, s * 0.08),
  }[o.mouth] || art.smile(0, s * 0.4, s * 0.5, { open: o.mouth === 'open' });
  const cheek = s * (o.puff ? 0.32 : o.cold ? 0.17 : 0.24);
  return `<g transform="translate(${x} ${y})">${o.plate ?? `<ellipse rx="${s}" ry="${s * 0.86}" fill="${C.sand.light}"/>`}
    ${art.cheeks(0, s * 0.22, s * 1.25, cheek, C.coral.base)}${o.puff ? art.cheeks(0, s * 0.22, s * 1.25, cheek * 0.8, C.coral.base) : ''}
    ${o.brow ? brows(kit, s, o) : ''}${art.eyes(0, -s * 0.08, s * 0.86, s * (o.eye || 0.13), o.eyes || {})}
    ${o.cold ? `<ellipse cy="${s * 0.18}" rx="${s * 0.15}" ry="${s * 0.12}" fill="${C.ocean.base}"/>` : `<ellipse cy="${s * 0.18}" rx="${s * 0.1}" ry="${s * 0.08}" fill="${C.coral.light}"/>`}
    ${mouth}</g>`;
}

// One brow up, one brow down: Auntie Pom knows best. When she is happy or amazed, both go up.
const brows = ({ color: C }, s, o) => [-1, 1].map(k => {
  const up = o.puff || o.mouth === 'open' || o.mouth === 'o' ? 0.12 : k > 0 ? 0.1 : -0.02, slant = up === -0.02 ? 0.07 : 0;
  return line(`M${k * s * 0.43 - s * 0.17} ${-s * (0.34 + up)}Q${k * s * 0.43} ${-s * (0.46 + up - slant * 0.5)} ${k * s * 0.43 + s * 0.17} ${-s * (0.34 + up - slant)}`, C.cocoa.shade, s * 0.085);
}).join('');

export function zigzag(c, a, h, w) {
  let out = '';
  for (let y = a; y < h; y += a * 2.3) {
    let d = `M-138 ${-y}`;
    for (let x = -138, i = 0; x < 138; x += a, i++) d += `L${x + a} ${-y + (i % 2 ? 0 : a)}`;
    out += `<path d="${d}"/>`;
  }
  return `<g fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round">${out}</g>`;
}

// Looking into the lower half: pale inside, wooden rim.
export const bowl = (C, w, y, r) => `<ellipse cy="${y}" rx="${w}" ry="${r}" fill="#E4DDF1"/>
  <ellipse cy="${y + r * 0.35}" rx="${w * 0.8}" ry="${r * 0.6}" fill="#F4EEFA"/>
  <ellipse cy="${y}" rx="${w}" ry="${r}" fill="none" stroke="${C.sand.shade}" stroke-width="${w * 0.06}"/>`;

// The lining of a top that is tipped back: today's sky with big flakes and a thick wooden ring.
export function lining(kit, id, w, y, r, sky, { mark = '', keep = null } = {}) {
  const C = kit.color;
  const spots = [[-0.62, 0.12], [-0.24, -0.42], [0, 0.46], [0.27, -0.4], [0.64, 0.18]].filter(([a]) => !keep || a * keep <= 0 || a * keep > 0.4);
  const ring = (c, sw, dy = 0) => `<ellipse cy="${y + dy}" rx="${w}" ry="${r}" fill="none" stroke="${c}" stroke-width="${sw}"/>`;
  return `<clipPath id="in-you-go-${id}"><ellipse cy="${y}" rx="${w}" ry="${r}"/></clipPath>
    <ellipse cy="${y}" rx="${w}" ry="${r}" fill="${sky.base}"/>
    <g clip-path="url(#in-you-go-${id})"><ellipse cy="${y - r * 0.2}" rx="${w}" ry="${r}" fill="none" stroke="${sky.edge}" stroke-width="${r * 0.3}" opacity=".5"/>
    ${spots.map(([a, b]) => flake(w * 0.13, w * 0.034, `transform="translate(${w * a} ${y + r * b}) scale(1 .8)"`)).join('')}${mark}</g>
    <g class="rings"></g>
    ${ring(C.sun.light, w * 0.13)}${ring(C.sand.shade, w * 0.085)}${ring(C.sand.base, w * 0.05, -w * 0.012)}`;
}
