// One corn cob. It always has five kernels in the drawing and shows as many as it counts.
import { COB_PARTS, KERNEL_STEP, cobShape, cobSvg, coreSvg } from './art-corn.js';
import { Spring } from './motion.js';

const KERNEL_Y = 2;

export function createCob(kit, { n, at }) {
  const { stage } = kit;
  const sprite = stage.add(`<g class="bob">${cobSvg(kit, n)}</g>`, { ...at, layer: 'front' });
  const bob = sprite.find('.bob');
  const shade = sprite.find('.shade');
  const parts = COB_PARTS.map(name => [name, sprite.find(`.${name}`)]);
  const kernels = sprite.findAll('.k').map((el, i) => ({ el, x: new Spring(0, 24, 0.5), size: new Spring(i < n ? 1 : 0, 26, 0.55), hop: new Spring(0, 24, 0.55) }));
  const length = new Spring(n, 24, 0.35);
  const grow = new Spring(0, 20, 0.5);
  const lift = new Spring(0, 24, 0.5);
  const lean = new Spring(0, 14, 0.6);
  const slot = i => (i - (cob.n - 1) / 2) * KERNEL_STEP;
  let follow = null;
  let drawn = '';

  const cob = {
    n, sprite, eaten: 0,
    get held() { return sprite.dragging; },
    setKernels(count) {
      cob.n = count;
      length.goal = count;
      kernels.forEach((k, i) => { k.size.goal = i < count ? 1 : 0; });
    },
    // One kernel gives a little jump.
    hopKernel(i) { if (kernels[i]) kernels[i].hop.velocity -= 420; },
    hop(height = 1) {
      lift.velocity -= 420 * height;
      lean.velocity += kit.pick([-1, 1]) * 90;
    },
    raise(on) { lift.goal = on ? -10 : 0; },
    bite(i) {
      kernels[i].size.goal = 0;
      kernels[i].size.jump(0);
      cob.eaten++;
    },
    kernelX: i => kernels[i].x.value,
    // From now on he holds it: no more shadow on the ground.
    follow(fn) {
      follow = fn;
      shade.remove();
    },
    leave() { grow.goal = 0; grow.bounce = 0.1; return kit.wait(260).then(() => cob.remove()); },
    remove() {
      stop();
      sprite.remove();
    },
    // What is left when he has finished: it flips over his shoulder.
    async flipCore(from) {
      cob.remove();
      const core = stage.add(`<g pointer-events="none">${coreSvg(kit, n)}</g>`, { ...from, layer: 'front', scale: from.s });
      kit.after(120, () => kit.sfx('whoosh', { pitch: 1.3, vol: 0.4 }));
      await kit.tween(620, k => core.set({
        x: from.x - 210 * k, y: from.y - 520 * k * (1 - k) + 260 * k * k, rot: from.rot - 520 * k, opacity: k < 0.8 ? 1 : (1 - k) * 5,
      }), 'linear');
      core.remove();
    },
  };

  kernels.forEach((k, i) => k.x.jump(slot(i)));
  const stop = kit.frame(step);

  function step(dt) {
    kernels.forEach((k, i) => {
      k.x.goal = slot(Math.min(i, cob.n - 1));
      for (const spring of [k.x, k.size, k.hop]) spring.step(dt);
      k.el.setAttribute('transform', `translate(${k.x.value.toFixed(1)} ${(KERNEL_Y + k.hop.value).toFixed(1)}) scale(${Math.max(0, k.size.value).toFixed(3)})`);
    });
    for (const spring of [length, grow, lift, lean]) spring.step(dt);
    bob.setAttribute('transform', `translate(0 ${lift.value.toFixed(1)}) rotate(${lean.value.toFixed(1)}) scale(${Math.max(0, grow.value).toFixed(3)})`);
    shade.setAttribute('transform', `translate(0 ${(-lift.value).toFixed(1)})`);
    drawBody(length.value);
    if (follow) sprite.set(follow());
  }

  function drawBody(size) {
    const key = size.toFixed(2);
    if (key === drawn) return;
    drawn = key;
    const shape = cobShape(Math.max(0.6, size));
    for (const [name, el] of parts) el.setAttribute('d', shape[name]);
    shade.setAttribute('rx', 23 * size + 30);
  }

  grow.goal = 1;
  step(0); // so that it is never seen unfinished
  return cob;
}
