// A knitted creature: puffs up from its straight outline, grows its parts, does something daft, and
// lives on a cloud afterwards.
import { creatureSvg, wool, shapeOf, isTwins, faceOf, coilSvg, shineOf } from './creatures.js';
import { eyePair } from './eyes.js';
import { NOISES } from './sounds.js';
import { glide, leap, scaleRound } from './motion.js';
import { ACTS } from './acts.js';

export function makeCreature(world, kind, colour) {
  const { kit } = world;
  const shape = shapeOf(kind);
  const twins = isTwins(kind);
  const [, , gap, r] = faceOf(kind);
  const holder = kit.stage.add('', world.frame());
  // `stand` is its size in the scene; `body` acts, in its own units, whatever that size is.
  const stand = kit.stage.add('', { parent: holder });
  const body = kit.stage.add(`<g class="joined"></g>${creatureSvg(kit, kind, colour)}`, { parent: stand });
  const whos = body.findAll('.who');
  const skins = twins ? body.findAll('.joined') : body.findAll('.wool');
  const faces = body.findAll('.eyes');
  const me = { kind, colour, twins, holder, stand, body, whos, eyes: [], split: !twins, place: world.frame, busy: false };

  let pokes = 0;
  const parts = [...whos].map(who => [...who.querySelectorAll('.part')]);
  const at = el => [Number(el.dataset.x), Number(el.dataset.y)];
  const hide = el => scaleRound(el, ...at(el), 0);
  parts.flat().forEach(hide);
  if (twins) whos.forEach(who => { who.querySelector('.wool').setAttribute('display', 'none'); });

  const grow = (el, ms = 480) => kit.tween(ms, k => scaleRound(el, ...at(el), Math.max(0, k)), 'back');
  const isBehind = el => el.parentNode.classList.contains('behind');

  Object.assign(me, {
    // k: how plump, yarn: how thick its rim, fill: how solid.
    puff(k, yarn, fill) {
      skins.forEach(el => { el.innerHTML = wool(kit, colour, shape, { k, yarn, fill, shine: k > 0.95 && !twins ? shineOf(kind) : '' }); });
    },
    openEyes() {
      me.eyes = faces.map(el => eyePair(kit, el, { gap, r }));
    },
    mood: (next, ms) => me.eyes.forEach(e => (ms ? e.flash(next, ms) : e.set(next))),
    look: (x, y) => me.eyes.forEach(e => e.look(x, y)),
    // The i-th part of everybody; false once there are none left. Twins keep their ears for the split.
    growPart(i) {
      const next = parts.map(list => list.filter(el => !twins || !isBehind(el))[i]).filter(Boolean);
      next.forEach(el => grow(el));
      return next.length > 0;
    },
    say: (pitch = 1) => NOISES[kind](kit, pitch),
    // One piece of wool becomes two.
    splitUp() {
      skins[0].innerHTML = '';
      me.split = true;
      whos.forEach((who, i) => {
        who.querySelector('.wool').removeAttribute('display');
        parts[i].filter(isBehind).forEach(el => grow(el, 700));
      });
    },
    setTwin(i, { x = 0, y = 0, rot = 0, sx = 1, sy = 1 }) {
      whos[i].setAttribute('transform', `translate(${((i ? 160 : -160) + x).toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);
    },
    async act() {
      me.busy = true;
      await ACTS[kind]({ kit, me, shape });
      me.busy = false;
    },
    // Whole turns are invisible, so standing up means the nearest of those.
    async standUp(ms = 420) {
      await body.to({ rot: Math.round(body.rot / 360 + 0.01) * 360, x: 0, y: 0, scale: 1 }, ms, 'inOut');
      body.set({ rot: 0 });
    },
    // Now and then a tap gets the whole daft act instead of a squeak.
    poke() {
      world.quiet();
      if (me.busy) return me.say(1.2);
      if (++pokes % 3 === 2 && me.stand.scale < 0.9) return me.act().then(() => me.standUp());
      body.squash();
      me.say(kit.rand(0.9, 1.15));
      me.mood('happy', 500);
    },
    jump: (height = 40) => leap(body, height),
    // The long tail is wound up behind it from now on.
    coil() {
      const back = whos[0].querySelector('.behind');
      back.insertAdjacentHTML('afterbegin', `<g class="coil">${coilSvg(kit, kind, colour)}</g>`);
      const el = back.querySelector('.coil');
      kit.tween(420, k => scaleRound(el, 150, 150, Math.max(0, k)), 'back');
    },
    async settleAt(place, scale, { ms = 900, arc = 140 } = {}) {
      me.place = place;
      me.standUp(ms);
      stand.to({ scale }, ms, 'inOut');
      await glide(kit, holder, place, ms, { arc });
      body.squash();
      stand.breathe(0.025, 2300);
    },
    relayout: () => { if (!holder.gliding && !holder.removed) holder.set(me.place()); },
    // Moves into somebody else's picture: from now on it is part of `el`, and still answers there.
    moveInto(el) {
      stand.still();
      el.append(body.el);
      holder.remove();
      kit.tap(body, me.poke);
    },
    // Rolled up asleep it is drawn anew; this one is gone.
    remove() {
      me.eyes.forEach(e => e.stop());
      holder.remove();
      me.removed = true;
    },
  });

  kit.tap(holder, me.poke, { hit: 75 });
  return me;
}
