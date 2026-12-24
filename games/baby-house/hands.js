// The house's hands are its curtains: two striped rubber arms out of the attic window.
// They are drawn in house units and follow the camera with the house.
import { cut, fill, line } from './shapes.js';

const SPREAD = 46;
const lerp = (a, b, k) => a + (b - a) * k;
const between = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });

function mittenArt({ color, mix }, tone, side) {
  const c = { base: tone.base, shade: tone.shade };
  return `<g transform="scale(${side} 1)"><g class="thumb">${cut('M12 -8C26 -22 42 -12 38 2C34 14 22 14 12 10Z', c, { dx: 3, dy: 4 })}</g>` +
    `<g class="fingers">${cut('M-21 -14C-29 4 -24 30 0 31C22 31 27 6 21 -14Z', c, { dx: 5, dy: 6, inner: fill('M-15 -6C-18 8 -14 18 -8 20C-10 10 -9 0 -8 -8Z', tone.light, 'opacity=".8"') })}</g>` +
    `${cut('M-23 -25Q-25 -25 -25 -22V-13Q-25 -9 -21 -9H21Q25 -9 25 -13V-22Q25 -25 23 -25Z', { base: '#ffffff', shade: mix(color.snow.shade, color.stone.light, 0.4) }, { dx: 3, dy: 4 })}</g>`;
}

