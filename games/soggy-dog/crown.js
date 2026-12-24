// What grows on Waffle: a sprout per round, then the ten buds and flowers of the garden dog.
import { flowerArt, sproutArt, leafPair, FLOWER_TINT } from './bits-art.js';
import { spring } from './spring.js';

const f = v => v.toFixed(2);

// Where the ten grow. The first three are the sprouts he has been wearing since rounds 1 to 3.
const PLACES = [
  { on: 'crown', x: -40, y: 14, tilt: -20 }, { on: 'crown', x: 2, y: 0, tilt: 2 }, { on: 'crown', x: 42, y: 13, tilt: 22 },
  { on: 'garden', x: -62, y: -30, tilt: -38 }, { on: 'garden', x: 62, y: -30, tilt: 38 }, { on: 'garden', x: -76, y: 2, tilt: -58 },
  { on: 'garden', x: 78, y: 2, tilt: 56 }, { on: 'garden', x: -92, y: 36, tilt: -74 }, { on: 'garden', x: 92, y: 36, tilt: 74 },
  { on: 'nose', x: 0, y: -22, tilt: 0 },
];

export function createCrown(kit, dog) {
  const { rig } = dog;
  const buds = [];
  const stalk = kit.color.leaf.shade;

  function host(on) {
    if (on === 'crown') return rig.el.crown;
    return on === 'nose' ? rig.el.nose : rig.el.garden;
  }
  const looks = {
    sprout: () => `<g transform="scale(1.15)">${sproutArt(kit)}</g>`,
    bud: b => `<path d="M0 2C2-10-2-20 0-32" fill="none" stroke="${stalk}" stroke-width="7" stroke-linecap="round"/><g transform="translate(0 -12)">${leafPair(kit, 0.5)}</g><path d="M0-58C13-50 16-38 11-29H-11C-16-38-13-50 0-58Z" fill="${kit.color[FLOWER_TINT[b.kind]].base}"/><path d="M-14-36C-10-46 10-46 14-36C12-24-12-24-14-36Z" fill="${stalk}"/>`,
    flower: b => `<path d="M0 2C2-10-2-20 0-34" fill="none" stroke="${stalk}" stroke-width="7" stroke-linecap="round"/><g transform="translate(0 -10)">${leafPair(kit, 0.5)}</g><g transform="translate(0 -46) scale(.84)">${flowerArt(kit, b.kind)}</g>`,
    noseflower: b => `<g transform="translate(0 -14) scale(.8)">${flowerArt(kit, b.kind)}</g>`,
    nosebud: b => `<g transform="translate(0 12) scale(.8)">${looks.bud(b)}</g>`,
  };

  function sprout(i, kind) {
    const place = PLACES[i];
    host(place.on).insertAdjacentHTML('beforeend', `<g transform="translate(${place.x} ${place.y})"><g class="fix"><g transform="rotate(${place.tilt})"><g class="look"></g></g></g></g>`);
    const el = host(place.on).lastElementChild;
    const bud = { i, kind, place, el, fix: el.querySelector('.fix'), look: el.querySelector('.look'), stage: '', size: spring(0, { k: 260, c: 13 }) };
    become(bud, 'sprout');
    buds.push(bud);
    return bud;
  }
  function become(b, stage) {
    b.stage = stage;
    b.look.innerHTML = looks[b.place.on === 'nose' && stage !== 'sprout' ? `nose${stage}` : stage](b);
    b.size.set(0.2);
    b.size.goal = 1;
  }
  return {
    buds, sprout, become,
    point(b) {
      const m = b.look.getCTM(), { px, ox, oy } = kit.stage;
      const up = b.stage === 'sprout' ? -14 : -34;
      return { x: (m.a * 0 + m.c * up + m.e - ox) / px, y: (m.d * up + m.f - oy) / px };
    },
    step(dt, t) {
      const s = Math.min(dt, 50) / 1000;
      for (const b of buds) {
        b.size.step(s);
        const snore = b.snore ? 1 + Math.sin(t / 420) * 0.22 : 1;
        b.look.setAttribute('transform', `rotate(${f(Math.sin(t / 500 + b.i) * 4 - rig.swing * 0.5)}) scale(${f(Math.max(0.01, b.size.value * snore))})`);
        // On his squashed sleeping body the flowers keep their own shape.
        if (b.place.on === 'garden') b.fix.setAttribute('transform', `scale(${f(1 / rig.bodyScale.w)} ${f(1 / rig.bodyScale.h)})`);
      }
    },
    drop(b) { b.el.remove(); buds.splice(buds.indexOf(b), 1); },
  };
}
