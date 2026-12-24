// The biggest POOF: cream fur over the whole screen, two enormous eyes, and all of it can be poked.
import { fluffOutline } from './dog-art.js';
import { clamp, lerp } from './spring.js';

const EYE = 150; // from the middle to each eye
const f = v => v.toFixed(2);

export function createFluff(kit, from) {
  const { stage } = kit;
  const middle = () => ({ x: stage.w / 2, y: stage.h / 2 });
  const big = stage.add(fluffArt(kit), { layer: 'front', x: from.x, y: from.y, scale: 0.12 });
  const eyes = [-1, 1].map((side, i) => ({
    side, shut: 0, look: [0, 0],
    open: big.findAll('.f-open')[i], closed: big.findAll('.f-shut')[i], pupil: big.findAll('.f-pupil')[i],
  }));
  const dentArt = big.find('.f-dent');
  let t = 0, left = 1500, extra = 0, squeaks = 0;
  let finger = null, dent = null, stop = () => {};

  // Alone, the eyes look left, look right; then they follow the finger.
  function gaze() {
    if (finger) { const c = middle(); return [clamp((finger.x - c.x) / 300, -1, 1), clamp((finger.y - c.y) / 300, -1, 1)]; }
    if (t > 420 && t < 820) return [-1, 0.1];
    return t >= 820 && t < 1220 ? [1, 0.1] : [0, 0];
  }
  function moveEyes(dt) {
    const g = gaze();
    const blink = !finger && t > 180 && t < 300;
    for (const e of eyes) {
      e.shut = Math.max(0, e.shut - dt);
      e.look = e.look.map((v, j) => lerp(v, g[j], 1 - Math.exp(-dt / 60)));
      e.pupil.setAttribute('transform', `translate(${f(e.look[0] * 28)} ${f(e.look[1] * 28)})`);
      const shut = e.shut > 0 || blink;
      e.open.setAttribute('display', shut ? 'none' : 'inline');
      e.closed.setAttribute('display', shut ? 'inline' : 'none');
    }
  }
  function moveDent(dt) {
    if (!dent) return;
    dent.t += dt;
    const k = Math.min(1, dent.t / 520);
    const deep = k < 0.15 ? k / 0.15 : Math.abs(Math.cos((k - 0.15) * 13)) * (1 - k);
    dentArt.setAttribute('transform', `translate(${f(dent.x)} ${f(dent.y)}) scale(${f(deep)})`);
    if (k === 1) dent = null;
  }

  return {
    async grow() {
      await big.to({ ...middle(), scale: 1 }, 260, 'out');
      stop = kit.frame(dt => { t += dt; left -= dt; big.set(middle()); moveEyes(dt); moveDent(dt); });
    },
    follow(p) { finger = p; },
    poke(p) {
      finger = p;
      if (extra < 1000) { left += 400; extra += 400; }
      const c = middle();
      const eye = eyes.find(e => kit.near(p, { x: c.x + e.side * EYE, y: c.y }, 130));
      if (eye) { eye.shut = 350; kit.sfx('squeak', { pitch: 0.8 + squeaks++ * 0.12 }); return; }
      dent = { x: p.x - c.x, y: p.y - c.y, t: 0 };
      kit.sfx('boing', { pitch: kit.rand(0.8, 1.2) });
    },
    enough: () => new Promise(done => { const end = kit.frame(() => { if (left > 0) return; end(); done(); }); }),
    async shrink(to) {
      stop();
      await big.to({ x: to.x, y: to.y, scale: 0.11 }, 420, 'inOut');
      big.remove();
    },
  };
}

// Rings of round tufts, each lying over the one outside it, like the petals of a dahlia.
function fluffArt({ art, color, mix }) {
  const rings = [[1250, 32], [1075, 29], [910, 26], [755, 23], [610, 20], [475, 17], [350, 14]];
  const fur = rings.map(([r, tufts], i) => {
    const turn = (i % 2 ? 180 / tufts : 0) + i * 5;
    const shade = mix(color.sand.base, color.sand.light, 0.35);
    return `<g transform="rotate(${turn})"><path d="${fluffOutline(r, tufts, 0.075)}" fill="${shade}"/><path d="${fluffOutline(r - 15, tufts, 0.075)}" fill="${mix(color.sand.light, '#FFFFFF', 0.12 + i * 0.05)}"/>
      ${hairs(r * 0.94, tufts, mix(color.sand.base, color.sand.light, 0.5))}</g>`;
  });
  const eye = side => `<g transform="translate(${side * EYE} 0)">
    <g class="f-open"><circle r="96" cx="3" cy="6" fill="${mix(color.sand.base, color.sand.light, 0.2)}"/><circle r="80" fill="#fff"/><g class="f-pupil"><circle r="46" fill="${color.ink.base}"/><circle cx="-15" cy="-17" r="16" fill="#fff"/><circle cx="16" cy="17" r="7" fill="#fff" opacity=".8"/></g></g>
    <g class="f-shut" display="none" fill="none" stroke="${color.ink.base}" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"><path d="${side < 0 ? 'M-46-40L42 0L-46 40' : 'M46-40L-42 0L46 40'}"/></g></g>`;
  return `<g pointer-events="none">${fur.join('')}
    <g class="f-dent" transform="scale(0)"><path d="${fluffOutline(112, 11, 0.12)}" fill="${mix(color.sand.base, color.sand.light, 0.35)}"/><path d="${fluffOutline(82, 9, 0.16)}" transform="translate(3 7)" fill="${color.sand.base}"/></g>
    ${art.cheeks(0, 112, 470, 50)}${eye(-1)}${eye(1)}</g>`;
}

// Two short strokes in every tuft.
function hairs(r, tufts, stroke) {
  const d = Array.from({ length: tufts }, (_, i) => {
    const a = ((i + 0.5) / tufts) * Math.PI * 2 - Math.PI / 2;
    const at = (turn, q) => `${(Math.cos(a + turn) * r * q).toFixed(0)} ${(Math.sin(a + turn) * r * q).toFixed(0)}`;
    const w = 0.35 / tufts, long = 46 / r;
    return `M${at(-w, 1 - long * 1.5)}L${at(-w * 1.5, 1 - long * 0.5)}M${at(w, 1 - long * 1.8)}L${at(w * 1.5, 1 - long * 0.6)}`;
  }).join('');
  return `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="11" stroke-linecap="round"/>`;
}
