// The Mud: eyes, lip, arms, lily and flowers, and the pillar or string of mud that holds on to a guest.
// Others set what it feels and does; every frame it moves a little closer to that.
import { bloom, bud, flowerFace, lily, mitt, mudEye, puddle } from './art-mud.js';
import { frog } from './art-guests.js';
import { clamp, lerp, smooth, steps } from './layout.js';
import { MUD, at, f1, line, move, put, ribbon, show } from './shapes.js';

const PAIRS = 8;
const ease = (a, b, dt, ms) => b + (a - b) * Math.exp((-dt * 1000) / ms);

// Sixteen points at equal distances along the lower edge of an ellipse, from its left end to its right.
function alongRim(rx, ry) {
  const pts = Array.from({ length: 209 }, (_, i) => {
    const a = ((i - 14) * Math.PI) / 180;
    return [-Math.cos(a) * rx, Math.sin(a) * ry];
  });
  const at = [0];
  for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return Array.from({ length: PAIRS * 2 }, (_, i) => pts[at.findIndex(d => d >= (at.at(-1) * i) / (PAIRS * 2 - 1) - 0.01)]);
}

export function createMud(world) {
  const { kit, layers } = world;
  const els = {};
  const mud = {
    mood: 'rest',              // rest, up (round eyes), shut (content), squeeze (hugging)
    wink: [null, null],        // one eye may do something else
    lookAt: null,
    width: 1,                  // of the lip
    kiss: 0,                   // how far the lip is drawn up, in stage units
    huddle: 0,                 // 1: the eyes have come close for a hug
    gather: 0,                 // 1: the eyes have slid together under the lily (finale)
    reach: [0, 0],             // the two arms, 0 hidden to 1 holding
    grip: { dx: 60, y: 0, k: 0.5, from: 'arms' },
    open: 0,                   // pairs of flowers
    singers: [],               // which of them have a face, because the hand was slow
    coaxing: false,            // the hand was too quick: the waiting buds show their faces and hum, to be pulled slowly
    worn: 0,                   // 0: the garland lies on the rim, 1: the giant wears it round its tummy
    singing: false,            // the hand is slow right now, and they sing
    growing: 0,                // how far the next pair of buds has swollen
    frogHome: false,
    shown: 1,                  // the whole puddle, 1 there to 0 gone
    trembling: false,
  };
  let tune = 0, noteAt = 0;
  let hidden = false;
  const now = { song: 0, coax: 0, sway: 0, glee: 0, tilt: 0, huddle: 0, reach: [0, 0], kiss: 0, kissV: 0, width: 1, look: [0, 0], jig: 0, jigV: 0, blink: 0, nextBlink: 2, lilyUp: 0, lilyV: 0, bud: 0, frogHop: 0 };
  let flowers = [], t = 0;

  const eyeSprites = [-1, 1].map(() => kit.stage.add('', { parent: layers.eyes }));
  const lilySprite = kit.stage.add('', { parent: layers.eyes });

  mud.build = () => {
    const { L } = world;
    hidden = false;            // what is new must be put in its place, or out of sight, once
    layers.puddle.art(puddle(L.rx, L.ry));
    eyeSprites.forEach((s, i) => s.art(mudEye(L.eyeR, i ? 1 : -1)));
    lilySprite.art(`${lily()}<g class="frog">${frog()}</g>`);
    layers.lipBack.art(`<path class="hole" fill="${MUD.shade}" stroke="${MUD.light}" stroke-width="22"/>`);
    layers.pillar.art(`<path class="mass" fill="${MUD.base}"/><path class="dark" fill="${MUD.shade}" opacity=".75"/><path class="shine" fill="none" stroke="${MUD.hi}" stroke-width="9" stroke-linecap="round" opacity=".85"/>`);
    layers.arms.art([-1, 1].map(() => `<g class="arm"><path class="armDark" fill="none" stroke="${MUD.shade}" stroke-linecap="round"/><path class="armBase" fill="none" stroke="${MUD.limb}" stroke-linecap="round"/><g class="mitt">${mitt()}</g></g>`).join(''));
    layers.lip.art(`<path class="skirt" fill="#935A7E"/><path class="fold" fill="${MUD.shade}" opacity=".5"/><path class="rimDark" fill="none" stroke="${MUD.shade}" stroke-width="44" stroke-linecap="round"/><path class="rim" fill="none" stroke="${MUD.lip}" stroke-width="34" stroke-linecap="round"/><path class="gloss" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".75"/>`);
    for (const c of ['hole']) els[c] = layers.lipBack.find(`.${c}`);
    for (const c of ['mass', 'dark', 'shine']) els[c] = layers.pillar.find(`.${c}`);
    for (const c of ['skirt', 'fold', 'rimDark', 'rim', 'gloss']) els[c] = layers.lip.find(`.${c}`);
    els.arms = layers.arms.findAll('.arm').map(g => ({ g, dark: g.querySelector('.armDark'), base: g.querySelector('.armBase'), mitt: g.querySelector('.mitt') }));
    els.eyes = eyeSprites.map(s => Object.fromEntries(['ball', 'shut', 'squeeze', 'pupil', 'lid', 'under', 'cheek'].map(c => [c, s.find(`.${c}`)])));
    els.frog = lilySprite.find('.frog');
    // sixteen places in one row along the front rim, the pairs from the ends to the middle
    const places = alongRim(L.rx * 0.95, L.ry * 0.96).map(([x, y]) => ({ x: L.cx + x, y: L.S + y + 8 }));
    const pairOf = i => Math.min(i, 15 - i);
    layers.wreath.art(places.map((p, i) => `<g class="spot"><g class="bud">${bud()}</g><g class="bloom">${bloom(pairOf(i), mud.singers[pairOf(i)])}</g></g>`).join('') + places.map(() => `<g class="face">${flowerFace()}</g>`).join(''));
    const spots = layers.wreath.findAll('.spot'), faces = layers.wreath.findAll('.face');
    flowers = places.map((p, i) => ({ ...p, pair: pairOf(i), el: spots[i], face: faces[i], hush: faces[i].querySelector('.hush'), song: faces[i].querySelector('.song'), bud: spots[i].querySelector('.bud'), bloom: spots[i].querySelector('.bloom'), size: flowers[i]?.size || 0, v: 0, turn: flowers[i]?.turn ?? (i < 8 ? i * 17 : (i - 15) * 17), spin: 0 }));
  };

  mud.jolt = (v = 1) => { now.jigV += 9 * v; };
  mud.flap = () => { now.kissV = -900; now.kiss = Math.max(now.kiss, 60); };
  mud.bounceLily = (v = 1) => { now.lilyV = -520 * v; };
  mud.eyeAt = i => ({ x: eyeSprites[i].x, y: eyeSprites[i].y });
  mud.lilyAt = () => ({ x: lilySprite.x, y: lilySprite.y });

  // A pair bursts open, with faces if the hand was slow. Once the garland is closed, a slow hand turns the daisies
  // that are left into singers, and otherwise all of them spin.
  mud.bloomPair = slow => {
    let pair = mud.open;
    if (pair >= PAIRS) {
      flowers.forEach(f => { f.spin = 1; });
      [0, 2, 4, 7].forEach((n, i) => kit.after(i * 90, () => world.sounds.flower(n)));
      pair = Array.from({ length: PAIRS }, (_, i) => i).find(i => !mud.singers[i]);
      if (!slow || pair === undefined) return;
    } else mud.open++;
    if (slow && !mud.singers.some(Boolean)) delight();
    mud.singers[pair] = !!slow;
    mud.growing = now.bud = 0;
    world.sounds.flowers(pair, slow);
    for (const f of flowers) {
      if (f.pair !== pair) continue;
      f.bloom.innerHTML = bloom(pair, slow);
      f.size = 0.3;
      f.v = slow ? 14 : 9;
      kit.ring(f.x, f.y, { color: '#FFE08A' });
      if (slow) kit.after(140, () => kit.ring(f.x, f.y, { color: '#F9A8CB' }));
      kit.sparkle(f.x, f.y, { color: '#FFC83D', n: slow ? 16 : 6 });
    }
  };

  // The first flowers of a slow hand: the whole Mud rocks for joy, and sparks run round the rim from both ends to the middle.
  function delight() {
    now.glee = 1;
    world.sounds.aah(200);
    mud.bounceLily(0.8);
    for (const f of flowers) kit.after(60 + f.pair * 90, () => { kit.sparkle(f.x, f.y, { color: '#FFE08A', n: 4 }); if (f.pair % 2) world.sounds.flower(f.pair); });
  }

  // While the hand is slow, the Mud rocks to and fro, and every flower with a face sings along.
  function sing(dt) {
    const calling = mud.coaxing && mud.open < PAIRS;
    const on = calling || ((mud.singing || mud.coaxing) && mud.singers.some(Boolean));
    now.coax = ease(now.coax, calling ? 1 : 0, dt, 110);
    now.song = ease(now.song, on ? 1 : 0, dt, 120);
    now.glee = Math.max(0, now.glee - dt / 2.6);
    now.sway = ease(now.sway, Math.max(mud.singing || mud.coaxing ? 0.55 : 0, Math.min(1, now.glee * 2)), dt, 200);
    now.tilt = Math.sin(t * 5) * 0.035 * now.sway;
    noteAt -= dt;
    if (on && noteAt <= 0) { noteAt = 0.34; world.sounds.choir(tune++, Math.max(1, mud.singers.filter(Boolean).length)); }
  }

  mud.flowerAt = pt => {
    if (mud.shown < 0.9) return false;
    const f = flowers.find(q => q.pair < mud.open && Math.hypot(pt.x - q.x, pt.y - q.y) < 34);
    if (!f) return false;
    f.spin = 1;
    f.v += 3;
    world.sounds.flower(f.pair);
    return true;
  };

  mud.tick = dt => {
    const { L } = world;
    t += dt;
    // while the giant dances there is no puddle to draw
    const gone = mud.shown <= 0.02 && mud.worn === 1;
    if (gone && hidden) return;
    hidden = gone;
    now.huddle = ease(now.huddle, mud.huddle, dt, 90);
    now.width = ease(now.width, mud.width, dt, 90);
    now.bud = ease(now.bud, mud.growing, dt, 80);
    // the lip is a spring
    steps(dt, h => {
      now.kissV += ((mud.kiss - now.kiss) * 420 - now.kissV * 13) * h;
      now.kiss += now.kissV * h;
      if (now.kiss < 0) { now.kiss = -now.kiss * 0.75; now.kissV = -now.kissV * 0.8; }
      now.jigV += (-now.jig * 900 - now.jigV * 9) * h;
      now.jig += now.jigV * h;
    });
    now.lilyV += 2400 * dt;
    now.lilyUp = Math.min(0, now.lilyUp + now.lilyV * dt);
    if (now.lilyUp === 0) now.lilyV = 0;
    now.frogHop = Math.max(0, now.frogHop - dt * 2.6);
    sing(dt);
    drawEyes(L, dt);
    drawLip(L);
    drawArms(L, dt);
    drawFlowers(L, dt);
    const s = mud.shown;
    layers.puddle.set({ x: L.cx, y: L.S + (1 - s) * 40, scale: Math.max(0.001, s), rot: now.tilt * 57.3 });
    show(layers.puddle.el, s > 0.02);
    show(layers.lip.el, s > 0.2);
    show(layers.lipBack.el, s > 0.2);
    show(layers.eyes.el, s > 0.2 && !mud.faceless);
    show(layers.wreath.el, mud.worn > 0 ? mud.worn < 1 : s > 0.2);
  };

  function drawEyes(L, dt) {
    const h = now.huddle, g = mud.gather;
    const breath = Math.sin(t * 2.1) * 2;
    const dx = lerp(lerp(L.eye, L.hugEye, h), 84 * L.giant.k, g);
    const up = lerp(lerp(L.eyeUp, L.hugEyeUp, h), L.eyeUp, g);
    const size = lerp(lerp(1, L.hugEyeR / L.eyeR, h), (74 * L.giant.k) / L.eyeR, g);
    now.nextBlink -= dt;
    if (now.nextBlink < 0) { now.blink = 1; now.nextBlink = kit.rand(2.2, 5); }
    now.blink = Math.max(0, now.blink - dt * 6);
    const target = mud.lookAt;
    for (const i of [0, 1]) {
      const side = i ? 1 : -1, s = eyeSprites[i], e = els.eyes[i];
      const x = L.cx + side * dx + now.tilt * 420, y = L.S - up + side * dx * now.tilt + breath * (i ? 1 : -1) * 0.5 + now.jig * side * 9 + (mud.trembling ? Math.sin(t * 60 + i) * 2.5 : 0);
      const sq = 1 + now.jig * 0.05;
      s.x = x;
      s.y = y;
      put(s.el, 'transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(size * sq).toFixed(3)} ${(size * (2 - sq)).toFixed(3)})`);
      const mood = mud.wink[i] || mud.mood;
      const round = mood === 'rest' || mood === 'up';
      show(e.ball, round);
      show(e.shut, mood === 'shut');
      show(e.squeeze, mood === 'squeeze');
      if (round) {
        let lx = Math.sin(t * 0.7) * 0.5, ly = 0.1;
        if (target) {
          const d = Math.hypot(target.x - x, target.y - y) || 1, k = Math.min(1, d / 160);
          lx = ((target.x - x) / d) * k;
          ly = ((target.y - y) / d) * k;
        }
        if (i === 0) now.look = [ease(now.look[0], lx, dt, 90), ease(now.look[1], ly, dt, 90)];
        move(e.pupil, now.look[0] * L.eyeR * 0.28, now.look[1] * L.eyeR * 0.28);
        const lid = now.blink > 0 ? Math.sin(now.blink * Math.PI) : 0;
        move(e.lid, 0, lid * L.eyeR * 1.7);
        move(e.under, 0, mood === 'rest' ? -L.eyeR * 0.06 : L.eyeR * 0.5);
      }
      const hot = mood === 'squeeze';
      put(e.cheek, 'opacity', hot ? '.9' : '.62');
      put(e.cheek, 'fill', hot ? '#FF5F5D' : '#FF9A93');
      move(e.cheek, 0, 0, 0, hot ? 1.18 : mood === 'shut' ? 1.08 : 1);
    }
    const right = eyeSprites[1];
    lilySprite.set({ x: lerp(right.x + 26, L.cx - 2, g), y: right.y + (-76 * size) + now.lilyUp + lerp(0, 8, g), rot: 14 * (1 - g) + now.lilyUp * 0.2 + Math.sin(t * 1.3) * 2, scale: lerp(1.05, 1.3 * L.giant.k, g) });
    show(els.frog, mud.frogHome);
    move(els.frog, -8, -18 - Math.sin(now.frogHop * Math.PI) * 46, 0, 0.62);
  }
  mud.hopFrog = () => { now.frogHop = 1; world.sounds.quaak(kit.rand(0.9, 1.15)); };

  function drawLip(L) {
    const up = now.kiss, k = clamp(up / 70);
    const wide = L.lip * now.width;
    const rx = lerp(wide, 74, k), ry = lerp(36, 22, k), y = L.S + 4, wob = Math.sin(t * 2.4) * 1.5;
    const cy = y - up;
    put(els.hole, 'd', `M${f1(L.cx - rx)} ${f1(cy)}a${f1(rx)} ${f1(ry)} 0 0 1 ${f1(rx * 2)} 0`);
    const X = v => f1(L.cx + v);
    const stands = up > 14;
    show(els.skirt, stands);
    show(els.fold, stands);
    if (stands) {
      const top = rx + 15, foot = lerp(wide + 16, 128, k), low = y + lerp(30, 24, k);
      const side = s => `${X(s * (foot - 18))} ${f1(y + 8)} ${X(s * (top + 4))} ${f1(cy + up * 0.45)} ${X(s * top)} ${f1(cy)}`;
      const back = s => `${X(s * (top + 4))} ${f1(cy + up * 0.45)} ${X(s * (foot - 18))} ${f1(y + 8)} ${X(s * foot)} ${f1(low)}`;
      put(els.skirt, 'd', `M${X(-foot)} ${f1(low)}C${side(-1)}Q${X(0)} ${f1(cy + ry * 2)} ${X(top)} ${f1(cy)}C${back(1)}Q${X(0)} ${f1(low + 34)} ${X(-foot)} ${f1(low)}Z`);
      put(els.fold, 'd', `M${X(rx * 0.4)} ${f1(cy + ry)}L${X(top)} ${f1(cy)}C${back(1)}Q${X(foot * 0.7)} ${f1(low + 14)} ${X(foot * 0.42)} ${f1(low + 15)}C${X(foot * 0.36)} ${f1(y)} ${X(rx * 0.5)} ${f1(cy + up * 0.4)} ${X(rx * 0.4)} ${f1(cy + ry)}Z`);
    }
    const rim = `M${X(-rx)} ${f1(cy + wob)}a${f1(rx)} ${f1(ry)} 0 0 0 ${f1(rx * 2)} ${f1(-wob * 2)}`;
    show(els.rimDark, k < 0.5);
    put(els.rimDark, 'd', rim);
    put(els.rimDark, 'transform', 'translate(3 9)');
    put(els.rim, 'd', rim);
    put(els.gloss, 'd', `M${X(-rx * 0.82)} ${f1(cy + ry * 0.4)}Q${X(-rx * 0.55)} ${f1(cy + ry * 0.8)} ${X(-rx * 0.2)} ${f1(cy + ry * 0.88)}`);
  }

  // The pillar under the boots: broad at the foot, thin as a rope when they are nearly out.
  mud.pillar = (x, y, w, { thin = 0, foot = 150 } = {}) => {
    const { L } = world;
    const S = L.S + 14, h = S - y;
    if (h < 30) { mud.noPillar(); return; }
    const waist = lerp(1, 0.3, thin);
    draw(Array.from({ length: 9 }, (_, i) => {
      const k = i / 8;
      return { x: lerp(L.cx, x, k ** 1.4), y: S - h * k, w: w * lerp(waist, 1, clamp(k * 4 - 3)) + (foot - w) * (1 - k) ** 5 };
    }));
  };
  // The string: a sagging line of mud from deep inside the lip straight up to the soles. left is what is left of
  // it, 1 to 0. The nearer the soles are to the mud, the thinner it gets, and in the mud it is gone.
  mud.string = (feet, mid, left, w = 26) => {
    const { L } = world, base = { x: L.cx, y: L.S + 80 };
    const near = clamp((L.S - feet.y - 6) / 80);
    if (!near) { mud.noPillar(); return; }
    const a = (feet.rot * Math.PI) / 180, ux = Math.sin(a), uy = -Math.cos(a);
    const len = Math.hypot(feet.x - base.x, feet.y - base.y);
    const c1 = { x: base.x + (mid.x - base.x) * 0.12, y: base.y - Math.max(110, len * 0.4) };
    const c2 = { x: lerp(feet.x - ux * len * 0.3, mid.x, 0.4), y: Math.min(L.S - 20, lerp(feet.y - uy * len * 0.3, mid.y, 0.4)) };
    const bez = (k, p) => (1 - k) ** 3 * base[p] + 3 * k * (1 - k) ** 2 * c1[p] + 3 * k * k * (1 - k) * c2[p] + k ** 3 * feet[p];
    const thick = k => {
      const bead = 1 + 0.35 * Math.max(0, Math.sin(k * 9 + t * 5)) * (1 - Math.abs(k - 0.5));
      return near * ((4 + 13 * left) * bead + 60 * (1 - k) ** 7 + w * k ** 6);
    };
    const pts = Array.from({ length: 13 }, (_, i) => ({ x: bez(i / 12, 'x'), y: bez(i / 12, 'y'), w: thick(i / 12) }));
    // a round end, up between the boots
    const { w: end } = pts[12];
    const cap = [0.5, 0.85, 1].map(q => ({ x: feet.x + ux * end * q * 0.7, y: feet.y + uy * end * q * 0.7, w: end * Math.sqrt(1 - q * q) }));
    draw([...pts, ...cap], pts.slice(2, -1), near);
  };
  const draw = (pts, lit = pts.slice(1, -1), shine = 1) => {
    show(layers.pillar.el, true);
    put(els.mass, 'd', ribbon(pts));
    put(els.dark, 'd', ribbon(pts, 0.3, 1));
    put(els.shine, 'd', line(lit, -0.5));
    put(els.shine, 'opacity', f1(0.85 * shine));
  };
  mud.noPillar = () => show(layers.pillar.el, false);

  function drawArms(L, dt) {
    const from = L[mud.grip.from], { k } = mud.grip;
    els.arms.forEach((a, i) => {
      const s = i ? 1 : -1;
      const q = (now.reach[i] = ease(now.reach[i], mud.reach[i], dt, 70));
      show(a.g, q > 0.04);
      if (q <= 0.04) return;
      const x0 = L.cx + s * from.x, y0 = L.S - from.up;
      const x1 = lerp(x0 - s * 14, L.cx + s * mud.grip.dx + (mud.grip.shift || 0), q), y1 = lerp(y0 + 26, mud.grip.y, q) + (mud.trembling ? Math.sin(t * 60 + i * 2) * 2 : 0);
      const d = `M${f1(x0)} ${f1(y0)}C${f1(x0 - s * 30 * k)} ${f1(y0 - 26 * k)} ${f1(x1 + s * 70 * k)} ${f1(y1 - 6 * k)} ${f1(x1 + s * 20 * k)} ${f1(y1)}`;
      const w = 50 * k * clamp(q * 3);
      put(a.dark, 'd', d);
      put(a.base, 'd', d);
      put(a.dark, 'stroke-width', f1(w));
      put(a.base, 'stroke-width', f1(w));
      put(a.dark, 'transform', 'translate(4 9)');
      put(a.mitt, 'transform', `translate(${f1(x1)} ${f1(y1)}) scale(${f1(-s * 100 * k * clamp(q * 2)) / 100} ${(k * clamp(q * 2)).toFixed(2)}) rotate(4)`);
    });
  }

  // Where flower f is on its way from the rim to the giant's tummy, the outer ones first.
  function onTheWay(f, y) {
    const q = smooth(mud.worn * 1.7 - (f.pair / PAIRS) * 0.7), n = flowers.indexOf(f), many = mud.open * 2;
    const to = world.giant.beltAt(n < PAIRS ? n : many - PAIRS * 2 + n);
    return { x: lerp(f.x, to.x, q), y: lerp(y, to.y, q) - Math.sin(Math.PI * q) * 110 };
  }

  function drawFlowers(L, dt) {
    for (const f of flowers) {
      const open = f.pair < mud.open;
      const next = f.pair === mud.open;
      if (open) {
        steps(dt, h => { f.v += ((1 - f.size) * 260 - f.v * 11) * h; f.size += f.v * h; });
        f.spin = Math.max(0, f.spin - dt * 1.4);
        f.turn += f.spin * 620 * dt;
      } else f.size = 0;
      show(f.bud, next);
      show(f.bloom, open);
      const nod = Math.sin(t * 1.8 + f.x / 90) * 4;
      let { x } = f, y = f.y + now.jig * 5 + (f.x - L.cx) * now.tilt;
      if (open && mud.worn > 0) ({ x, y } = onTheWay(f, y));
      if (next) move(f.bud, 0, 0, nod, (0.42 + 1.05 * now.bud + 0.3 * now.coax) * (1 - mud.worn) * (now.bud > 0.8 ? 1 + 0.06 * Math.sin(t * 30) : 1));
      if (open) move(f.bloom, 0, 0, f.turn + nod, Math.max(0.05, f.size));
      const faced = open && !!mud.singers[f.pair];
      const calling = next && now.coax > 0.03;
      show(f.face, faced || calling);
      if (faced || calling) {
        const size = faced ? Math.max(0.05, f.size) : now.coax * (0.85 + 0.2 * now.bud);
        const mouth = now.song > 0.3 || f.spin > 0;
        show(f.hush, !mouth);
        show(f.song, mouth);
        const beat = Math.abs(Math.sin(t * 9.24 + f.pair)) * Math.max(now.song, f.spin);
        move(f.face, x, y - 7 * beat, Math.sin(t * 4.6 + f.pair) * 12 * now.song, size * (1 + 0.1 * beat));
        if (faced && now.song > 0.02) move(f.bloom, 0, 0, f.turn + nod + Math.sin(t * 4.6 + f.pair) * 14 * now.song, Math.max(0.05, f.size) * (1 + 0.08 * beat));
      }
      put(f.el, 'transform', `translate(${f1(x)} ${f1(y)})`);
    }
  }
  return mud;
}
