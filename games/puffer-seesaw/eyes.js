// Eyes that look around, blink, widen, beam and squeeze shut. Drawn with a radius of 10 and scaled into place.
import { clamp, ease } from './spring.js';
import { dot, line, part, path } from './paint.js';

const INK = '#2B2350';

function eye(side, { skin, lid }) {
  const ball = dot(0, 0, 10, '#fff') +
    part('pupil', dot(0, 0, 7.4, INK) + dot(-2.3, -2.7, 2.7, '#fff') + dot(2.6, 2.6, 1.2, '#fff', 'opacity=".8"')) +
    (lid ? part('lid', path('M-11.4-1C-11-15 11-15 11.4-1Q0-4.4-11.4-1Z', skin)) : '');
  return `<g class="eye" data-side="${side}">
    <g class="ball">${ball}</g>
    <g class="beam" display="none">${line('M-9 3.6Q0-11 9 3.6', INK, 4.4)}</g>
    <g class="squeeze" display="none">${line(side < 0 ? 'M-7-6L6 0L-7 6' : 'M7-6L-6 0L7 6', INK, 4.2)}</g>
    <g class="shut" display="none">${line('M-9-1Q0 8.6 9-1', INK, 4.2)}</g>
  </g>`;
}

// x, y: the middle between the eyes. With `placed: false` the owner positions each eye with rig.place().
export const eyesArt = ({ x = 0, y = 0, gap = 40, r = 10, skin, lid = false } = {}) =>
  `<g class="eyes" transform="translate(${x} ${y})">${[-1, 1].map(side =>
    `<g transform="translate(${(side * gap) / 2} 0) scale(${r / 10})">${eye(side, { skin, lid })}</g>`).join('')}</g>`;

const FACES = { open: 'ball', wide: 'ball', beam: 'beam', squeeze: 'squeeze', shut: 'shut' };

export function eyesRig(kit, root) {
  const eyes = [...root.querySelectorAll('.eye')].map(el => ({
    el,
    holder: el.parentNode,
    pupil: el.querySelector('.pupil'),
    lid: el.querySelector('.lid'),
    faces: Object.fromEntries(['ball', 'beam', 'squeeze', 'shut'].map(k => [k, el.querySelector(`.${k}`)])),
  }));
  let shown = 'ball';
  let blinkIn = kit.rand(600, 4000);
  let blinkFor = 0;
  let open = 1;
  const rig = {
    mode: 'open',
    look: { x: 0, y: 0 },
    seen: { x: 0, y: 0 },
    blink() { blinkFor = 150; },
    place(side, x, y, r) { eyes[side < 0 ? 0 : 1].holder.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(r / 10).toFixed(3)})`); },
    step(dt) {
      const face = FACES[rig.mode];
      if (face !== shown) {
        for (const e of eyes) {
          e.faces[shown].setAttribute('display', 'none');
          e.faces[face].removeAttribute('display');
        }
        shown = face;
      }
      if (face !== 'ball') return;
      if ((blinkIn -= dt) < 0) {
        rig.blink();
        blinkIn = kit.rand(1800, 5200);
      }
      blinkFor = Math.max(0, blinkFor - dt);
      const wide = rig.mode === 'wide';
      open = ease(open, blinkFor > 40 ? 0.08 : wide ? 1.14 : 1, dt, blinkFor ? 22 : 50);
      rig.seen.x = ease(rig.seen.x, clamp(rig.look.x, -1, 1), dt, 70);
      rig.seen.y = ease(rig.seen.y, clamp(rig.look.y, -1, 1), dt, 70);
      for (const e of eyes) {
        e.faces.ball.setAttribute('transform', `scale(${(wide ? 1.1 : 1).toFixed(3)} ${open.toFixed(3)})`);
        e.pupil.setAttribute('transform', `translate(${(rig.seen.x * 3).toFixed(2)} ${(rig.seen.y * 3).toFixed(2)}) scale(${wide ? 0.82 : 1})`);
        e.lid?.setAttribute('transform', wide ? 'translate(0 -7)' : '');
      }
    },
  };
  return rig;
}
