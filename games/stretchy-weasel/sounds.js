// Creaky rubber and pattering feet: the sounds the kit doesn't have.
import { clamp } from './geometry.js';

const SCALE = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5'];
const BASS = ['C2', 'D2', 'E2', 'G2', 'A2', 'C3', 'D3', 'E3', 'G3', 'A3'];

export function createSounds(kit) {
  let lastCreak = -100, now = 0;
  kit.frame((dt, t) => { now = t; });

  return {
    scale: SCALE,

    // One grain of stretched rubber; the longer he is, the higher it gets.
    creak(length) {
      if (now - lastCreak < 35) return;
      lastCreak = now;
      const from = Math.min(900, 170 * 2 ** (length / 1500)) * kit.rand(0.94, 1.06);
      kit.synth(({ ctx, out, t }) => {
        const rubber = ctx.createOscillator(), body = ctx.createBiquadFilter(), loud = ctx.createGain();
        rubber.type = 'sawtooth';
        rubber.frequency.setValueAtTime(from, t);
        rubber.frequency.exponentialRampToValueAtTime(from * 1.25, t + 0.045);
        body.type = 'bandpass';
        body.frequency.value = 900;
        body.Q.value = 6;
        loud.gain.setValueAtTime(0.0001, t);
        loud.gain.exponentialRampToValueAtTime(0.1, t + 0.008);
        loud.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
        rubber.connect(body).connect(loud).connect(out);
        rubber.start(t);
        rubber.stop(t + 0.06);
      });
    },

    // A very long rubber band letting go.
    twang() {
      kit.synth(({ ctx, out, t }) => {
        const band = ctx.createOscillator(), wobble = ctx.createOscillator(), depth = ctx.createGain(), loud = ctx.createGain();
        band.type = 'triangle';
        band.frequency.setValueAtTime(90, t);
        band.frequency.exponentialRampToValueAtTime(420, t + 0.09);
        wobble.frequency.value = 14;
        depth.gain.setValueAtTime(0, t);
        depth.gain.linearRampToValueAtTime(110, t + 0.1);
        depth.gain.linearRampToValueAtTime(0, t + 0.6);
        loud.gain.setValueAtTime(0.0001, t);
        loud.gain.exponentialRampToValueAtTime(0.5, t + 0.02);
        loud.gain.exponentialRampToValueAtTime(0.0001, t + 0.65);
        wobble.connect(depth).connect(band.frequency);
        band.connect(loud).connect(out);
        for (const o of [band, wobble]) { o.start(t); o.stop(t + 0.7); }
      });
    },

    // The child's line as a tune: which note belongs to a height on the screen.
    noteAt(stageY) {
      const [top, bottom] = kit.stage.portrait ? [240, 880] : [90, 710];
      const k = clamp((bottom - stageY) / (bottom - top), 0, 0.999);
      return Math.floor(k * SCALE.length);
    },
    step: (i, delay = 0) => kit.note(SCALE[i], { type: 'marimba', vol: 0.35, ms: 120, delay }),
    deep: i => kit.note(BASS[i], { type: 'bass', vol: 0.4, ms: 140 }),
    flowerNote: () => kit.note(kit.pick(SCALE.slice(3)), { type: 'pluck', vol: 0.4 }),
  };
}
