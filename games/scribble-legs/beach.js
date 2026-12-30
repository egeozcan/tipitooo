// A quiet beach: pale sky, sea, a dry strip and wet sand. Nothing on it that could be taken for a drawing.
import { r1 } from './geometry.js';
import { layout } from './layout.js';
import { line } from './noodle.js';

const X = -1500, W = 4200;
const wavy = (y, a, p) => `M${X} ${r1(y)}${`q${p / 4} ${-a} ${p / 2} 0t${p / 2} 0`.repeat(Math.ceil(W / p) + 1)}`;

export function makeBeach(w) {
  const { kit } = w, { color: C, mix, stage, art } = kit;
  const grad = (id, a, b) => `<linearGradient id="scribble-legs-${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  stage.defs(grad('sky', mix(C.ocean.light, '#ffffff', 0.45), mix(C.lagoon.light, '#ffffff', 0.78)) +
    grad('sea', mix(C.lagoon.light, '#ffffff', 0.3), mix(C.lagoon.light, '#ffffff', 0.58)) +
    grad('wet', mix(C.sand.base, C.sun.base, 0.12), mix(C.sand.base, C.sand.shade, 0.45)));

  const foam = w.slots.foam, sheet = w.slots.ripple;
  foam.innerHTML = `${line('', '#ffffff', 5, ' opacity=".5"')}${line('', '#ffffff', 5, ' opacity=".35"')}<path fill="#fff"/><path fill="${mix(C.sand.base, C.sand.light, 0.6)}"/><path fill="url(#scribble-legs-wet)"/><path fill="${C.sand.shade}" opacity=".16"/>`;
  sheet.innerHTML = `<g display="none"><path fill="#fff"/><path fill="${mix(C.lagoon.light, '#ffffff', 0.56)}"/></g>`;
  const [far, near, edge, dry, wet, low] = foam.children, [rim, water] = sheet.firstElementChild.children;
  let L, ripple = null;

  // Far away and pale: an island with two palms, and a sail.
  const haze = (c, k) => mix(c, mix(C.lagoon.light, '#ffffff', 0.45), k);
  const palm = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s} ${Math.abs(s)})"><path d="M0 0Q3-22 12-40" fill="none" stroke="${haze(C.cocoa.light, 0.55)}" stroke-width="6" stroke-linecap="round"/><path d="M12-42Q-6-56-20-38Q-4-46 12-38Q30-48 42-32Q34-56 14-44Q20-62 0-66Q6-56 10-42Z" fill="${haze(C.leaf.base, 0.55)}"/></g>`;
  const island = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${palm(-34, -36, 0.9)}${palm(6, -44, -0.7)}<path d="M-150 0Q-120-22-84-30Q-30-58 24-40Q60-26 92-22Q126-16 150 0Z" fill="${haze(C.leaf.light, 0.6)}"/><path d="M-20 0Q40-30 92-22Q126-16 150 0Z" fill="${haze(C.leaf.base, 0.66)}"/><path d="M-170 0Q0-14 170 0Q0 10-170 0Z" fill="${haze(C.sand.light, 0.3)}"/></g>`;
  const sail = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M2-10V-66L40-14Z" fill="#fff"/><path d="M-4-12V-54L-26-14Z" fill="${haze(C.coral.light, 0.4)}"/><path d="M-32-8H44Q36 8 22 8H-16Q-28 6-32-8Z" fill="${haze(C.cocoa.light, 0.4)}"/></g>`;

  function lay() {
    L = layout(kit);
    const [cx, cy, cs] = L.cloud;
    stage.background(`<rect x="${X}" y="-1500" width="${W}" height="${1500 + L.horizon}" fill="url(#scribble-legs-sky)"/>
      <g transform="translate(${cx} ${cy}) scale(${cs})" opacity=".8">${art.cloud(190)}</g><g transform="translate(${cx - 640} ${cy - 60}) scale(${cs * 0.7})" opacity=".55">${art.cloud(190)}</g>
      <rect x="${X}" y="${L.horizon}" width="${W}" height="${L.shore - L.horizon + 80}" fill="url(#scribble-legs-sea)"/>${island(...L.island)}${sail(...L.sail)}`);
    low.setAttribute('d', `${wavy(L.low, 26, 1300)}V2800H${X}Z`);
    dry.setAttribute('d', `${wavy(L.shore + 8, 14, 460)}V2800H${X}Z`);
    wet.setAttribute('d', `${wavy(L.sand, 12, 700)}V2800H${X}Z`);
  }

  // Splashes for fingers in the sea and in the sky.
  function splash(p) {
    if (p.y < L.horizon) { kit.puff(p.x, p.y, { color: '#ffffff', n: 4 }); kit.sfx('whoosh', { vol: 0.3, pitch: 1.4 }); return; }
    kit.ring(p.x, p.y, { color: '#ffffff' });
    kit.puff(p.x, p.y, { color: '#ffffff', n: 6 });
    kit.sfx('splash', { vol: 0.45, pitch: kit.rand(0.9, 1.4) });
  }

  return {
    lay, splash,
    // A thin wave licks up the sand and runs back. Gap time: a finger on the glass holds it.
    lick() { ripple = { t: 0 }; sheet.firstElementChild.setAttribute('display', 'inline'); kit.sfx('splash', { vol: 0.25, pitch: 0.6 }); },
    tick(dt) {
      const t = kit.now() / 1000, s = Math.sin(t * 0.9) * 6;
      far.setAttribute('transform', `translate(${r1((t * 9) % 300)} 0)`);
      near.setAttribute('transform', `translate(${r1(-((t * 6) % 420))} 0)`);
      if (far.laid !== L) {
        far.laid = L;
        far.setAttribute('d', wavy(L.horizon + 40, 7, 300));
        near.setAttribute('d', wavy(L.horizon + (L.shore - L.horizon) * 0.62, 7, 420));
        edge.setAttribute('d', `${wavy(L.shore - 8, 14, 460)}V${L.shore + 60}H${X}Z`);
      }
      edge.setAttribute('transform', `translate(${r1(Math.sin(t * 0.5) * 14)} ${r1(s)})`);
      if (!ripple || w.drawing) return;
      ripple.t += dt;
      const k = Math.min(1, ripple.t / 1600), y = L.shore - 30 + Math.sin(k * Math.PI) * (kit.stage.h - L.shore) * 0.62;
      let d = `M${X} ${r1(y)}`;
      for (let x = X; x < X + W; x += 280) { const a = Math.sin(x * 0.004 + 1) * 34, b = Math.sin((x + 280) * 0.004 + 1) * 34; d += `C${x + 110} ${r1(y + a + 26)} ${x + 170} ${r1(y + b - 18)} ${x + 280} ${r1(y + b)}`; }
      d += `V${L.shore - 4}H${X}Z`;
      rim.setAttribute('d', d);
      water.setAttribute('d', d);
      water.setAttribute('transform', 'translate(8 -17)');
      sheet.firstElementChild.setAttribute('opacity', r1(Math.min(1, (1 - k) * 5)));
      if (k === 1) { ripple = null; sheet.firstElementChild.setAttribute('display', 'none'); }
    },
  };
}
