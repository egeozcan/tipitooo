// The wood: sky, three rows of trees, grass, ferns. Paler and greyer than anything that can be pulled.
import { art, color as C } from './house.js';
import { clamp, smooth } from './layout.js';
import { at, move } from './shapes.js';

const FAR = [-1240, -980, -700, -460, -200, 40, 300, 560, 820, 1080, 1340, 1600, 1860, 2120, 2380];
const HIGH = [-330, -40, 235, 520, 800, 1090];      // the oldest trees, far away: only a tall screen has room for them
const NEAR = { tall: [-660, -390, -120, 120, 690, 930, 1200, 1470], wide: [-1230, -960, -690, -420, -150, 110, 1120, 1390, 1650, 1920, 2190] };

// The day goes by while they play: top of the sky, horizon, and a glaze over the wood with its strength.
const DAY = [
  ['#CDE9F5', '#FFF1DC', '#FFE3B8', 0.08],       // morning
  ['#BFE7F2', '#F3F8D8', '#FFFFFF', 0],         // noon
  ['#CBE6EA', '#FFEDB4', '#FFC24A', 0.14],      // afternoon
  ['#BBC6EA', '#FFD2A6', '#FF9A5E', 0.2],       // the sun goes down
  ['#8E95D4', '#F8BFC0', '#5F52B4', 0.26],      // dusk
  ['#3E4390', '#9C90D2', '#2A2C78', 0.5],       // night
];
const PERCH = 34;                 // where on its tree the robin sits
const SUNSETS = ['#FFD2A6', '#FFC2BC', '#FFE08F'];      // another one for each play

