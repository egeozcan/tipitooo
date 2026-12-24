// The heart of the game: one shake, from landing to the ear flipping back.
// A shake is driven by its own clock, so taps can stretch it and a grab can stop it.
import { brrr, poof, fwip } from './sounds.js';
import { clamp } from './spring.js';

const PER_TAP = 200;
const MOST_TAPS = 4;

// opts: power 0..4, style 'nose' | 'falseStart' | 'tail', wet, short, patch (he makes room for the plant afterwards)
// on: { release(shake), plink(), poof(shake), drop(shake), done(shake) }
export function createShake(kit, rig, { power = 0, style = 'nose', wet = false, short = false, patch = false, on }) {
  const late = style === 'falseStart' ? 570 : 0;
  const length = (short ? 520 : 1000) + power * 120;
  const s = { ms: 0, taps: 0, power, patch, wet, released: false, over: false, inHand: false };
  const time = {
    get start() { return 320 + late; },
    get release() { return 550 + late; },
    get stop() { return 320 + late + length + s.taps * PER_TAP; },
    get poof() { return time.stop + 120; },
    get drop() { return time.poof + (patch ? 300 : 540); },
    get fwip() { return time.drop + 330; },
    get done() { return time.drop + 420; },
  };
  let phase = 0;
  let sound = null;

  const events = [
    ['freeze', () => 120, freeze],
    ['pip', () => 190, () => { twitch(9); kit.sfx('squeak', { pitch: 1.5, vol: 0.15 }); }],
    ['pip2', () => 240, () => twitch(0)],
    ['falseStart', () => (late ? 320 : Infinity), () => { thaw(); rig.face('squeeze', 'grin'); sound = brrr(kit, { wet, ms: 400, high: 90 }); }],
    ['hm', () => (late ? 540 : Infinity), () => { sound.stop(); settle(); rig.strike('brace').look(0.7, -0.5); rig.face('open', 'tight'); kit.sfx('hum', { pitch: 1.7, vol: 0.4 }); }],
    ['start', () => time.start, () => { thaw(); rig.strike('shake'); sound = brrr(kit, { wet, power, ms: time.stop - time.start }); }],
    ['release', () => time.release, () => { s.released = true; on.release(s); }],
    ['stop', () => time.stop, () => { sound.stop(); rig.frozen = true; on.plink(); }],
    ['poof', () => time.poof, () => { settle(); thaw(); rig.ballOn(true, 1.5 + power * 0.13); rig.dress(false); poof(kit); on.poof(s); }],
    ['blink', () => time.poof + 190, () => rig.blink(true)],
    ['open', () => time.poof + 250, () => rig.blink(false)],
    ['blink2', () => time.poof + 330, () => rig.blink(true)],
    ['open2', () => time.poof + 390, () => rig.blink(false)],
    ['drop', () => time.drop, unfluff],
    ['fwip', () => time.fwip, () => { rig.dress(true); fwip(kit); rig.look(0.8, -1); }],
    ['done', () => time.done, () => { s.over = true; on.done(s); }],
  ];

  function freeze() {
    rig.look(0, 0);
    rig.face('open', 'shut');
    rig.frozen = true;
  }
  function thaw() { rig.frozen = false; }
  const twitch = dx => { rig.sniff = dx; rig.drawNose(); };
  function settle() { rig.wob = null; rig.flare = 0; }
  function unfluff() {
    rig.ballOn(false);
    rig.strike(s.inHand ? 'dangle' : 'sit');
    rig.face('open', 'oh');
    ['front', 'middle', 'back', 'tail'].forEach((name, i) => rig.rows[name].toss(118 - i * 14, 60 + i * 40));
    kit.sfx('rustle');
    on.drop(s);
  }

  // Nose first, tail last, and every part a little behind the one before it.
  function wobble(dt) {
    const from = late && s.ms < 540 ? 320 : time.start;
    const until = late && s.ms < 540 ? 540 : time.stop;
    if (s.ms < from || s.ms >= until || (late && s.ms >= 540 && s.ms < time.start)) return;
    const k = clamp((s.ms - from) / (until - from), 0, 1);
    phase += dt * 0.001 * Math.PI * 2 * (6 + 6.5 * k);
    const amp = 3 + 19 * Math.min(1, k * 1.5);
    rig.wob = { phase, amp: part => amp * clamp((s.ms - from - part * 50) / 130, 0, 1) };
    rig.flare = clamp((s.ms - from - 200) / 320, 0, 1) * (0.62 + 0.14 * Math.sin(phase * 0.5));
  }

  return Object.defineProperty(Object.assign(s, {
    time,
    step(ms) {
      const before = s.ms;
      s.ms += ms;
      // Landing: one quick squash that is over before the freeze.
      if (s.ms < 115 && !s.inHand) rig.squish.set(0.17 * Math.sin((Math.PI * s.ms) / 115));
      else if (before < 115) rig.squish.set(0);
      wobble(ms);
      for (const [, at, run] of events) if (before < at() && s.ms >= at() && !s.over) run();
    },
    // Another tap while it runs makes it bigger. It never starts over.
    boost() {
      if (s.ms >= time.stop || s.taps >= MOST_TAPS) return false;
      s.taps++;
      sound?.raise();
      return true;
    },
    cancel() {
      s.over = true;
      sound?.stop(0.01);
      thaw();
      settle();
      rig.sniff = 0;
    },
    // From the first brr until just after the POOF nobody talks.
  }), 'roaring', { get: () => !s.over && s.ms > 320 && s.ms < time.poof + 200 });
}
