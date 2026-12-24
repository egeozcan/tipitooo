// "Uh… OH!" The house carries a thing up to its attic and lets go of it on purpose.
import { floorMid } from './art-house.js';
import { ATTIC_NOTE, noteOf } from './house.js';
import { FACES, UH_OH } from './faces.js';

const FALL_X = -150;
const HOP_MS = 360;
const LAST_HOP_MS = 480;

// How each kind falls. hang: how long it stays on a gadget, turn: degrees per hop,
// note(i, kit): its own sound at the i-th bounce.
const plain = { hang: 90, turn: -200, ms: HOP_MS };
const STYLES = {
  duck: { ...plain, note: (i, kit) => kit.sfx('squeak', { pitch: 1 + i * 0.16 }) },
  drum: { ...plain, turn: -140, note: (i, kit) => kit.sfx('drum', { pitch: 1.3 - i * 0.16 }) },
  lolly: { ...plain, turn: -1080, note: (i, kit) => kit.sfx('ding', { pitch: 1 + i * 0.12, vol: 0.8 }) },
  plaster: { ...plain, hang: 190, turn: -180, note: (i, kit) => { kit.after(120, () => { kit.sfx('rustle', { pitch: 1.5 }); kit.sfx('pop', { pitch: 1 + i * 0.1 }); }); } },
  lantern: { ...plain, turn: 0, note: (i, kit) => kit.sfx('ding', { pitch: 0.7 + i * 0.08 }) },
  cloth: { ...plain, hang: 230, turn: -90, note: (i, kit) => kit.sfx('splash', { vol: 0.6, pitch: 1 + i * 0.08 }) },
  hat: { ...plain, ms: 440, turn: 0, feather: 26, note: (i, kit) => kit.sfx('whoosh', { vol: 0.5, pitch: 1.2 + i * 0.1 }) },
  scarf: { ...plain, hang: 240, turn: -120, loop: true, note: (i, kit) => kit.sfx('slide', { vol: 0.7, pitch: 0.9 + i * 0.1 }) },
  other: { ...plain, note: (i, kit) => kit.sfx('thud', { vol: 0.5, pitch: 1.3 }) },
};
const HOARD = [
  ['boot', (kit) => { kit.sfx('thud', { pitch: 0.8 }); kit.sfx('slide', { pitch: 0.5, vol: 0.4 }); }],
  ['saucepan', kit => { kit.note(196, { type: 'bell', vol: 0.6 }); kit.sfx('thud', { vol: 0.6 }); }],
  ['sock', kit => kit.sfx('rustle', { pitch: 0.6 })],
  ['cup', kit => { kit.note(1760, { type: 'bell', ms: 80, vol: 0.4 }); kit.sfx('click'); }],
];

