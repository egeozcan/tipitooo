// The wood: sky, three rows of trees, grass, ferns. Paler and greyer than anything that can be pulled.
import { art, color as C } from './house.js';
import { at, move } from './shapes.js';

const FAR = [-1240, -980, -700, -460, -200, 40, 300, 560, 820, 1080, 1340, 1600, 1860, 2120, 2380];
const NEAR = { tall: [-660, -390, -120, 120, 690, 930, 1200, 1470], wide: [-1230, -960, -690, -420, -150, 110, 1120, 1390, 1650, 1920, 2190] };

export function createScenery(world) {
  const { kit } = world;
  const { mix } = kit;
  kit.stage.defs(`<linearGradient id="squelch-sky" x2="0" y2="1"><stop offset=".3" stop-color="#CFEFF0"/><stop offset=".55" stop-color="#F6F6D8"/></linearGradient>`);
  kit.stage.background(`<rect x="-1500" y="-1500" width="4200" height="4200" fill="url(#squelch-sky)"/>`);

  const pale = k => ({ base: mix(C.leaf.base, '#DDF1DE', k), shade: mix(C.leaf.shade, '#D2EBD3', k), light: mix(C.leaf.light, '#F0FAEA', k) });
  const trunk = { base: mix(C.cocoa.light, '#E4EBCF', 0.45), shade: mix(C.cocoa.base, '#DCE6C6', 0.5) };
  let trees = [], zoom = 1, portrait = null;

  const tree = (x, foot, w, h, k) => {
    trees.push({ x, foot, w, h, near: k < 0.6, shake: 0, jump: 0, vy: 0 });
    return `<g class="tree">${at(0, -h / 2, art.tree({ w, h, color: pale(k), trunk }))}</g>`;
  };

  function draw() {
    const { L } = world;
    trees = [];
    const b = L.bank;
    const wide = 'V3300H-2600Z';
    world.layers.wood.art(
      FAR.map((x, i) => tree(x, b - 60, 250, 330 + (i % 3) * 50, 0.78)).join('') +
      `<path d="M-2600 ${b - 76}Q-600 ${b - 110} 100 ${b - 74}T1400 ${b - 80}T3900 ${b - 70}${wide}" fill="#CDE9C2"/>` +
      (L.p ? NEAR.tall : NEAR.wide).map((x, i) => tree(x, b - 20 + (i % 2) * 6, L.p ? 270 : 300, L.p ? 520 : 460, 0.5)).join(''));
    const els = world.layers.wood.findAll('.tree');
    trees.forEach((t, i) => { t.el = els[i]; });
    const prints = L.p
      ? [[270, 1400, 14, 1.2], [390, 1300, 8, 1.05], [320, 1205, 12, 0.92], [425, 1128, 4, 0.8], [365, 1066, 8, 0.68]]
        .map(([x, y, r, k]) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k} ${k * 0.8})" fill="#80C582"><path d="M-30-6C-44-60-22-84 0-84S44-60 30-6Z"/><path d="M-24 8H24V34Q0 58-24 34Z"/></g>`).join('') : '';
    world.layers.meadow.art(
      `<path d="M-1500 ${b - 22}Q-500 ${b - 50} 300 ${b - 22}T1300 ${b - 26}T2700 ${b - 22}V2700H-1500Z" fill="#A9DBA0"/>` +
      `<path d="M-1500 ${b - 8}Q-500 ${b - 36} 300 ${b - 8}T1300 ${b - 12}T2700 ${b - 8}V2700H-1500Z" fill="#97D092"/>` +
      `<path d="M-1500 ${L.front + 16}Q-200 ${L.front - 14} ${L.cx - 300} ${L.front + 18}T${L.cx + 320} ${L.front + 16}T2700 ${L.front + 6}V2700H-1500Z" fill="#7CC47E"/>` +
      `<path d="M-1500 ${L.front + 34}Q-200 ${L.front + 4} ${L.cx - 300} ${L.front + 36}T${L.cx + 320} ${L.front + 34}T2700 ${L.front + 24}V2700H-1500Z" fill="#8FD08C"/>${prints}`);
    ferns = (L.p ? [[-70, 1440, 1.15, 2], [880, 1450, 1.2, -4]] : [[-90, 872, 0.9, 8], [1290, 862, 1, -8]])
      .map(([x, y, k, r]) => ({ x, y, k, r, shake: 0 }));
    world.layers.edge.art(ferns.map(q => `<g class="fern">${fern()}</g>`).join('') + (L.p ? '' : at(1372, 806, mushroom(), 0.8)));
    world.layers.edge.findAll('.fern').forEach((el, i) => { ferns[i].el = el; });
    portrait = L.p;
    place();
  }
  let ferns = [];

  function place() {
    const { L } = world;
    const { wood } = world.layers;
    // Zooming keeps the foot of the wood where it is.
    wood.set({ scale: zoom, x: L.cx * (1 - zoom), y: (L.bank - 10) * (1 - zoom) });
  }

  return {
    draw,
    turned: () => portrait !== world.L.p,
    get zoom() { return zoom; },
    set zoom(k) { zoom = k; place(); },
    // Every tree jumps.
    leap(strength = 1) { for (const t of trees) t.vy = -kit.rand(420, 620) * strength; },
    tick(dt, now) {
      for (const t of trees) {
        if (t.vy || t.jump) {
          t.vy += 2600 * dt;
          t.jump += t.vy * dt;
          if (t.jump >= 0) { t.jump = 0; t.vy = t.vy > 260 ? -t.vy * 0.3 : 0; }
        }
        t.shake = Math.max(0, t.shake - dt * 1.6);
        const sway = t.near ? Math.sin(now / 1700 + t.x) * 0.7 : 0;
        move(t.el, t.x, t.foot + t.jump, sway + Math.sin(now / 45) * 5 * t.shake, 1);
      }
      for (const q of ferns) {
        q.shake = Math.max(0, q.shake - dt * 1.4);
        move(q.el, q.x, q.y, q.r + Math.sin(now / 1500 + q.x) * 2 + Math.sin(now / 50) * 7 * q.shake, q.k);
      }
    },
    // A touched tree shakes and drops an acorn, a fern rustles.
    touch(pt) {
      const fernHit = ferns.find(q => Math.hypot(pt.x - q.x, pt.y - (q.y - 100)) < 130);
      if (fernHit) { fernHit.shake = 1; kit.sfx('rustle'); return true; }
      const { wood } = world.layers;
      const p = { x: (pt.x - wood.x) / zoom, y: (pt.y - wood.y) / zoom };
      const hit = trees.filter(t => t.near && Math.abs(p.x - t.x) < t.w * 0.55 && p.y > t.foot - t.h - 10 && p.y < t.foot).pop()
        || trees.find(t => !t.near && Math.hypot(p.x - t.x, p.y - (t.foot - t.h + t.w / 2)) < t.w * 0.5);
      if (!hit) return false;
      hit.shake = 1;
      kit.sfx('rustle');
      acorn(pt);
      return true;
    },
  };

  function acorn(pt) {
    const { L } = world;
    const s = kit.stage.add(`<ellipse cy="6" rx="15" ry="19" fill="${C.tangerine.shade}"/><ellipse cx="-4" cy="4" rx="8" ry="13" fill="${C.tangerine.light}"/><path d="M-19-2Q-18-20 0-21T19-2Q0 6-19-2Z" fill="${C.cocoa.base}"/><path d="M0-20V-29" stroke="${C.cocoa.shade}" stroke-width="6" stroke-linecap="round"/>`, { parent: world.layers.meadow, x: pt.x, y: pt.y, scale: 0.8 });
    const floor = Math.max(pt.y + 20, L.bank + 6);
    kit.tween(520, (k, t) => s.set({ y: pt.y + (floor - pt.y) * k, rot: t * 300 }), 'bounce').then(async () => {
      kit.sfx('tap', { pitch: 1.4, vol: 0.6 });
      await kit.wait(900);
      await s.to({ opacity: 0 }, 300);
      s.remove();
    });
  }
}

const fern = () => [-50, -18, 16, 48].map((r, i) => `<g transform="rotate(${r})"><path d="M0 0Q6-110 0-210" stroke="${C.leaf.shade}" stroke-width="9" fill="none"/>` +
  [40, 75, 110, 145, 180].map(y => { const w = (62 - y * 0.22).toFixed(0); return `<path d="M2-${y}q34-26 ${w}-22q-14 30-${w} 22ZM2-${y}q-34-26-${w}-22q14 30 ${w} 22Z" fill="${i % 2 ? C.leaf.base : C.leaf.shade}"/>`; }).join('') + '</g>').join('');
const mushroom = () => `<path d="M-22 0C-16-30-18-50-20-70H20C18-50 16-30 22 0Z" fill="${C.sand.light}"/><path d="M-70-62C-66-130 66-130 70-62Q0-40-70-62Z" fill="${C.berry.light}"/><circle cx="-26" cy="-88" r="11" fill="#fff"/><circle cx="18" cy="-96" r="9" fill="#fff"/>`;
