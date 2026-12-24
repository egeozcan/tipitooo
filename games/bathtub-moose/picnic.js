// Midnight picnic: the plug is the table, everyone unpacks what they carried all along,
// and Captain Moose, who cannot bear wet ears, gets a wet ear.
import { capAlone } from './art-bus.js';
import { bucket, cake, lantern, teapot, umbrellaOpen } from './art-guests.js';
import { cup, drop, tablecloth } from './art-things.js';
import { LINES } from './lines.js';
import { lerp } from './layout.js';
import { place, visible } from './rig.js';
import { fountainScene } from './tickle.js';

const at = (x, y, s, markup, cls = '') => `<g class="${cls}" transform="translate(${x} ${y})"><g class="grow"><g transform="scale(${s})">${markup}</g></g></g>`;

// What each guest unpacks. Places are in the plug's units; its flat top is at y -20.
const UNPACK = {
  seal: () => at(0, -13, 0.86, tablecloth()),
  turtle: () => at(-30, -21, 0.72, cake()),
  lobster: () => '',
  octopus: () => at(38, -20, 0.36, teapot()) + [-52, -34, -16, 0, 14].map((x, i) => at(x, -21 + (i % 2) * 5, 0.62, cup())).join(''),
  puffin: () => at(0, -60, 0.7, umbrellaOpen()),
  cat: () => at(0, -44, 0.9, `<circle cy="22" r="120" fill="url(#bathtub-moose-glow)" opacity=".7"/>${lantern()}`, 'hung'),
};
const LAYERS = ['puffin', 'seal', 'octopus', 'turtle', 'cat', 'lobster'];

export async function picnic(g, show) {
  const { kit, bus, moon } = g;
  let settle = 0, watching = false; // while the tear falls there is nothing to do but look
  const cheek = () => ({ x: moon.x + moon.r * 0.55, y: moon.y + moon.r * 0.5 });
  g.finger.use(null);
  Object.assign(g.beat, {
    advice: () => null,
    touch: pt => tickled(pt),
    next: () => (watching ? null : { tap: cheek() }),
    tick: dt => fountainScene(g, show, dt, lerp(g.L.tickle.y, g.L.picnic.y, settle)),
  });
  const tickled = pt => {
    if (Math.hypot(pt.x - moon.x, pt.y - moon.y) > moon.r) return false;
    moon.giggle();
    moon.springs.squash.kick(-3);
    show.bob.kick(120);
    show.riders.forEach(guest => guest.hop(0.7));
    return true;
  };

  moon.mood('happy', 'smile', 0);
  bus.cheering = true;
  bus.gaze = () => moon.center();
  kit.tween(1000, k => { settle = show.crowdK = k; }, 'inOut');
  await show.glide('picnic', 1000, 'back');
  bus.squash.kick(-4);
  bus.head.y.kick(160);
  kit.sfx('boing', { pitch: 0.7 });
  g.voice.tell(LINES.picnic);
  await unpack(g, show);
  await kit.wait(500);
  await tearRolls(g);
  watching = true;
  await wetEar(g, show);
  watching = false;
  g.voice.tell(LINES.wetEar);
  await kit.wait(3000);
  await g.until(() => g.voice.free() && !g.voice.waiting);
}

async function unpack(g, show) {
  const { kit } = g, kinds = g.guests.map(guest => guest.kind);
  show.table.innerHTML = LAYERS.filter(k => kinds.includes(k)).map(k => `<g class="from-${k}">${UNPACK[k]()}</g>`).join('');
  const grow = [...show.table.querySelectorAll('.grow')];
  grow.forEach(el => place(el, { sx: 0.001, sy: 0.001 }));
  for (const guest of show.riders) {
    guest.answer();
    guest.stance('up');
    putDown(guest);
    [...show.table.querySelectorAll(`.from-${guest.kind} .grow`)].forEach((el, i) => {
      kit.after(i * 90, () => { kit.sfx('pop', { pitch: 1 + i * 0.12 }); kit.tween(360, k => place(el, { sx: Math.max(0.001, k), sy: Math.max(0.001, k) }), 'back'); });
    });
    if (guest.kind === 'lobster') drums(g, guest);
    kit.sfx('sparkle', { vol: 0.5 });
    await kit.wait(430);
  }
}
// What lies on the table is no longer in somebody's arms.
function putDown(guest) {
  const what = { seal: '.towel', turtle: '.cake', puffin: '.umbrella', cat: '.lantern', octopus: '.hat', lobster: '.hat' }[guest.kind];
  const el = guest.el.querySelector(what);
  if (el) visible(el, false);
}
function drums(g, guest) {
  guest.el.insertAdjacentHTML('beforeend', `<g transform="translate(-2 2) scale(.5)">${bucket()}</g>`);
  guest.stance('lean');
  let n = 0;
  g.kit.every(300, () => {
    if (g.pace === 0) return;
    const side = n++ % 2 ? 'left' : 'right';
    guest.springs[side].kick(-420);
    g.kit.sfx('drum', { pitch: 1.2 + (n % 4 === 0 ? 0.35 : 0), vol: 0.3 });
  });
}

