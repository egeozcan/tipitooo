// Noises this game builds itself, and the notes of the hay bales.

const BALE_NOTES = ['C4', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5'];
export const SNOW_NOTES = ['C5', 'D5', 'E5', 'G5', 'A5'];

export function createSounds(kit) {
  // A breath of filtered noise that glides from one colour to another.
  function breath({ from, to, ms, vol, type = 'bandpass', q = 1, attack = 0.01 }) {
    kit.synth(({ ctx, out, t, noise }) => {
      const src = noise(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
      const end = t + ms / 1000;
      filter.type = type;
      filter.Q.value = q;
      filter.frequency.setValueAtTime(from, t);
      filter.frequency.exponentialRampToValueAtTime(to, end);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(vol, t + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);
      src.connect(filter).connect(gain).connect(out);
      src.start(t);
      src.stop(end + 0.03);
    });
  }

  function glide({ from, to, ms, vol, type = 'sine' }) {
    kit.synth(({ ctx, out, t }) => {
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      const end = t + ms / 1000;
      osc.type = type;
      osc.frequency.setValueAtTime(from, t);
      osc.frequency.exponentialRampToValueAtTime(to, end);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, end + 0.04);
      osc.connect(gain).connect(out);
      osc.start(t);
      osc.stop(end + 0.06);
    });
  }

  return {
    bale: (i, vol = 0.6) => kit.note(BALE_NOTES[Math.min(i, BALE_NOTES.length - 1)], { type: 'marimba', ms: 350, vol }),

    // j: the how-manieth pop of this ride. Higher counts sound higher.
    pop(j, big = false) {
      kit.sfx('pop', { pitch: (1 + 0.06 * j) * kit.rand(0.96, 1.05) });
      breath({ from: big ? 2200 : 1800, to: big ? 500 : 700, ms: big ? 180 : 60, vol: 0.5 });
      if (big) glide({ from: 120, to: 45, ms: 260, vol: 0.7 });
    },
    inhale: ms => breath({ from: 500, to: 1400, ms, vol: 0.12, attack: ms / 2000 }),
    pff: step => breath({ from: 1400 * 1.1 ** step, to: 500 * 1.1 ** step, ms: 90, vol: 0.3 }),
    whistle: ms => glide({ from: 1400, to: 300, ms, vol: 0.2 }),
    wheee: () => glide({ from: 700, to: 1500, ms: 420, vol: 0.1, type: 'triangle' }),
    peep: (pitch = 1, vol = 0.8) => kit.sfx('squeak', { pitch: 1.6 * pitch * kit.rand(0.95, 1.06), vol }),
    moo: () => {
      glide({ from: 150, to: 118, ms: 520, vol: 0.22, type: 'sawtooth' });
      glide({ from: 300, to: 236, ms: 480, vol: 0.07, type: 'triangle' });
    },
    quack: () => kit.sfx('squeak', { pitch: 0.6 }),
    fanfareStart: () => kit.note('G4', { type: 'brass', ms: 90, vol: 0.55 }),
    fanfareEnd: (delay = 0) => kit.note('C5', { type: 'brass', ms: 350, vol: 0.6, delay }),
    grandFanfare: () => [['G4', 0, 110], ['G4', 170, 110], ['C5', 340, 200], ['E5', 580, 200], ['G5', 820, 700]]
      .forEach(([pitch, delay, ms]) => kit.note(pitch, { type: 'brass', delay, ms, vol: 0.55 })),
    choir: () => ['C4', 'E4', 'G4', 'C5'].forEach(pitch => kit.note(pitch, { type: 'choir', ms: 1500, vol: 0.6 })),

    // The tummy drum. Call the returned object's grow() with 0 to 1, and stop() at the pop.
    rumble() {
      const drum = kit.steady({ type: 'sine', pitch: 55, vol: 0.01 });
      const growl = kit.steady({ type: 'wind', pitch: 200, vol: 0.01 });
      return {
        grow(k, t) {
          const tremble = 0.6 + 0.4 * Math.sin(t * 0.0565);
          drum.set({ pitch: 55 + 20 * k, vol: 0.4 * tremble });
          growl.set({ pitch: 200 + 60 * k, vol: 0.12 * tremble });
        },
        stop() { drum.stop(); growl.stop(); },
      };
    },
  };
}
