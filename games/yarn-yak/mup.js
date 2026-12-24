// Mup in motion. All her comedy is in her body; her face never moves.
import { FULL, HORN_SPOTS, coatSvg, backSvg, hornsSvg, hoovesSvg, faceSvg } from './mup-art.js';
import { treasureNames, treasureSvg } from './art.js';
import { clamp, lerp } from './shapes.js';
import { slices, spring, unit } from './motion.js';

const LEGS = 24; // how far her hooves stick out below the wool
const EDGE = 70; // how close to the edge of the safe box she may be towed ...
const HORNS = 45; // ... and what her horns need on top of that

export function makeMup(world, { colour, radius }) {
  const { kit, slots } = world;
  const root = kit.stage.add(
    '<g class="tilt"><g class="turn"><g class="horns"></g><g class="hooves"></g><g class="coat"></g><g class="back" display="none"></g><g class="face"></g></g></g>',
    { parent: slots.mup },
  );
  const part = Object.fromEntries(['tilt', 'turn', 'horns', 'hooves', 'coat', 'back', 'face'].map(k => [k, root.find(`.${k}`)]));
  part.horns.innerHTML = hornsSvg(kit);
  part.hooves.innerHTML = hoovesSvg(kit);

  const me = { root, colour, radius, flying: false, removed: false };
  const lean = spring(130, 9);
  const jelly = spring(420, 11);
  const speed = { x: 0, y: 0 };
  let pull = null; // where the yarn is being dragged to, while it is
  let anchor = null; // where the thread tows her, while she flies
  let twirl = null;
  let chin = 0;
  let roll = 0;
  let tired = null;

  function dress(next) {
    me.colour = next;
    part.coat.innerHTML = coatSvg(kit, next);
    part.back.innerHTML = backSvg(kit, next);
    part.face.innerHTML = faceSvg(kit, next);
  }

  // Her horns, face and hooves shrink more slowly than her wool.
  const headSize = () => Math.max(0.62, 0.45 + 0.55 * (me.radius / FULL));

  function draw() {
    const wide = me.radius / FULL;
    const head = headSize();
    const R = me.radius;
    const nod = `rotate(${chin.toFixed(2)} 0 ${(R * 0.5).toFixed(1)})`;
    const stretch = pull ? clamp(pull.far / 700, 0, 1) * 0.1 : 0;
    const sx = 1 + jelly.value + stretch, sy = 1 - jelly.value - stretch * 0.4;
    const feet = me.flying ? 0 : R + LEGS; // on the ground she squashes towards her hooves
    part.tilt.setAttribute('transform', `translate(0 ${feet}) rotate(${(lean.value + roll).toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(0 ${-feet})`);
    const turn = twirl === null ? 1 : Math.cos(twirl * Math.PI * 2);
    part.turn.setAttribute('transform', `scale(${(Math.sign(turn) * Math.max(0.1, Math.abs(turn))).toFixed(3)} 1)`);
    part.face.setAttribute('display', turn < 0 ? 'none' : 'inline');
    part.back.setAttribute('display', turn < 0 ? 'inline' : 'none');
    part.horns.setAttribute('transform', `${nod} translate(0 ${(-0.86 * R).toFixed(1)}) scale(${head.toFixed(3)})`);
    part.hooves.setAttribute('transform', `translate(0 ${R.toFixed(1)}) scale(${head.toFixed(3)} ${me.flying ? 1.15 * head : head})`);
    part.coat.setAttribute('transform', `scale(${wide.toFixed(4)})`);
    part.back.setAttribute('transform', `scale(${wide.toFixed(4)})`);
    part.face.setAttribute('transform', `${nod} translate(0 ${(-0.1 * R).toFixed(1)}) scale(${head.toFixed(3)})`);
  }

  function tow(s) {
    const goal = anchor?.() || home();
    speed.x += ((goal.x - root.x) * 60 - speed.x * 5) * s;
    speed.y += ((goal.y - root.y) * 60 - speed.y * 5) * s;
    root.x = clamp(root.x + speed.x * s, EDGE, kit.stage.w - EDGE);
    root.y = clamp(root.y + speed.y * s, EDGE + HORNS, kit.stage.h - me.radius - LEGS);
  }

  const home = () => {
    const spot = world.mupCloud();
    return { x: spot.x, y: spot.y - LEGS - me.radius };
  };

  const stand = () => {
    if (!me.flying) root.set(home());
  };

  const stop = kit.frame(dt => {
    slices(dt, s => {
      lean.goal = me.flying ? clamp(speed.x * 0.05, -60, 60) : pull ? clamp(pull.x * 12, -12, 12) : 0;
      lean.step(s);
      jelly.step(s);
      if (me.flying) tow(s);
    });
    stand();
    root.render();
    draw();
  });

  Object.assign(me, {
    place: () => ({ x: root.x, y: root.y }),
    // On her cloud, wherever she may be flying about right now.
    home,
    horns: at => HORN_SPOTS.map(([x, y]) => ({ x: at.x + x * headSize(), y: at.y - 0.86 * me.radius + y * headSize() })),
    relayout: stand,
    // Where the yarn leaves her wool, on the side of p.
    edge(p) {
      const d = unit(root, p);
      return { x: root.x + d.x * me.radius * 0.8, y: root.y + d.y * me.radius * 0.8 };
    },
    leanTo(p) {
      const d = unit(root, p);
      pull = { x: d.x, far: Math.hypot(p.x - root.x, p.y - root.y) };
    },
    letGo: () => { pull = null; },
    // Her cloud was tapped.
    bounce() { me.wobble(-1.2); me.chinUp(); },
    wobble: (power = 1) => { jelly.v += 3.4 * power; },

    shrinkTo(radius) {
      const from = me.radius;
      const id = (me.shrinking = {});
      kit.tween(400, k => { if (me.shrinking === id) me.radius = lerp(from, radius, k); }, 'back');
    },
    async twirl(ms = 520) {
      const id = (me.twirling = {});
      await kit.tween(ms, k => { if (me.twirling === id) twirl = k; }, 'inOut');
      if (me.twirling !== id) return;
      twirl = null;
      me.chinUp();
    },
    // As if nothing had happened.
    chinUp() {
      tired?.();
      tired = kit.after(350, () => {
        if (me.removed) return;
        kit.tween(420, (_, k) => { chin = -6 * Math.min(1, Math.sin(Math.PI * k) * 1.8); });
        kit.sfx('shaker', { vol: 0.12, pitch: 0.7 });
        kit.puff(root.x - me.radius * 0.1, root.y + me.radius * 0.1, { n: 2, color: '#D9D2F5' });
      });
    },
    // One round's wool is used up: its scraps fly off and the next colour was underneath all along.
    changeCoat(next) {
      kit.puff(root.x, root.y, { color: kit.color[me.colour].base, n: 14 });
      kit.sfx('rustle');
      dress(next);
      me.wobble(1.3);
      me.chinUp();
    },
    lift(getAnchor) {
      if (!me.flying) {
        kit.sfx('pop');
        kit.puff(root.x, root.y + me.radius, { n: 7 });
        speed.y = -420;
      }
      me.flying = true;
      anchor = getAnchor;
    },
    rollOver: () => kit.tween(1500, k => { roll = 360 * k; }, 'inOut').then(() => { roll = 0; }),
    remove() {
      me.removed = true;
      me.relayout = () => {};
      stop();
      root.remove();
    },
  });

  let pocket = [];
  let last = '';
  function dropTreasure() {
    if (!pocket.length) pocket = kit.shuffle(treasureNames);
    if (pocket[0] === last) pocket.reverse();
    last = pocket.shift();
    tumble(world, last, root.x, root.y, me.radius);
  }
  me.poke = () => {
    world.quiet();
    me.wobble(1.5);
    kit.sfx('rustle');
    dropTreasure();
    me.chinUp();
  };
  kit.tap(root, me.poke, { hit: 75 });

  dress(colour);
  stand();
  draw();
  return me;
}

