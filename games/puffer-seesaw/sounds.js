// The noises of a pufferfish. The bigger he is, the deeper they get.
const TINY = 44;

export function createSounds(kit) {
  const glide = ({ ctx, out, t }, { type = 'sine', from, to, ms, vol, delay = 0, attack = 0.006 }) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const at = t + delay / 1000;
    const end = at + ms / 1000;
    o.type = type;
    o.frequency.setValueAtTime(from, at);
    o.frequency.exponentialRampToValueAtTime(to, end);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + attack);
    g.gain.setValueAtTime(vol, Math.max(at + attack, end - 0.03));
    g.gain.exponentialRampToValueAtTime(0.0001, end + 0.05);
    o.connect(g).connect(out);
    o.start(at);
    o.stop(end + 0.08);
    return { o, g };
  };

  const sounds = {
    // Swallowing one bubble.
    glug(S) {
      const f = 560 * (TINY / S) ** 0.55 * kit.rand(0.95, 1.06);
      kit.synth(s => {
        glide(s, { from: f, to: f * 0.55, ms: 90, vol: 0.3 });
        glide(s, { from: f * 2, to: f * 1.3, ms: 30, vol: 0.1, delay: 92 });
      });
    },
    // Letting go says how big he is: pip, boop, BOOOM.
    pip(S, vol = 1) {
      const f = 900 * (TINY / S) ** 1.1;
      kit.synth(s => glide(s, { from: f, to: f * 0.8, ms: 60 + S, vol: vol * Math.min(0.55, 0.25 + S / 900) }));
      if (S >= 200) kit.sfx('drum', { pitch: 0.5, vol });
    },
    pff: () => kit.synth(({ ctx, out, t, noise }) => {
      const n = noise();
      const f = ctx.createBiquadFilter();
      const g = ctx.createGain();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(2400, t);
      f.frequency.exponentialRampToValueAtTime(700, t + 0.25);
      g.gain.setValueAtTime(0.25, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      n.connect(f).connect(g).connect(out);
      n.start(t);
      n.stop(t + 0.3);
    }),
    // Skin rubbing on glass.
    skreek(vol = 1) {
      const p = kit.rand(0.85, 1.15);
      kit.synth(s => {
        const { o, g } = glide(s, { from: 1500 * p, to: 950 * p, ms: 130, vol: 0.07 * vol });
        const chop = s.ctx.createOscillator();
        const depth = s.ctx.createGain();
        chop.type = 'square';
        chop.frequency.value = 30;
        depth.gain.value = 0.035 * vol;
        chop.connect(depth).connect(g.gain);
        chop.start(s.t);
        chop.stop(s.t + 0.13);
        o.detune.value = kit.rand(-40, 40);
      });
    },
    creak(vol = 1) {
      const p = kit.rand(0.85, 1.2);
      kit.synth(({ ctx, out, t }) => {
        const o = ctx.createOscillator();
        const low = ctx.createBiquadFilter();
        const g = ctx.createGain();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(95 * p, t);
        o.frequency.linearRampToValueAtTime(70 * p, t + 0.12);
        low.type = 'lowpass';
        low.frequency.value = 400;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.1 * vol, t + 0.02);
        g.gain.linearRampToValueAtTime(0.0001, t + 0.14);
        o.connect(low).connect(g).connect(out);
        o.start(t);
        o.stop(t + 0.16);
      });
    },
    // "The same": the pearl settles, and the friend's own note with it.
    ting(note) {
      kit.note('C6', { type: 'bell', vol: 0.5, ms: 500 });
      if (note) kit.note(note, { type: 'flute', vol: 0.45, ms: 500 });
    },
    bomp: S => kit.sfx('drum', { pitch: Math.max(0.35, Math.min(1.6, 100 / S)), vol: 0.9 }),
    thud: (S, vol) => kit.sfx('thud', { pitch: Math.max(0.4, Math.min(1.7, 100 / S)), vol }),
    // Breathing out: a tone that sinks while the bubble grows. `set(k)` from 0 to 1.
    blowing(S) {
      const tone = kit.steady({ type: 'sine', pitch: 700, vol: 0.22 });
      const low = 60 + 6000 / S;
      let time = 0;
      return {
        set(k, dt) {
          time += dt;
          tone.set({ pitch: 700 * (low / 700) ** k * (1 + 0.04 * Math.sin((time / 1000) * 7 * Math.PI * 2)), vol: 0.2 + 0.1 * k });
        },
        stop() { tone.stop(); },
      };
    },
    // The rubber skin getting tight. In tune and quite still exactly when both are the same.
    squeak() {
      const tone = kit.steady({ type: 'triangle', pitch: 260, vol: 0 });
      let time = 0;
      let gapIn = 200;
      let gap = 0;
      return {
        // q: tightness; clean: no flutter at all
        set(dt, { pitch, vol, clean }) {
          time += dt;
          if (clean) {
            tone.set({ pitch, vol });
            return;
          }
          gapIn -= dt;
          gap -= dt;
          if (gapIn < 0) {
            gap = 40;
            gapIn = kit.rand(90, 320);
          }
          tone.set({ pitch: pitch * (1 + 0.06 * Math.sin((time / 1000) * 15 * Math.PI * 2)), vol: gap > 0 ? 0 : vol });
        },
        stop() { tone.stop(); },
      };
    },
  };
  return sounds;
}
