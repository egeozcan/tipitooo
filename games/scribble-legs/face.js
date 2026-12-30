// White frog eyes that look somewhere, shut, and open wide, and a small mouth.
import { clamp, r1 } from './geometry.js';
import { line } from './noodle.js';

export const EYE_KINDS = ['pair', 'odd', 'three', 'one'];

// Eyes as [x, y, radius], round a point on the body.
function layEyes(kind, r) {
  if (kind === 'odd') return [[-r * 0.95, 0, r * 1.2], [r * 1.12, r * 0.1, r * 0.82]];
  if (kind === 'three') return [[-r * 1.5, 0, r * 0.82], [r * 1.5, 0, r * 0.82], [0, 0, r]];
  if (kind === 'one') return [[0, 0, r * 1.45]];
  return [[-r * 0.98, 0, r], [r * 0.98, 0, r]];
}

function eyeSvg(r, ink) {
  const p = r * 0.64;
  return `<g class="eye"><g class="tp-eyes"><circle cx="${r1(r * 0.06)}" cy="${r1(r * 0.09)}" r="${r1(r * 1.04)}" fill="${ink}" opacity=".16"/>` +
    `<circle r="${r1(r)}" fill="#fff"/>` +
    `<g class="pupil"><circle r="${r1(p)}" fill="${ink}"/><circle cx="${r1(-p * 0.3)}" cy="${r1(-p * 0.36)}" r="${r1(p * 0.34)}" fill="#fff"/><circle cx="${r1(p * 0.34)}" cy="${r1(p * 0.34)}" r="${r1(p * 0.15)}" fill="#fff" opacity=".8"/></g></g></g>`;
}

function mouthSvg(kit, kind, y, w) {
  const { color, art } = kit;
  if (kind === 'none') return '';
  if (kind === 'o') return `<ellipse cy="${r1(y + w * 0.1)}" rx="${r1(w * 0.14)}" ry="${r1(w * 0.17)}" fill="${color.ink.shade}"/>`;
  if (kind === 'open') return art.smile(0, y, w * 0.6, { open: true });
  if (kind === 'sad') return line(`M${r1(-w * 0.22)} ${r1(y + w * 0.12)}q${r1(w * 0.22)} ${r1(-w * 0.16)} ${r1(w * 0.44)} 0`, color.ink.base, w * 0.08);
  return art.smile(0, y, w * 0.48);
}

// spots: eyes at exact places, [x, y, size] (the child drew them there); otherwise `kind` round 0,0.
export function makeFace(kit, host, { kind = 'pair', r = 31, spots, mouth = 'smile', mouthY = 36, mouthW = 62 }) {
  const ink = kit.color.ink.base;
  const eyes = spots ? spots.map(p => [p[0], p[1], p[2] || r]) : layEyes(kind, r);
  host.insertAdjacentHTML('beforeend', `<g><g class="mouth">${mouthSvg(kit, mouth, mouthY, mouthW)}</g>${eyes.map(([x, y, q]) => `<g transform="translate(${r1(x)} ${r1(y)})">${eyeSvg(q, ink)}<path class="shut" d="M${r1(-q * 0.7)} ${r1(q * 0.3)}Q0 ${r1(-q * 0.7)} ${r1(q * 0.7)} ${r1(q * 0.3)}" fill="none" stroke="${ink}" stroke-width="${r1(q * 0.26)}" stroke-linecap="round" display="none"/></g>`).join('')}</g>`);
  const el = host.lastElementChild;
  const mouthEl = el.querySelector('.mouth');
  const open = [...el.querySelectorAll('.eye')], pupils = [...el.querySelectorAll('.pupil')], shut = [...el.querySelectorAll('.shut')];
  open.forEach((e, i) => { e.firstElementChild.style.animationDelay = `${-((i ? 0 : kit.now() * 0.0137) % 5).toFixed(2)}s`; });
  if (open.length) open.forEach(e => { e.firstElementChild.style.animationDelay = open[0].firstElementChild.style.animationDelay; });
  const now = { look: [0, 0], lid: 1, wide: 1, mouth, happy: false };
  let want = [0, 0];
  const face = {
    el, eyes, now,
    look(x, y) { want = [clamp(x, -1, 1), clamp(y, -1, 1)]; },
    // k: 1 open, 0 closed. happy: squeezed shut with joy.
    set({ lid, wide, happy, mouth: m }) {
      if (m !== undefined && m !== now.mouth && mouth !== 'none') { now.mouth = m; mouthEl.innerHTML = mouthSvg(kit, m, mouthY, mouthW); }
      if (happy !== undefined && happy !== now.happy) {
        now.happy = happy;
        open.forEach(e => e.setAttribute('visibility', happy ? 'hidden' : 'visible'));
        shut.forEach(e => e.setAttribute('display', happy ? 'inline' : 'none'));
      }
      if ((lid ?? now.lid) !== now.lid || (wide ?? now.wide) !== now.wide) {
        now.lid = lid ?? now.lid;
        now.wide = wide ?? now.wide;
        open.forEach(e => e.setAttribute('transform', `scale(${r1(now.wide * 100) / 100} ${Math.max(0.06, Math.round(now.lid * now.wide * 100) / 100)})`));
      }
    },
    tick(dt) {
      const k = 1 - Math.exp(-dt / 60);
      const lx = now.look[0] + (want[0] - now.look[0]) * k, ly = now.look[1] + (want[1] - now.look[1]) * k;
      if (Math.abs(lx - now.look[0]) + Math.abs(ly - now.look[1]) < 0.002) return;
      now.look = [lx, ly];
      const long = Math.hypot(lx, ly), fit = long > 1 ? 1 / long : 1;
      pupils.forEach((p, i) => p.setAttribute('transform', `translate(${r1(lx * fit * eyes[i][2] * 0.32)} ${r1(ly * fit * eyes[i][2] * 0.32)})`));
    },
  };
  return face;
}
