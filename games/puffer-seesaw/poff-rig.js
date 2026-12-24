// Turns a handful of numbers into a drawn Poff. Nothing here decides anything: see poff.js.
import { eyesRig } from './eyes.js';
import { FRECKLES, SPIKES, poffArt } from './poff-art.js';
import { clamp, lerp, spring } from './spring.js';

const RAD = Math.PI / 180;
const between = (v, lo, hi) => clamp((v - lo) / (hi - lo), 0, 1);

export function poffRig(kit, parent) {
  const sprite = kit.stage.add(poffArt(kit), { parent });
  const one = name => sprite.find(`.${name}`);
  const move = (el, x, y, sx = 1, sy = sx, rot = 0) =>
    el.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(1)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)})`);
  const fade = (el, v) => el.setAttribute('opacity', v.toFixed(3));
  const parts = Object.fromEntries(['tail', 'body', 'belly', 'bulge', 'gloss', 'glass', 'lips', 'cap', 'ribbon'].map(k => [k, one(k)]));
  const spikes = sprite.findAll('.spike').map((el, i) => ({ el, a: SPIKES[i], out: spring({ stiffness: 420, damping: 13, value: 0.4 }), unfoldsAt: 48 + ((i * 7) % 16) * 2.7 }));
  const freckles = sprite.findAll('.freckle');
  const cheeks = sprite.findAll('.cheek');
  const fins = sprite.findAll('.fin');
  const eyes = eyesRig(kit, sprite.el);
  const mouths = Object.fromEntries(['O', 'shut', 'smile', 'blow'].map(k => [k, sprite.find(`.lips .${k}`)]));
  let shownMouth = 'smile';
  let clock = 0;

  // The point on his outline at `a` degrees clockwise from the top.
  const edge = (a, rx, ry, k = 1) => [Math.sin(a * RAD) * rx * k, -Math.cos(a * RAD) * ry * k];

  return {
    sprite,
    eyes,
    mouth: 'smile',
    onSpike: () => {},
    // S: size. rx, ry: half width and height. gulp: 0…1 while a gulp goes down, else 1. puff: how hard the cheeks bulge.
    draw(dt, { S, rx, ry, gulp = 1, puff = 0, buzz = 0, capRot = 0, capLift = 0, drag = 0, ribbon = 1, flap = 1 }) {
      clock += dt;
      for (const s of spikes) {
        const goal = S >= s.unfoldsAt ? 1 : 0.42;
        if (goal !== s.out.goal && goal === 1) this.onSpike();
        s.out.goal = goal;
        const k = ((5 + 0.085 * S) / 38) * s.out.step(dt);
        const [x, y] = edge(s.a, rx, ry, 0.985);
        // Pointing straight out of an ellipse, with the tips trailing behind when he moves.
        const out = Math.atan2(Math.sin(s.a * RAD) / rx, Math.cos(s.a * RAD) / ry) / RAD;
        move(s.el, x, y, lerp(k, 0.6 + S * 0.0042, 0.35), k, out + drag * Math.sin(out * RAD) * 14);
      }
      move(parts.body, 0, 0, rx / 100, ry / 100);
      move(parts.belly, 0.03 * rx, 0.4 * ry, rx / 100, ry / 100);
      const down = lerp(0.2, 0.62, gulp);
      move(parts.bulge, 0.03 * rx, down * ry, (0.1 + 0.16 * Math.sin(Math.PI * gulp)) * rx / 60, (0.1 * Math.sin(Math.PI * gulp) * ry) / 60);
      fade(parts.bulge, Math.sin(Math.PI * gulp) * 0.6);

      const pale = between(S, 90, 170);
      freckles.forEach((el, i) => {
        const [fx, fy, k] = FRECKLES[i];
        const spread = 1 + 0.05 * pale;
        move(el, fx * rx * spread, fy * ry * spread, k * (0.42 + 0.0052 * S));
        fade(el, lerp(1, 0.45, pale));
      });
      move(parts.gloss, -0.52 * rx, -0.6 * ry, rx * 0.0016, ry * 0.0013, -36);
      fade(parts.gloss, 0.85 * between(S, 70, 150));
      const onGlass = between(S, 190, 250);
      move(parts.glass, -0.55 * rx, 0.5 * ry, (0.34 * S * onGlass) / 100 + 0.0001);
      fade(parts.glass, onGlass > 0 ? 0.95 : 0);

      const face = 0.05 * rx; // he looks a little to the right, to his friend
      const eyeR = 9 + 0.06 * S;
      const gap = Math.max(0.7 * rx, eyeR * 2.15);
      for (const side of [-1, 1]) eyes.place(side, face + (side * gap) / 2, -0.28 * ry, eyeR);
      eyes.step(dt);
      const cheek = S * lerp(0.13, 0.25, puff);
      cheeks.forEach((el, i) => move(el, face + (i ? 1 : -1) * 0.56 * rx, 0.1 * ry, cheek / 100, (cheek * 0.84) / 100));

      if (shownMouth !== this.mouth) {
        mouths[shownMouth].setAttribute('display', 'none');
        mouths[this.mouth].removeAttribute('display');
        shownMouth = this.mouth;
      }
      const swallow = this.mouth === 'O' ? 1 + 0.16 * Math.sin(Math.PI * Math.min(1, gulp * 1.6)) : 1;
      move(parts.lips, face, 0.16 * ry, ((14 + 0.13 * S) / 100) * swallow);

      const [cx, cy] = edge(4, rx, ry);
      move(parts.cap, cx, cy + 5 - capLift, 1, 1, 6 + capRot);
      parts.ribbon.setAttribute('transform', `translate(-20 -6) scale(${ribbon}) rotate(${(Math.sin(clock / 260) * 7 - drag * 40).toFixed(1)})`);
      const beat = buzz ? Math.sin(clock * 0.075) * 34 : Math.sin(clock / 130) * 16 * flap;
      const [tx, ty] = edge(-84, rx, ry, 0.97);
      move(parts.tail, tx, ty, 1, 1, Math.sin(clock / 190) * 10 + drag * 16);
      fins.forEach((el, i) => {
        const side = i ? 1 : -1;
        const [x, y] = edge(side * 122, rx, ry, 0.95);
        move(el, x, y, 0.92, 0.92, side * (22 + beat));
      });
    },
  };
}
