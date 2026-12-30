// Everybody who asks, asks in the same way: Oskar tries first, right at the spot, and it does not hold.
// Then he and the one who asks look at the child. Over and over, until somebody draws. If nobody ever does,
// his sixth try in a row simply holds. He and the hint hand take turns: while it shows something, he watches.
const EVERY = 5000;
const TRIES = 6;
const ONCE_MORE = 12000;

// steps: [[ms, fn], ...] of one try; reset(): back to the beginning; aside(): out of the hand's way; hold(): the try that holds, a promise.
// Resolves with 'answered' as soon as answer() is true, or with 'held'.
export function ask(w, { steps, reset, aside, hold, answered, line, first = 0 }) {
  const { kit, oskar } = w;
  return new Promise(done => {
    let t = first, quiet = 0, next = steps.filter(s => s[0] < first).length, tries = 0, touched = false, begun = false, reminded = false, over = false;
    // Whatever he has begun, he drops.
    const drop = () => { if (begun) reset?.(); begun = false; };
    const finish = how => {
      over = true;
      stop();
      watch();
      done(how);
    };
    const watch = kit.frame(() => {
      if (over) return;
      if (answered()) { drop(); return finish('answered'); }
      if (!w.drawing || touched) return;
      // Any touch stops him; he begins his try afresh.
      touched = true;
      tries = 0;
      reminded = false;
      drop();
    });
    const stop = w.gap.frame(dt => {
      if (over) return;
      if (touched) { touched = false; t = -500; next = 0; quiet = 0; }
      quiet += dt; // since this wish began, or since the last touch
      if (quiet > ONCE_MORE && !reminded && !kit.talking) { reminded = true; kit.say(line); }
      if (kit.hinting) {
        if (next) {
          drop();
          tries++;
          oskar.trembling(0);
          oskar.pose(oskar.ride ? oskar.perch : 'watch', 200);
          aside?.();
        }
        t = -300;
        next = 0;
        return;
      }
      t += dt;
      while (next < steps.length && t >= steps[next][0]) {
        const last = tries >= TRIES - 1;
        const step = steps[next++];
        if (last && step[2]) return finish('held');
        begun = true;
        step[1](last);
      }
      if (t >= EVERY) { t -= EVERY; next = 0; tries++; }
    });
  }).then(how => (how === 'held' ? hold().then(() => how) : how));
}
