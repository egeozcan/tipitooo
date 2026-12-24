// How a duck becomes a hat, a fox a scarf and two bunnies a pair of slippers.
import { scarfSvg } from './mup-art.js';
import { glide } from './motion.js';
import { lerp } from './shapes.js';
import { twang } from './sounds.js';

const TWINS_LIFT = 28; // how much taller slippers make her, in her own units

export function makeWardrobe(world, tiny) {
  const { kit } = world;
  // A point of her own drawing, in stage units.
  const on = (x, y) => () => ({ x: tiny.holder.x + x * tiny.body.scale, y: tiny.holder.y + y * tiny.body.scale });
  const place = (el, x, y, scale, rot = 0) => el.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(2)}) scale(${scale})`);

  async function flyTo(creature, spot, scale, ms, arc) {
    creature.place = spot;
    creature.holder.front();
    creature.say(1.2);
    creature.stand.still();
    await creature.standUp(120);
    creature.stand.to({ scale: scale * tiny.body.scale }, ms, 'inOut');
    await glide(kit, creature.holder, spot, ms, { arc, ease: 'in' });
  }
  const warmer = () => { tiny.shiver = Math.max(0, tiny.shiver - 1); };

  // Lands with a thump and slides over her eyes, just like her old fringe. Then it notices.
  async function hat(creature) {
    const size = 0.2;
    await flyTo(creature, on(-2, -104), size, 520, 230);
    const el = tiny.slot('hat');
    creature.moveInto(el);
    kit.sfx('thud');
    kit.puff(tiny.holder.x, tiny.holder.y, { n: 6 });
    await kit.tween(90, k => { tiny.squashFlat(0.42 * k); place(el, -2, lerp(-104, -42, k), size, -4); }, 'in');
    await kit.tween(420, k => tiny.squashFlat(0.42 * (1 - k)), 'elastic');
    await kit.wait(480);
    creature.look(0, 1);
    await kit.wait(320);
    for (let i = 0; i < 3; i++) {
      kit.sfx('squeak', { pitch: 0.7 + i * 0.12, vol: 0.6 });
      const from = lerp(-42, -104, i / 3), to = lerp(-42, -104, (i + 1) / 3);
      await kit.tween(130, k => place(el, -2 + Math.sin(k * Math.PI) * (i % 2 ? 6 : -6), lerp(from, to, k), size, -4 + Math.sin(k * Math.PI) * (i % 2 ? 9 : -9)));
    }
    creature.look(0, 0);
    warmer();
  }

  // Runs once round her while she turns, and then the long tail is wound round her neck.
  async function scarf(creature) {
    const size = 0.13;
    await flyTo(creature, on(66, 20), size, 420, 90);
    kit.sfx('whoosh');
    twang(kit, 3);
    const { body } = tiny;
    body.react(560, k => ({ sx: Math.cos(k * Math.PI * 2) || 0.05 }), 'settle');
    await kit.tween(560, (_, k) => {
      const a = k * Math.PI * 2;
      creature.holder.set(on(66 * Math.cos(a), 20 + 16 * Math.sin(a))());
      if (k > 0.5 && !tiny.slot('scarf').firstChild) tiny.slot('scarf').innerHTML = `<g class="band">${scarfSvg(kit, creature.kind, creature.colour)}</g><g class="head"></g>`;
    });
    const el = tiny.slot('scarf').querySelector('.head');
    creature.body.find('.coil')?.remove();
    creature.moveInto(el);
    place(el, 68, 18, size, 4);
    tiny.wobble(1);
    kit.sfx('pop');
    warmer();
  }

  // The twins dive under her feet, one each. She tries a tiny step on either.
  async function slippers(creature) {
    const size = 0.2;
    await flyTo(creature, on(0, 96), size, 520, 120);
    const el = tiny.slot('slippers');
    creature.moveInto(el);
    const low = tiny.lift;
    place(el, 0, 76, size);
    kit.sfx('boing', { pitch: 1.3 });
    await kit.tween(260, k => { tiny.lift = lerp(low, low + TWINS_LIFT, k); }, 'back');
    for (const side of [0, 1]) {
      kit.sfx('squeak', { pitch: side ? 1.1 : 0.9 });
      tiny.body.react(240, k => ({ rot: (side ? -7 : 7) * Math.sin(k * Math.PI) }), 'settle');
      await kit.tween(240, k => creature.setTwin(side, { y: -44 * Math.sin(k * Math.PI) }), 'linear');
    }
    warmer();
  }

  return [hat, scarf, slippers];
}
