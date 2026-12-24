// A bubble that wobbles up from a hiccup.
import { guideBubble } from './art-things.js';

export async function hiccupBubble(kit, { x, y }, r = 13) {
  const drift = kit.rand(-24, 24);
  const s = kit.stage.add(guideBubble(kit, r), { x, y, scale: 0.3, layer: 'fx' });
  s.to({ scale: 1 }, 160, 'back');
  await kit.tween(900, k => s.set({ x: x + Math.sin(k * 9) * 9 + drift * k, y: y - 130 * k, opacity: 1 - k ** 4 }), 'linear');
  s.remove();
}
