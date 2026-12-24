// Waffle as a puppet: poses, springs, fur, faces. It knows nothing about the game.
import { dogMarkup, dogFace, ROWS } from './dog-art.js';
import { createCords, along } from './cords.js';
import { spring, clamp, lerp } from './spring.js';

const RAD = Math.PI / 180;
const n = v => v.toFixed(2);

// head: x, y, turn. body: x, y, width, height. paws: back left, back right, front left, front right.
// roll turns the whole dog over; foot is the height (from his middle) he grows and squashes from.
const STAND = [[-74, 88, 0], [74, 88, 0], [-32, 90, 0], [32, 90, 0]];
export const POSES = {
  sit: { head: [0, 0, 0], body: [0, 0, 1, 1], paws: STAND, roll: 0, foot: 104, eyes: 'open', mouth: 'grin' },
  dangle: { head: [0, -4, 0], body: [0, 4, 0.94, 1.06], paws: [[-52, 104, 14], [52, 104, -14], [-30, 112, 8], [30, 112, -8]], roll: 0, foot: -20, paddle: 1, eyes: 'open', mouth: 'grin' },
  hop: { head: [0, -6, 0], body: [0, 0, 0.98, 1.04], paws: [[-80, 78, 34], [80, 78, -34], [-44, 82, 24], [44, 82, -24]], roll: 0, foot: 100, eyes: 'happy', mouth: 'grin' },
  soak: { head: [0, 0, 0], body: [0, 0, 0.77, 1], paws: STAND, roll: 0, foot: 40, eyes: 'happy', mouth: 'blow', puff: 1 },
  wriggle: { head: [0, 16, 0], body: [0, 0, 1.06, 0.96], paws: [[-62, 96, 20], [62, 96, -20], [-34, 104, 10], [34, 104, -10]], roll: 180, foot: -70, paddle: 1.5, eyes: 'happy', mouth: 'grin' },
  bask: { head: [0, 18, 6], body: [0, 0, 1.12, 0.92], paws: [[-66, 92, 30], [66, 92, -30], [-36, 96, 16], [36, 96, -16]], roll: 168, foot: -70, twitch: 1, eyes: 'asleep', mouth: 'lick' },
  trip: { head: [-20, 62, -14], body: [22, -34, 0.94, 1.02], paws: [[-46, 40, 30], [88, 22, -60], [-84, 96, -20], [40, 100, 24]], roll: -8, foot: 104, eyes: 'squeeze', mouth: 'shut' },
  bow: { head: [0, 44, 0], body: [0, -12, 1, 1], paws: [[-70, 84, 0], [70, 84, 0], [-58, 98, 0], [58, 98, 0]], roll: 0, foot: 104, eyes: 'open', mouth: 'grin' },
  hold: { head: [0, 6, 0], body: [0, 4, 1.08, 0.95], paws: STAND, roll: 0, foot: 104, eyes: 'open', mouth: 'tight', puff: 1 },
  brace: { head: [0, 5, 0], body: [0, 4, 1.05, 0.97], paws: [[-84, 88, 0], [84, 88, 0], [-42, 91, 0], [42, 91, 0]], roll: 0, foot: 104, eyes: 'open', mouth: 'shut' },
  shake: { head: [0, 2, 0], body: [0, 2, 1.04, 0.98], paws: [[-86, 88, 0], [86, 88, 0], [-46, 91, 0], [46, 91, 0]], roll: 0, foot: 104, eyes: 'squeeze', mouth: 'grin' },
  dizzy: { head: [0, 4, 0], body: [0, 6, 1.04, 0.96], paws: STAND, roll: 0, foot: 104, eyes: 'dizzy', mouth: 'lick' },
  yawn: { head: [0, -12, 0], body: [0, 0, 1, 1.02], paws: STAND, roll: 0, foot: 104, eyes: 'asleep', mouth: 'yawn' },
  doze: { head: [0, 44, 0], body: [0, 24, 1.3, 0.74], paws: [[-112, 90, 0], [112, 90, 0], [-62, 98, 0], [62, 98, 0]], roll: 0, foot: 104, eyes: 'asleep', mouth: 'sleep' },
};
const FIELDS = ['headX', 'headY', 'headR', 'bodyX', 'bodyY', 'bodyW', 'bodyH', 'roll', 'foot', 'puff'];

