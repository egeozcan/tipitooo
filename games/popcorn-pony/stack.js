// The hay stack, and the four odd places above it: roof, weathervane and two clouds.
import { clamp } from './art-base.js';
import { cloudWidth, hayColumnSvg, tagSvg, vaneSvg } from './art-farm.js';
import { Spring } from './motion.js';

const NOTE_ONLY = 0.25;

export function createStack(kit, layout, sounds) {
  const { stage } = kit;
  const columns = []; // columns[i] is the pile with i bales
  const tags = new Map(); // spot -> its paper tag
  const vane = stage.add(vaneSvg(kit), { layer: 'back' });
  const vaneTouch = stage.add('<circle cy="26" r="70" fill="transparent"/>', { layer: 'back' });
  const pig = vane.find('.pig');
  const clouds = [0, 1].map(() => stage.add('', { layer: 'back' }));
  const vaneSpin = new Spring(0, 5, 0.75);
  let above = null; // draws tags above everything they label

  function addColumn(i) {
    const sprite = stage.add('');
    if (columns.length) sprite.el.parentNode.insertBefore(sprite.el, columns[1].sprite.el);
    const column = { sprite, dip: new Spring(0, 26, 0.68), flash: new Spring(0, 9, 0), puff: new Spring(1, 20, 0.5), fall: 0, was: '' };
    columns[i] = column;
    draw(i);
    return column;
  }

  function draw(i) {
    const c = columns[i];
    c.sprite.art(hayColumnSvg(kit, i, layout.bale));
    c.top = c.sprite.find('.top');
    c.light = c.sprite.find('.flash');
    c.was = '';
  }

  function place(c, i) {
    const spot = layout.spot(i);
    c.sprite.set({ x: spot.x, y: spot.y + c.dip.value * 0.55 - c.fall, scale: layout.squeeze });
    const { h } = layout.bale;
    const squash = clamp(1 - c.dip.value / h, 0.6, 1.25);
    const looks = `translate(0 ${(h * (1 - squash)).toFixed(1)}) scale(${(c.puff.value * (2 - squash)).toFixed(3)} ${squash.toFixed(3)})`;
    if (looks !== c.was) c.top.setAttribute('transform', (c.was = looks));
    c.light.setAttribute('opacity', clamp(c.flash.value).toFixed(2));
  }

  kit.frame(dt => {
    columns.forEach((c, i) => {
      for (const spring of [c.dip, c.flash, c.puff]) spring.step(dt);
      place(c, i);
    });
    vaneSpin.step(dt);
    pig.setAttribute('transform', `scale(${Math.cos((vaneSpin.value * Math.PI) / 180).toFixed(3)} 1)`);
    for (const [i, tag] of tags) if (!tag.leaving) tag.sprite.set(tagSpot(i));
  });

  function tagSpot(i) {
    const s = layout.spot(i);
    if (layout.kind(i) !== 'bale') return { x: s.x, y: s.y + 34 };
    return { x: s.x, y: s.y + (layout.bale.h * layout.squeeze) / 2 + 4 };
  }

  const stack = {
    columns, vane, vaneTouch, clouds,
    set tagsAbove(sprite) { above = sprite; },
    rebuild() {
      columns.forEach((c, i) => draw(i));
      vane.set(layout.spot(layout.bales + 2));
      vaneTouch.set(layout.spot(layout.bales + 2));
      clouds.forEach((cloud, i) => {
        const s = layout.spot(layout.bales + 3 + i);
        cloud.art(kit.art.cloud(cloudWidth(s.s)));
        cloud.set({ x: s.x, y: s.y + 34 });
      });
    },

    // Something touches spot i: it gives way, lights up and plays its own note.
    press(i, { vol = 0.6, dip = 10, flash = true } = {}) {
      const kind = layout.kind(i);
      if (vol) sounds.bale(i, vol);
      if (kind === 'bale') {
        const c = columns[i];
        c.dip.jump(c.dip.value, dip * 28);
        if (flash) c.flash.jump(1);
      } else if (kind === 'vane') vaneSpin.velocity += 1500;
      else if (kind === 'cloud') clouds[i - layout.bales - 3].squash();
    },
    // Ten kernels make the whole stack tremble.
    rattle() { columns.forEach(c => { c.dip.velocity += 60; }); },
    spinVane() { vaneSpin.goal += 360; },

    tag(i, n, ms = 0) {
      stack.untag(i);
      const sprite = stage.add(tagSvg(kit, n), { ...tagSpot(i), scale: 0 });
      if (above) above.el.parentNode.insertBefore(sprite.el, above.el);
      const tag = { sprite };
      tags.set(i, tag);
      sprite.to({ scale: layout.bales > 5 ? 0.93 : 1 }, 220, 'back');
      if (ms) kit.after(ms, () => { if (tags.get(i) === tag) stack.untag(i); });
    },
    untag(i) {
      const tag = tags.get(i);
      if (!tag) return;
      tags.delete(i);
      tag.leaving = true;
      tag.sprite.to({ scale: 0 }, 160).then(() => tag.sprite.remove());
    },
    untagAll() { for (const i of [...tags.keys()]) stack.untag(i); },

    // Bales a cob would reach stay plump while it is held.
    puff(from, n) {
      columns.forEach((c, i) => { c.puff.goal = i > from && i <= from + n ? 1.12 : 1; });
    },
    unpuff() { columns.forEach(c => { c.puff.goal = 1; }); },

    // Lights up the n spots after `from`, one after another. onStep(j) runs with each.
    // go() is asked before every step, so a ladder can be called off.
    async ladder(from, n, { step = 260, tags: tagged = false, vol = 0.45, onStep, go = () => true } = {}) {
      for (let j = 1; j <= n; j++) {
        if (!go()) return;
        stack.press(from + j, { vol, dip: vol <= NOTE_ONLY ? 5 : 8 });
        if (tagged) stack.tag(from + j, j, step * (n - j) + 1300);
        onStep?.(j);
        await kit.wait(step);
      }
    },

    // The bales squeeze together and new ones drop on top.
    async growTo(n) {
      const old = layout.bales;
      for (let i = old + 1; i <= n; i++) addColumn(i).fall = 1400;
      kit.sfx('slide', { pitch: 0.7, vol: 0.5 });
      layout.bales = n;
      await layout.resize(500);
      for (let i = old + 1; i <= n; i++) await drop(columns[i], i);
    },
    // Back to five: the extra piles tumble down with the sledge.
    async shrinkTo(n) {
      for (let i = layout.bales; i > n; i--) {
        const { sprite } = columns[i];
        columns.length = i;
        layout.bales = i - 1;
        stack.untag(i);
        kit.sfx('thud', { pitch: 1.1 });
        kit.puff(sprite.x, sprite.y + 120, { color: kit.color.sand.base });
        sprite.to({ y: sprite.y + 700, rot: 25, opacity: 0 }, 420, 'in').then(() => sprite.remove());
        await kit.wait(140);
      }
      await layout.resize(400);
    },
  };

  async function drop(column, i) {
    await kit.tween(260, k => { column.fall = 1400 * (1 - k); }, k => k * k);
    column.dip.jump(12, 200);
    kit.sfx('thud');
    sounds.bale(i);
    kit.puff(column.sprite.x, layout.place().ground, { color: kit.color.sand.base });
  }

  for (let i = 1; i <= layout.bales; i++) addColumn(i);
  return stack;
}
