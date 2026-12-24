// Everybody is at home. The camera rides up the front, light by light, and the windows want to be tapped.
import { LINES } from './lines.js';
import { ATTIC_NOTE, noteOf } from './house.js';

const ROOMS = [1, 2, 3, 4, 5];
const SCALE = ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C'];

// One note higher with every tap, up to an octave, then from the bottom.
function noteFor(i, taps) {
  const first = noteOf(i > 4 ? 9 : i);
  const at = SCALE.indexOf(first[0]);
  const step = taps % 8;
  const index = at + step;
  return `${SCALE[index % 7]}${Number(first[1]) + Math.floor(index / 7)}`;
}

export function createDollsHouse(g, { isDog }) {
  const { kit, view, house, rig, talk, cart, friends, sounds, drop } = g;
  const { sfx, wait } = kit;
  const home = {};
  const taps = {};
  let lit = 0;
  let allLit = () => {};
  let knockAt = 0;
  let knocker = 0;
  let camera = false;
  let held = null; // what is being dangled out of the attic in the last joke

  // --- lights ---
  function light(i) {
    lit = i;
    g.atHome = true;
    house.glass(i, { dark: 0 }, 260);
    kit.note(i > 4 ? ATTIC_NOTE : noteOf(i), { vol: 0.6, ms: 500 });
    const p = view.P(0, house.windowMid(i));
    kit.sparkle(p.x, p.y, { n: 6, color: kit.color.sun.light });
    house.residents(i).forEach((el, j) => {
      el.style.display = '';
      const from = isDog ? 110 : -46;
      kit.tween(isDog ? 260 : 520, k => el.setAttribute('transform', `translate(0 ${(from * (1 - k)).toFixed(1)})`), isDog ? 'out' : 'bounce');
      if (!isDog && j === 0) sfx('squeak', { pitch: 1 + i * 0.12, vol: 0.4 });
    });
    if (isDog && i === 5) headOut();
    if (i === 5) allLit();
  }
  let dogHead = null;
  function headOut() {
    dogHead = house.add('.roofWorn', `<g><g class="nod">${friends.dogHead()}</g></g>`);
    sfx('pop', { pitch: 0.8 });
    kit.tween(420, k => dogHead.setAttribute('transform', `translate(0 ${(-10 - 38 * k).toFixed(1)}) scale(${(0.6 + 0.45 * k).toFixed(2)})`), 'back');
    kit.after(260, wuff);
  }
  const wuff = () => { sounds.voice([[210, 30], [300, 60], [170, 80]], 600, 1100, 0.24); };

  // The camera follows the house's own look up its front; each floor lights up as it comes into view.
  home.rideUp = async () => {
    const done = new Promise(resolve => { allLit = resolve; });
    camera = true;
    view.move(view.shots.coda, 1800, k => (1 - Math.cos(Math.PI * k)) / 2);
    await done;
    camera = false;
    kit.after(500, () => talk.cheer(LINES.after.lonely));
    await wait(700);
    g.ridden = true;
  };

  // --- what they do when you tap their window; every joke is under 700 ms ---
  const slide = (el, ms, fn) => kit.tween(ms, k => el.setAttribute('transform', fn(k)), 'linear');
  const arc = k => Math.sin(Math.PI * k);
  function upsideParty() {
    house.residents(4).forEach((el, j) => {
      kit.after(j * 90, () => sfx('drop', { pitch: 0.9 + j * 0.3, vol: 0.7 }));
      // Plop, off the ceiling, and up again. Their y grows upwards.
      slide(el, 680, k => `translate(0 ${(k < 0.35 ? 62 * (k / 0.35) ** 2 : 62 * (1 - (k - 0.35) / 0.65)).toFixed(1)}) rotate(${(k < 0.35 ? 180 * k / 0.35 : 180 * (1 - (k - 0.35) / 0.65)).toFixed(0)} 0 -26)`);
    });
  }
  const GAGS = {
    1() {
      house.residents(1).forEach(el => slide(el, 640, k => `rotate(${(Math.sin(k * 12) * 9 * (1 - k)).toFixed(1)} 0 0) translate(0 ${(-8 * arc(k)).toFixed(1)})`));
      const hat = house.floors[0].el.querySelector('.room .slugHat');
      if (hat) slide(hat, 640, k => `translate(0 ${(-26 * arc(k)).toFixed(1)}) rotate(${(24 * arc(k)).toFixed(0)})`);
      sounds.creak();
    },
    2() {
      sfx('splash', { pitch: 1.2, vol: 0.8 });
      const p = view.P(0, house.windowMid(2) - 10);
      [-60, 0, 60].forEach(x => kit.puff(p.x + x * view.now.S, p.y, { n: 6 }));
      const foam = house.floors[1].el.querySelector('.foam');
      if (foam) slide(foam, 640, k => `translate(0 ${(-34 * arc(k)).toFixed(1)})`);
      house.residents(2).forEach((el, j) => slide(el, 640, k => `translate(0 ${(-14 * arc(Math.min(1, k * 1.2 - j * 0.1 > 0 ? k : 0))).toFixed(1)})`));
    },
    3() {
      sfx('boing', { pitch: 1.3 });
      const [who] = kit.shuffle(house.residents(3));
      if (who) slide(who, 600, k => `translate(0 ${(-52 * arc(k)).toFixed(1)}) rotate(${(360 * k).toFixed(0)} 0 -26)`);
      kit.after(290, () => { sfx('thud', { pitch: 1.5, vol: 0.7 }); house.wobble(4); upsideParty(); });
    },
    4: upsideParty,
    5() {
      sfx('giggle', { pitch: 1.8 });
      house.residents(5).forEach(el => slide(el, 660, k => `translate(0 ${(-10 * arc(k)).toFixed(1)}) rotate(${(Math.sin(k * 14) * 12 * (1 - k)).toFixed(1)})`));
      g.wave();
      waveBigMitten();
    },
  };
  // The smallest one waves with a mitten far too big for it.
  function waveBigMitten() {
    const mitten = house.add('.roofWorn', `<g><g transform="scale(.8)">${g.hands.mittenArt()}</g></g>`);
    slide(mitten, 680, k => `translate(34 ${(-18 - 26 * arc(Math.min(1, k * 1.4) * 0.7 + 0.1)).toFixed(1)}) rotate(${(180 + Math.sin(k * 20) * 26).toFixed(0)}) scale(${Math.min(1, k * 6, (1 - k) * 6).toFixed(2)})`).then(() => mitten.remove());
  }
  // The dog is one long tickle: the ripple runs up to his head.
  function tickle(i) {
    for (let f = i; f <= 4; f++) {
      kit.after((f - i) * 80, () => house.residents(f).forEach(el => slide(el, 420, k => `translate(${(Math.sin(k * 12) * 14 * (1 - k)).toFixed(1)} 0)`)));
    }
    sfx('squeak', { pitch: 0.8 + i * 0.1, vol: 0.5 });
    kit.after((5 - i) * 80 + 60, () => {
      wuff();
      const nod = dogHead?.querySelector('.nod');
      if (nod) slide(nod, 420, k => `translate(0 ${(-16 * arc(k)).toFixed(1)}) rotate(${(Math.sin(k * 14) * 12 * (1 - k)).toFixed(1)})`);
    });
  }

  function tapRoom(i) {
    taps[i] = (taps[i] || 0) + 1;
    kit.note(noteFor(i, taps[i] - 1), { vol: 0.6 });
    kit.note(noteFor(i, taps[i] - 1), { type: 'marimba', vol: 0.4 });
    house.wobble(i);
    if (isDog) tickle(i); else GAGS[i]();
  }
  // A tap anywhere goes to the nearest lit window by height.
  g.tapWindow = pt => {
    const { y } = view.local(pt);
    const away = i => Math.abs(house.windowMid(i) - y);
    tapRoom(ROOMS.slice(0, lit).reduce((best, i) => (away(i) < away(best) ? i : best)));
  };

  // Windows that have not been tapped yet ask for it.
  function knock() {
    const left = ROOMS.filter(i => !taps[i]);
    if (!left.length) return;
    const i = left[knocker++ % left.length];
    sfx('tap', { pitch: 1.2 });
    kit.after(130, () => sfx('tap', { pitch: 1.3 }));
    const box = i > 4 ? house.one('.room.attic') : house.floors[i - 1].el;
    if (i <= 4) house.wobble(i);
    else slide(box, 460, k => `translate(0 ${(-9 * Math.abs(Math.sin(k * 9)) * (1 - k)).toFixed(1)})`);
    house.residents(i).forEach(el => slide(el, 620, k => `translate(0 ${(-6 * arc(k)).toFixed(1)}) rotate(${(Math.sin(k * 16) * 10 * (1 - k)).toFixed(1)})`));
  }

  home.play = async () => {
    await g.until(() => g.ridden);
    Object.assign(g, { phase: 'coda' });
    rig.look(() => [0, -1]);
    kit.thaw();
    const began = g.now;
    g.lastTouch = g.now;
    knockAt = g.now;
    talk.task(LINES.coda, () => g.phase === 'coda' && Object.keys(taps).length < 3);
    await g.until(() => {
      const quiet = g.now - g.lastTouch;
      const all = ROOMS.every(i => taps[i]);
      return (all && quiet > 2600) || quiet > 14000 || (g.now - began > 30000 && quiet > 700);
    });
    talk.taskDone();
    Object.assign(g, { phase: 'show', atHome: false });
  };
  // A window can be tapped as soon as there is light in it, even while the camera is still on its way.
  home.nextMove = () => {
    if (g.phase === 'show') return held && !view.moving ? { tap: held } : null;
    const next = ROOMS.find(i => i <= lit && !taps[i]);
    return next ? { tap: view.P(0, house.windowMid(next)) } : null;
  };

  // --- the last joke: the house has taught them everything it knows ---
  home.lastJoke = async () => {
    const tones = [kit.color.berry.light, kit.color.leaf.light, kit.color.ocean.light, kit.color.tangerine.light];
    view.move(view.shots.round(4), 600);
    rig.look(() => [0, -1]);
    const treasure = holdOut();
    await wait(700);
    view.closeUp = false;
    cart.layout();
    rig.look(() => [0, 0.1]);
    await treasure.dared();
    uhOh(1.3);
    await wait(320);
    treasure.fall();
    talk.comment(LINES.joke);
    for (let i = 4; i >= 1; i--) {
      if (isDog) barkBack(i); else popOut(i, tones[i - 1]);
      await wait(270);
    }
    await wait(1500);
    // It winks at the child.
    rig.to({ lidR: 1, brow: -4 }, 120);
    drop.teaspoon();
    await wait(330);
    rig.to({ lidR: 0, brow: 6 }, 160);
    await wait(900);
  };
  const uhOh = pitch => { sounds.uh({ pitch }); kit.after(200, () => sounds.oh({ pitch })); };
  // A big baby pops out in front of its window and lets go of its own thing.
  function popOut(i, tone) {
    const side = i % 2 ? -1 : 1;
    const f = house.floors[i - 1];
    f.el.insertAdjacentHTML('beforeend', `<g>${friends.babySlug(tone)}</g>`);
    const el = f.el.lastElementChild;
    el.querySelector('.oh').style.display = 'inline';
    el.querySelector('.shut').style.display = 'none';
    kit.tween(420, k => el.setAttribute('transform', `translate(${side * 80} ${(-2 + 30 * (1 - k)).toFixed(1)}) scale(${(2.1 * k).toFixed(3)})`), 'back');
    uhOh(1.3 + (5 - i) * 0.17);
    kit.after(260, () => drop.hoard(4 - i, { floor: i, from: { x: side * 80 - 60, y: house.windowMid(i) } }));
  }
  function barkBack(i) {
    tickle(i);
    drop.hoard(4 - i, { floor: i, from: { x: -140, y: house.windowMid(i) } });
  }
  // The smallest one leans out with a duck bigger than itself. The dog lets go of his own kennel.
  function holdOut() {
    const sprite = g.stage.add(isDog ? friends.kennel() : cart.art.duck(), { layer: 'front', scale: 0 });
    let touched = false;
    kit.tap(sprite, () => {
      g.touched();
      sfx(isDog ? 'thud' : 'squeak', { pitch: 1.2 });
      sprite.squash();
      touched = true;
    }, { hit: 100 });
    held = sprite;
    house.residents(5).forEach(el => slide(el, 500, k => `translate(${(-26 * k).toFixed(1)} ${(-6 * k).toFixed(1)}) rotate(${(-14 * k).toFixed(1)}) scale(${(1 + 0.25 * k).toFixed(2)})`));
    g.follow.to(sprite, () => ({ ...view.P(-150, house.attic), scale: view.now.S * 1.35 }), 420, { easing: 'back' });
    const landing = isDog
      ? () => view.P(-4, -44)
      : () => { const c = view.spot('cart'); return { x: c.x - 60, y: c.y - 108 }; };
    return {
      // Waits a moment for the finger that cannot resist, and then does it anyway.
      async dared() {
        const until = g.now + 2600;
        await g.until(() => touched || g.now > until);
        held = null;
      },
      async fall() {
        g.follow.stop(sprite);
        await drop.wholeWay(sprite, landing);
        if (isDog) {
          // Right on his own tail.
          sfx('thud');
          house.sprite.squash();
          kit.after(120, () => tickle(1));
        } else {
          sfx('squeak');
          cart.front.nod();
        }
      },
    };
  }

  home.frame = (dt, t) => {
    if (camera) {
      const next = lit + 1;
      if (next <= 5 && view.P(0, house.windowMid(next)).y > 60 && t - (home.litAt || 0) > 200) { home.litAt = t; light(next); }
    }
    if (g.phase === 'coda' && t - knockAt > 1500 && t - g.lastTouch > 900) { knockAt = t; knock(); }
    // The two on the bed never stop bouncing.
    if (lit >= 3 && !isDog && g.phase !== 'show') {
      house.floors[2].el.querySelectorAll('.baby').forEach((el, i) => el.setAttribute('transform', `translate(0 ${(-20 * Math.abs(Math.sin(t / 260 + i * 1.5))).toFixed(1)})`));
    }
  };
  return home;
}
