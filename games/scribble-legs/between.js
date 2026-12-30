// Between two rounds a thin wave licks up the sand, and Oskar hates wet feet.
// While it still runs back, the next round begins.
export async function between(w, line) {
  const { kit, oskar } = w;
  kit.cheer(line);
  // The last wish has come true; the voice button must not go on asking for it.
  kit.instruction(w.lines.start, { silent: true });
  const step = (at, fn) => w.gap.wait(at).then(() => { if (!w.drawing && !w.turn.running) fn(); });
  step(60, () => { oskar.trembling(0); oskar.gaze(w.child); oskar.pose('stand', 160); });
  step(300, () => { oskar.gaze(() => ({ x: oskar.x + 20, y: oskar.y + 60 })); oskar.pose('oneFoot', 110); kit.sfx('squeak', { pitch: 1.3, vol: 0.4 }); });
  step(530, () => { oskar.pose('otherFoot', 90); kit.sfx('squeak', { pitch: 1.5, vol: 0.4 }); });
  step(740, () => { oskar.pose('bothFeet', 80); oskar.leap({ x: oskar.x, y: oskar.y }, { ms: 300, h: 50 }); kit.sfx('squeak', { pitch: 1.8, vol: 0.5 }); });
  step(1060, () => { oskar.pose('stand', 120); oskar.bounce(6); kit.sfx('splash', { pitch: 1.3, vol: 0.4 }); kit.puff(oskar.x, oskar.y, { color: kit.color.lagoon.light, n: 6 }); });
  w.beach.lick();
  await w.gap.wait(1120);
}
