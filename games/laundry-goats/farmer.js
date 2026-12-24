// The farmer: walks in wearing the laundry basket, gets plain white pyjamas and has them painted by three hugs.
import { farmerDefs, farmerSvg, PARTS } from './farmer-art.js';
import { lerp, paintFront } from './shapes.js';
import { Spring } from './spring.js';

const RANGE = { trousers: [-146, 6], shirt: [-250, -86], cap: [-392, -262] };

// Turning like a sheet of card, but never so far that only an edge is left.
const sideways = c => Math.sign(c || 1) * Math.max(0.3, Math.abs(c));

export function createFarmer(world) {
  const { kit, cloth } = world;
  const { stage } = kit;
  stage.defs(farmerDefs());
  const sprite = stage.add(farmerSvg(kit) + '<rect x="-85" y="-360" width="170" height="372" fill="transparent"/>', { ...world.layout.farmer.from, layer: 'front' });
  const el = Object.fromEntries(['man', 'noggin', 'left', 'right', 'trousers', 'shirt', 'cap', 'basket'].map(c => [c, sprite.find(`.${c}`)]));
  const pose = {
    left: new Spring(0, 13, 0.55), right: new Spring(0, 13, 0.55), lean: new Spring(0, 9, 0.5), nod: new Spring(0, 11, 0.4), turn: new Spring(0, 11, 0.4),
    knees: new Spring(1, 20, 0.7), spin: new Spring(1, 20, 0.3), wobble: new Spring(0, 24, 0.85), cap: new Spring(0, 14, 0.8),
  };
  let walking = 0;
  let along = 0; // 0 at the barn, 1 in place
  const show = (selector, on) => sprite.findAll(selector).forEach(e => e.setAttribute('display', on ? 'inline' : 'none'));

  function step(dt, t) {
    const { x, y, scale, from } = world.layout.farmer;
    const stride = walking ? Math.sin(t / 85) : 0;
    sprite.set({ x: lerp(from.x, x, along), y: lerp(from.y, y, along) - Math.abs(stride) * 9, scale, rot: stride * 3 });
    const v = Object.fromEntries(Object.entries(pose).map(([k, s]) => [k, s.step(dt)]));
    const breath = 1 + 0.008 * Math.sin(t / 480);
    el.man.setAttribute('transform', `rotate(${v.lean.toFixed(2)}) scale(${(v.spin * (2 - v.knees)).toFixed(3)} ${(v.knees * breath).toFixed(3)})`);
    el.noggin.setAttribute('transform', `translate(0 ${(v.nod * 0.5).toFixed(1)}) rotate(${v.turn.toFixed(1)} 0 -240)`);
    el.left.setAttribute('transform', `rotate(${v.left.toFixed(1)})`);
    el.right.setAttribute('transform', `rotate(${v.right.toFixed(1)})`);
    el.trousers.setAttribute('transform', `skewX(${v.wobble.toFixed(1)})`);
    el.cap.setAttribute('transform', `translate(0 -20) rotate(${v.cap.toFixed(1)} -40 -300)`);
  }

  async function shuffleIn() {
    const { x, from } = world.layout.farmer;
    const ms = 850 + 0.65 * Math.abs(x - from.x); // a bit faster when it is far
    walking = 1;
    pose.left.goal = pose.right.goal = 14;
    const slippers = kit.every(170, () => kit.sfx('rustle', { vol: 0.35, pitch: 0.7 }));
    await kit.tween(ms, k => { along = k; }, 'inOut');
    slippers();
    walking = 0;
    pose.knees.kick(-2);
  }

  // The basket and the vest vanish in a puff of clean, plain white.
  function dress() {
    kit.puff(sprite.x, sprite.y - 170 * sprite.scale, { n: 18 });
    kit.sfx('whoosh', { pitch: 1.2 });
    show('.trousers,.shirt,.cap,.sleeve,.slippers', true);
    show('.basket,.vest,.bare-legs', false);
    pose.knees.kick(4);
    pose.cap.kick(260);
  }

  function smile(on) {
    show('.smile,.glad', on);
    show('.sad,.awake', !on);
  }

  // A goat's pattern runs down over one piece of the pyjamas.
  async function paint(part, pattern, dye) {
    const [lo, hi] = RANGE[part];
    const turn = part === 'cap' && pattern === 'stripy' ? 60 : 0;
    const fill = cloth.fabric(pattern, dye, { scale: 0.86, x: pattern === 'starry' ? -38 : 5, y: lo + 6, turn });
    const wash = sprite.find(`.${part} .wash`);
    wash.innerHTML = `<path class="cover" fill="${fill}"/><path class="lip" fill="none" stroke="${cloth.deep(dye)}" stroke-width="10"/>`;
    const [cover, lip] = wash.children;
    kit.sfx('splash', { vol: 0.3, pitch: 0.6 });
    await kit.tween(620, k => {
      const front = paintFront({ edge: lerp(lo - 20, hi + 24, k), lo: -120, hi: 130, axis: 'y', phase: k * 8 });
      cover.setAttribute('d', front.cover);
      lip.setAttribute('d', front.line);
    }, 'inOut');
    lip.remove();
    cover.setAttribute('d', PARTS[part]);
    if (part === 'shirt') sprite.findAll('.sleeve-coat').forEach(s => s.setAttribute('stroke', fill));
    if (part === 'cap') show('.tassel-coat', true);
  }

  return {
    sprite, pose, step, shuffleIn, dress, smile, paint,
    // A point on the farmer, in stage units.
    at: (x, y) => ({ x: sprite.x + x * sprite.scale, y: sprite.y + y * sprite.scale }),
    armsOut(on) { pose.left.goal = pose.right.goal = on ? -78 : 0; },
    giggle() {
      kit.sfx('giggle');
      pose.knees.kick(-3.4);
      pose.wobble.kick(160);
      pose.turn.kick(180);
    },
    async twirl() {
      await kit.tween(620, k => pose.spin.jump(sideways(Math.cos(k * Math.PI * 2))), 'inOut');
      pose.spin.jump(1);
    },
  };
}
