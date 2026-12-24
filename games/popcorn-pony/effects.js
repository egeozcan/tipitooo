// Flying straw, for landings, slides and touches on nothing in particular.
export function createEffects(kit) {
  const { color, stage } = kit;
  const TONES = [color.sun.light, color.sand.base, color.sun.base, color.sand.shade];

  function blade(x, y, power) {
    const w = kit.rand(11, 20);
    const sprite = stage.add(`<path d="M${-w} 0Q0-6 ${w} 0" stroke="${kit.pick(TONES)}" stroke-width="5.5" stroke-linecap="round" fill="none" pointer-events="none"/>`, { x, y, rot: kit.rand(0, 180), layer: 'front' });
    const dx = kit.rand(-120, 120) * power, up = kit.rand(70, 170) * power, spin = kit.rand(-500, 500), rot = sprite.rot;
    kit.tween(kit.rand(480, 760), k => sprite.set({
      x: x + dx * k, y: y - 4 * up * k * (1 - k) + 40 * k, rot: rot + spin * k, opacity: k < 0.7 ? 1 : (1 - k) / 0.3,
    }), 'linear').then(() => sprite.remove());
  }

  return {
    straw(x, y, n = 4, power = 1) {
      for (let i = 0; i < n; i++) blade(x + kit.rand(-40, 40), y, power);
    },
  };
}
