// The Mud gets boots of its own: the bear holds up his, the child brings them, and they fit.
import { carry } from './carry.js';
import { color as C } from './house.js';
import { clamp, lerp, smooth } from './layout.js';
import { LINES } from './lines.js';
import { MUD, at, boot, put, show } from './shapes.js';

const BEAR_THROWS = 4000;         // ms without a finger, and he throws them himself

// --- 1. the bear gives his boots away, and the child brings them ---
export async function giveBoots(world, kind, guests, feet) {
  const { kit, mud, sounds, talk, drops } = world;
  const { bear } = guests;
  const pair = kit.stage.add(`<g class="turn">${[-1, 1].map(s => at(s * 74, 105, boot(210, C[kind.color], { w: 112, muddy: 0, flip: s, kind: kind.kind }))).join('')}</g>`, { parent: world.layers.top, y: 3000 });
  const turn = pair.find('.turn');
  bear.bootless = true;
  let off = 0;                    // how far the boots are off the bear's feet and over his head
  const held = () => ({ x: bear.x, y: bear.y - 268 * bear.k - 105 * world.L.giftBoots + 6 });
  kit.sfx('pop');
  kit.after(170, () => kit.sfx('pop', { pitch: 1.2 }));
  kit.after(240, () => sounds.bloop());
  kit.after(430, () => sounds.bloop(1.2));
  feet.forEach((f, i) => { kit.after(240 + i * 190, () => kit.tween(420, k => { f.up = k; }, 'back')); f.wanted = 1.2; });
  let brought = false;
  talk.task(LINES.gift, { stillTrue: () => !brought });
  mud.mood = 'up';
  mud.width = 1.05;

  const up = world.paint(ms => {
    off = Math.min(1, off + ms / 450);
    bear.wave = 1;
    bear.mood = 'happy';
  });
  await carry(world, {
    wait: BEAR_THROWS,
    ready: () => off === 1,
    goal: () => ({ x: world.L.cx, y: world.L.feet.y - 105 * world.L.feet.k }),
    from(now) {
      const h = held();
      return { x: h.x, y: h.y + (1 - smooth(off)) * 230 * bear.k - Math.abs(Math.sin(now / 160) * 6) };
    },
    draw({ where, x, y, vx, k, now }) {
      const { giftBoots: size, feet: to } = world.L;
      // head over heels as a pair: so the toes point outwards again when the soles are up
      const spin = where === 'held' ? Math.sin(now / 160) * 5 : where === 'hand' ? clamp(vx * 1.2, -26, 26) : 180 * smooth(k);
      put(turn, 'transform', `scale(${lerp(1, to.dx / (74 * to.k), k).toFixed(3)} 1) rotate(${spin.toFixed(1)})`);
      pair.set({ x, y, scale: where === 'held' ? size * (0.6 + 0.4 * off) : where === 'hand' ? size * 1.06 : lerp(size, to.k, k) });
    },
  });
  brought = true;
  up();
  pair.remove();
  bear.wave = 0;
  // from now on the feet wear boots, soles up
  feet.forEach((f, i) => {
    f.boots = true;
    show(f.s.find('.flip'), false);
    f.wear.innerHTML = `<path d="M0 180V-60" stroke="${MUD.shade}" stroke-width="72"/><path d="M-9 180V-60" stroke="${MUD.limb}" stroke-width="54"/><g transform="translate(0 -210) scale(1 -1)">${boot(210, C[kind.color], { w: 112, muddy: 0, flip: i ? 1 : -1, kind: kind.kind, soles: true })}</g>`;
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
  talk.later(LINES.fits);
  mud.mood = 'up';
  mud.lookAt = { x: world.L.cx, y: world.L.S - 220 };
  let clicks = 0;
  await kit.tween(1750, k => {
    const turn = k < 0.45 ? Math.sin((k / 0.45) * Math.PI * 2) * 16 : 0;
    const click = k > 0.45 ? Math.max(0, Math.sin(((k - 0.45) / 0.55) * Math.PI * 4 - 0.6)) * 13 : 0;
    feet.forEach((f, i) => { f.rot = turn + (i ? -1 : 1) * click; f.stretch = -0.2 * Math.exp(-k * 14); });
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