const SEEDS = Array.from({ length: 24 }, (_, i) => (i < 11
  ? { row: 'middle', cord: [4, 1, 7, 2, 6, 0, 8, 3, 5, 1, 7][i], t: [0.75, 0.6, 0.55, 0.95, 0.9, 0.85, 0.8, 0.5, 0.45, 1, 1][i], tilt: (i * 67) % 80 - 40 }
  : i < 19
    ? { row: 'front', cord: (i - 11) % 6, t: [0.7, 0.62, 0.8, 0.88, 0.75, 0.7, 0.3, 0.35][i - 11], tilt: (i * 53) % 80 - 40 }
    : { row: 'crown', x: [-26, 4, 34, -48, 16][i - 19], y: [-84, -92, -80, -66, -72][i - 19], tilt: (i * 71) % 100 - 50 }));

const SEED = [[0, -19], [6, -13], [9.5, -2], [9, 6], [8, 17], [-8, 17], [-9, 6], [-9.5, -2], [-6, -13], [0, -19]];
const STRIPES = [[[-0.5, -12], [-3.5, -4], [-4.5, 4], [-3, 9]], [[1.5, -11], [4.5, -4], [5, 3], [3.5, 8]]];
function turned(points, x, y, deg, s = 1) {
  const c = Math.cos(deg * RAD) * s, q = Math.sin(deg * RAD) * s;
  return points.map(([px, py]) => `${(x + px * c - py * q).toFixed(1)} ${(y + px * q + py * c).toFixed(1)}`);
}
function seedPath(x, y, deg, s) {
  const p = turned(SEED, x, y, deg, s);
  return `M${p[0]}C${p[1]} ${p[2]} ${p[3]}C${p[4]} ${p[5]} ${p[6]}C${p[7]} ${p[8]} ${p[9]}Z`;
}
function stripePath(x, y, deg, s) {
  return STRIPES.map(line => turned(line, x, y, deg, s)).map(p => `M${p[0]}C${p[1]} ${p[2]} ${p[3]}`).join('');
}

