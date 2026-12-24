// Small pieces of movement shared by everything that lives in this sky.
import { lerp } from './shapes.js';

// Steps in slices of 16 ms, so that one slow frame can't make a spring explode.
export function slices(dt, step) {
  for (let left = dt; left > 0; left -= 16) step(Math.min(left, 16) / 1000);
}

// A damped spring for one number. `pull` is its stiffness, `drag` how soon it calms down.
export function spring(pull, drag, value = 0) {
  return {
    v: 0,
    value,
    goal: value,
    step(s) {
      this.v += ((this.goal - this.value) * pull - this.v * drag) * s;
      this.value += this.v * s;
    },
  };
}

// Crouch, jump, land: works on top of any other movement and may be spammed.
export const leap = (sprite, height, ms = 560) => sprite.react(ms, k => {
  if (k < 0.2) {
    const q = Math.sin((k / 0.2) * Math.PI * 0.5);
    return { sx: 1 + 0.15 * q, sy: 1 - 0.2 * q, y: height * 0.08 * q };
  }
  if (k < 0.78) {
    const q = (k - 0.2) / 0.58;
    const stretch = Math.abs(1 - 2 * q) * 0.13;
    return { sx: 1 - stretch, sy: 1 + stretch, y: -4 * q * (1 - q) * height };
  }
  const q = (k - 0.78) / 0.22;
  const a = Math.sin(q * Math.PI) * 0.17;
  return { sx: 1 + a, sy: 1 - a };
}, 'settle');

// Moves a sprite to a place that is looked up on every frame, so turning the screen can't send it astray.
export async function glide(kit, sprite, place, ms, { ease = 'inOut', arc = 0 } = {}) {
  const from = { x: sprite.x, y: sprite.y };
  const id = (sprite.gliding = {});
  await kit.tween(ms, (k, raw) => {
    if (sprite.gliding !== id) return;
    const to = place();
    sprite.set({ x: lerp(from.x, to.x, k), y: lerp(from.y, to.y, k) - Math.sin(Math.PI * raw) * arc });
  }, ease);
  if (sprite.gliding === id) sprite.gliding = null;
}

// Scales a part of a picture round its own anchor.
export function scaleRound(el, x, y, sx, sy = sx, rot = 0) {
  el.setAttribute('transform', `translate(${x} ${y}) rotate(${rot.toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(${-x} ${-y})`);
}

export const unit = (from, to) => {
  const dx = to.x - from.x, dy = to.y - from.y;
  const d = Math.hypot(dx, dy) || 1;
  return { x: dx / d, y: dy / d };
};
