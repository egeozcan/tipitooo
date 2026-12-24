// Dumpling falls head first into a drift of popcorn. Only two ears stick out.
import { clamp, lerp } from './art-base.js';
import { driftSvg } from './art-farm.js';
import { ear, earShape } from './art-pony.js';
import { LINES } from './lines.js';
import { arc, until } from './motion.js';

const BIG = 1.5; // his size in the last picture
const PATIENCE = 3000;

export function createHideout(kit, farm, tints) {
  const { stage } = kit;
  const { layout, pony, chicks, popcorn, audience, sounds, effects } = farm;
  const which = kit.int(0, 2);
  const at = () => layout.place().drifts[which];
  const finish = () => ({ ...layout.place().finish, s: BIG });
  let drift = null;
  let found = false;
  let air = 0; // in both ears

  function drawEars() {
    const ears = [['earL', -1], ['earR', 1]].map(([name, side]) => {
      const el = drift.find(`.${name}`);
      return { el, side, parts: ['outer', 'inner', 'gloss'].map(p => [p, el.querySelector(`.${p}`)]) };
    });
    kit.frame((dt, t) => {
      if (drift.removed) return;
      for (const { el, side, parts } of ears) {
        const flick = Math.max(0, Math.sin(t / 300 + side)) ** 6 * 22 + (air > 0.2 ? 12 * Math.sin(t * 0.088) : 0);
        el.setAttribute('transform', `translate(${side * 34} -44) rotate(${(side * (16 + flick)).toFixed(1)}) scale(1.5)`);
        for (const [part, shape] of parts) shape.setAttribute('d', earShape[part](clamp(air, 0, 1.3)));
      }
    });
  }

  return {
    get found() { return found; },
    point: () => ({ x: at().x, y: at().y - 30 }),

    async fallIn() {
      sounds.whistle(900);
      pony.show();
      pony.pose('splits', 'normal');
      pony.open(1, 1.2);
      pony.grown.goal = 1;
      pony.spinBy(180);
      await pony.travel(k => ({ x: at().x, y: lerp(stage.view.y - 260, at().y + 60, k), s: 1.1, ground: at().y + 40 }), 900, 'in');
      pony.spinBy(0);
      pony.hide();
      kit.sfx('thud', { pitch: 0.7 });
      kit.sfx('splash', { pitch: 0.7, vol: 0.4 });
      kit.puff(at().x, at().y, { n: 16 });
      audience.applaud();
      chicks.all.forEach(c => chicks.jump(c, 90));
      drift = stage.add(`${ear('earL', kit)}${ear('earR', kit)}${driftSvg(kit)}<circle cy="-30" r="120" fill="transparent"/>`, { ...at(), layer: 'front', scale: 0 });
      drawEars();
      kit.onLayout(() => { if (!drift.removed) drift.set(at()); });
      kit.tap(drift, () => { found = true; });
      await drift.to({ scale: 1 }, 320, 'back');
    },

    // Resolves when the child pokes the ears, or after a while by itself.
    async discovered() {
      let age = 0;
      const clock = kit.frame(dt => { age += dt; });
      await until(kit, () => found || age > PATIENCE);
      clock();
      found = true;
    },

    async burstOut() {
      sounds.inhale(320);
      await kit.tween(320, k => { air = k; }, 'back');
      const from = { ...at(), s: 0.9 };
      drift.to({ scale: 1.5, opacity: 0 }, 220).then(() => drift.remove());
      sounds.pop(6, true);
      kit.puff(from.x, from.y, { n: 18, color: tints[0] });
      for (let i = 0; i < 10; i++) popcorn.drop({ x: from.x + kit.rand(-40, 40), y: from.y - 30 }, kit.pick(tints));
      pony.wearWig();
      pony.show();
      pony.squash(1.4);
      pony.pose('wide', 'happy');
      pony.open(1);
      pony.lookAt(null);
      await pony.travel(k => {
        pony.spinBy(360 * k);
        return { ...arc(from, finish(), 260)(k), ground: finish().y };
      }, 620);
      pony.spinBy(0);
      pony.goWhere(finish);
      pony.squash(0.6);
      pony.pose('bottom', 'happy');
      kit.sfx('thud');
      kit.puff(finish().x, finish().y, { n: 14 });
    },

    async tadaa() {
      const { x, y } = finish();
      sounds.grandFanfare();
      kit.say(LINES.tada);
      pony.squash(1.2);
      audience.applaud(4);
      chicks.squeal();
      [[-240, -300], [240, -340], [0, -430]].forEach(([dx, dy], i) => kit.after(i * 160, () => kit.sparkle(x + dx, y + dy, { n: 16 })));
      effects.straw(x, y, 10, 1.6);
      await kit.wait(1600);
    },
  };
}