export function createRig(kit, sprite) {
  const { color, mix } = kit;
  sprite.art(dogMarkup(kit));
  const $ = sel => sprite.find(sel);
  const all = sel => sprite.findAll(sel);
  const el = Object.fromEntries(['rays', 'spin', 'swing', 'size', 'cords', 'body', 'head', 'puff', 'gaze', 'tongue', 'nose', 'inside', 'outside', 'crown', 'ball', 'ballcrown', 'flower', 'garden', 'offer', 'dew'].map(k => [k, $(`.d-${k}`)]));
  $('.d-ballface').innerHTML = dogFace(kit);
  const ballFace = { eyes: $('.d-ballface .d-eye[data-is="wide"]'), mouth: $('.d-ballface .d-mouth[data-is="oh"]'), pupils: all('.d-ballface .d-pupil') };
  ballFace.eyes.setAttribute('display', 'inline');
  ballFace.mouth.setAttribute('display', 'inline');
  const eyes = all('.d-head .d-eye'), mouths = all('.d-head .d-mouth'), pupils = all('.d-head .d-pupil');
  const paws = all('.d-paw'), ears = all('.d-ear');
  all('.d-tiny').forEach((p, i) => p.setAttribute('transform', `translate(${i ? 40 : -40} 112)`));

  const rows = {
    tail: createCords($('.d-tail'), ROWS.tail, { stiff: 110, wind: 5 }),
    back: createCords($('.d-back'), ROWS.back, { stiff: 78, wind: 4.4 }),
    middle: createCords($('.d-middle'), ROWS.middle, { stiff: 96, wind: 4 }),
    front: createCords($('.d-front'), ROWS.front, { stiff: 120, wind: 3.6, width: 24 }),
  };
  const seedArt = {};
  for (const [part, host] of [['body', '.d-middle'], ['head', '.d-front']]) {
    $(host).insertAdjacentHTML('afterend', `<g class="d-stuck"><path fill="${color.cocoa.base}" stroke="${color.cocoa.shade}" stroke-width="2.5"/><path fill="none" stroke="${color.sand.light}" stroke-width="2.6" stroke-linecap="round"/></g>`);
    seedArt[part] = [...$(host).nextElementSibling.children];
  }

  const s = {}; // the springs of the pose
  for (const k of FIELDS) s[k] = spring(0, { k: 230, c: 19 });
  s.roll.k = 150; s.roll.c = 15;
  const pawSprings = STAND.map(p => p.map(v => spring(v, { k: 260, c: 20 })));
  const size = spring(1, { k: 170, c: 11 });
  const squish = spring(0, { k: 420, c: 17 });
  const ballSize = spring(1, { k: 900, c: 30 });
  const gaze = [spring(0, { k: 120, c: 18 }), spring(0, { k: 120, c: 18 })];
  const flap = [spring(0, { k: 150, c: 7 }), spring(0, { k: 190, c: 8 })];
  const tongue = spring(0, { k: 160, c: 6 });
  const wet = spring(0, { k: 40, c: 13 });
  const glow = spring(0, { k: 40, c: 13 });

  const rig = {
    el, rows, size, squish, pose: POSES.sit, poseName: 'sit',
    swing: 0, swingV: 0, hangs: false, motion: { x: 0, y: 0 },
    seeds: 0, frozen: false, wag: 1, breath: 1, wob: null, flare: 0, sag: 1,
    bodyScale: { w: 1, h: 1 }, dew: 0, seedTwitch: 0,
    earOut: false, isBall: false, tremble: 0, spinTail: 0, sniff: 0, dreams: 0,
    strike, face, look, wear, eyelids, update, ballOn, blink, offer, nudge: () => { s.headR.v += 260; squish.v -= 1.5; }, toStage, tip, dress, wet, glow, ballSize, drawNose,
    furScale: () => size.value,
  };

  function strike(name, { snap = false } = {}) {
    offer(false);
    const p = (rig.pose = POSES[name]);
    rig.poseName = name;
    const goals = [...p.head, ...p.body, p.roll, p.foot, p.puff || 0];
    FIELDS.forEach((k, i) => (snap ? s[k].set(goals[i]) : (s[k].goal = goals[i])));
    p.paws.forEach((q, i) => q.forEach((v, j) => (snap ? pawSprings[i][j].set(v) : (pawSprings[i][j].goal = v))));
    face(p.eyes, p.mouth);
    return rig;
  }

  const showOnly = (els, name) => els.forEach(e => e.setAttribute('display', e.dataset.is === name ? 'inline' : 'none'));
  function face(eye, mouth) {
    if (eye && eye !== rig.eyeName) showOnly(eyes, (rig.eyeName = eye));
    if (mouth && mouth !== rig.mouthName) showOnly(mouths, (rig.mouthName = mouth));
    el.tongue = $(`.d-head .d-mouth[data-is="${rig.mouthName}"] .d-tongue`);
  }

  // A flower at the root of the inside-out ear, tucked into the fringe: in front of both, so that all of it shows.
  function wear(flower) { el.flower.innerHTML = `<g transform="scale(.82)">${flower}</g>`; }
  // Waking up: 0 opens one eye, 1 the other.
  function eyelids(which) {
    face('peek', 'sleep');
    el.head.querySelector('.d-peek-right').setAttribute('display', which ? 'inline' : 'none');
    el.head.querySelector('.d-peek-shut').setAttribute('display', which ? 'none' : 'inline');
  }

  function look(x, y) { gaze[0].goal = clamp(x, -1, 1); gaze[1].goal = clamp(y, -1, 1); }

  function ballOn(on, scale = 1.5) {
    rig.isBall = on;
    el.ball.setAttribute('display', on ? 'inline' : 'none');
    el.cords.setAttribute('display', on ? 'none' : 'inline');
    if (on) { ballSize.set(0.82); ballSize.v = 16; ballSize.goal = scale; }
  }

  function dress(inside) {
    rig.earOut = !inside;
    el.inside.setAttribute('display', inside ? 'inline' : 'none');
    el.outside.setAttribute('display', inside ? 'none' : 'inline');
    flap[1].v += inside ? 900 : -700;
  }

  let shownWet = -1, shownGlow = -1;
  function colours() {
    const w = clamp(wet.value, 0, 1), g = clamp(glow.value, 0, 1);
    if (Math.abs(w - shownWet) + Math.abs(g - shownGlow) < 0.012) return;
    shownWet = w; shownGlow = g;
    // Wet fur turns darker and cooler, so that he never melts into the dusty ground behind him.
    const soggy = mix(color.cocoa.light, color.stone.shade, 0.4);
    const tint = (dry, k = 1) => mix(mix(dry, soggy, w * 0.42 * k), color.sun.light, g * 0.62);
    const paint = {
      'fur-a': tint(color.sand.light),
      'fur-b': tint(mix(color.sand.light, color.sand.base, 0.62)),
      'fur-edge': mix(mix(color.sand.shade, color.cocoa.base, w * 0.72), color.sun.shade, g * 0.55),
      'fur-shine': mix(mix('#ffffff', color.lagoon.light, w * 0.45), '#ffffff', g * 0.5),
      'fur-paw': tint(mix(color.sand.light, '#ffffff', 0.5), 0.6),
    };
    for (const k in paint) sprite.artEl.style.setProperty(`--${k}`, paint[k]);
    el.rays.setAttribute('opacity', n(g));
  }

  function drawSeeds() {
    const d = { body: ['', ''], head: ['', ''] };
    for (const seed of pickSeeds(rig.seeds)) {
      const part = seed.row === 'middle' ? 'body' : 'head';
      let { x, y, tilt } = seed;
      if (seed.row !== 'crown') {
        const c = rows[seed.row].cords[seed.cord];
        ({ x, y } = along(c, seed.t));
        tilt += -c.a;
        if (rig.seedTwitch && seed === SEEDS[4]) tilt += Math.sin(blinkT / 20) * 40;
      }
      d[part][0] += seedPath(x, y, tilt, 1.05);
      d[part][1] += stripePath(x, y, tilt, 1.05);
    }
    for (const part in d) d[part].forEach((v, i) => seedArt[part][i].setAttribute('d', v));
    if (rig.dew !== dewShown || rig.dew) drawDew();
  }
  // The last few drops stay at the tips of his cords.
  let dewShown = 0;
  function drawDew() {
    dewShown = rig.dew;
    const tips = [2, 6, 0, 8, 4, 5, 3].slice(0, rig.dew).map(i => rows.back.cords[i]);
    el.dew.setAttribute('d', tips.map(c => `M${n(c.tx)} ${n(c.ty - 9)}q9 13 9 18a9 9 0 0 1-18 0q0-5 9-18z`).join(''));
  }
  const pickSeeds = count => (count >= SEEDS.length ? SEEDS : SEEDS.filter((_, i) => i % 3 === 1).slice(0, count));

  let blinkT = 0;
  function update(ms, t) {
    blinkT = t;
    colours();
    if (rig.frozen) return;
    const dt = Math.min(ms, 50) / 1000;
    for (const k of FIELDS) s[k].step(dt);
    pawSprings.forEach(p => p.forEach(q => q.step(dt)));
    for (const q of [size, squish, tongue, wet, glow, ballSize, ...gaze, ...flap]) q.step(dt);
    swingStep(dt);

    const turn = rig.swing + s.roll.value;
    const m = local(rig.motion, turn);
    const w = rig.wob;
    const wave = (row, lag = 0) => (w ? w.amp(row) * Math.sin(w.phase - row * 0.85 - lag) : 0);
    const heavy = clamp(wet.value, 0, 1);
    const sag = 1 + heavy * 0.1;
    const quiver = rig.tremble * Math.sin(t / 14);
    const wagging = Math.sin((t / 1000) * Math.PI * 2 * (2 + rig.spinTail * 3)) * (14 + rig.spinTail * 26) * rig.wag;
    const air = { turn, motion: m, len: sag, heavy };
    if (!rig.isBall) {
      rows.front.update(dt, { ...air, wobble: w && (l => wave(2, l)), flare: rig.flare * 0.72 });
      rows.middle.update(dt, { ...air, wobble: w && (l => wave(3, l)), flare: rig.flare * 0.8 });
      rows.back.update(dt, { ...air, wobble: w && (l => wave(4, l)), flare: rig.flare });
      rows.tail.update(dt, { ...air, wobble: l => wave(5, l) + wagging * (1 + l), flare: 0 });
      drawSeeds();
    }

    const breath = Math.sin(t / 380) * 0.02 * rig.breath;
    const b = { x: s.bodyX.value + wave(3) * 0.3, y: s.bodyY.value, w: s.bodyW.value - breath * 0.5, h: s.bodyH.value + breath, r: wave(3) * 0.45 };
    rig.bodyScale = { w: b.w, h: b.h };
    el.body.setAttribute('transform', `translate(${n(b.x)} ${n(b.y + 90)}) rotate(${n(b.r)}) scale(${n(b.w)} ${n(b.h)}) translate(0 -90)`);
    const h = { x: s.headX.value + wave(1) * 0.5 + quiver, y: s.headY.value - breath * 60 + Math.abs(rig.tremble) * 1.5, r: s.headR.value + wave(1) };
    el.head.setAttribute('transform', `translate(${n(h.x)} ${n(h.y)}) rotate(${n(h.r)} 0 -10)`);
    drawFace(wave, m, dt);
    drawPaws(t);

    const grown = size.value;
    const k = squish.value;
    const foot = s.foot.value;
    el.size.setAttribute('transform', `translate(0 ${n(foot)}) scale(${n(grown * (1 + k))} ${n(grown * (1 - k))}) translate(0 ${n(-foot)})`);
    el.swing.setAttribute('transform', `rotate(${n(turn)} 0 ${n(rig.hangs ? -30 : 10)})`);
    if (rig.isBall) {
      const z = ballSize.value;
      el.ball.setAttribute('transform', `translate(0 ${n(60 - z * 60)}) scale(${n(z)})`);
      ballFace.pupils.forEach(p => p.setAttribute('transform', `translate(${n(gaze[0].value * 7)} ${n(gaze[1].value * 7)})`));
    }
    if (glow.value > 0.02) el.spin.setAttribute('transform', `rotate(${n((t / 40) % 360)})`);
    rig.state = { turn, grown, k, foot };
  }

  function drawNose(wave = 0) {
    el.nose.setAttribute('transform', `translate(${n(gaze[0].value * 3 + wave * 0.7 + rig.sniff)} ${n(gaze[1].value * 2)}) rotate(${n(wave * 0.9 + rig.sniff)})`);
  }

  // He holds his own ear in his mouth and offers it.
  function offer(on) {
    el.offer.setAttribute('display', on ? 'inline' : 'none');
    ears[1].setAttribute('display', on ? 'none' : 'inline');
    if (on) { face('open', 'shut'); s.headR.goal = 7; } else if (rig.pose) s.headR.goal = rig.pose.head[2];
  }

  function blink(shut) {
    ballFace.eyes.setAttribute('transform', shut ? 'scale(1 .1)' : '');
  }

  function swingStep(dt) {
    const loose = rig.hangs ? 60 * (1 - clamp(wet.value, 0, 1) * 0.55) : 190;
    const drive = rig.hangs ? rig.motion.x * 0.9 : 0;
    rig.swingV += (-loose * rig.swing - (rig.hangs ? 4.6 : 15) * rig.swingV + drive) * dt;
    rig.swing = clamp(rig.swing + rig.swingV * dt, -34, 34);
  }

  function drawFace(wave, m, dt) {
    const g = [gaze[0].value, gaze[1].value];
    el.gaze.setAttribute('transform', `translate(${n(g[0] * 7)} ${n(g[1] * 5)})`);
    pupils.forEach(p => p.setAttribute('transform', `translate(${n(g[0] * 7)} ${n(g[1] * 7)})`));
    drawNose(wave(0));
    const p = 1 + s.puff.value * 0.3;
    el.puff.setAttribute('transform', `translate(0 14) scale(${n(p)} ${n(p)}) translate(0 -14)`);
    flap[0].v += (m.x * 1.5 + m.y * 2.4) * dt;
    flap[1].v += (-m.x * 1.7) * dt;
    const down = -128 + clamp(flap[0].value, -60, 90) + wave(1, 0.9) * 2.2 - rig.flare * -34;
    ears[0].setAttribute('transform', `translate(-60 -76) rotate(${n(down)}) scale(-1 1)`);
    const up = rig.earOut ? 128 : 20 - rig.flare * -20;
    const lift = clamp(flap[1].value, -70, 70) + wave(1, 0.9) * 2.2;
    ears[1].setAttribute('transform', `translate(58 -80) rotate(${n(up + lift)})`);
    el.flower.setAttribute('transform', `translate(70 -80) rotate(${n(12 + lift * 0.4)})`);
    tongue.v += -m.x * 1.4 * dt;
    el.tongue?.setAttribute('transform', `rotate(${n(clamp(tongue.value, -50, 50) + wave(1, 1.4) * 2.6)} 0 0) scale(1 ${n(1 + Math.abs(tongue.value) * 0.004)})`);
  }

  function drawPaws(t) {
    const paddle = rig.pose.paddle || 0;
    pawSprings.forEach((q, i) => {
      const beat = Math.sin(t / (paddle > 1 ? 62 : 95) + i * 1.9) * paddle;
      const kick = rig.pose.twitch && i === 1 ? Math.max(0, Math.sin(t / 55)) * (Math.sin(t / 700) > 0.1 ? 1 : 0) : 0;
      const run = rig.dreams ? Math.sin(t / 90 + i * 1.7) * rig.dreams : 0;
      paws[i].setAttribute('transform', `translate(${n(q[0].value + beat * 9 + run * 10)} ${n(q[1].value + Math.abs(beat) * -12 - kick * 14 - Math.abs(run) * 8)}) rotate(${n(q[2].value + beat * 16 + kick * 24 + run * 12)})`);
    });
  }

  const local = (v, turn) => {
    const c = Math.cos(turn * RAD), q = Math.sin(turn * RAD);
    return { x: clamp(v.x * c + v.y * q, -2200, 2200), y: clamp(-v.x * q + v.y * c, -2200, 2200) };
  };

  // From a point in the drawing of the dog to stage units.
  function toStage(x, y) {
    const { turn, grown, k, foot } = rig.state;
    const px = x * grown * (1 + k), py = foot + (y - foot) * grown * (1 - k);
    const cy = rig.hangs ? -30 : 10;
    const c = Math.cos(turn * RAD), q = Math.sin(turn * RAD);
    return { x: sprite.x + px * c - (py - cy) * q, y: sprite.y + cy + px * q + (py - cy) * c };
  }

  // The tip of some cord, where drops fall from.
  function tip(r) {
    const c = rows[r < 0.5 ? 'back' : 'middle'].cords[Math.floor((r * 2 % 1) * 9)];
    return toStage(c.tx, c.ty);
  }

  strike('sit', { snap: true });
  s.bodyW.set(1); s.bodyH.set(1);
  update(16, 0);
  return rig;
}

export { along, lerp };
