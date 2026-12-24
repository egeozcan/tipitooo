// The voices of the exchange: a bell, a shout, hiccups, and a hum that follows a line.
export const humPitch = v => 330 * 2 ** ((400 - v) / 330);
export const linePitch = p => 330 * 2 ** (-0.8 * p);

export function ringBell(kit, loud = 1) {
  for (let i = 0; i < 8; i++) kit.note(i % 2 ? 'C6' : 'E6', { ms: 60, vol: 0.22 * loud, delay: i * 45 });
}

function voice({ ctx, out, t }, { at, from, to = from, ms, filter, gain }) {
  const osc = ctx.createOscillator(), band = ctx.createBiquadFilter(), g = ctx.createGain();
  const start = t + at / 1000, end = start + ms / 1000;
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.linearRampToValueAtTime(to, end);
  band.type = 'bandpass';
  band.Q.value = 4;
  band.frequency.value = filter;
  g.gain.setValueAtTime(0.0001, start);
  g.gain.linearRampToValueAtTime(gain, start + 0.03);
  g.gain.setValueAtTime(gain, end - 0.04);
  g.gain.linearRampToValueAtTime(0.0001, end + 0.05);
  osc.connect(band).connect(g).connect(out);
  osc.start(start);
  osc.stop(end + 0.1);
}

// "HEL-LO!" deep = .5 is the whale.
export function shoutHello(kit, deep = 1, gain = 1) {
  kit.synth(s => {
    voice(s, { at: 0, from: 300 * deep, ms: 120 / deep, filter: 700 * deep, gain: 0.9 * gain });
    voice(s, { at: 150 / deep, from: 380 * deep, to: 240 * deep, ms: 280 / deep, filter: 480 * deep, gain: 0.9 * gain });
  });
}

export function hic(kit, vol = 1) {
  kit.synth(({ ctx, out, t }) => {
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.frequency.setValueAtTime(480, t);
    osc.frequency.exponentialRampToValueAtTime(1150, t + 0.06);
    g.gain.setValueAtTime(0.3 * vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    osc.connect(g).connect(out);
    osc.start(t);
    osc.stop(t + 0.12);
  });
  kit.sfx('click', { pitch: 0.5, vol });
}

const HARP = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5'];
export const harpNote = (kit, s) => kit.note(HARP[Math.min(9, Math.floor(s * 10))], { type: 'pluck', ms: 420, vol: 0.55 });

export function chatter(kit) {
  for (let i = 0; i < 6; i++) kit.after(i * 70, () => kit.sfx('hum', { pitch: kit.rand(1.2, 1.8), vol: 0.7 }));
}

export const GIGGLE = { jelly: 1.2, snip: 0.8, twirl: 1 };

// What a fallen thing says when it is poked. The clue is played by its visitor's voice instead.
const THING_SOUNDS = {
  banana: 'boing', teapot: 'ding', cheese: 'pop', spaghetti: 'pluck', scarf: 'rustle',
  carrot: 'munch', pillow: 'rustle', soap: 'bubble', spoon: 'drum', umbrella: 'whoosh',
};
export const thingSound = (kit, id) => kit.sfx(THING_SOUNDS[id], { vol: 0.7 });
