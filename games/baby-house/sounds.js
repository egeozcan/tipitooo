// The baby's voice and a few noises the kit does not have.

export function createSounds(g) {
  const { kit } = g;
  const s = {};

  // A mouth without words: a buzzing tone gliding through `notes` [[Hz, ms], …], coloured by two filters.
  s.voice = (notes, f1, f2, vol = 0.2, pitch = 1) => kit.synth(({ ctx, out, t }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    let at = t;
    osc.frequency.setValueAtTime(notes[0][0] * pitch, t);
    for (const [hz, ms] of notes) {
      osc.frequency.linearRampToValueAtTime(hz * pitch, at + ms / 1000);
      at += ms / 1000;
    }
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.02);
    gain.gain.setValueAtTime(vol, Math.max(t + 0.02, at - 0.06));
    gain.gain.linearRampToValueAtTime(0.0001, at + 0.05);
    for (const [f, amount] of [[f1, 3.2], [f2, 1.8]]) {
      const band = ctx.createBiquadFilter();
      const level = ctx.createGain();
      band.type = 'bandpass';
      band.Q.value = 6;
      band.frequency.value = f * Math.sqrt(pitch);
      level.gain.value = amount;
      osc.connect(band).connect(level).connect(gain);
    }
    gain.connect(out);
    osc.start(t);
    osc.stop(at + 0.1);
  });

  let lastWah = -9999;
  s.wah = () => {
    if (g.now - lastWah < 1600 || !g.talk.quiet()) return;
    lastWah = g.now;
    s.voice([[400, 40], [520, 200], [380, 260]], 800, 1200, 0.13);
  };
  s.uh = ({ pitch = 1, sad = false } = {}) => s.voice([[470 - (sad ? 30 : 0), 130]], 550, 1000, sad ? 0.1 : 0.2, pitch);
  s.oh = ({ pitch = 1, sad = false } = {}) => s.voice([[350 - (sad ? 30 : 0), 40], [330 - (sad ? 30 : 0), 220]], 550, 1000, sad ? 0.1 : 0.22, pitch);
  s.hup = () => s.voice([[480, 20], [980, 140]], 700, 1300, g.talk.quiet() ? 0.22 : 0.08);
  s.yawn = () => s.voice([[300, 60], [520, 420], [170, 420]], 600, 900, 0.14);
  s.sigh = () => s.voice([[380, 60], [200, 640]], 450, 800, 0.11);
  s.aaah = () => s.voice([[420, 60], [330, 540]], 750, 1150, 0.18);
  s.sniff = () => s.voice([[330, 60], [430, 90]], 900, 1700, 0.1);
  s.ooh = side => s.voice([[220, 60], [262, 340]], 350, 700, 0.12, side < 0 ? 0.88 : 1.1);

  s.creak = () => kit.synth(({ ctx, out, t }) => {
    for (let i = 0; i < 14; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const at = t + i * 0.036;
      osc.type = 'square';
      osc.frequency.value = 90 + i * 3.6;
      gain.gain.setValueAtTime(0.06, at);
      gain.gain.linearRampToValueAtTime(0.0001, at + 0.02);
      osc.connect(gain).connect(out);
      osc.start(at);
      osc.stop(at + 0.03);
    }
  });
  s.whistleUp = (vol = 0.2) => kit.synth(({ ctx, out, t }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.setValueAtTime(400, t);
    osc.frequency.exponentialRampToValueAtTime(1500, t + 0.35);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.linearRampToValueAtTime(0.0001, t + 0.42);
    osc.connect(gain).connect(out);
    osc.start(t);
    osc.stop(t + 0.45);
  });
  s.kettle = () => kit.synth(({ ctx, out, t, noise }) => {
    const src = noise();
    const band = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    band.type = 'bandpass';
    band.Q.value = 9;
    band.frequency.setValueAtTime(900, t);
    band.frequency.exponentialRampToValueAtTime(2600, t + 0.5);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.5, t + 0.1);
    gain.gain.linearRampToValueAtTime(0.0001, t + 0.8);
    src.connect(band).connect(gain).connect(out);
    src.start(t);
    src.stop(t + 0.85);
  });
  s.grumble = () => [0, 170, 330].forEach((d, i) => kit.after(d, () => kit.sfx('drum', { pitch: 0.4 + i * 0.04, vol: 0.35 })));
  s.tune = (notes, gap = 120, type = 'bell', vol = 0.4) => notes.forEach((n, i) => kit.note(n, { delay: i * gap, type, vol }));
  return s;
}
