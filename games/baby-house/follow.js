// Sprites that glide to a place and then stay with it. The place is a function, read every frame,
// so a moving camera or a turned screen simply takes them along.
const lerp = (a, b, k) => a + (b - a) * k;

export function createFollowers(g) {
  const tracks = new Map();
  const follow = {};

  // where: () => ({ x, y, scale? }) in stage units. height: how high the arc on the way there is.
  follow.to = (sprite, where, ms, { easing = 'out', height = 0 } = {}) => {
    const track = { where, from: { x: sprite.x, y: sprite.y, scale: sprite.scale }, k: 0, height };
    tracks.set(sprite, track);
    return g.kit.tween(ms, k => { track.k = k; }, easing);
  };
  follow.stop = sprite => tracks.delete(sprite);
  follow.has = sprite => tracks.has(sprite);
  // The glide a sprite is on now. Whoever started one compares it later, to see if something else has taken the sprite.
  follow.current = sprite => tracks.get(sprite);
  follow.frame = () => {
    for (const [sprite, { where, from, k, height }] of tracks) {
      if (sprite.removed) { tracks.delete(sprite); continue; }
      const to = where();
      sprite.set({
        x: lerp(from.x, to.x, k),
        y: lerp(from.y, to.y, k) - Math.sin(Math.PI * Math.min(1, k)) * height,
        scale: lerp(from.scale, to.scale ?? from.scale, k),
      });
    }
  };
  return follow;
}
