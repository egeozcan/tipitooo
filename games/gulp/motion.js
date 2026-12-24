// Moving things whose start and goal may themselves move, because he trots or the screen turns.

export const lerp = (a, b, k) => a + (b - a) * k;

// Carries a sprite from one place to another; both are functions, looked up afresh every frame.
export function fly(kit, sprite, from, to, ms, { arc = 0, ease = 'inOut', spin = 0, scale = [1, 1], rot = 0 } = {}) {
  return kit.tween(ms, k => {
    if (sprite.removed) return;
    const a = from(), b = to();
    sprite.set({
      x: lerp(a.x, b.x, k),
      y: lerp(a.y, b.y, k) - Math.sin(Math.PI * Math.min(1, Math.max(0, k))) * arc,
      rot: rot + spin * k,
      scale: lerp(scale[0], scale[1], k),
    });
  }, ease);
}

// Resolves on the first frame on which the condition holds.
export function until(kit, condition) {
  if (condition()) return Promise.resolve();
  return new Promise(resolve => {
    const stop = kit.frame(() => {
      if (!condition()) return;
      stop();
      resolve();
    });
  });
}
