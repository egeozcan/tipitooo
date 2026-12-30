// Between two rounds a thin wave licks up the sand, and Oskar hates wet feet.
export async function between(w, line) {
  const { kit, oskar } = w;
  kit.cheer(line);
  const child = () => ({ x: kit.stage.w / 2, y: kit.stage.h * 1.5 });
  const step = (at, fn) => w.gap.wait(at).then(() => { if (!w.drawing && !w.turn.running) fn(); });
  step(150, () => { oskar.trembling(0); oskar.gaze(child); oskar.pose('stand', 160); });
  step(480, () => { oskar.gaze(() => ({ x: oskar.x + 20, y: oskar.y + 60 })); oskar.pose('oneFoot', 110); kit.sfx('squeak', { pitch: 1.3, vol: 0.4 }); });
  step(780, () => { oskar.pose('otherFoot', 90); kit.sfx('squeak', { pitch: 1.5, vol: 0.4 }); });
  step(1060, () => { oskar.pose('bothFeet', 80); oskar.leap({ x: oskar.x, y: oskar.y }, { ms: 330, h: 50 }); kit.sfx('squeak', { pitch: 1.8, vol: 0.5 }); });
  step(1400, () => { oskar.pose('stand', 120); oskar.bounce(6); kit.sfx('splash', { pitch: 1.3, vol: 0.4 }); kit.puff(oskar.x, oskar.y, { color: kit.color.lagoon.light, n: 6 }); });
  await w.beach.lick();
}