export function createScenery(world) {
  const { kit } = world;
  const { mix } = kit;
  kit.stage.defs(`<linearGradient id="squelch-sky" x2="0" y2="1"><stop offset=".3"/><stop offset=".55"/></linearGradient>`);
  kit.stage.background(`<rect x="-1500" y="-1500" width="4200" height="4200" fill="url(#squelch-sky)"/>`);

  const stops = world.layers.sky.el.ownerSVGElement.querySelectorAll('#squelch-sky stop');
  const glaze = kit.stage.add('<rect x="-1500" y="-1500" width="4200" height="4200" pointer-events="none"/>', { parent: world.layers.light }).find('rect');
  let hour = 0, goal = 0, painted = -1, sunset = SUNSETS[0];
  function paintDay() {
    const i = Math.min(DAY.length - 2, Math.floor(hour)), k = hour - i, [a, b] = [DAY[i], DAY[i + 1]];
    const low = n => (n === 3 ? sunset : DAY[n][1]);
    stops[0].setAttribute('stop-color', mix(a[0], b[0], k));
    stops[1].setAttribute('stop-color', mix(low(i), low(i + 1), k));
    glaze.setAttribute('fill', mix(a[2], b[2], k));
    glaze.setAttribute('opacity', (a[3] + (b[3] - a[3]) * k).toFixed(3));
    painted = hour;
  }
  // Fireflies come out when the sun has gone down. A touched one flits away.
  const flies = Array.from({ length: 9 }, (_, i) => ({ s: kit.stage.add('<circle r="17" fill="#FFF0A0" opacity=".35"/><circle r="7" fill="#FFF6C4"/>', { parent: world.layers.light, scale: 0 }), u: (i + 0.5) / 9, v: kit.rand(0, 1), seed: kit.rand(0, 9), away: 0 }));
  function drift(dt, now) {
    const { L } = world, out = Math.min(1, Math.max(0, hour - 3) * 1.4);
    for (const f of flies) {
      f.away *= Math.exp(-dt * 1.2);
      f.x = L.cx + (f.u - 0.5) * (L.p ? 760 : 1240) + Math.sin(now / 1900 + f.seed) * 50;
      f.y = L.bank - 60 - f.v * (L.p ? 420 : 300) + Math.sin(now / 1300 + f.seed * 2) * 34 - f.away * 160;
      move(f.s.el, f.x, f.y, 0, out * (0.75 + 0.35 * Math.sin(now / 420 + f.seed * 3)));
    }
  }

  const pale = k => ({ base: mix(C.leaf.base, '#DDF1DE', k), shade: mix(C.leaf.shade, '#D2EBD3', k), light: mix(C.leaf.light, '#F0FAEA', k) });
  const trunk = { base: mix(C.cocoa.light, '#E4EBCF', 0.45), shade: mix(C.cocoa.base, '#DCE6C6', 0.5) };
  let trees = [], zoom = 1;

  // The sky: a few pale clouds that can be squeezed.
  const sky = kit.stage.add('', { parent: world.layers.sky });
  let clouds = [], perches = [], bird = null;

  const tree = (x, foot, w, h, k) => {
    trees.push({ x, foot, w, h, near: k < 0.6, shake: 0, jump: 0, vy: 0, turn: 1, high: 0 });
    return `<g class="tree">${at(0, -h / 2, art.tree({ w, h, color: pale(k), trunk }))}</g>`;
  };

  function draw() {
    const { L } = world;
    trees = [];
    const b = L.bank;
    const wide = 'V3300H-2600Z';
    world.layers.wood.art(
      (L.p ? HIGH.map((x, i) => tree(x, b - 60, 400, [690, 800, 640, 760, 860, 700][i], 0.88)).join('') : '') +
      FAR.map((x, i) => tree(x, b - 60, 250, 330 + (i % 3) * 50, 0.78)).join('') +
      `<path d="M-2600 ${b - 76}Q-600 ${b - 110} 100 ${b - 74}T1400 ${b - 80}T3900 ${b - 70}${wide}" fill="#CDE9C2"/>` +
      (L.p ? NEAR.tall : NEAR.wide).map((x, i) => tree(x, b - 20 + (i % 2) * 6, L.p ? 270 : 300, L.p ? 520 : 460, 0.5)).join('') + `<g class="bird">${robin()}</g>`);
    clouds = (L.p ? [[170, 215, 210], [640, 90, 170], [560, -120, 230], [90, -60, 150]] : [[330, 150, 170], [905, 105, 210], [-190, 90, 200], [1390, 170, 180]])
      .map(([x, y, w]) => ({ x, y, w, squeeze: 0 }));
    sky.art(clouds.map(c => `<g class="cloud">${art.cloud(c.w, '#F4FBF6', '#DDF0EC')}</g>`).join(''));
    sky.findAll('.cloud').forEach((el, i) => { clouds[i].el = el; });
    const els = world.layers.wood.findAll('.tree');
    trees.forEach((t, i) => { t.el = els[i]; });
    // the robin sits on the paler trees, between the guests and the edge, never behind the head of whoever is stuck;
    // on a narrow screen the nearer trees have to help out
    perches = trees.filter(t => (L.p || !t.near) && t.h < 560 && Math.abs(t.x + PERCH - L.cx) > (L.p ? 180 : 200) && t.x >= (L.p ? 40 : 100) && t.x < (L.p ? 720 : 1100));
    bird = { el: world.layers.wood.find('.bird'), wing: world.layers.wood.find('.wing'), on: bird ? bird.on % perches.length : 0, t: 1, x: 0, y: 0, from: null };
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
    place();
  }
  let ferns = [];

  function place() {
    const { L } = world;
    const { wood } = world.layers;
    // Zooming keeps the foot of the wood where it is.
    wood.set({ scale: zoom, x: L.cx * (1 - zoom), y: (L.bank - 10) * (1 - zoom) });
  }

  paintDay();
  return {
    draw,
    // Which hour it is getting to be, one for each round; and what colour the sunset has today.
    day(n) { goal = n; },
    evening(kind) { sunset = SUNSETS[kind]; },
    get zoom() { return zoom; },
    set zoom(k) { zoom = k; place(); },
    // Every tree jumps, or only those within reach of the middle. Who is in the air comes down first.
    leap(strength = 1, reach = 9999) { for (const t of trees) if (t.jump > -12 && Math.abs(t.x - world.L.cx) < reach) t.vy = -kit.rand(420, 620) * strength; },
    // The wood turns a cartwheel, one tree after the other from left to right.
    cartwheel() {
      const xs = trees.map(t => t.x), from = Math.min(...xs), all = Math.max(...xs) - from;
      for (const t of trees) t.turn = (from - t.x) / all;
    },
    tick(dt, now) {
      for (const t of trees) {
        if (t.vy || t.jump) {
          t.vy += 2600 * dt;
          t.jump += t.vy * dt;
          if (t.jump >= 0) { t.jump = 0; t.vy = t.vy > 260 ? -t.vy * 0.3 : 0; }
        }
        t.shake = Math.max(0, t.shake - dt * 1.6);
        const sway = t.near ? Math.sin(now / 1700 + t.x) * 0.7 : 0;
        const rot = sway + Math.sin(now / 45) * 5 * t.shake;
        if (t.turn < 1) {
          // round its own middle
          t.turn = Math.min(1, t.turn + dt / 0.95);
          const k = clamp(t.turn), a = smooth(k) * 2 * Math.PI, mid = t.h / 2;
          t.high = Math.sin(Math.PI * k) * 190;
          move(t.el, t.x - Math.sin(a) * mid, t.foot + t.jump - t.high - mid + Math.cos(a) * mid, rot + (a * 180) / Math.PI, 1);
        } else {
          t.high = 0;
          move(t.el, t.x, t.foot + t.jump, rot, 1);
        }
      }
      for (const c of clouds) {
        c.squeeze = Math.max(0, c.squeeze - dt * 1.5);
        const s = Math.sin(c.squeeze * 12) * 0.16 * c.squeeze;
        move(c.el, c.x + Math.sin(now / 9000 + c.w) * 26, c.y, 0, 1 + s, 1 - s);
      }
      if (hour !== goal) {
        hour = Math.abs(goal - hour) < 0.01 ? goal : hour + Math.sign(goal - hour) * Math.min(Math.abs(goal - hour), dt / 5);
        if (Math.abs(hour - painted) > 0.03 || hour === goal) paintDay();
      }
      drift(dt, now);
      flutter(dt, now);
      for (const q of ferns) {
        q.shake = Math.max(0, q.shake - dt * 1.4);
        move(q.el, q.x, q.y, q.r + Math.sin(now / 1500 + q.x) * 2 + Math.sin(now / 50) * 7 * q.shake, q.k);
      }
    },
    // A touched tree shakes and drops an acorn, a fern rustles.
    touch(pt) {
      const fernHit = ferns.find(q => Math.hypot(pt.x - q.x, pt.y - (q.y - 100)) < 130);
      if (fernHit) { fernHit.shake = 1; kit.sfx('rustle'); return true; }
      const fly = hour > 3.3 && flies.find(f => Math.hypot(pt.x - f.x, pt.y - f.y) < 60);
      if (fly) { fly.away = 1; kit.sfx('sparkle', { vol: 0.5 }); return true; }
      const { wood } = world.layers;
      const p = { x: (pt.x - wood.x) / zoom, y: (pt.y - wood.y) / zoom };
      if (Math.hypot(p.x - bird.x, p.y - bird.y + 20) < 75 / zoom) { flyOff(); return true; }
      const cloud = clouds.find(c => Math.abs(pt.x - c.x) < c.w * 0.6 && Math.abs(pt.y - c.y) < c.w * 0.4);
      if (cloud) {
        cloud.squeeze = 1;
        world.sounds.blup(0.8);
        for (const i of [-1, 0, 1]) kit.after(120 + 90 * (i + 1), () => rain(cloud.x + i * cloud.w * 0.24, cloud.y + cloud.w * 0.2));
        return true;
      }
      const hit = trees.filter(t => t.near && Math.abs(p.x - t.x) < t.w * 0.55 && p.y > t.foot - t.h - 10 && p.y < t.foot).pop()
        || trees.find(t => !t.near && Math.hypot(p.x - t.x, p.y - (t.foot - t.h + t.w / 2)) < t.w * 0.5);
      if (!hit) return false;
      hit.shake = 1;
      kit.sfx('rustle');
      acorn(pt);
      return true;
    },
  };

  function flyOff() {
    if (bird.t < 1) return;
    bird.from = { x: bird.x, y: bird.y };
    bird.on = (bird.on + 1) % perches.length;
    bird.t = 0;
    kit.sfx('squeak', { pitch: 1.7, vol: 0.5 });
    kit.after(130, () => kit.sfx('squeak', { pitch: 2, vol: 0.4 }));
  }
  function flutter(dt, now) {
    const t = perches[bird.on], sit = { x: t.x + PERCH, y: t.foot - t.h + t.jump * 1.4 - t.high + 6 };
    bird.t = Math.min(1, bird.t + dt / 1.1);
    const k = bird.t, air = k < 1 || t.jump < -4 || t.high > 4;
    const at = k < 1 ? { x: bird.from.x + (sit.x - bird.from.x) * k, y: bird.from.y + (sit.y - bird.from.y) * k - Math.sin(Math.PI * k) * 110 } : sit;
    const side = k < 1 ? Math.sign(at.x - bird.x) || 1 : at.x > world.L.cx ? -1 : 1;
    Object.assign(bird, at);
    move(bird.el, at.x, at.y, 0, side, 1);
    move(bird.wing, 6, -22, air ? -50 + Math.sin(now / 28) * 45 : Math.max(0, Math.sin(now / 1300) - 0.9) * 60);
  }
  function rain(x, y) {
    const s = kit.stage.add(`<path d="M0-20C10-4 13 4 13 9A13 13 0 0 1-13 9C-13 4-10-4 0-20Z" fill="${C.ocean.light}"/>`, { parent: world.layers.sky, x, y });
    kit.tween(700, k => s.set({ y: y + 520 * k * k, opacity: Math.min(1, 4 - 4 * k) }), 'linear').then(() => s.remove());
  }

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
const robin = () => `<path d="M-22-20L-54-30L-48-14Z" fill="${C.cocoa.base}"/><path d="M-34-20C-32-46-12-58 8-58C32-58 40-40 34-22C28-4 8 2-6 0C-24-2-34-8-34-20Z" fill="#A98B78"/><path d="M34-26C30-6 12 2-2 0C0-14 10-34 32-38Z" fill="${C.coral.light}"/><path d="M35-44L52-37L35-32Z" fill="${C.sun.shade}"/><circle cx="20" cy="-42" r="5.5" fill="${C.ink.base}"/><g class="wing"><path d="M0 0C-8 14-30 20-44 12C-34-2-18-12 0 0Z" fill="${C.cocoa.light}"/></g>`;
const mushroom = () => `<path d="M-22 0C-16-30-18-50-20-70H20C18-50 16-30 22 0Z" fill="${C.sand.light}"/><path d="M-70-62C-66-130 66-130 70-62Q0-40-70-62Z" fill="${C.berry.light}"/><circle cx="-26" cy="-88" r="11" fill="#fff"/><circle cx="18" cy="-96" r="9" fill="#fff"/>`;