export function createHands(g) {
  const { kit, view, house } = g;
  const { color } = kit;
  const tone = house.set.arms;
  const armArt = side => `<g class="arm${side}">${line(null, tone.shade, 36, 'class="strand" transform="translate(2 4)" stroke-linecap="butt"')}${line(null, '#ffffff', 34, 'class="strand" stroke-linecap="butt"')}${line(null, tone.base, 34, 'class="strand" stroke-linecap="butt" stroke-dasharray="17 17"')}</g>`;
  const arms = g.prop(armArt('L') + armArt('R'), { layer: 'front' });
  const mitts = g.prop(`<g class="mittL">${mittenArt(kit, tone, 1)}</g><g class="mittR">${mittenArt(kit, tone, -1)}</g>`, { layer: 'front' });

  const makeHand = (side, name) => ({
    side, x: side * 46, y: house.attic + 40, bend: { x: side * 60, y: house.attic, vx: 0, vy: 0 }, open: 0,
    strands: arms.findAll(`.arm${name} .strand`), mitt: mitts.find(`.mitt${name}`),
    fingers: mitts.find(`.mitt${name} .fingers`), thumb: mitts.find(`.mitt${name} .thumb`),
  });
  const pair = [makeHand(-1, 'L'), makeHand(1, 'R')];
  const hands = { busy: false, held: null, open: null, mitts, swing: 0, mittenArt: () => mittenArt(kit, tone, 1) };
  let route = null; // the scripted movement that currently owns both hands

  // Where the hands go by themselves, in house units.
  function idlePose(t) {
    const want = g.wish?.() || 'rest';
    if (want === 'rest') return pair.map(h => ({ ...house.onBody(h.side * 50, house.attic + 34 + Math.sin(t / 700 + h.side) * 2), open: 0 }));
    const grip = (Math.sin(t / 105) + 1) / 2;
    if (want === 'gimme') {
      return pair.map(h => ({ x: -108 + h.side * 44 + Math.sin(t / 210 + h.side) * 6, y: house.attic + 74 + Math.sin(t / 210 + h.side * 1.4) * 9, open: grip }));
    }
    // Reaching for something: as far as rubber goes, but a little too short.
    const from = { x: 0, y: house.attic + 20 };
    const to = view.local(want);
    const far = Math.hypot(to.x - from.x, to.y - from.y) || 1;
    const k = Math.max(0, Math.min(1 - 95 / far, want.reach ?? 1));
    const p = between(from, to, k);
    return pair.map(h => ({ x: p.x + h.side * 40, y: p.y + Math.sin(t / 140 + h.side) * 5, open: grip }));
  }

  hands.centre = () => between(pair[0], pair[1], 0.5);

  // Moves both hands so that their middle follows `where()` (house units) and stays with it.
  hands.go = (where, ms, easing = 'inOut', { spread = SPREAD } = {}) => {
    const start = pair.map(h => ({ x: h.x, y: h.y }));
    const mine = (route = { where, spread, start, k: 0 });
    return kit.tween(ms, k => { mine.k = k; }, easing);
  };

  // The mittens shoot down to where the child let go, and close.
  hands.take = async (thing, ms = 260) => {
    hands.busy = true;
    hands.open = 1;
    kit.sfx('slide', { vol: 0.8 });
    g.cart.lift(thing);
    await hands.go(() => view.local(thing.sprite), ms, 'out', { spread: thing.width * 0.5 });
    hands.open = 0;
    hands.held = thing;
    thing.where = 'hands';
    thing.sprite.squash();
    kit.sfx('squeak', { pitch: 0.7, vol: 0.4 });
    thing.sprite.to({ scale: hands.scaleFor(thing) }, 220);
    await kit.wait(90);
  };
  hands.scaleFor = () => view.now.S * 1.1;
  hands.letGo = () => {
    const thing = hands.held;
    hands.held = null;
    hands.open = 1;
    return thing;
  };
  hands.free = () => {
    hands.busy = false;
    hands.held = null;
    hands.open = null;
    route = null;
  };

  function drawArm(h, dt) {
    const shoulder = house.onBody(h.side * 40, house.attic - 26);
    const far = Math.hypot(h.x - shoulder.x, h.y - shoulder.y);
    const goal = { x: (shoulder.x + h.x) / 2 + h.side * Math.min(60, far * 0.16 + 12), y: (shoulder.y + h.y) / 2 + Math.max(-20, 30 - far * 0.1) };
    const b = h.bend;
    // The bend trails behind and wobbles, like rubber.
    const step = Math.min(dt, 34) / 1000;
    b.vx += ((goal.x - b.x) * 260 - b.vx * 13) * step;
    b.vy += ((goal.y - b.y) * 260 - b.vy * 13) * step;
    b.x += b.vx * step;
    b.y += b.vy * step;
    const d = `M${shoulder.x.toFixed(1)} ${shoulder.y.toFixed(1)}Q${b.x.toFixed(1)} ${b.y.toFixed(1)} ${h.x.toFixed(1)} ${h.y.toFixed(1)}`;
    for (const el of h.strands) el.setAttribute('d', d);
    const angle = Math.atan2(h.y - b.y, h.x - b.x) * 180 / Math.PI - 90;
    h.mitt.setAttribute('transform', `translate(${h.x.toFixed(1)} ${h.y.toFixed(1)}) rotate(${angle.toFixed(1)})`);
    h.fingers.setAttribute('transform', `translate(0 -8) scale(${(1 + h.open * 0.06).toFixed(3)} ${lerp(0.74, 1.12, h.open).toFixed(3)}) translate(0 8)`);
    h.thumb.setAttribute('transform', `translate(14 0) rotate(${lerp(34, -28, h.open).toFixed(1)}) translate(-14 0)`);
  }

  let sill = house.onBody(0, house.attic);
  hands.frame = (dt, t) => {
    const { x, y, S } = view.now;
    arms.set({ x, y, scale: S });
    mitts.set({ x, y, scale: S });
    const before = sill;
    sill = house.onBody(0, house.attic);
    const ease = 1 - Math.exp(-dt / 85);
    const poses = route ? null : idlePose(t);
    pair.forEach((h, i) => {
      if (route) {
        const c = route.where();
        const p = between(route.start[i], { x: c.x + h.side * route.spread, y: c.y }, route.k);
        h.x = p.x;
        h.y = p.y;
      } else {
        // Free hands hang from the window, so they go up and down with it at once.
        h.x = lerp(h.x + sill.x - before.x, poses[i].x, ease);
        h.y = lerp(h.y + sill.y - before.y, poses[i].y, ease);
      }
      const open = hands.open ?? poses?.[i].open ?? 0;
      h.open = lerp(h.open, open, 1 - Math.exp(-dt / 45));
      drawArm(h, dt);
    });
    carry(dt);
  };

  // What the hands hold hangs between them and swings behind their movement.
  let last = null;
  let spin = 0;
  function carry(dt) {
    const c = hands.centre();
    const vx = last ? (c.x - last.x) / Math.max(dt, 1) : 0;
    last = c;
    const thing = hands.held;
    if (!thing) return;
    spin += ((-vx * 26 - hands.swing) * 0.06 - spin * 0.16) * Math.min(dt / 16, 2);
    hands.swing += spin * Math.min(dt / 16, 2);
    const p = view.P(c.x, c.y + (thing.hang || 0));
    thing.sprite.set({ x: p.x, y: p.y, rot: Math.max(-40, Math.min(40, hands.swing)) + (thing.tilt || 0) });
  }
  return hands;
}
