// The five notes of the sky, from a low C to a high C, and the sounds made of them.
export const NOTES = ['C4', 'E4', 'G4', 'A4', 'C5'];
const HZ = [261.6, 329.6, 392, 440, 523.3];
const BELOW = 196, ABOVE = 698.5; // G3 and F5: what a neck reaches when it is pulled too far
const RUBBER = 0.6;

// The pitch of any height in between, too.
export function hzAt(note) {
  const scale = [BELOW, ...HZ, ABOVE];
  let at = note + 1;
  if (note < 0) at = 1 + note / RUBBER;
  if (note > 4) at = 5 + (note - 4) / RUBBER;
  at = Math.max(0, Math.min(5.999, at));
  const i = Math.floor(at);
  return scale[i] * (scale[i + 1] / scale[i]) ** (at - i);
}

const VOICES = {
  basil: { type: 'triangle', bright: 3, vib: 0.006, rate: 5, vol: 0.2 },
  fizz: { type: 'sine', bright: 6, vib: 0.008, rate: 7, vol: 0.18 },
  otis: { type: 'triangle', bright: 2, vib: 0.004, rate: 3, vol: 0.2, lazy: 2 },
  olive: { type: 'triangle', bright: 5, vib: 0.008, rate: 5.5, vol: 0.17 },
  mabel: { type: 'sawtooth', bright: 4, vib: 0.025, rate: 6, vol: 0.11 },
  egg: { type: 'sine', bright: 1.2, vib: 0.004, rate: 5, vol: 0.14 },
  curtain: { type: 'triangle', bright: 1.8, vib: 0.004, rate: 5, vol: 0.2 },
};

// One singing voice. Call it every frame while it sounds; on = 0…1. Nobody stops an oscillator when
// the child leaves, so the gain falls silent by itself unless it is fed again and again.
export function makeVoice(kit, name) {
  const v = { ...VOICES[name] };
  let n = null;
  const open = () => kit.synth(({ ctx, out }) => { // does nothing until sound is unlocked, so it is tried again
    const o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = v.type;
    lp.type = 'lowpass';
    g.gain.value = 0;
    o.connect(lp).connect(g).connect(out);
    o.start();
    o.stop(ctx.currentTime + 25);
    o.onended = () => { n = null; };
    n = { ctx, o, lp, g };
  });
  const sing = (hz, on) => {
    if (!n && on) open();
    if (!n) return;
    const t = n.ctx.currentTime;
    n.o.frequency.setTargetAtTime(hz * (1 + v.vib * Math.sin(t * v.rate * 6.283)), t, 0.015);
    n.lp.frequency.setTargetAtTime(hz * v.bright, t, 0.03);
    n.g.gain.cancelScheduledValues(t);
    n.g.gain.setTargetAtTime(on * v.vol, t, 0.03);
    n.g.gain.setTargetAtTime(0, t + 0.2, 0.05);
  };
  return Object.assign(sing, { style: v, calm: VOICES[name].vib });
}

export function slurp(kit) {
  kit.synth(({ ctx, out, t, noise }) => {
    const n = noise(), band = ctx.createBiquadFilter(), g = ctx.createGain();
    band.type = 'bandpass';
    band.Q.value = 3;
    band.frequency.setValueAtTime(400, t);
    band.frequency.exponentialRampToValueAtTime(1800, t + 0.38);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.9, t + 0.06);
    g.gain.setValueAtTime(0.9, t + 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
    n.connect(band).connect(g).connect(out);
    n.start(t);
    n.stop(t + 0.45);
  });
  kit.sfx('slide', { vol: 0.5 });
}
