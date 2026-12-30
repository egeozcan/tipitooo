// The squeak of the wet sand, the shiver of a statue, and the other small sounds.
import { clamp } from './geometry.js';

export function makeNoises(w) {
  const { kit } = w;
  let squeak = null, wind = null, ice = null, speed = 0, pitch = 400, blub = 0;
  return {
    pip(p = 1) {
      kit.note(1560 * p, { type: 'flute', ms: 60, vol: 0.4 });
      kit.sfx('squeak', { pitch: 1.35 * p, vol: 0.6 });
    },
    // A finger is on the glass: everybody holds their breath.
    freeze(on) {
      ice?.stop();
      ice = on ? kit.steady({ type: 'triangle', pitch: 'G5', vol: 0.05 }) : null;
    },
    groove(p) {
      kit.sfx('tap', { pitch: 0.55, vol: 0.9 });
      squeak?.stop();
      wind?.stop();
      squeak = kit.steady({ type: 'sine', pitch: 400, vol: 0 });
      wind = kit.steady({ type: 'wind', pitch: 900, vol: 0 });
      speed = 0;
      blub = 0;
      pitch = height(p);
    },
    drag(p, d) { speed += d; pitch = height(p); },
    lift() {
      squeak?.stop();
      wind?.stop();
      squeak = wind = null;
      kit.sfx('bubble', { pitch: 0.6, vol: 0.6 });
    },
    // Beak at work.
    tik(ms) { for (let t = 0; t < ms; t += 125) kit.after(t, () => { if (!w.drawing) kit.sfx('click', { pitch: 1.15, vol: 0.5 }); }); },
    plop() {
      kit.sfx('pop', { pitch: 0.8 });
      kit.synth(({ ctx, out, t }) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.setValueAtTime(140, t);
        o.frequency.exponentialRampToValueAtTime(420, t + 0.09);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.6, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
        o.connect(g).connect(out);
        o.start(t);
        o.stop(t + 0.2);
      });
    },
    tick(dt) {
      if (squeak) {
        const v = clamp(speed / dt / 2.2, 0, 1); // units per ms
        squeak.set({ pitch, vol: 0.13 * v });
        wind.set({ pitch: 700 + pitch, vol: 0.2 * v });
        speed *= Math.exp(-dt / 50);
        const s = w.stroke;
        if (s?.ball && s.rest > blub + 420 && s.rest < 1500) { blub = s.rest; kit.sfx('bubble', { pitch: 0.45 + s.rest / 3500, vol: 0.5 }); }
      }
      ice?.set({ pitch: 784 + Math.sin(kit.now() / 26.5) * 26 });
    },
  };
  function height(p) {
    const top = w.L().sand;
    return 700 - 400 * clamp((p.y - top) / (kit.stage.h - top), 0, 1);
  }
}