const CLATTER = {
  spoon: kit => kit.sfx('ding'),
  bird: kit => kit.sfx('squeak'),
  clock: kit => [0, 90, 180].forEach(ms => kit.after(ms, () => kit.sfx('click'))),
  carrot: kit => kit.sfx('pop'),
};

function tumble(world, name, x, y, radius) {
  const { kit, slots } = world;
  const side = kit.pick([-1, 1]);
  const thing = kit.stage.add(treasureSvg(kit, name), { parent: slots.trail, x: x + side * radius * 0.7, y: y - radius * 0.2, scale: 0.4 });
  thing.el.setAttribute('pointer-events', 'none');
  CLATTER[name](kit);
  const from = { x: thing.x, y: thing.y };
  const flies = name === 'bird';
  const turn = flies ? 0 : side * kit.rand(260, 480);
  kit.tween(flies ? 1500 : 950, k => {
    thing.set({
      x: from.x + (flies ? 620 : side * 110) * k,
      y: from.y + (flies ? -520 * k + Math.sin(k * 14) * 24 : -330 * k + 560 * k * k),
      rot: turn * k,
      scale: Math.min(1, 0.4 + k * 4),
      opacity: Math.min(1, (1 - k) * 4),
    });
  }, 'linear').then(() => thing.remove());
}
