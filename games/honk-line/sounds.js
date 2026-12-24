// Every noise in the game goes through here, so that nothing can talk over Maureen.
//
// While `quiet` is on, sounds caused by touches shrink to one soft pop, incidental sounds stop,
// and only what is marked `solo` keeps its full voice.

const SEMITONE = 2 ** (1 / 12);

export function createSounds(kit, now) {
  let quiet = false;
  let popAt = -1000;
  let flapAt = -1000;
  let wind = null;

  // values: [[seconds from now, value], ...]
  const glide = (param, t, values) => values.forEach(([at, v], i) =>
    (i ? param.exponentialRampToValueAtTime(Math.max(v, 0.0001), t + at) : param.setValueAtTime(Math.max(v, 0.0001), t + at)));

  function voice({ type = 'sawtooth', pitch, vol, dur, attack = 0.015, release = 0.06, filter, delay = 0, vibrato, chop }) {
    kit.synth(({ ctx, out, t: t0 }) => {
      const t = t0 + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      glide(osc.frequency, t, pitch);
      glide(gain.gain, t, [[0, 0.0001], [attack, vol], [Math.max(attack + 0.01, dur - release), vol * 0.85], [dur, 0.0001]]);
      let node = osc;
      if (filter) {
        const f = ctx.createBiquadFilter();
        f.type = filter.type;
        f.Q.value = filter.q || 1;
        f.frequency.value = filter.at;
        node = osc.connect(f);
      }
      const wobble = (rate, depth, target, shape = 'sine') => {
        const lfo = ctx.createOscillator();
        const amount = ctx.createGain();
        lfo.type = shape;
        lfo.frequency.value = rate;
        amount.gain.value = depth;
        lfo.connect(amount).connect(target);
        lfo.start(t);
        lfo.stop(t + dur);
      };
      if (vibrato) wobble(vibrato, pitch[0][1] * 0.04, osc.frequency);
      if (chop) {
        const gate = ctx.createGain();
        gate.gain.value = 0.55;
        wobble(chop, 0.45, gate.gain, 'square');
        node = node.connect(gate);
      }
      node.connect(gain).connect(out);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    });
  }

  function hiss(vol, dur, at, delay = 0) {
    kit.synth(({ ctx, out, t: t0, noise }) => {
      const t = t0 + delay;
      const src = noise();
      const f = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      f.type = 'bandpass';
      f.frequency.value = at;
      glide(gain.gain, t, [[0, 0.0001], [dur * 0.2, vol], [dur, 0.0001]]);
      src.connect(f).connect(gain).connect(out);
      src.start(t);
      src.stop(t + dur + 0.02);
    });
  }

  function honk(f, dur, cut, { vol = 1, delay = 0 } = {}) {
    const bend = k => [[0, 0.9 * f * k], [dur * 0.25, 1.15 * f * k], [dur, 0.8 * f * k]];
    const filter = { type: 'bandpass', at: cut, q: 2 };
    voice({ pitch: bend(1), vol: 0.42 * vol, dur, filter, delay });
    voice({ pitch: bend(1.5), vol: 0.17 * vol, dur, filter, delay });
  }

  // m = 0 is a pure moo; the higher, the more it ends in a honk.
  function moo(k = 1, m = 0, vol = 1) {
    const dur = 0.95 - 0.4 * m;
    voice({
      pitch: [[0, 120 * k], [dur * 0.4, 160 * k], [dur, 105 * k]], vol: 0.42 * vol, dur, attack: 0.12, release: 0.16,
      filter: { type: 'lowpass', at: 600 * Math.sqrt(k) },
    });
    voice({ type: 'triangle', pitch: [[0, 120 * k], [dur * 0.4, 160 * k], [dur, 105 * k]], vol: 0.3 * vol, dur, attack: 0.12, release: 0.16 });
    if (m >= 0.5) honk(230 + 60 * m, m * 0.29, 900, { vol: 0.9 * vol, delay: dur - 0.06 });
    return (dur + (m >= 0.5 ? m * 0.29 : 0)) * 1000;
  }

  const raspberry = (dur, vol = 1) => {
    voice({ pitch: [[0, 95], [dur, 70]], vol: 0.5 * vol, dur, filter: { type: 'lowpass', at: 900 }, chop: 26 });
    hiss(0.05 * vol, dur, 500);
  };

  // Everybody's own honk, by name.
  const own = {
    gerda: () => honk(330, 0.22, 1100),
    tall: () => honk(290, 0.24, 950),
    round: () => honk(350, 0.2, 1100),
    tiny: () => honk(470, 0.16, 1400),
    umbrella: () => { hiss(0.35, 0.07, 700); honk(190, 0.2, 600, { delay: 0.05, vol: 1.2 }); },
    towel: () => { [0, 0.05, 0.1].forEach(d => hiss(0.3, 0.03, 1100, d)); honk(240, 0.15, 700, { delay: 0.12, vol: 1.1 }); },
    book: () => [0, 0.13].forEach(d => { hiss(0.3, 0.025, 1900, d); honk(400, 0.09, 1200, { delay: d + 0.02 }); }),
    sock: () => honk(640, 0.16, 1700),
    pants: () => raspberry(0.45),
    kite: () => voice({ type: 'sine', pitch: [[0, 900], [0.13, 1350], [0.3, 1100]], vol: 0.26, dur: 0.3, vibrato: 12 }),
    fish: () => { voice({ type: 'sine', pitch: [[0, 170], [0.12, 420], [0.35, 150]], vol: 0.5, dur: 0.35 }); kit.sfx('bubble', { vol: 0.7 }); },
    maureen: () => moo(1, 0.7, 0.8),
  };

  return {
    get quiet() { return quiet; },
    set quiet(on) { quiet = on; },

    // Answers a touch. Always audible, but only just while quiet.
    touch(play) {
      if (!quiet) return play();
      if (now() - popAt < 120) return undefined;
      popAt = now();
      return kit.sfx('pop', { vol: 0.15 });
    },
    // Something happened that nobody touched.
    event(play) { if (!quiet) play(); },
    solo: play => play(),

    honkOf: name => own[name](),
    moo,
    raspberry,
    bigHonk() {
      [1.8, 0.6, 0.3].forEach((vol, i) => {
        honk(250, 0.6, 1000, { vol, delay: i * 0.18 });
        honk(125, 0.6, 500, { vol: vol * 0.7, delay: i * 0.18 });
      });
      kit.sfx('thud');
    },
    pant: () => { hiss(0.2, 0.13, 1500); hiss(0.13, 0.16, 800, 0.16); },
    breath: step => kit.sfx('squeak', { pitch: 0.8 * SEMITONE ** (2 * step), vol: 0.9 }),
    jingle: (vol = 0.15) => {
      kit.note('E7', { vol: quiet ? Math.min(vol, 0.05) : vol, ms: 90 });
      kit.note('G7', { vol: quiet ? Math.min(vol, 0.05) : vol, ms: 120, delay: 70 });
    },
    // A full line would be a din, so only one flap in a while is heard.
    flap(vol = 0.12) {
      if (quiet || now() - flapAt < 120) return;
      flapAt = now();
      kit.sfx('rustle', { vol });
    },
    // Renewed at every touch: a steady sound begun before the browser allows audio stays silent for good.
    startWind() {
      wind?.stop();
      wind = kit.steady({ type: 'wind', pitch: 300, vol: 0 });
    },
    // The air rushing past Gerda. fast: 0 to 1.
    rush(fast) {
      wind?.set({ pitch: 300 + 600 * fast, vol: (quiet ? 0.05 : 0.15) * fast });
    },
  };
}
