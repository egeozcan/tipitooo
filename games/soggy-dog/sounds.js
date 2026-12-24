// The noises the kit doesn't have: Waffle's lips, his POOF, his voice, and a cow.

// Lips flapping: a rising saw and some spray, both chopped by a triangle that gets faster.
export function brrr(kit, { wet = false, power = 0, ms = 1000, low = 60, high = 190, peak = 0.35 } = {}) {
  let handle = { raise() {}, stop() {} };
  kit.synth(({ ctx, out, t, noise }) => {
    const end = t + ms / 1000;
    const glide = (param, from, to) => { param.setValueAtTime(from, t); param.exponentialRampToValueAtTime(to, end); };
    const saw = ctx.createOscillator();
    const chopper = ctx.createOscillator();
    const depth = ctx.createGain(), chop = ctx.createGain(), volume = ctx.createGain(), spray = ctx.createGain();
    const mellow = ctx.createBiquadFilter(), hissy = ctx.createBiquadFilter();
    const hiss = noise();
    saw.type = 'sawtooth';
    chopper.type = 'triangle';
    glide(saw.frequency, low, high);
    glide(chopper.frequency, 12, 26);
    saw.detune.value = power * 100;
    mellow.type = 'lowpass';
    glide(mellow.frequency, 500, 1800);
    hissy.type = 'bandpass';
    hissy.frequency.value = 2400;
    spray.gain.value = wet ? 0.7 : 0.22;
    chop.gain.value = 0.5;
    depth.gain.value = 0.5;
    volume.gain.setValueAtTime(0.0001, t);
    volume.gain.exponentialRampToValueAtTime(peak * 0.45, t + 0.06);
    volume.gain.exponentialRampToValueAtTime(peak, end);
    chopper.connect(depth).connect(chop.gain);
    saw.connect(mellow).connect(chop);
    hiss.connect(hissy).connect(spray).connect(chop);
    chop.connect(volume).connect(out);
    const parts = [saw, chopper, hiss];
    parts.forEach(p => { p.start(t); p.stop(end + 1.5); });
    handle = {
      raise() { saw.detune.setTargetAtTime(saw.detune.value + 200, ctx.currentTime, 0.03); },
      stop(fade = 0.012) {
        const now = ctx.currentTime;
        volume.gain.cancelScheduledValues(now);
        volume.gain.setTargetAtTime(0, now, fade);
        parts.forEach(p => p.stop(now + fade * 8 + 0.02));
      },
    };
  });
  return handle;
}

// size 2 is the one that fills the screen.
export function poof(kit, size = 1) {
  kit.synth(({ ctx, out, t, noise }) => {
    const long = 0.18 * size;
    const puff = noise(), soft = ctx.createBiquadFilter(), a = ctx.createGain();
    soft.type = 'lowpass';
    soft.frequency.setValueAtTime(3000 / size, t);
    soft.frequency.exponentialRampToValueAtTime(300 / size, t + long);
    a.gain.setValueAtTime(0.6, t);
    a.gain.exponentialRampToValueAtTime(0.0001, t + long + 0.05);
    puff.connect(soft).connect(a).connect(out);
    puff.start(t);
    puff.stop(t + long + 0.1);
    const thump = ctx.createOscillator(), b = ctx.createGain();
    thump.frequency.setValueAtTime(95 / Math.sqrt(size), t);
    thump.frequency.exponentialRampToValueAtTime(45 / Math.sqrt(size), t + long);
    b.gain.setValueAtTime(0.7, t);
    b.gain.exponentialRampToValueAtTime(0.0001, t + long + 0.1);
    thump.connect(b).connect(out);
    thump.start(t);
    thump.stop(t + long + 0.15);
  });
  kit.after(60 * size, () => kit.sfx('squeak', { pitch: 0.8 / size ** 0.5 }));
}

function voice(kit, { type = 'sawtooth', from, to, ms, filter, q = 1, vol, at = 0, attack = 0.012 }) {
  kit.synth(({ ctx, out, t: now }) => {
    const t = now + at / 1000, end = t + ms / 1000;
    const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, end);
    f.type = q > 1 ? 'bandpass' : 'lowpass';
    f.Q.value = q;
    f.frequency.value = filter;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.setValueAtTime(vol, Math.max(t + attack, end - 0.05));
    g.gain.exponentialRampToValueAtTime(0.0001, end + 0.04);
    o.connect(f).connect(g).connect(out);
    o.start(t);
    o.stop(end + 0.06);
  });
}

export const ruff = (kit, pitch = 1) => [0, 150].forEach(at =>
  voice(kit, { from: 320 * pitch, to: 170 * pitch, ms: 85, filter: 900, q: 1.2, vol: 0.3, at }));
export const moo = kit => voice(kit, { from: 112, to: 94, ms: 800, filter: 500, vol: 0.3, attack: 0.12 });
export const quack = (kit, pitch = 1) => voice(kit, { from: 520 * pitch, to: 380 * pitch, ms: 130, filter: 1300, q: 2.5, vol: 0.3 });
export const oink = (kit, pitch = 1) => voice(kit, { from: 260 * pitch, to: 520 * pitch, ms: 130, filter: 1000, q: 1.6, vol: 0.22 });
export const baa = (kit, pitch = 1) => [0, 70, 140, 210, 280].forEach(at => voice(kit, { from: 330 * pitch, to: 300 * pitch, ms: 45, filter: 1100, q: 1.4, vol: 0.2, at }));
export function yawn(kit) {
  voice(kit, { type: 'triangle', from: 520, to: 180, ms: 820, filter: 1600, vol: 0.32, attack: 0.15 });
  kit.sfx('whoosh', { pitch: 0.7, vol: 0.35 });
}
export const fwip = kit => kit.sfx('whoosh', { pitch: 2, vol: 0.3 });
export const wind = kit => kit.sfx('whoosh', { vol: 0.25 });
