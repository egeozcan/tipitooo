// Turns the numbers of faces.js into the house on the screen.
import { EYE_X } from './art-house.js';
import { FACES } from './faces.js';

const LID_TOP = -300;
const HINGE = -276;
const SQUASH_MS = 340;
const mix = (a, b, k) => a + (b - a) * k;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function mouthPath({ w, t, b, sq }) {
  const y = -78;
  const k = 0.56 + 0.44 * sq;
  const n = v => v.toFixed(1);
  return `M${n(-w)} ${y}C${n(-w)} ${n(y - 0.56 * t)} ${n(-0.56 * w)} ${n(y - t)} 0 ${n(y - t)}S${n(w)} ${n(y - 0.56 * t)} ${n(w)} ${y}` +
    `C${n(w)} ${n(y + k * b)} ${n(k * w)} ${n(y + b)} 0 ${n(y + b)}S${n(-w)} ${n(y + k * b)} ${n(-w)} ${y}Z`;
}

// Finds the moving parts once, then `draw(v)` writes the numbers into them.
export function createPuppet(root) {
  const one = sel => root.querySelector(sel);
  const all = sel => [...root.querySelectorAll(sel)];
  const put = (el, value) => el && el.setAttribute('transform', value);
  const eyes = [-1, 1].map(side => {
    const box = one(side < 0 ? '.eyeL' : '.eyeR');
    const cheek = one(side < 0 ? '.cheekL' : '.cheekR');
    return {
      side, x: side * EYE_X,
      pupil: box.querySelector('.pupil'), slats: box.querySelector('.slats'), brow: box.querySelector('.brow'),
      cheek, stems: [...cheek.querySelectorAll('.stem')],
    };
  });
  const parts = {
    mouths: all('.mouthShape'), lip: one('.lipLight'), leaf: one('.leaf'), tongue: one('.tongueIn'),
    teethTop: one('.teethTop'), teethLow: one('.teethLow'),
    mat: one('.mat'), lick: one('.lick'), licks: all('.lickPath'), body: one('.body'), smoke: all('.smoke'),
  };

  function drawEye(e, v) {
    const lid = clamp(Math.max(e.side < 0 ? v.lidL : v.lidR, v.blink), 0, 1);
    const tilt = v.brow * e.side;
    put(e.pupil, `translate(${(e.x + v.lookX * 26 + v.cross * -e.side).toFixed(1)} ${(-216 + v.lookY * 24).toFixed(1)}) scale(${v.pupil.toFixed(3)})`);
    put(e.slats, `translate(${e.x} ${HINGE}) rotate(${(tilt * 0.8).toFixed(2)}) translate(0 ${(LID_TOP - HINGE + mix(24, 140, lid)).toFixed(1)})`);
    put(e.brow, `translate(${e.x} ${(-292 - v.lift).toFixed(1)}) rotate(${tilt.toFixed(2)})`);
    put(e.cheek, `translate(0 ${(-26 * v.cheek).toFixed(1)})`);
    e.stems.forEach((stem, i) => {
      const lane = i - 1;
      const droop = (1 - Math.min(1, v.bloom)) * (lane === 0 ? 150 * e.side : 128 * lane) + v.breeze * (4 + i);
      const reach = 10 + 9 * v.bloom;
      put(stem, `translate(${e.x + lane * 37} -154) rotate(${droop.toFixed(1)})`);
      stem.firstChild.setAttribute('d', `M0 0V${(-reach).toFixed(1)}`);
      put(stem.lastChild, `translate(0 ${(-reach - 4).toFixed(1)}) rotate(${(-droop).toFixed(1)}) scale(${(0.5 + 0.6 * v.bloom).toFixed(3)})`);
    });
  }

  function drawMouth(v) {
    const d = mouthPath(v);
    for (const el of parts.mouths) el.setAttribute('d', d);
    parts.lip.setAttribute('d', `M${(-v.w - 3).toFixed(1)} -84C${(-v.w - 1).toFixed(1)} ${(-78 - 0.6 * v.t).toFixed(1)} ${(-0.6 * v.w).toFixed(1)} ${(-81 - v.t).toFixed(1)} ${(-0.1 * v.w).toFixed(1)} ${(-81 - v.t).toFixed(1)}`);
    // Shut, slid up out of sight, or swung open on its left edge.
    put(parts.leaf, `translate(${(-44 * v.swing).toFixed(1)} ${(-150 * v.leaf).toFixed(1)}) scale(${(1 - 0.86 * v.swing).toFixed(3)} 1)`);
    put(parts.tongue, `translate(${(v.lookX * 5).toFixed(1)} ${(-78 + v.b + mix(34, 2, v.tongue)).toFixed(1)}) scale(${(v.w / 62).toFixed(2)} ${clamp((v.t + v.b) / 80, 0.35, 1).toFixed(2)})`);
    const gap = 3 + v.bite * (v.t + v.b) * 0.32;
    put(parts.teethTop, `translate(0 ${(-78 - gap - mix(80, 0, v.teeth)).toFixed(1)})`);
    put(parts.teethLow, `translate(0 ${(-78 + gap + mix(80, 0, v.teeth)).toFixed(1)})`);
  }

  // lick: null, or how far the mat has curled up (0 … 1) towards one corner of the mouth.
  function drawMat(v) {
    const up = Math.abs(v.lick);
    parts.mat.style.display = up > 0.04 ? 'none' : '';
    parts.lick.style.display = up > 0.04 ? '' : 'none';
    if (up <= 0.04) {
      put(parts.mat, `skewX(${(v.curlMat * 6).toFixed(1)}) scale(1 ${(1 + v.curlMat * 0.12).toFixed(3)})`);
      return;
    }
    const side = Math.sign(v.lick);
    const tip = { x: side * mix(20, v.w + 8, up), y: mix(20, -92, up) };
    const d = `M0 6Q${(side * mix(10, 60, up)).toFixed(1)} ${mix(20, 16, up).toFixed(1)} ${tip.x.toFixed(1)} ${tip.y.toFixed(1)}`;
    for (const el of parts.licks) el.setAttribute('d', d);
  }

  const CURL = [0, 0, -4, -16, -24, -22, -20, -40, -16, -60, 14, -58, 12, -38, 10, -28, -4, -28, -5, -38];
  const SPIKE = [0, 0, -2, -10, 2, -22, 0, -34, -2, -46, 2, -56, 0, -66, -1, -72, 0, -78, 0, -84];
  function drawSmoke(v) {
    if (!parts.smoke.length) return;
    const p = CURL.map((c, i) => mix(SPIKE[i], c, v.curl) + (i % 2 ? 0 : v.breeze * i * 0.12));
    const f = p.map(n => n.toFixed(1));
    const d = `M${f[0]} ${f[1]}C${f.slice(2, 8).join(' ')}C${f.slice(8, 14).join(' ')}C${f.slice(14, 20).join(' ')}`;
    for (const el of parts.smoke) el.setAttribute('d', d);
  }

  return function draw(v) {
    put(parts.body, `translate(${v.shake.toFixed(2)} ${(-v.hop).toFixed(2)}) rotate(${v.lean.toFixed(2)}) scale(${v.wide.toFixed(4)} ${v.tall.toFixed(4)})`);
    eyes.forEach(e => drawEye(e, v));
    drawMouth(v);
    drawMat(v);
    drawSmoke(v);
  };
}

