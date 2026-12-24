// Everything that flies out of the fur, and the blobs that smack onto the inside of the screen.
import { flyers, flowerArt, sunArt } from './bits-art.js';
import { clamp, lerp } from './spring.js';

const FLYERS = 40;
const GLASS = 6;
const HUSH = 45; // at most one landing noise in this many ms

export function createSpray(kit, dog) {
  const { stage } = kit;
  const art = flyers(kit);
  const layer = stage.add('<g></g>'.repeat(FLYERS), { layer: 'front' });
  layer.el.setAttribute('pointer-events', 'none');
  const pool = layer.findAll(':scope > g').map(el => ({ el, busy: false, kind: '' }));
  const flying = [];
  let clock = 0, lastNoise = 0, noises = 0;

  const costume = kind => art[kind] || flowerArt(kit, kind);

  // from may be a function, so that a blob starts where the dog is by then.
  function launch({ kind, from, to, delay = 0, ms = 500, high = 170, size = 1, spin = null, land }) {
    const slot = pool.find(p => !p.busy);
    if (!slot) { if (land) kit.after(delay + ms, () => land(to)); return; }
    slot.busy = true;
    if (slot.kind !== kind) { slot.el.innerHTML = costume(kind); slot.kind = kind; }
    slot.el.setAttribute('display', 'none');
    flying.push({ slot, from, to, age: -delay, ms, high, size, spin, land, start: null });
  }

  function fly(b) {
    if (b.age < 0) return;
    b.start ||= typeof b.from === 'function' ? b.from() : b.from;
    const k = Math.min(1, b.age / b.ms);
    const goal = typeof b.to === 'function' ? b.to() : b.to;
    const x = lerp(b.start.x, goal.x, k);
    const y = lerp(b.start.y, goal.y, k) - Math.sin(Math.PI * k) * b.high;
    const vx = goal.x - b.start.x, vy = goal.y - b.start.y - Math.cos(Math.PI * k) * Math.PI * b.high;
    const heading = (Math.atan2(vy, vx) * 180) / Math.PI - 90;
    const size = b.size * (0.55 + 0.45 * Math.min(1, k * 5));
    const long = 1 + clamp(Math.hypot(vx, vy) / 2600, 0, 0.3);
    const rot = b.spin === null ? heading : b.spin * k * 360;
    b.slot.el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)}) scale(${(size / (b.spin === null ? long : 1)).toFixed(3)} ${(size * (b.spin === null ? long : 1)).toFixed(3)})`);
    if (b.slot.el.hasAttribute('display')) b.slot.el.removeAttribute('display');
    if (k < 1) return;
    b.slot.busy = false;
    b.slot.el.setAttribute('display', 'none');
    flying.splice(flying.indexOf(b), 1);
    b.land?.({ x: goal.x, y: goal.y });
  }

  // Landing notes, never more than the ear can enjoy.
  function patter(kind) {
    if (clock - lastNoise < HUSH) return;
    lastNoise = clock;
    noises++;
    if (kind === 'water') kit.note(kit.pick(['C5', 'D5', 'E5', 'G5', 'A5']), { type: 'marimba', ms: 120, vol: 0.3 });
    else if (kind === 'seeds') kit.sfx('shaker', { pitch: kit.rand(0.8, 1.2), vol: 0.7 });
    else if (kind === 'sun') kit.note(['C6', 'E6', 'G6'][noises % 3], { type: 'bell', ms: 160, vol: 0.12 });
    else kit.sfx('rustle', { vol: 0.35 });
  }

  function splat(p, kind) {
    if (kind === 'water') launch({ kind: 'splat', from: { x: p.x, y: p.y }, to: { x: p.x, y: p.y }, ms: 130, high: 6, size: 1.1, spin: 0 });
    else if (kind === 'dust') kit.puff(p.x, p.y, { n: 2, color: kit.color.sand.base });
  }

  // --- blobs on the glass ---
  const smears = Array.from({ length: GLASS }, () => {
    const sprite = stage.add('', { layer: 'front', x: -3000, y: -3000 });
    const smear = { sprite, busy: false, run: 0 };
    kit.tap(sprite, () => popGlass(smear), { hit: 65 });
    return smear;
  });
  const reachable = (s, on) => s.sprite.el.setAttribute('pointer-events', on ? 'auto' : 'none');
  smears.forEach(s => reachable(s, false));

  function park(s) {
    s.busy = false;
    s.run++;
    reachable(s, false);
    s.sprite.set({ x: -3000, y: -3000, opacity: 1 });
  }

  function popGlass(s) {
    if (!s.busy) return;
    kit.sfx('pop', { pitch: kit.rand(0.9, 1.4) });
    kit.puff(s.sprite.x, s.sprite.y, { n: 6, color: s.kind === 'sun' ? kit.color.sun.light : kit.color.lagoon.light });
    park(s);
  }

  const glassArt = {
    water: size => `<g transform="scale(${size})"><path class="trail" d="M-22 0V-4Q0-10 22-4V0Z" fill="${kit.color.lagoon.light}" opacity=".32"/><path d="M-36-6C-38-30-14-42 6-38C34-34 44-10 36 12C30 34 14 44-6 42C-30 40-36 18-36-6Z" fill="${kit.color.lagoon.light}" opacity=".88"/><path d="M36 12C30 34 14 44-6 42C-14 41-20 38-25 33C2 36 24 20 28-22C38-12 40 2 36 12Z" fill="${kit.color.lagoon.base}" opacity=".7"/><path d="M-24-8C-24-20-14-28-4-28" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/></g>`,
    seeds: size => `<g transform="scale(${size * 1.5})">${costume('seeds')}</g>`,
    sun: size => `<g transform="scale(${size * 1.7})">${sunArt(kit)}</g>`,
    dust: size => `<g transform="scale(${size * 1.6})">${costume('dust')}</g>`,
  };

  async function smack(kind, delay = 0) {
    await kit.wait(delay);
    const s = smears.find(q => !q.busy);
    const at = s && clearOfDog();
    if (!at) return;
    s.busy = true;
    s.kind = kind;
    const run = ++s.run;
    const mine = () => s.run === run;
    const size = kit.rand(0.9, 1.4);
    s.sprite.art((glassArt[kind] || (z => `<g transform="scale(${z * 1.4})">${costume(kind)}</g>`))(size));
    s.sprite.front().set({ ...at, scale: 0.3, opacity: 1, rot: kind === 'water' ? 0 : kit.rand(-40, 40) });
    reachable(s, true);
    kit.sfx('tap', { pitch: 0.6, vol: 0.8 });
    await s.sprite.to({ scale: 1.15 }, 80, 'linear');
    if (mine()) await s.sprite.to({ scale: 1 }, 60);
    if (mine()) await kit.wait(400);
    if (mine() && kind === 'seeds') kit.sfx('squeak', { pitch: 0.5, vol: 0.6 });
    await slide(s, kind, mine);
    if (mine()) await s.sprite.to({ opacity: 0 }, 260);
    if (mine()) park(s);
  }

  // Down in little stops and starts, leaving a shiny trail; sunshine drifts up instead.
  async function slide(s, kind, mine) {
    const way = kind === 'sun' ? -1 : 1;
    const top = s.sprite.y;
    const trail = s.sprite.find('.trail');
    for (let i = 0; i < 4 && mine(); i++) {
      const y = s.sprite.y + way * kit.rand(55, 110);
      s.sprite.to({ y }, kit.rand(170, 420), 'inOut');
      for (let k = 0; k < 5 && mine(); k++) {
        await kit.wait(80);
        const up = Math.min(0, top - s.sprite.y) / 1.1;
        trail?.setAttribute('d', `M-20 0C-22 ${(up * 0.4).toFixed(0)}-14 ${(up * 0.8).toFixed(0)}-10 ${up.toFixed(0)}Q0 ${(up - 12).toFixed(0)} 10 ${up.toFixed(0)}C14 ${(up * 0.8).toFixed(0)} 22 ${(up * 0.4).toFixed(0)} 20 0Z`);
      }
    }
  }

  function clearOfDog() {
    for (let i = 0; i < 12; i++) {
      const at = { x: kit.rand(110, stage.w - 110), y: kit.rand(120, stage.h * 0.55) };
      if (!kit.near(at, dog.sprite, 260)) return at;
    }
    return null;
  }

  return {
    launch, patter, splat, smack,
    step(dt) {
      clock += dt;
      for (const b of [...flying]) { b.age += dt; fly(b); }
      for (const s of smears) if (s.busy) reachable(s, !kit.near(s.sprite, dog.sprite, 200));
    },
    drop: (p, to) => launch({ kind: 'water', from: p, to, ms: 330, high: 0, size: 0.55, land: q => splat(q, 'water') }),
    clearGlass: () => smears.forEach(s => s.busy && park(s)),
    get airborne() { return flying.length; },
  };
}
