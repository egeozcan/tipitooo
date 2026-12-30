// The Mud gets boots of its own: the bear holds up his, the child brings them, and they fit.
import { color as C } from './house.js';
import { clamp, lerp, smooth } from './layout.js';
import { LINES } from './lines.js';
import { MUD, at, boot, put, show } from './shapes.js';

const BEAR_THROWS = 4000;         // ms without a finger, and the bear throws them himself

// --- 1. the bear gives his boots away, and the child brings them ---
export async function giveBoots(world, kind, guests, feet) {
  const { kit, mud, sounds, talk, drops } = world;
  const { bear } = guests;
  const pair = kit.stage.add(`<g class="turn">${[-1, 1].map(s => at(s * 74, 105, boot(210, C[kind.color], { w: 112, muddy: 0, flip: s, kind: kind.kind }))).join('')}</g>`, { parent: world.layers.top });
  const turn = pair.find('.turn');
  bear.bootless = true;
  const off = { t: 0 };
  let where = 'bear', x = 0, y = 0, movedAt = kit.now(), seen = null, fly = null, resolve;
  const landed = new Promise(done => { resolve = done; });
  const held = () => ({ x: bear.x, y: bear.y - 268 * bear.k - 105 * world.L.giftBoots + 6 });
  ({ x, y } = held());
  pair.set({ x, y: y + 200, scale: 0.1 });
  kit.sfx('pop');
  kit.after(170, () => kit.sfx('pop', { pitch: 1.2 }));
  kit.after(240, () => sounds.bloop());
  kit.after(430, () => sounds.bloop(1.2));
  feet.forEach((f, i) => { kit.after(240 + i * 190, () => kit.tween(420, k => { f.up = k; }, 'back')); f.wanted = 1.2; });
  talk.task(LINES.gift);
  mud.mood = 'up';
  mud.width = 1.05;

  const goal = () => ({ x: world.L.cx, y: world.L.feet.y - 105 * world.L.feet.k });
  const throwThem = () => {
    if (where === 'fly' || where === 'on') return;
    where = 'fly';
    fly = { t: 0, x, y };
    kit.sfx('whoosh');
    world.setMode(null);
  };
  const stop = kit.frame((ms, now) => {
    const dt = ms / 1000;
    off.t = Math.min(1, off.t + dt / 0.45);
    bear.wave = 1;
    bear.mood = 'happy';
    const size = world.L.giftBoots, L = world.L;
    if (where === 'bear') {
      const h = held(), wob = Math.sin(now / 160) * 6;
      x = h.x;
      y = h.y + (1 - smooth(off.t)) * 230 * bear.k - Math.abs(wob);
      put(turn, 'transform', `rotate(${(wob * 0.8).toFixed(1)})`);
      pair.set({ x, y, scale: size * (0.6 + 0.4 * off.t) });
    } else if (where === 'hand') {
      const q = 1 - Math.exp(-ms / 60);
      const vx = (world.hand.pt.x - x) * q;
      x += vx;
      y = lerp(y, world.hand.pt.y, q);
      put(turn, 'transform', `rotate(${clamp(vx * 1.2, -26, 26).toFixed(1)})`);
      pair.set({ x, y, scale: size * 1.06 });
      if (!seen || Math.hypot(world.hand.pt.x - seen.x, world.hand.pt.y - seen.y) > 14) { seen = world.hand.pt; movedAt = now; }
    } else if (where === 'fly') {
      fly.t += dt / 0.52;
      const k = clamp(fly.t), g = goal();
      x = lerp(fly.x, g.x, k);
      y = lerp(fly.y, g.y, k * k) - Math.sin(Math.PI * k) * 150;
      put(turn, 'transform', `scale(${lerp(1, L.feet.dx / (74 * L.feet.k), k).toFixed(3)} ${Math.cos(Math.PI * smooth(k)).toFixed(3)})`);
      pair.set({ x, y, scale: lerp(size, L.feet.k, k) });
      if (k === 1) { where = 'on'; resolve(); }
    }
    mud.lookAt = { x, y };
    if (where !== 'fly' && now - movedAt > BEAR_THROWS) throwThem();
  });
  world.setMode({
    answers() {
      if (where !== 'bear') return false;
      where = 'hand';
      movedAt = kit.now();
      kit.sfx('grab');
      return true;
    },
    down() { movedAt = kit.now(); },
    up() { throwThem(); },
    next() {
      if (where !== 'bear' || off.t < 1) return null;
      const g = goal(), n = 20;
      return { path: Array.from({ length: n + 1 }, (_, i) => ({ x: lerp(x, g.x, i / n), y: lerp(y, g.y, i / n) - Math.sin((Math.PI * i) / n) * 60 })) };
    },
  });
  await landed;
  stop();
  pair.remove();
  bear.wave = 0;
  // from now on the feet wear boots, soles up
  feet.forEach((f, i) => {
    f.boots = true;
    show(f.s.find('.flip'), false);
    f.wear.innerHTML = `<path d="M0 90V-60" stroke="${MUD.shade}" stroke-width="72"/><path d="M-9 90V-60" stroke="${MUD.limb}" stroke-width="54"/><g transform="translate(0 -210) scale(1 -1)">${boot(210, C[kind.color], { w: 112, muddy: 0, flip: i ? 1 : -1, kind: kind.kind })}</g>`;
    f.stretch = -0.2;
  });
  sounds.fwup();
  kit.after(130, () => sounds.fwup());
  mud.jolt(2.5);
  drops.burst(world.L.cx, world.L.S - 20, { n: 8, speed: 420 });
  kit.sparkle(world.L.cx, world.L.S - 200, { n: 16 });
}

// --- 2. they fit; down go the feet, and the eyes slide together under the lily ---
export async function tryBoots(world, feet) {
  const { kit, mud, sounds, talk } = world;
  talk.now(LINES.fits);
  mud.mood = 'up';
  mud.lookAt = { x: world.L.cx, y: world.L.S - 220 };
  let clicks = 0;
  await kit.tween(1750, k => {
    const turn = k < 0.45 ? Math.sin((k / 0.45) * Math.PI * 2) * 16 : 0;
    const click = k > 0.45 ? Math.max(0, Math.sin(((k - 0.45) / 0.55) * Math.PI * 4 - 0.6)) * 13 : 0;
    feet.forEach((f, i) => { f.rot = turn + (i ? -1 : 1) * click; f.stretch = f.stretch * 0.8; });
    if (click > 12.4 && !clicks) { clicks = 1; sounds.tok(0); mud.jolt(0.8); } else if (click < 4) clicks = 0;
  }, 'linear');
  sounds.gulp();
  mud.mood = 'shut';
  await kit.tween(380, k => feet.forEach(f => { f.up = 1 - k * k; f.rot = 0; }), 'linear');
  mud.jolt(1.6);
  mud.lookAt = null;
  mud.mood = 'up';
  kit.sfx('slide', { pitch: 0.6, vol: 0.4 });
  await kit.tween(420, k => { mud.gather = k; }, 'inOut');
}
