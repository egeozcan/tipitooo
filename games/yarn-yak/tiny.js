// What was under all that wool: a very small yak in underpants.
import { tinySvg, tinyMouth } from './mup-art.js';
import { clamp } from './shapes.js';
import { slices, spring } from './motion.js';
import { twang } from './sounds.js';

const FEET = 73; // from her middle to the soles, in her own units

export function makeTiny(world, { pants, at }) {
  const { kit, slots } = world;
  const holder = kit.stage.add('', { parent: slots.mup, ...at });
  const body = kit.stage.add(`<g class="shape">${tinySvg(kit, pants)}</g>`, { parent: holder });
  const shape = body.find('.shape');
  const eyes = body.find('.eyes');
  const jelly = spring(380, 10);
  const me = { holder, body, lids: [1, 1], shiver: 0, lift: FEET, landed: false, worn: 0 };
  let look = [0, 0];
  let flat = 0; // squashed by a heavy hat
  let time = 0;

  // Each eye has its own lid: 1 = shut, 0 = wide open.
  function drawEyes() {
    eyes.innerHTML = me.lids.map((lid, i) => kit.art.eyes(i ? 21 : -21, 0, 0, lid > 0.97 ? 14 : 17,
      lid > 0.97 ? { asleep: true } : { white: true, lid: Math.max(0, lid), look })).join('');
  }

  const stop = kit.frame(dt => {
    time += dt;
    slices(dt, s => jelly.step(s));
    const cloud = world.mupCloud();
    if (me.landed) holder.set({ x: cloud.x, y: cloud.y - me.lift * body.scale });
    const shake = Math.sin(time * 0.088) * me.shiver;
    shape.setAttribute('transform', `translate(${shake.toFixed(2)} ${FEET}) scale(${(1 + jelly.value + flat * 0.5).toFixed(4)} ${(1 - jelly.value - flat).toFixed(4)}) translate(0 ${-FEET})`);
  });
  const stopChatter = kit.every(150, () => { if (me.shiver > 0.3) kit.sfx('shaker', { vol: 0.05 * me.shiver, pitch: kit.rand(0.9, 1.2) }); });

  // Down to her cloud like a feather.
  async function drift() {
    const from = { x: holder.x, y: holder.y };
    await kit.tween(900, (_, k) => {
      const c = world.mupCloud();
      const sway = Math.sin(k * Math.PI * 3) * (1 - k);
      holder.set({ x: from.x + (c.x - from.x) * k + sway * 70, y: from.y + (c.y - FEET - from.y) * k * k });
      body.set({ rot: sway * 22 });
    });
    me.landed = true;
    me.wobble();
    kit.sfx('boing');
  }

  Object.assign(me, {
    drift,
    wobble: (power = 1) => { jelly.v += 3 * power; },
    setLids(left, right = left) {
      me.lids = [left, right];
      drawEyes();
    },
    look(x, y) {
      look = [x, y];
      drawEyes();
    },
    openEye: i => kit.tween(250, k => { me.lids[i] = clamp(1 - k, 0, 1); drawEyes(); }, 'back'),
    squashFlat: q => { flat = q; },
    smile: () => { body.find('.mouth').innerHTML = tinyMouth(true); },
    slot: name => body.find(`.${name}`),
    snapWaistband() {
      twang(kit, 0);
      body.wiggle();
      jelly.v += 2;
    },
    stop() { stop(); stopChatter(); },
  });

  drawEyes();
  return me;
}

