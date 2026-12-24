// Small helpers for moving sprites between hosts and through the air.
import { lerp } from './spring.js';

export const turned = (x, y, deg) => {
  const a = (deg * Math.PI) / 180;
  return { x: x * Math.cos(a) - y * Math.sin(a), y: x * Math.sin(a) + y * Math.cos(a) };
};

// Where a sprite really is on the stage, whoever is carrying it.
export function worldPose(stage, sprite) {
  const m = sprite.el.getCTM();
  return {
    x: (m.e - stage.ox) / stage.px, y: (m.f - stage.oy) / stage.px,
    scale: Math.hypot(m.a, m.b) / stage.px, rot: (Math.atan2(m.b, m.a) * 180) / Math.PI,
  };
}

export function carry(sprite, host, at) {
  host.append(sprite.el);
  sprite.rides = true;
  sprite.set({ rot: 0, scale: 1, ...at });
}

export function release(stage, sprite, layer = 'front') {
  const pose = sprite.rides ? worldPose(stage, sprite) : null;
  stage.layers[layer].append(sprite.el);
  sprite.rides = false;
  if (pose) sprite.set(pose);
}

// Turns and squashes a sprite about a point below its origin, like something that stands there.
export const planted = (foot, { x = 0, y = 0, rot = 0, sx = 1, sy = 1 }) => {
  const a = (rot * Math.PI) / 180;
  return { x: x + Math.sin(a) * foot * sy, y: y + foot - Math.cos(a) * foot * sy, rot, sx, sy };
};

// A jump on the spot, with a squash before and after.
export const bounce = (sprite, height, ms = 420, foot = 62) => sprite.react(ms, k => {
  if (k < 0.18) return planted(foot, { sy: 1 - 0.8 * k, sx: 1 + 0.6 * k });
  if (k > 0.8) { const a = Math.sin(((k - 0.8) / 0.2) * Math.PI) * 0.13; return planted(foot, { sy: 1 - a, sx: 1 + a }); }
  const q = Math.sin(((k - 0.18) / 0.62) * Math.PI);
  return { y: -height * q, sx: 1 - q * 0.05, sy: 1 + q * 0.07 };
}, 'settle');

// Flies to a goal that may itself move (goal is a function), in an arc, spinning.
export function flight(kit, sprite, goal, { ms = 600, height = 200, spin = 0, grow = k => k, alive = () => true } = {}) {
  const from = { x: sprite.x, y: sprite.y, scale: sprite.scale, rot: sprite.rot };
  return kit.tween(ms, k => {
    if (!alive()) return;
    const to = goal();
    sprite.set({
      x: lerp(from.x, to.x, k),
      y: lerp(from.y, to.y, k) - Math.sin(Math.PI * k) * height,
      scale: lerp(from.scale, to.scale ?? 1, grow(k)),
      rot: k === 1 ? to.rot ?? 0 : lerp(from.rot, (to.rot ?? 0) + spin, k),
    });
  }, 'linear');
}