// A laughing tear rolls off the Moon's cheek...
async function tearRolls({ kit, moon }) {
  const { tear } = moon.parts;
  moon.mood('happy', 'laugh', 0);
  kit.sfx('giggle', { pitch: 0.6, vol: 0.7 });
  visible(tear, true);
  await kit.tween(700, k => { tear.setAttribute('transform', `translate(${-52 - 8 * k} ${8 + 36 * k}) scale(${0.35 + 0.5 * k})`); }, 'inOut');
  visible(tear, false);
}
// ...and falls, in slow motion, on the Moose's ear. Plip.
async function wetEar(g, show) {
  const { kit, bus, moon } = g;
  const fall = g.moonLayer.find('.over').appendChild(g.child('bubbles')), r = moon.r / 85;
  fall.innerHTML = drop();
  const from = { x: moon.x - 60 * r, y: moon.y + 44 * r };
  const ear = () => { const p = bus.toWorld([-64, -146 + bus.head.y.x]); return { x: p.x + g.cam.x, y: p.y + g.cam.y }; };
  await kit.tween(950, k => { const to = ear(); place(fall, { x: lerp(from.x, to.x, k), y: lerp(from.y, to.y, k * k), sx: 1.3, sy: 1.3 + 0.3 * k }); }, 'linear');
  fall.remove();

  kit.sfx('bubble', { pitch: 1.9 });
  g.spray.burst(bus.toWorld([-64, -146]).x, bus.toWorld([-64, -150]).y, 4, { up: 200, spread: 120, size: 0.4 });
  g.pace = 0; // everybody freezes
  moon.mood('open', 'oh', 0);
  bus.mood('wide', 'oh', 0);
  bus.cheering = false;
  g.guests.forEach(guest => guest.feel('oh'));
  await kit.wait(700);
  for (let i = 0; i < 2; i++) {
    kit.sfx('squeak', { pitch: 1.3, vol: 0.4 });
    await kit.tween(230, k => { bus.earTwitch = Math.sin(k * Math.PI) * 38; }, 'linear');
    await kit.wait(130);
  }
  g.pace = 1;
  await laughOutLoud(g, show);
}
async function laughOutLoud(g, show) {
  const { kit, bus, moon } = g;
  bus.mood('happy', 'laugh', 0);
  moon.mood('happy', 'laugh', 0);
  bus.cheering = true;
  g.guests.forEach(guest => { guest.feel('happy'); guest.hop(1.2); guest.stance(guest.kind === 'lobster' ? 'lean' : 'up'); });
  [0, 210, 420].forEach((ms, i) => kit.after(ms, () => { g.sounds.honk(130 * 1.12 ** i, 185 * 1.12 ** i, 0.15, 0.32); bus.squash.kick(3); bus.head.y.kick(-160); }));
  kit.tween(900, k => { bus.earSpin = k * 720; }, 'inOut').then(() => { bus.earSpin = 0; });
  await kit.wait(500);
  await throwTheCap(g, show);
}
async function throwTheCap(g, show) {
  const { kit, bus } = g, seat = bus.toWorld([112 * bus.capSide, -200]), from = { x: seat.x + g.cam.x, y: seat.y + g.cam.y };
  visible(bus.parts.cap, false);
  const cap = g.moonLayer.find('.over').appendChild(g.child('bubbles'));
  cap.innerHTML = `<g transform="translate(-111 160)">${capAlone(bus.capName)}</g>`;
  kit.sfx('whoosh');
  bus.antlers.right.kick(260);
  const umbrella = g.guests.some(guest => guest.kind === 'puffin'), high = umbrella ? 104 : 60;
  let k = 0, landed = false;
  kit.frame(dt => {
    k = Math.min(1, k + dt / 700);
    const s = show.hatScale, to = { x: g.moon.x, y: g.moon.y - g.moon.r - 44 * s + 4 - high * s };
    place(cap, { x: lerp(from.x, to.x, k), y: lerp(from.y, to.y, k) - Math.sin(Math.PI * k) * 60, rot: 380 * k - 20 * k, sx: lerp(1, 0.62, k), sy: lerp(1, 0.62, k) });
    if (k === 1 && !landed) { landed = true; kit.sfx('squeak', { pitch: 0.6 }); kit.sfx('drop'); show.plop(); g.moon.mood('happy', 'laugh', 0); }
  });
  await kit.wait(760);
}
