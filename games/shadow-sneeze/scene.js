// The clearing itself: sun, dusk, fireflies, leaves, trunks and the log. All of it answers a touch.
import { ID } from './drawing.js';
import { LEAVES, forest as drawForest, forestDefs, log as drawLog, nearTrunk } from './forest-art.js';
import { lerp } from './motion.js';

const DUSK = [0, 0.2, 0.45, 0.75, 1]; // how far the evening has come, by round
const FIREFLIES = 8;
const LEAF_POOL = 24;
const BIG = 'x="-1500" y="-1500" width="4200" height="4200"';

export function createScene(kit, layout) {
  const { stage } = kit;
  let hour = 0; // 0…4, drifts from round to round
  let sun = null, dusk = [];
  let glow = 0;

  stage.defs(forestDefs(kit));
  const everywhere = stage.add(`<rect ${BIG} fill="transparent"/>`, { layer: 'back' });
  const trunks = [0, 1].map(() => stage.add('', { layer: 'back' }));
  const log = stage.add('', { layer: 'back' });
  const flies = stage.add(Array.from({ length: FIREFLIES }, () => `<circle r="26" fill="url(#${ID}-spark)"/>`).join(''), { layer: 'front', opacity: 0 });
  const leaves = createLeaves(kit);
  flies.el.setAttribute('pointer-events', 'none');
  const flyEls = flies.findAll('circle').map(el => ({ el, x: kit.rand(0, 1), y: kit.rand(0, 1), p: kit.rand(0, 9) }));

  function light() {
    const p = layout.sun(hour);
    sun.setAttribute('transform', `translate(${p.x} ${p.y.toFixed(1)})`);
    const i = Math.min(3, Math.floor(hour));
    for (const el of dusk) el.setAttribute('opacity', lerp(DUSK[i], DUSK[i + 1], hour - i).toFixed(3));
  }

  kit.onLayout(() => {
    const bg = stage.background(drawForest(kit, layout.horizon()));
    sun = bg.querySelector('.sun');
    dusk = bg.querySelectorAll('.dusk');
    light();
    layout.trunks().forEach((at, i) => {
      trunks[i].art(nearTrunk(kit, { height: Math.max(300, at.y - stage.view.y), flip: i === 1 }));
      trunks[i].set(at);
    });
    const l = layout.log(), t = layout.logTouch();
    log.art(`${drawLog(kit, l.length)}<rect x="${t.x - l.x}" y="${t.y - l.y}" width="${t.w}" height="${t.h}" fill="transparent"/>`);
    log.set({ x: l.x, y: l.y });
  });

  let rattle = 0;
  kit.frame((dt, t) => {
    leaves.tick(dt);
    if (rattle > 0) {
      rattle = Math.max(0, rattle - dt / 260);
      log.set({ y: layout.log().y - Math.abs(Math.sin(rattle * 9)) * 7 * rattle });
    }
    if (!glow) return;
    const { x, y, w } = stage.view;
    for (const f of flyEls) {
      const s = t / 1000 + f.p;
      const horizon = layout.horizon();
      f.el.setAttribute('cx', (x + w * f.x + Math.sin(s * 0.5) * 90 + Math.sin(s * 1.3) * 25).toFixed(1));
      f.el.setAttribute('cy', (lerp(Math.max(y, horizon - 420), horizon + 220, f.y) + Math.cos(s * 0.7) * 60).toFixed(1));
      f.el.setAttribute('opacity', (0.55 + 0.45 * Math.sin(s * 2.3)).toFixed(2));
    }
  });

  return {
    everywhere, log, leaves, trunks,
    setHour(to) {
      const from = hour;
      if (to === from) return;
      glow = to >= 3 ? 1 : 0;
      flies.to({ opacity: to >= 4 ? 1 : to >= 3 ? 0.55 : 0 }, 1600);
      kit.tween(1800, k => { hour = lerp(from, to, k); light(); }, 'inOut');
    },
    rattle: () => { rattle = 1; },
  };
}

// A small pool of leaves, either blown across the screen or drifting down.
function createLeaves(kit) {
  const { stage } = kit;
  const art = LEAVES(kit);
  const host = stage.add(Array.from({ length: LEAF_POOL }, (_, i) => `<g class="leaf" display="none"><g>${art[i % art.length]}</g></g>`).join(''), { layer: 'front' });
  host.el.setAttribute('pointer-events', 'none');
  const pool = host.findAll('.leaf').map(el => ({ el, alive: false }));

  function launch(leaf, props) {
    Object.assign(leaf, { alive: true, rot: kit.rand(0, 360), spin: kit.rand(-200, 200), p: kit.rand(0, 6), size: kit.rand(0.8, 1.25), age: 0, ...props });
  }
  const free = n => pool.filter(l => !l.alive).slice(0, n);

  return {
    // Streams to the right on the wind of a sneeze.
    blow(n, { x, y, spread = 140, force = 1 }) {
      free(n).forEach((leaf, i) => launch(leaf, {
        x: x - kit.rand(0, 60), y: y + kit.rand(-spread, spread), delay: i * 22, blown: true,
        vx: kit.rand(900, 1500) * force, vy: kit.rand(-260, 160) * force, spin: kit.rand(300, 700), life: 2200,
      }));
    },
    fall(n, { x, y, spread = 120 }) {
      free(n).forEach((leaf, i) => launch(leaf, {
        x: x + kit.rand(-spread, spread), y: y + kit.rand(-40, 40), delay: i * 60, blown: false,
        vx: kit.rand(-30, 30), vy: kit.rand(60, 120), life: 2600,
      }));
    },
    burst(n, { x, y }) {
      free(n).forEach(leaf => launch(leaf, { x, y, delay: 0, blown: true, vx: kit.rand(-120, 700), vy: kit.rand(-520, -160), life: 1400 }));
    },
    tick(dt) {
      const s = dt / 1000;
      for (const l of pool) {
        if (!l.alive || (l.delay -= dt) > 0) continue;
        l.age += dt;
        if (l.age > l.life) {
          l.alive = false;
          l.el.setAttribute('display', 'none');
          continue;
        }
        const sway = Math.sin(l.age / 230 + l.p);
        l.vy += (l.blown ? 170 : 40) * s;
        if (l.blown) l.vx *= 1 - 0.35 * s;
        l.x += (l.vx + (l.blown ? 0 : sway * 90)) * s;
        l.y += (l.vy + (l.blown ? sway * 180 : 0)) * s;
        l.rot += l.spin * s;
        l.el.setAttribute('display', 'inline');
        l.el.setAttribute('opacity', Math.min(1, (l.life - l.age) / 350).toFixed(2));
        l.el.setAttribute('transform', `translate(${l.x.toFixed(1)} ${l.y.toFixed(1)}) rotate(${l.rot.toFixed(0)}) scale(${(l.size * (0.75 + 0.25 * sway)).toFixed(2)} ${l.size.toFixed(2)})`);
      }
    },
  };
}
