// The voices of guinea pigs, ducklings and buttons. Everything goes through kit.synth.
export function createSounds(kit) {
  const { synth, sfx, note } = kit;

  // One gliding voice: pitches are [Hz at each step], evenly spread over ms.
  function glide({ type = 'triangle', pitches, ms, vol = 0.25, delay = 0, vibrato = 0, rate = 25, filter, attack = 0.012 }) {
    synth(({ ctx, out, t }) => {
      const at = t + delay / 1000, dur = ms / 1000;
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(pitches[0], at);
      pitches.slice(1).forEach((p, i) => osc.frequency.linearRampToValueAtTime(p, at + (dur * (i + 1)) / (pitches.length - 1)));
      if (vibrato) {
        const lfo = ctx.createOscillator(), depth = ctx.createGain();
        lfo.frequency.value = rate;
        depth.gain.value = vibrato;
        lfo.connect(depth).connect(osc.frequency);
        lfo.start(at);
        lfo.stop(at + dur + 0.1);
      }
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.linearRampToValueAtTime(vol, at + attack);
      gain.gain.setValueAtTime(vol, at + dur * 0.6);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + dur + 0.05);
      let last = osc;
      if (filter) {
        const f = ctx.createBiquadFilter();
        [f.type, f.frequency.value, f.Q.value] = filter;
        last = osc.connect(f);
      }
      last.connect(gain).connect(out);
      osc.start(at);
      osc.stop(at + dur + 0.1);
    });
  }

  function hush(delay, from, vol = 0.12, ms = 55) {
    synth(({ ctx, out, t, noise }) => {
      const at = t + delay / 1000, src = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      f.type = 'bandpass';
      f.frequency.value = from;
      f.Q.value = 1.6;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(vol, at + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, at + ms / 1000);
      src.connect(f).connect(g).connect(out);
      src.start(at);
      src.stop(at + ms / 1000 + 0.05);
    });
  }

  // A struck thing: partials that ring out.
  function strike({ partials, ms, vol, tremolo = 0, bend = 1 }) {
    synth(({ ctx, out, t }) => partials.forEach((hz, i) => {
      const osc = ctx.createOscillator(), g = ctx.createGain();
      osc.frequency.setValueAtTime(hz, t);
      osc.frequency.exponentialRampToValueAtTime(hz * bend, t + ms / 1000);
      g.gain.setValueAtTime(vol / (i + 1), t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
      if (tremolo) {
        const lfo = ctx.createOscillator(), depth = ctx.createGain();
        lfo.frequency.value = tremolo;
        depth.gain.value = (vol / (i + 1)) * 0.3;
        lfo.connect(depth).connect(g.gain);
        lfo.start(t);
        lfo.stop(t + ms / 1000);
      }
      osc.connect(g).connect(out);
      osc.start(t);
      osc.stop(t + ms / 1000 + 0.05);
    }));
  }

  const wheek = (pitch = 1, { delay = 0, vol = 0.22, long = 1 } = {}) =>
    glide({ pitches: [900, 2100, 1700].map(p => p * pitch * kit.rand(0.95, 1.05)), ms: 220 * long, vibrato: 60 * pitch, vol, delay });

  const LITTLE = {
    duckling: up => glide({ type: 'sawtooth', pitches: [330, 260].map(p => p * up), ms: 150, vol: 0.4, filter: ['bandpass', 1100 * Math.sqrt(up), 2] }),
    kitten: up => glide({ pitches: [700, 1000, 640].map(p => p * Math.sqrt(up)), ms: 300, vol: 0.24 }),
    piglet: up => [0, 130].forEach(delay => { glide({ type: 'sawtooth', pitches: [180, 210].map(p => p * up), ms: 90, vol: 0.2, vibrato: 40, rate: 30, delay }); hush(delay, 700 * up, 0.2, 90); }),
    owlet: up => [[0, 120], [190, 300]].forEach(([delay, ms]) => glide({ type: 'sine', pitches: [520, 500].map(p => p * Math.sqrt(up)), ms, vol: 0.28, delay, attack: 0.04 })),
  };

  return {
    wheek,
    whisper: () => [0, 80, 150, 240, 310].forEach(d => hush(d, kit.rand(3000, 5000))),
    giggle: (pitch = 1) => sfx('giggle', { pitch: pitch * kit.rand(0.95, 1.1), vol: 0.8 }),
    wheeks: () => [0.7, 1, 1.4, 1, 1.4].forEach((p, i) => wheek(p, { delay: i * 110, vol: 0.1 })),
    mmHmm: () => { glide({ pitches: [130, 120], ms: 180, vol: 0.5, filter: ['lowpass', 600, 1] }); glide({ pitches: [165, 150], ms: 200, vol: 0.5, delay: 230, filter: ['lowpass', 600, 1] }); },
    mmf: () => glide({ pitches: [300, 240], ms: 110, vol: 0.3, filter: ['lowpass', 700, 1] }),
    clack: n => { sfx('click', { vol: 1.2 }); note(n, { type: 'marimba', ms: 260, vol: 0.6 }); },
    ping: (step = 0) => strike({ partials: [2100, 5700].map(p => p * 1.26 ** (step - 1)), ms: 500, vol: 0.2, bend: 0.985 }),
    dong: () => strike({ partials: [196, 415, 780], ms: 1400, vol: 0.4, tremolo: 7 }),
    little: (kind, up = 1) => LITTLE[kind](up),
    flourish: () => ['C5', 'E5', 'G5'].forEach((n, i) => note(n, { type: 'marimba', delay: i * 90, vol: 0.4 })),
    goodMorning: () => ['C4', 'E4', 'G4', 'C5'].forEach(n => note(n, { type: 'choir', ms: 900, vol: 0.8 })),
    crow: () => glide({ type: 'sawtooth', pitches: [600, 900, 750, 1100, 1080, 700], ms: 1300, vol: 0.32, vibrato: 22, rate: 14, filter: ['bandpass', 1500, 1] }),
  };
}
