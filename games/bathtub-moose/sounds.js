// The noises the kit doesn't have, and the ones that follow the water.
export class Sounds {
  constructor(kit) {
    this.kit = kit;
    this.rush = null;
    this.rumble = null;
  }

  bell(times = 2, gap = 130) {
    for (let i = 0; i < times; i++) this.kit.note('E6', { ms: 180, vol: 0.42, delay: i * gap });
  }
  tink(vol = 0.3) { this.kit.sfx('ding', { pitch: 2, vol }); }
  glug(pitch, vol = 0.6) { this.kit.sfx('bubble', { pitch, vol }); }

  mwup({ delighted = false } = {}) {
    this.honk(130, 175, 0.14);
    if (delighted) this.kit.after(190, () => this.honk(164, 220, 0.15));
  }
  honk(from, to, dur, vol = 0.25, lowpass = 600) { this.glide('sawtooth', [from, to], dur, vol, lowpass); }

  // One gliding voice through a lowpass: moose, seal, cat.
  glide(type, path, dur, vol, lowpass, at = 0) {
    this.kit.synth(({ ctx, out, t }) => {
      const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t0 = t + at;
      o.type = type;
      o.frequency.setValueAtTime(path[0], t0);
      path.slice(1).forEach((p, i) => o.frequency.exponentialRampToValueAtTime(p, t0 + (dur * (i + 1)) / (path.length - 1)));
      f.type = 'lowpass';
      f.frequency.value = lowpass;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + 0.02);
      g.gain.setValueAtTime(vol, t0 + dur * 0.7);
      g.gain.linearRampToValueAtTime(0.0001, t0 + dur + 0.05);
      o.connect(f).connect(g).connect(out);
      o.start(t0);
      o.stop(t0 + dur + 0.1);
    });
  }
  guest(kind) {
    const { kit } = this;
    if (kind === 'seal') [0, 0.16].forEach(at => this.glide('sawtooth', [280, 200], 0.09, 0.28, 900, at));
    if (kind === 'cat') this.glide('sawtooth', [320, 520, 280], 0.45, 0.2, 1400);
    if (kind === 'turtle') kit.sfx('hum', { pitch: 0.7 });
    if (kind === 'puffin') kit.sfx('squeak', { pitch: 0.7 });
    if (kind === 'lobster') [0, 80, 160].forEach(ms => kit.after(ms, () => kit.sfx('click', { pitch: 0.9 })));
    if (kind === 'octopus') [0.6, 0.9, 1.3].forEach((pitch, i) => kit.after(i * 90, () => kit.sfx('bubble', { pitch })));
  }

  noiseSweep({ type = 'bandpass', from, to, dur, vol, q = 1, chop = 0 }) {
    this.kit.synth(({ ctx, out, t, noise }) => {
      const n = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      f.type = type;
      f.Q.value = q;
      f.frequency.setValueAtTime(from, t);
      f.frequency.exponentialRampToValueAtTime(to, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.06);
      if (chop) for (let i = 1; i < dur * chop; i++) g.gain.setValueAtTime(i % 2 ? vol * 0.25 : vol, t + i / chop);
      g.gain.setTargetAtTime(0.0001, t + dur * 0.85, dur * 0.06);
      n.connect(f).connect(g).connect(out);
      n.start(t);
      n.stop(t + dur + 0.2);
    });
  }
  slurp() { this.noiseSweep({ from: 900, to: 250, dur: 0.95, vol: 0.7, q: 2.2, chop: 14 }); this.kit.after(900, () => this.glug(0.4, 1)); }
  foosh() { this.noiseSweep({ type: 'lowpass', from: 300, to: 2400, dur: 0.75, vol: 0.6 }); this.kit.sfx('whoosh'); }
  bigPop() {
    this.kit.synth(({ ctx, out, t }) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(180, t);
      o.frequency.exponentialRampToValueAtTime(900, t + 0.06);
      g.gain.setValueAtTime(0.9, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + 0.15);
    });
    this.kit.sfx('pop');
    this.kit.sfx('thud');
  }
  twang() {
    this.kit.note('E2', { type: 'bass', ms: 700, vol: 0.9 });
    this.kit.sfx('pluck', { pitch: 0.5 });
    this.kit.sfx('pluck', { pitch: 1.51, vol: 0.4 });
  }
  tok() { this.kit.sfx('drum', { pitch: 1.8 }); this.kit.sfx('click', { pitch: 0.4 }); }

  // The sound of moving water: silent as soon as it is calm.
  water(speed, rumble = 0) {
    const vol = Math.min(0.35, speed / 1500), low = Math.max(rumble, Math.min(0.25, speed / 2200));
    if (vol < 0.012 && low < 0.012) return this.hush();
    this.rush ||= this.kit.steady({ type: 'wind', pitch: 180, vol: 0 });
    this.rumble ||= this.kit.steady({ type: 'triangle', pitch: 70, vol: 0 });
    this.rush.set({ vol, pitch: 180 + Math.min(240, speed * 0.4) });
    this.rumble.set({ vol: low });
  }
  hush() {
    this.rush?.stop();
    this.rumble?.stop();
    this.rush = this.rumble = null;
  }
}
