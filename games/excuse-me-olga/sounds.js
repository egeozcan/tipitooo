// Every noise that is Olga's own, and the rule that keeps this a listening game: one sound at a time.
import { lerp } from './neck.js';

const at = (param, points, t) => {
  param.setValueAtTime(points[0][1], t + points[0][0]);
  for (const [when, value] of points.slice(1)) param.exponentialRampToValueAtTime(Math.max(value, 0.0001), t + when);
};

// One tone. f: a pitch, or [[seconds, pitch], ...] for a glide.
function tone(s, { type = 'sine', f, from = 0, dur, vol, attack = 0.006, vibrato, fade = true }) {
  const o = s.ctx.createOscillator(), g = s.ctx.createGain();
  const t = s.t + from;
  o.type = type;
  at(o.frequency, Array.isArray(f) ? f : [[0, f]], t);
  if (vibrato) {
    const wobble = s.ctx.createOscillator(), depth = s.ctx.createGain();
    wobble.frequency.value = vibrato[0];
    depth.gain.value = vibrato[1];
    wobble.connect(depth).connect(o.frequency);
    wobble.start(t);
    wobble.stop(t + dur + 0.1);
  }
  at(g.gain, fade ? [[0, 0.0001], [attack, vol], [dur, 0.0001]] : [[0, 0.0001], [attack, vol], [dur - 0.02, vol], [dur, 0.0001]], t);
  o.connect(g).connect(s.out);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function hiss(s, { type = 'bandpass', f, q = 1, from = 0, dur, vol, attack = 0.01 }) {
  const n = s.noise(), filter = s.ctx.createBiquadFilter(), g = s.ctx.createGain();
  const t = s.t + from;
  filter.type = type;
  filter.Q.value = q;
  at(filter.frequency, Array.isArray(f) ? f : [[0, f]], t);
  at(g.gain, [[0, 0.0001], [attack, vol], [dur, 0.0001]], t);
  n.connect(filter).connect(g).connect(s.out);
  n.start(t);
  n.stop(t + dur + 0.05);
}

// Opens and shuts the volume `rate` times a second: a rattle, a ring, a rolled r.
function chopped(s, rate, from, dur, floor = 0) {
  const gate = s.ctx.createGain(), lfo = s.ctx.createOscillator(), depth = s.ctx.createGain();
  gate.gain.value = (1 + floor) / 2;
  depth.gain.value = (1 - floor) / 2;
  lfo.type = 'square';
  lfo.frequency.value = rate;
  lfo.connect(depth).connect(gate.gain);
  lfo.start(s.t + from);
  lfo.stop(s.t + from + dur + 0.05);
  gate.connect(s.out);
  return { ...s, out: gate };
}

const ding = (s, f, from, dur, vol) => {
  tone(s, { f, from, dur, vol });
  tone(s, { f: f * 3, from, dur: dur * 0.5, vol: vol * 0.25 });
  tone(s, { f: f * 5.4, from, dur: 0.1, vol: vol * 0.12 });
};
const tonk = (s, from, vol) => {
  const filter = s.ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 560;
  filter.Q.value = 1.2;
  filter.connect(s.out);
  for (const f of [415, 623]) tone({ ...s, out: filter }, { type: 'square', f, from, dur: 0.24, vol });
  tone(s, { type: 'triangle', f: 208, from, dur: 0.3, vol: vol * 0.7 });
};
const putt = (s, from, vol) => {
  tone(s, { type: 'triangle', f: [[0, 170], [0.07, 120]], from, dur: 0.09, vol });
  tone(s, { type: 'triangle', f: [[0, 300], [0.07, 250]], from, dur: 0.08, vol: vol * 0.9 });
  hiss(s, { f: 380, q: 1.5, from, dur: 0.035, vol: vol * 1.2, attack: 0.003 });
};

const jingle = s => [3100, 3500, 2900].forEach((f, i) => ding(s, f, i * 0.07, 0.12, 0.16));
const beep = (s, from) => [0, 0.2].forEach(gap => {
  tone(s, { type: 'square', f: 620, from: from + gap, dur: 0.12, vol: 0.2, fade: false });
  tone(s, { type: 'square', f: 465, from: from + gap, dur: 0.12, vol: 0.12, fade: false });
});

// top: the highest main note, so that the muffling never swallows it. The beats match things.js.
const THINGS = {
  ball: { top: 1500, play: s => [0, 0.26, 0.52].forEach(from => {
    tone(s, { f: [[0, 900], [0.09, 1500], [0.15, 1000]], from, dur: 0.17, vol: 0.42 });
    tone(s, { type: 'triangle', f: [[0, 1800], [0.09, 3000], [0.15, 2000]], from, dur: 0.15, vol: 0.07 });
  }) },
  clock: { top: 2093, play: s => {
    const ring = chopped(s, 24, 0, 0.8);
    for (const f of [1480, 2093]) tone(ring, { type: 'square', f, dur: 0.8, vol: 0.15, fade: false });
  } },
  kettle: { top: 1750, play: s => {
    tone(s, { f: [[0, 700], [0.9, 1750]], dur: 0.95, vol: 0.34, attack: 0.15, vibrato: [7, 26], fade: false });
    hiss(s, { f: [[0, 1200], [0.9, 2600]], q: 2, dur: 0.95, vol: 0.16, attack: 0.5 });
    hiss(s, { type: 'highpass', f: 2600, from: 0.92, dur: 0.24, vol: 0.3 });
  } },
  bikebell: { top: 1319, play: s => { ding(s, 1318.5, 0, 0.42, 0.4); ding(s, 1046.5, 0.33, 0.6, 0.42); } },
  cowbell: { top: 623, play: s => { tonk(s, 0, 0.42); tonk(s, 0.65, 0.42); } },
  tinybell: { top: 2349, play: s => [0, 0.17, 0.34, 0.51].forEach(from => ding(s, 2349, from, 0.2, 0.3)) },
  tractor: { top: 455, play: s => [0, 0.15, 0.33, 0.48, 0.66, 0.81].forEach((from, i) => putt(s, from, [0.62, 0.5, 0.64, 0.46, 0.6, 0.5][i])) },
  jingle: { top: 3500, play: s => jingle(s) },
  beep: { top: 1900, play: s => beep(s, 0) },
  key: { top: 1900, play: s => { jingle(s); beep(s, 0.26); } },
};

// notes: [{ from, dur, f: [start, end], roll }] in seconds. "wa": the mouth opens on every note.
function voiced(s, notes) {
  for (const { from = 0, dur, f, roll, vol = 0.5 } of notes) {
    const into = roll ? chopped(s, roll, from, dur, 0.25) : s;
    for (const [low, high, q, part] of [[700, 1100, 3, 1], [1200, 2400, 4, 0.6]]) {
      const filter = s.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = q;
      at(filter.frequency, [[0, low], [dur * 0.45, high], [dur, low]], s.t + from);
      filter.connect(into.out);
      tone({ ...s, out: filter }, { type: 'sawtooth', f: [[0, f[0]], [dur * 0.6, f[1]], [dur, f[1] * 0.94]], from, dur, vol: vol * part, attack: 0.03 });
    }
  }
}

// Each friend makes the noise of its lost thing with its own mouth, on the same beats.
const CALLS = {
  ball: [0, 0.26, 0.52].map(from => ({ from, dur: 0.19, f: [600, 900] })),
  clock: [{ dur: 0.85, f: [500, 540], roll: 22, vol: 0.6 }],
  kettle: [{ dur: 1.1, f: [400, 900] }],
  bikebell: [{ dur: 0.27, f: [700, 710] }, { from: 0.33, dur: 0.42, f: [560, 540] }],
  cowbell: [{ dur: 0.5, f: [250, 235], vol: 0.8 }, { from: 0.65, dur: 0.6, f: [250, 225], vol: 0.8 }],
  tinybell: [0, 0.17, 0.34, 0.51].map(from => ({ from, dur: 0.13, f: [900, 1150], vol: 0.4 })),
};

const BURPS = {
  ball: { f: 240, ms: 300, chop: 24 }, clock: { f: 190, ms: 450, chop: 40 }, kettle: { f: 160, ms: 500, chop: 24, hiss: true },
  bikebell: { f: 300, ms: 250, chop: 28 }, cowbell: { f: 110, ms: 700, chop: 18 }, tinybell: { f: 420, ms: 120, chop: 28 },
  tractor: { f: 62, ms: 2000, chop: 18, vol: 1.3 }, key: { f: 420, ms: 120, chop: 28 },
};
function burped(s, { f, ms, chop, hiss: steam, vol = 1 }) {
  const dur = ms / 1000;
  const low = s.ctx.createBiquadFilter(), throat = s.ctx.createBiquadFilter();
  low.type = 'lowpass';
  low.frequency.value = 1100;
  throat.type = 'bandpass';
  throat.Q.value = 1.6;
  at(throat.frequency, [[0, 520], [dur, 300]], s.t);
  throat.connect(low);
  const rattle = chopped({ ...s, out: s.out }, chop, 0, dur, 0.3);
  low.connect(rattle.out);
  for (const [k, part] of [[1, 1], [2.02, 0.7], [3.03, 0.4]]) {
    tone({ ...s, out: throat }, { type: 'sawtooth', f: [[0, f * k], [dur * 0.3, f * k * 1.18], [dur * 0.5, f * k * 1.02], [dur, f * k * 0.72]], dur, vol: 0.9 * vol * part, attack: 0.02, vibrato: [31, f * 0.08 * k], fade: false });
  }
  if (steam) hiss(s, { type: 'highpass', f: 2400, dur: dur + 0.2, vol: 0.2 });
}

const SILENT = { stop() {} };

export class Sounds {
  constructor(kit) {
    this.kit = kit;
    this.now = 0;
    this.lastPoke = -1e6;
    this.call = SILENT;      // what a friend is calling right now
    this.callingUntil = 0;
    this.talk = null;        // Tipi's line, until she has finished it
    kit.frame((dt, t) => { this.now = t; });
  }

  // Runs build(s) into its own volume knob, so that anything can be faded out in 80 ms.
  play(build, { vol = 1, lowpass = 0 } = {}) {
    let stop = SILENT.stop;
    this.kit.synth(({ ctx, out, t, noise }) => {
      const knob = ctx.createGain();
      knob.gain.value = vol;
      knob.connect(out);
      let into = knob;
      if (lowpass) {
        into = ctx.createBiquadFilter();
        into.type = 'lowpass';
        into.frequency.value = lowpass;
        into.connect(knob);
      }
      build({ ctx, out: into, t, noise });
      stop = () => knob.gain.setTargetAtTime(0, ctx.currentTime, 0.025);
    });
    return { stop: () => stop() };
  }

  // clear: 0 deep in the belly, 1 out in the open.
  thing(name, { clear = 1, vol = 1 } = {}) {
    const { top, play } = THINGS[name];
    return this.play(play, { vol: vol * lerp(0.55, 1, clear), lowpass: lerp(Math.max(500, 1.1 * top), 9000, clear * clear) });
  }

  mouth(notes, vol = 1) { return this.play(s => voiced(s, notes), { vol }); }
  mimic(thing) { return this.mouth(CALLS[thing], 1.8); }
  excuseMe(vol = 1.7) { return this.mouth([520, 640, 560].map((f, i) => ({ from: i * 0.17, dur: 0.14, f: [f, f * 1.06], vol: 0.5 })), vol); }
  hup(f) { return this.mouth([{ dur: 0.16, f: [f, f * 1.25] }], 1.3); }
  burp(thing) { return this.play(s => burped(s, BURPS[thing])); }
  whistle() { return this.play(s => { tone(s, { f: [[0, 1200], [0.12, 1500]], dur: 0.14, vol: 0.16 }); tone(s, { f: 1000, from: 0.18, dur: 0.16, vol: 0.16 }); }); }
  creak(ms = 600) { return this.play(s => tone(s, { type: 'triangle', f: [[0, 280], [ms / 1000, 420]], dur: ms / 1000, vol: 0.22, vibrato: [14, 40], fade: false })); }
  gasp(ms = 400) { return this.play(s => hiss(s, { type: 'highpass', f: [[0, 1500], [ms / 1000, 4200]], dur: ms / 1000, vol: 0.2, attack: ms / 1300 })); }

  // --- one at a time ---
  // What the child touches always sounds, at once, and hushes everybody else.
  touch(play) {
    this.lastPoke = this.now;
    this.call.stop();
    this.callingUntil = 0;
    return play();
  }

  // Tipi speaks. Whoever comes to quiet() after this lets her finish. A task is also what the voice button repeats.
  say(text, { task = false } = {}) {
    const mine = (this.talk = (task ? this.kit.instruction(text) : this.kit.say(text)).then(() => { if (this.talk === mine) this.talk = null; }));
  }

  // A friend's call or a line of Tipi's waits for a quiet moment. Pokes can't hold it up for ever.
  async quiet() {
    const since = this.now;
    while (this.talk || (this.now - this.lastPoke < 600 && this.now - since < 2000)) await this.kit.wait(40);
  }

  calling(play, ms) {
    this.call = play();
    this.callingUntil = this.now + ms;
  }

  // Small extras are simply dropped when they would talk over a clue.
  aside(play) {
    if (this.now - this.lastPoke < 500 || this.now < this.callingUntil) return SILENT;
    return play();
  }
}
