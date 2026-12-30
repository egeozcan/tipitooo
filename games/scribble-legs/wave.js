// The wave that comes to try out the big bird's legs: always the same, always as high.
import { layout } from './layout.js';
import { r1 } from './geometry.js';
import { line } from './noodle.js';

export const TIME = 2300;
export const PASS = 0.5; // the moment it is under small Oskar's feet
// Oskar's dangling feet and the crest, both above the ground, for legs of a length: dry from 130 on.
const DRY = 129.5;
const hang = kit => { const { up } = layout(kit).seat; return up - 92 * 1.25; };
export const toes = (kit, legs) => legs + hang(kit);
export const crest = kit => DRY + hang(kit);
export const isWet = (kit, legs) => toes(kit, legs) < crest(kit);

export function makeWave(w, big) {
  const { kit } = w, C = kit.color;
  w.slots.actors.insertAdjacentHTML('beforeend', `<g display="none"><path fill="${kit.mix(C.lagoon.light, C.lagoon.base, 0.3)}" opacity=".78"/>${line('', '#ffffff', 16)}${line('', '#ffffff', 7, ' opacity=".6"')}</g>`);
  const el = w.slots.actors.lastElementChild, [sheet, rim, gleam] = el.children;
  let run = null, sound = null;
  const wave = {
    el, key: 'wave', x: 0, big: true,
    get z() { return big.y + 1; },
    get running() { return !!run; },
    get testing() { return !!run?.testing; },
    // There are new legs to try out: this one tries them, or hurries off if it has gone by, and no longer stops for a finger.
    test() { if (run) { run.testing = true; if (run.passed) run.hurry = 2.2; } },
    // onPass: it is under his feet. Resolves when it is gone.
    roll({ testing = false, onPass }) {
      return new Promise(done => {
        run = { t: 0, testing, onPass, done };
        sound = kit.steady({ type: 'wind', pitch: 500, vol: 0.02 });
        el.setAttribute('display', 'inline');
        wave.tick(0);
      });
    },
    tick(dt) {
      if (!run || (w.drawing && !run.testing)) { sound?.set({ vol: run && w.drawing ? 0 : 0.02 }); return; }
      run.t += dt * (run.hurry || (run.testing ? 1.3 : 1));
      const k = Math.min(1, run.t / TIME), L = layout(kit), { view } = kit.stage;
      // Fast, slow in the middle, fast.
      const q = (k - 0.5) * 2, mid = big.x - L.seat.back + 110, far = view.x + view.w + 460, away = view.x - 460;
      const s = q * Math.abs(q) * 0.72 + q * 0.28;
      wave.x = s < 0 ? mid + (mid - far) * s : mid + (away - mid) * s;
      sound?.set({ pitch: 420 + 500 * (1 - Math.abs(q)), vol: 0.05 + 0.3 * (1 - Math.abs(q)) });
      const x = wave.x, g = big.y + 12, T = big.y - crest(kit) + 8, m = (g + T) / 2;
      const d = `M${r1(x + 420)} ${g}C${r1(x + 330)} ${g - 4} ${r1(x + 300)} ${r1(T + 30)} ${r1(x + 200)} ${r1(T + 6)}Q${r1(x + 130)} ${r1(T - 12)} ${r1(x + 60)} ${r1(T + 4)}T${r1(x - 80)} ${r1(T)}C${r1(x - 190)} ${r1(T - 6)} ${r1(x - 276)} ${r1(T + 10)} ${r1(x - 282)} ${r1(T + 62)}`;
      sheet.setAttribute('d', `${d}C${r1(x - 262)} ${r1(T + 36)} ${r1(x - 222)} ${r1(T + 44)} ${r1(x - 226)} ${r1(T + 74)}C${r1(x - 230)} ${g - 14} ${r1(x - 300)} ${g} ${r1(x - 330)} ${g}Q${r1(x)} ${g + 34} ${r1(x + 420)} ${g}Z`);
      rim.setAttribute('d', d);
      gleam.setAttribute('d', `M${r1(x - 130)} ${r1(m)}q50-18 100 0t100 0t100 0`);
      if (k >= PASS && !run.passed) { run.passed = true; run.onPass?.(); }
      if (k < 1) return;
      const { done } = run;
      run = null;
      sound?.stop();
      sound = null;
      el.setAttribute('display', 'none');
      done();
    },
    remove() { run = null; sound?.stop(); w.things.delete(wave); el.remove(); },
  };
  w.things.add(wave);
  return wave;
}