export function createDropper(g) {
  const { kit, view, house, rig, hands, cart, sounds, talk } = g;
  const drop = { landsAt: 0 };
  const child = () => [0, 0.12];

  drop.lookAt = target => () => {
    const p = target.center ? target.center() : target;
    const q = view.local(p);
    return [q.x / 330, (q.y + 218) / 300];
  };

  // Up the front of the house, a note for every floor it passes.
  async function haul() {
    const thing = hands.held;
    const n = house.n;
    const step = 125;
    rig.look(drop.lookAt(thing.sprite));
    for (let i = 1; i <= n + 1; i++) kit.note(i > n ? ATTIC_NOTE : noteOf(i), { type: 'marimba', delay: step * (i - 1), ms: 160, vol: 0.55 });
    await hands.go(() => ({ x: FALL_X * 0.6, y: house.attic + 10 }), step * (n + 1), 'inOut', { spread: thing.width * 0.5 });
  }

  // Turns a thing round its upright axis, like a card.
  const flip = (thing, from, ms) => kit.tween(ms, k => {
    const s = Math.cos(Math.PI * k) * from;
    thing.spin.setAttribute('transform', `scale(${Math.abs(s) < 0.05 ? 0.05 : s.toFixed(3)} 1)`);
  }, 'inOut');

  // Turns it over, studies it, then looks at the child: what I am about to do is on purpose.
  async function study() {
    const thing = hands.held;
    rig.to(FACES.curious, 160);
    kit.sfx('tap', { pitch: 1.4, vol: 0.5 });
    await flip(thing, 1, 210);
    await flip(thing, -1, 150);
    rig.look(child);
    rig.to(FACES.naughty, 140);
    await kit.wait(140);
  }

  const holdOut = (ms = 170) => hands.go(() => ({ x: FALL_X, y: house.attic - 4 }), ms, 'back', { spread: hands.held.width * 0.5 });

  async function fakeOut() {
    await holdOut();
    sounds.uh();
    rig.to(UH_OH, 90);
    await kit.wait(180);
    kit.sfx('slide', { pitch: 1.3, vol: 0.6 });
    await hands.go(() => ({ x: 20, y: house.attic + 26 }), 200, 'out', { spread: hands.held.width * 0.5 });
    rig.to(FACES.naughty, 120);
    kit.sfx('giggle', { pitch: 1.2 });
    await kit.wait(190);
    rig.look(child);
    await holdOut(170);
    await kit.wait(210);
  }

  async function letGo({ quick = false } = {}) {
    await holdOut(quick ? 110 : 170);
    sounds.uh();
    rig.to(UH_OH, 80);
    await kit.wait(quick ? 110 : 190);
    sounds.oh();
    rig.to({ ...FACES.astonished, w: 34, t: 40, b: 44 }, 90);
    return hands.letGo();
  }

  // --- falling ---
  // One bounce from `from()` to `to()` along a real throw: up by `rise`, then down with weight.
  async function hop(thing, from, to, ms, { rise = 24, turn = 0, feather = 0, scale } = {}) {
    const rot = thing.sprite.rot;
    const size = thing.sprite.scale;
    await kit.tween(ms, k => {
      const a = from(), b = to();
      const dy = b.y - a.y;
      const up = rise * view.now.S;
      const lift = Math.sqrt(Math.max(0, up * up + up * dy));
      const speed = 2 * up + 2 * lift;
      const target = scale ? scale() : size;
      const swing = feather ? Math.sin(k * Math.PI * 2) * feather * view.now.S : 0;
      thing.sprite.set({
        x: a.x + (b.x - a.x) * k + swing, y: feather ? a.y + dy * k : a.y - speed * k + (speed + dy) * k * k,
        rot: feather ? Math.sin(k * Math.PI * 2) * 22 : rot + turn * k, scale: size + (target - size) * k,
      });
    }, 'linear');
  }

  // How much further it has to turn to land the right way up.
  const upright = ({ rot }) => Math.round(rot / 360) * 360 - rot;

  // Each gadget does something to whatever lands on it, and says how high it throws it.
  const tricks = {
    async awning(thing, i, hang) {
      kit.sfx('boing', { pitch: 1.1 });
      const cloth = house.floors[i - 1].el.querySelector('.cloth');
      const at = house.gadgetPoint(i);
      sag(cloth, 'awning');
      if (thing) await kit.tween(hang, k => thing.sprite.set({ y: at.y + 28 * view.now.S * Math.sin(Math.PI * 0.5 * k) }), 'linear');
      return 90;
    },
    async laundry(thing, i, hang) {
      [0, 90, 180].forEach((d, j) => kit.after(d, () => kit.sfx('pluck', { pitch: 1 + j * 0.25, vol: 0.7 })));
      sag(house.floors[i - 1].el.querySelector('.bloomers'), 'flap');
      if (thing) {
        const rot = thing.sprite.rot;
        await kit.tween(Math.max(260, hang), k => {
          const c = view.P(-262, floorMid(i) - 26);
          const a = Math.PI * (0.5 - 2 * k) + Math.PI;
          const r = 40 * view.now.S;
          thing.sprite.set({ x: c.x + Math.cos(a) * r, y: c.y + Math.sin(a) * r, rot: rot - 360 * k });
        }, 'linear');
      }
      return 24;
    },
    async trumpets(thing, i, hang) {
      const trick = house.floors[i - 1].el.querySelector('.trick');
      if (thing) {
        const at = house.gadgetPoint(i);
        const size = thing.sprite.scale;
        kit.sfx('bubble', { pitch: 0.6 });
        await kit.tween(110, k => thing.sprite.set({ y: at.y + 34 * view.now.S * k, scale: size * (1 - 0.75 * k) }), 'in');
        sag(trick, 'swell');
        await kit.wait(2 * hang);
        thing.sprite.set({ scale: size });
      } else sag(trick, 'swell');
      kit.sfx('toot', { pitch: 1.6, vol: 0.7 });
      const p = house.gadgetPoint(i);
      kit.sparkle(p.x, p.y - 20, { n: 9, color: kit.color.berry.light });
      kit.puff(p.x, p.y - 20, { n: 4, color: kit.color.sun.light });
      return 110;
    },
    async pigeon(thing, i, hang) {
      const el = house.floors[i - 1].el;
      kit.sfx('hum', { pitch: 0.8 });
      const show = awake => { el.querySelector('.peeking').style.display = awake ? 'inline' : 'none'; el.querySelector('.napping').style.display = awake ? 'none' : ''; };
      show(true);
      sag(el.querySelector('.trick'), 'duckDown');
      if (thing) await kit.wait(hang + 60);
      kit.after(700, () => show(false));
      return 20;
    },
  };
  const SAGS = {
    awning: a => `translate(0 ${(a * 26).toFixed(1)}) skewY(${(-a * 7).toFixed(1)})`,
    flap: a => `translate(0 -24) scale(1 ${(1 + a * 0.5).toFixed(3)}) rotate(${(a * 16).toFixed(1)}) translate(0 24)`,
    swell: a => `translate(0 34) scale(${(1 + a * 0.3).toFixed(3)} ${(1 - a * 0.35).toFixed(3)}) translate(0 -34)`,
    duckDown: a => `translate(0 26) scale(${(1 + a * 0.12).toFixed(3)} ${(1 - a * 0.3).toFixed(3)}) translate(0 -26)`,
  };
  // A springy wobble on one part of a gadget.
  function sag(el, how) {
    kit.tween(700, k => el.setAttribute('transform', SAGS[how](Math.sin(k * 16) * (1 - k) ** 1.6 * (k < 0.02 ? 0 : 1))), 'linear');
  }
  drop.trick = i => tricks[house.floors[i - 1].kind](null, i, 90);

  // Falls past every floor and onto the cart. Nothing waits for it, and it needs nothing: the hands are free.
  drop.fall = async (thing, { pace = 1 } = {}) => {
    const style = STYLES[thing.kind] || STYLES.other;
    const ms = style.ms * pace;
    const hang = style.hang * pace;
    const n = house.n;
    drop.landsAt = Math.max(drop.landsAt, g.now + n * (ms + hang + 60) + LAST_HOP_MS);
    thing.where = 'air';
    g.follow.stop(thing.sprite);
    thing.ctl.enabled = false;
    cart.lift(thing);
    let start = () => view.P(FALL_X, house.attic);
    let rise = 16;
    for (let i = n; i >= 1; i--) {
      const point = () => house.gadgetPoint(i);
      await hop(thing, start, point, ms, { rise, turn: style.turn, feather: style.feather });
      thing.sprite.squash();
      style.note(n - i, kit);
      if (thing.kind === 'lantern') house.flashWindow(i);
      rise = await tricks[house.floors[i - 1].kind](thing, i, hang);
      start = point;
    }
    await hop(thing, start, () => cart.place(thing), LAST_HOP_MS, { rise: Math.max(rise, 40), turn: upright(thing.sprite), scale: () => cart.place(thing).scale });
    style.note(n, kit);
    cart.land(thing);
  };

  // The lowest gadget throws it straight back in through the window.
  async function boomerang(thing) {
    const style = STYLES[thing.kind] || STYLES.other;
    thing.where = 'air';
    let start = () => view.P(FALL_X, house.attic);
    let rise = 16;
    for (let i = house.n; i >= 1; i--) {
      const point = () => house.gadgetPoint(i);
      await hop(thing, start, point, style.ms * 0.62, { rise, turn: style.turn });
      thing.sprite.squash();
      style.note(house.n - i, kit);
      rise = await tricks[house.floors[i - 1].kind](thing, i, 60);
      start = point;
    }
    kit.sfx('slide', { pitch: 1.2 });
    rig.look(drop.lookAt(thing.sprite));
    hands.open = 1;
    await hop(thing, start, () => view.P(-60, house.attic + 6), 400, { rise: 110 * house.n + 150, turn: -720 });
    kit.sfx('pop');
    thing.sprite.set({ rot: 0 });
    hands.held = thing;
    thing.where = 'hands';
    hands.open = 0;
    house.sprite.squash();
    rig.to(FACES.astonished, 90);
    sounds.sniff();
    await hands.go(() => ({ x: FALL_X * 0.6, y: house.attic + 8 }), 130, 'back', { spread: thing.width * 0.5 });
    rig.look(child);
    await kit.wait(170);
  }

  // Everything else it has hidden up there comes tumbling after.
  async function avalanche() {
    HOARD.forEach(([kind, crash], i) => kit.after(120 + i * 90, () => tumble(kind, crash)));
    await kit.wait(120 + HOARD.length * 90 + fallTime());
    await kit.wait(400);
    await drop.teaspoon();
  }
  const fallTime = () => 260 + house.n * 200 + 380;
  async function tumble(kind, crash, { floor = house.n, from = { x: FALL_X, y: house.attic } } = {}) {
    const sprite = g.prop(cart.art[kind](), { layer: 'front', ...view.P(from.x, from.y), scale: view.now.S * 1.1 });
    const item = { sprite };
    let start = () => view.P(from.x, from.y);
    const turn = kit.rand(-260, -120);
    for (let i = floor; i >= 1; i--) {
      const dx = kit.rand(-50, 20);
      const point = () => view.P(-262 + dx, floorMid(i));
      await hop(item, start, point, 200, { rise: 12, turn });
      kit.sfx('tap', { pitch: kit.rand(0.7, 1.6), vol: 0.4 });
      start = point;
    }
    const spread = kit.rand(-130, 130);
    await hop(item, start, () => { const c = view.spot('cart'); return { x: c.x + spread, y: c.y - 30 }; }, 380, { rise: 60, turn });
    crash(kit);
    cart.front.nod();
    sprite.remove();
  }
  // The full ride for something that is not on the cart's list.
  drop.wholeWay = async (sprite, landing) => {
    const item = { sprite, kind: 'duck' };
    let start = () => view.P(FALL_X, house.attic);
    let rise = 16;
    for (let i = house.n; i >= 1; i--) {
      const point = () => house.gadgetPoint(i);
      await hop(item, start, point, HOP_MS, { rise, turn: -200 });
      sprite.squash();
      STYLES.duck.note(house.n - i, kit);
      rise = await tricks[house.floors[i - 1].kind](item, i, 60);
      start = point;
    }
    await hop(item, start, landing, LAST_HOP_MS, { rise: 60, turn: upright(sprite) });
    sprite.squash();
  };
  // Lets the i-th thing of the hoard fall from one of the floors.
  drop.hoard = (i, where) => tumble(...HOARD[i], where);
  drop.teaspoon = () => tumble('teaspoon', ({ note }) => note('C7', { ms: 300, vol: 0.5 }));

  // The whole joke, from taking to letting go. The fall then runs by itself.
  // `hurry`: more toys are waiting, so there is no time to look at this one.
  drop.run = async (thing, gag = 'plain', { hurry = false } = {}) => {
    house.sprite.squash();
    await hands.take(thing);
    await haul();
    if (!hurry && gag !== 'boomerang') await study();
    if (gag === 'fake') await fakeOut();
    if (gag === 'boomerang') {
      await letGo();
      await boomerang(thing);
    }
    const again = gag === 'boomerang';
    await letGo({ quick: hurry || again });
    const falling = drop.fall(thing, { pace: again ? 0.8 : 1 });
    if (gag === 'avalanche') avalanche();
    rig.look(() => (hands.busy ? null : drop.lookAt(thing.sprite)()));
    kit.after(260, () => { if (!hands.busy) rig.to(FACES.happy, 200); });
    falling.then(() => { if (g.phase === 'play' && !hands.busy) house.sprite.squash(); });
    hands.free();
    talk.comment(g.dropLine(), { within: 1500 });
  };
  return drop;
}
