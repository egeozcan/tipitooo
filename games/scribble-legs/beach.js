// A quiet beach: pale sky, sea, a dry strip and wet sand. Nothing on it that could be taken for a drawing.
import { lerp, r1 } from './geometry.js';
import { layout } from './layout.js';
import { line } from './noodle.js';

const X = -1500, W = 4200, SAIL = 1500, SHINE = 2400;
const wavy = (y, a, p) => `M${X} ${r1(y)}${`q${p / 4} ${-a} ${p / 2} 0t${p / 2} 0`.repeat(Math.ceil(W / p) + 1)}`;

export function makeBeach(w) {
  const { kit } = w, { color: C, mix, stage, art } = kit;
  const grad = (id, a, b) => `<linearGradient id="scribble-legs-${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  stage.defs(grad('sky', mix(C.ocean.light, '#ffffff', 0.45), mix(C.lagoon.light, '#ffffff', 0.78)) +
    grad('sea', mix(C.lagoon.light, '#ffffff', 0.3), mix(C.lagoon.light, '#ffffff', 0.58)) +
    `<linearGradient id="scribble-legs-bank" x2="0" y2="1"><stop stop-color="${C.sand.shade}" stop-opacity=".42"/><stop offset="1" stop-color="${C.sand.shade}" stop-opacity="0"/></linearGradient><linearGradient id="scribble-legs-mirror" x2="0" y2="1"><stop stop-color="${mix(C.lagoon.light, '#ffffff', 0.82)}" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
    grad('wet', mix(C.sand.base, C.sun.base, 0.12), mix(C.sand.base, C.sand.shade, 0.45)));

  const foam = w.slots.foam, sheet = w.slots.ripple;
  foam.innerHTML = `${line('', '#ffffff', 5, ' opacity=".5"')}${line('', '#ffffff', 5, ' opacity=".35"')}<path fill="#fff"/><path fill="${mix(C.sand.base, C.sand.light, 0.6)}"/><path fill="url(#scribble-legs-wet)"/><path fill="url(#scribble-legs-mirror)"/><g/><g/><g/>`;
  sheet.innerHTML = `<g display="none"><path fill="#fff"/><path fill="${mix(C.lagoon.light, '#ffffff', 0.56)}"/></g>`;
  const [far, near, edge, dry, wet, mirror, banks, dunes, fishes] = foam.children, [rim, water] = sheet.firstElementChild.children;
  // A fish that leaps out where a finger splashed, and now and then one far out, all by itself.
  const leaps = [];
  let nextLeap = 6000;
  function leap(x, y, size, pale) {
    if (leaps.length > 4) return;
    const c = kit.pick([C.tangerine, C.coral, C.sun, C.grape]), tone = v => mix(v, mix(C.lagoon.light, '#ffffff', 0.4), pale);
    fishes.insertAdjacentHTML('beforeend', `<g transform="scale(0)"><path d="M-28 0Q-46-22-58-20Q-52 0-58 20Q-46 22-28 0Z" fill="${tone(c.shade)}"/><path d="M-8-18Q-2-36 16-32Q12-22 14-16Z" fill="${tone(c.shade)}"/><path d="M-36 0Q-8-32 24-20Q44-10 46 0Q44 12 24 20Q-8 30-36 0Z" fill="${tone(c.base)}"/><path d="M-20-6Q0-22 22-14" fill="none" stroke="${tone(c.light)}" stroke-width="6" stroke-linecap="round"/><circle cx="28" cy="-5" r="6.5" fill="#fff"/><circle cx="29.5" cy="-4.5" r="4" fill="${tone(C.ink.base)}"/></g>`);
    leaps.push({ el: fishes.lastElementChild, x, y, size, way: x > stage.w / 2 ? -1 : 1, t: 0 });
  }
  let L, ripple = null, boat, beam, lamp;
  let sailing = 0, shining = 0; // ms left of what the boat and the lighthouse do when they are touched

  // Far away and pale: an island with two palms, and a sail.
  const haze = (c, k) => mix(c, mix(C.lagoon.light, '#ffffff', 0.45), k);
  const palm = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s} ${Math.abs(s)})"><path d="M0 0Q3-22 12-40" fill="none" stroke="${haze(C.cocoa.light, 0.55)}" stroke-width="6" stroke-linecap="round"/><path d="M12-42Q-6-56-20-38Q-4-46 12-38Q30-48 42-32Q34-56 14-44Q20-62 0-66Q6-56 10-42Z" fill="${haze(C.leaf.base, 0.55)}"/></g>`;
  const island = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${palm(-34, -36, 0.9)}${palm(6, -44, -0.7)}<path d="M-150 0Q-120-22-84-30Q-30-58 24-40Q60-26 92-22Q126-16 150 0Z" fill="${haze(C.leaf.light, 0.6)}"/><path d="M-20 0Q40-30 92-22Q126-16 150 0Z" fill="${haze(C.leaf.base, 0.66)}"/><path d="M-170 0Q0-14 170 0Q0 10-170 0Z" fill="${haze(C.sand.light, 0.3)}"/></g>`;
  const sail = (x, y, s) => `<g class="boat" transform="translate(${x} ${y}) scale(${s})"><path d="M2-10V-66L40-14Z" fill="#fff"/><path d="M-4-12V-54L-26-14Z" fill="${haze(C.coral.light, 0.4)}"/><path d="M-32-8H44Q36 8 22 8H-16Q-28 6-32-8Z" fill="${haze(C.cocoa.light, 0.4)}"/></g>`;

  // Another coast, with a small striped lighthouse.
  const cape = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="beam" opacity="0"><path d="M-28-111L-330-176V-66Z" fill="${C.sun.light}" opacity=".75"/><path d="M-28-111L250-164V-74Z" fill="${C.sun.light}" opacity=".75"/></g><path d="M-46-34L-40-104H-16L-10-34Z" fill="#fff"/><path d="M-44-54L-42-74H-14L-12-54ZM-40-94L-39-104H-17L-16-94Z" fill="${haze(C.coral.light, 0.35)}"/><path d="M-37-104V-118H-19V-104Z" fill="${haze(C.sun.light, 0.2)}"/><rect class="lamp" x="-39" y="-119" width="22" height="16" rx="3" fill="${C.sun.base}" opacity="0"/><path d="M-44-117L-28-134L-12-117Z" fill="${haze(C.coral.light, 0.35)}"/><path d="M-190 0Q-150-20-108-20Q-70-46-20-42Q40-66 110-62Q190-96 300-84L1900-150V0Z" fill="${haze(C.leaf.light, 0.62)}"/><path d="M-60 0Q0-26 80-24Q180-60 300-50L1900-100V0Z" fill="${haze(C.leaf.base, 0.7)}"/></g>`;
  // The sun on the water, wider the nearer it comes.
  const glints = (x, { horizon, shore }) => [0.12, 0.24, 0.38, 0.55, 0.74].map((k, i) => `<rect x="${r1(x - 26 - 44 * k + (i % 2 ? 16 : -12))}" y="${r1(lerp(horizon, shore, k))}" width="${r1(52 + 88 * k)}" height="${r1(4 + 5 * k)}" rx="4" fill="${mix(C.sun.light, '#ffffff', 0.75)}" opacity=".6"/>`).join('');

  // A dune with beach grass in both lower corners, half out of the picture. Quieter than anything that is drawn.
  const blade = (x, dx, h) => `M${x - 5} 6Q${x + dx * 0.2} ${-h * 0.6} ${x + dx} ${-h}Q${x + dx * 0.45} ${-h * 0.5} ${x + 7} 6Z`;
  const tuft = (x, y, s, flip) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${s * flip} ${s})"><path d="M-900 400V-46Q-60-84 40-44Q130-10 210 60V400Z" fill="${mix(C.sand.base, C.sand.light, 0.7)}"/><g transform="translate(8 -48)"><path d="${blade(-34, -44, 92) + blade(-12, 30, 118) + blade(10, -16, 132) + blade(30, 54, 84)}" fill="${mix(C.leaf.light, C.sand.base, 0.45)}"/><path d="${blade(-22, -12, 104) + blade(2, 34, 88) + blade(20, 12, 112)}" fill="${mix(C.leaf.base, C.sand.base, 0.5)}"/></g></g>`;

  function lay() {
    L = layout(kit);
    const { view } = stage, foot = view.y + view.h, [sx, sy, sr] = L.sun;
    dunes.innerHTML = tuft(view.x, foot, L.tuft, 1) + tuft(view.x + view.w, foot, L.tuft * 0.85, -1);
    const [cx, cy, cs] = L.cloud;
    const back = stage.background(`<rect x="${X}" y="-1500" width="${W}" height="${1500 + L.horizon}" fill="url(#scribble-legs-sky)"/>
      <circle cx="${sx}" cy="${sy}" r="${sr * 1.6}" fill="${C.sun.light}" opacity=".3"/><circle cx="${sx}" cy="${sy}" r="${sr}" fill="${mix(C.sun.light, '#ffffff', 0.35)}"/>
      <g transform="translate(${cx} ${cy}) scale(${cs})" opacity=".8">${art.cloud(190)}</g><g transform="translate(${cx - 640} ${cy - 60}) scale(${cs * 0.7})" opacity=".55">${art.cloud(190)}</g>
      <rect x="${X}" y="${L.horizon}" width="${W}" height="${L.shore - L.horizon + 80}" fill="url(#scribble-legs-sea)"/>${glints(sx, L)}${cape(...L.cape)}${island(...L.island)}${sail(...L.sail)}`);
    [boat, beam, lamp] = ['.boat', '.beam', '.lamp'].map(c => back.querySelector(c));
    // Wet sand still holds a little of the sky, and lies in long soft banks.
    mirror.setAttribute('d', `${wavy(L.sand, 12, 700)}V${L.sand + 110}H${X}Z`);
    banks.innerHTML = L.banks.map(([y, deep], i) => `<path transform="translate(${-430 * i} 0)" d="${wavy(y, 30 - 6 * i, 1300 - 140 * i)}V${y + deep}H${X}Z" fill="url(#scribble-legs-bank)"/>`).join('');
    dry.setAttribute('d', `${wavy(L.shore + 8, 14, 460)}V2800H${X}Z`);
    wet.setAttribute('d', `${wavy(L.sand, 12, 700)}V2800H${X}Z`);
  }

  // Splashes for fingers in the sea and in the sky.
  function splash(p) {
    const [bx, by, bs] = L.sail, [cx, cy, cs] = L.cape;
    // The boat toots and hops over a wave, the lighthouse lights up.
    if (Math.hypot(p.x - bx, p.y - by + 30 * bs) < 80) { sailing ||= SAIL; kit.sfx('toot', { pitch: 1.5, vol: 0.6 }); kit.puff(bx + 40, by - 10, { color: '#ffffff', n: 4 }); return; }
    if (Math.abs(p.x - cx + 28 * cs) < 75 && Math.abs(p.y - cy + 75 * cs) < 90) { shining = SHINE; kit.note('G5', { type: 'bell', ms: 300, vol: 0.4 }); kit.note('C6', { type: 'bell', ms: 400, vol: 0.4, delay: 160 }); return; }
    if (p.y < L.horizon) { kit.puff(p.x, p.y, { color: '#ffffff', n: 4 }); kit.sfx('whoosh', { vol: 0.3, pitch: 1.4 }); return; }
    kit.ring(p.x, p.y, { color: '#ffffff' });
    kit.puff(p.x, p.y, { color: '#ffffff', n: 6 });
    kit.sfx('splash', { vol: 0.45, pitch: kit.rand(0.9, 1.4) });
    if (p.y < L.shore - 14) leap(p.x, p.y, 0.95, 0.1);
  }

  return {
    lay, splash,
    // A thin wave licks up the sand and runs back. Gap time: a finger on the glass holds it.
    lick() { ripple = { t: 0 }; sheet.firstElementChild.setAttribute('display', 'inline'); kit.sfx('splash', { vol: 0.25, pitch: 0.6 }); },
    tick(dt) {
      const t = kit.now() / 1000, s = Math.sin(t * 0.9) * 6;
      far.setAttribute('transform', `translate(${r1((t * 9) % 300)} 0)`);
      near.setAttribute('transform', `translate(${r1(-((t * 6) % 420))} 0)`);
      {
        const [x, y, z] = L.sail, k = sailing / SAIL;
        sailing = Math.max(0, sailing - dt);
        boat.setAttribute('transform', `translate(${r1(x + 34 * Math.sin(k * Math.PI))} ${r1(y + Math.sin(t * 1.3) * 1.5 - 26 * Math.abs(Math.sin(k * Math.PI * 3)))}) scale(${z}) rotate(${r1(Math.sin(t * 1.1) * 2.5 + 12 * Math.sin(k * Math.PI * 6))})`);
      }
      if (shining > 0) {
        shining = Math.max(0, shining - dt);
        // The two beams sweep round, now one side wide, now the other.
        const on = Math.min(1, shining / 300, (SHINE - shining) / 120 + 0.2);
        beam.setAttribute('opacity', r1(on * 10) / 10);
        lamp.setAttribute('opacity', on > 0 ? 1 : 0);
        beam.setAttribute('transform', `translate(-28 0) scale(${Math.cos(shining / 190).toFixed(3)} 1) translate(28 0)`);
      }
      if (!w.over && (nextLeap -= dt) < 0) {
        nextLeap = kit.rand(7000, 12000);
        leap(kit.rand(0.15, 0.85) * stage.w, L.horizon + (L.shore - L.horizon) * 0.3, 0.5, 0.45);
      }
      for (const f of [...leaps]) {
        f.t += dt;
        const k = f.t / 760, far = 150 * f.size, a = Math.PI * k;
        if (k >= 1) {
          leaps.splice(leaps.indexOf(f), 1);
          f.el.remove();
          kit.ring(f.x + f.way * far, f.y, { color: '#ffffff' });
          if (f.size > 0.6) kit.sfx('splash', { vol: 0.25, pitch: 1.7 });
          continue;
        }
        const s = f.size * Math.min(1, 6 * Math.sin(a));
        f.el.setAttribute('transform', `translate(${r1(f.x + f.way * far * k)} ${r1(f.y - Math.sin(a) * 130 * f.size)}) scale(${(s * f.way).toFixed(3)} ${s.toFixed(3)}) rotate(${r1(-58 * Math.cos(a))})`);
      }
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