const LIVE = { lookX: 0, lookY: 0, cross: 0, blink: 0, breeze: 0, bite: 0, lick: 0, curlMat: 0, shake: 0, hop: 0, swing: 0 };

// The rig: `base` holds the tweened numbers; a mood may move them every frame on top of that.
export function createRig(kit, draw) {
  const base = { ...FACES.calm };
  const glides = {};
  const gaze = { x: 0, y: 0, target: () => null, glance: null, glanceUntil: 0 };
  // A second face laid over the first: relief before the gift is given, or a brave little smile.
  const overlay = { face: FACES.curious, amount: 0, wanted: 0, until: 0 };
  const slurp = { at: -1e4, ms: 1, side: 1 };
  let squashAt = -1e4;
  let mood = null;
  let moodAt = 0;
  let now = 0;
  let blinkAt = 1800;
  const rig = { name: 'calm', strength: 1, hop: 0, swing: 0, now: { ...base, ...LIVE } };

  const step = (key, t) => {
    const g = glides[key];
    if (!g) return;
    const k = Math.min(1, (t - g.at) / g.ms);
    base[key] = mix(g.from, g.to, kit.ease.out(k));
    if (k === 1) delete glides[key];
  };

  rig.to = (values, ms = 300) => {
    for (const key in values) glides[key] = { from: base[key], to: values[key], at: now, ms: Math.max(1, ms) };
    return kit.wait(ms);
  };
  // `live(v, t, dt)` keeps a face moving; a face without one simply holds still and breathes.
  rig.face = (name, { ms = 300, live = null, strength = 1 } = {}) => {
    Object.assign(rig, { name, strength });
    overlay.wanted = 0;
    mood = live;
    moodAt = now;
    return rig.to(FACES[name], ms);
  };
  // look: a function giving [x, y] from -1 to 1, or null for straight ahead
  rig.look = fn => { gaze.target = fn; };
  rig.glance = (fn, ms) => { gaze.glance = fn; gaze.glanceUntil = now + ms; };
  // The mat licks whoever tickles it.
  rig.slurp = (ms = 460) => { slurp.at = now; slurp.ms = ms; slurp.side *= -1; };
  // Like the kit's squash(), but as part of the body, so the arms in the attic window go along with it.
  rig.squash = () => { squashAt = now; };
  rig.squint = () => { blinkAt = now; rig.blinkFor = 260; };
  rig.soften = (amount, name = 'curious') => {
    if (now < overlay.until) return;
    overlay.wanted = amount;
    if (amount) overlay.face = FACES[name];
  };
  rig.flash = (name, ms, amount = 0.8) => {
    overlay.until = 0;
    rig.soften(amount, name);
    overlay.until = now + ms;
  };

  rig.frame = (dt, t) => {
    now = t;
    for (const key in glides) step(key, t);
    const v = rig.now = { ...base, ...LIVE };
    const want = (now < gaze.glanceUntil ? gaze.glance() : gaze.target?.()) || [0, 0];
    const speed = 1 - Math.exp(-dt / 70);
    gaze.x += (clamp(want[0], -1, 1) - gaze.x) * speed;
    gaze.y += (clamp(want[1], -1, 1) - gaze.y) * speed;
    v.lookX = gaze.x;
    v.lookY = gaze.y;
    v.breeze = Math.sin(t / 900);
    v.curlMat = Math.sin(t / 1300) * 0.5;
    const breath = Math.sin(t / 520) * 0.008;
    v.tall += breath;
    v.wide -= breath * 0.7;
    v.hop = rig.hop;
    v.swing = rig.swing;
    mood?.(v, t - moodAt, rig.strength);
    if (now < slurp.at + slurp.ms) v.lick = slurp.side * 0.62 * Math.sin(Math.PI * (now - slurp.at) / slurp.ms);
    if (overlay.until && now > overlay.until) overlay.wanted = overlay.until = 0;
    overlay.amount += (overlay.wanted - overlay.amount) * (1 - Math.exp(-dt / 90));
    if (overlay.amount > 0.01) {
      for (const key in overlay.face) v[key] = mix(v[key], overlay.face[key], overlay.amount);
      for (const key of ['shake', 'lick', 'cross']) v[key] *= 1 - overlay.amount;
    }
    const k = (now - squashAt) / SQUASH_MS;
    if (k < 1) {
      const a = Math.sin(k * Math.PI * 2.5) * (1 - k) * 0.22;
      v.wide *= 1 + a;
      v.tall *= 1 - a;
    }
    if (t > blinkAt) {
      const len = rig.blinkFor || 150;
      const k = (t - blinkAt) / len;
      v.blink = Math.sin(Math.PI * Math.min(1, k));
      if (k >= 1) { blinkAt = t + 2200 + ((t * 7) % 2600); rig.blinkFor = 0; }
    }
    draw(v);
  };
  return rig;
}
