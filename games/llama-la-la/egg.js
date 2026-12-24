// The impatient Egg. It has no face for a long time, so it acts with its boots.
import { clamp, dist, f, lerp, rig, spring } from './shapes.js';
import { babyCoat } from './baby-art.js';
import { crackPath, eggSvg, shellPieces } from './egg-art.js';
import { SINGERS } from './llama-art.js';
import { hzAt, makeVoice } from './notes.js';

const PARTS = ['tuft', 'earA', 'eyeA', 'earB', 'eyeB', 'tail'];
const HIP = 38, SOLE = 97;
// Where the boots go, measured from the middle of the shell: [x, y, turn].
const POSES = {
  stand: { l: [-25, 57, 0], r: [19, 57, 0] },
  crouch: { l: [-28, 55, 0], r: [22, 55, 0] },
  star: { l: [-62, 38, 42], r: [56, 38, -42] },
  tuck: { l: [-20, 42, 24], r: [16, 42, -8] },
  balance: { l: [-20, 57, 0], r: [58, 36, -30] },
  hang: { l: [-28, 66, 22], r: [18, 68, 26] },
};
const SPIN_MS = 300;

const makeRig = () => rig({
  lx: spring(7, 0.45, -25), ly: spring(7, 0.45, 57), lr: spring(6, 0.4),
  rx: spring(7, 0.45, 19), ry: spring(7, 0.45, 57), rr: spring(6, 0.4),
  tall: spring(5, 0.3, 1), tilt: spring(3, 0.35), ears: spring(4, 0.2), lookX: spring(5, 0.8), lookY: spring(5, 0.8), wide: spring(6, 0.35),
});

export function makeEgg(world, { pattern, coat }) {
  const { kit, layout, groups } = world;
  const c = babyCoat(kit, coat);
  const sprite = kit.stage.add(eggSvg(kit, pattern, c), { parent: groups.egg });
  const find = sel => sprite.find(sel);
  const part = Object.fromEntries(['.leg-l', '.leg-r', '.boot-l', '.boot-r', '.shell', '.earA-tip', '.earB-tip', '.tuft-tip', '.tail-wag', '.eyeA-ball', '.eyeB-ball'].map(s => [s, find(s)]));
  const body = makeRig();
  const voice = makeVoice(kit, 'egg');

  const egg = {
    sprite, coat, pattern,
    x: 0, y: 0, scale: 1, rot: 0,
    cracks: 0,
    pose: 'stand', // one of POSES, or 'kick' (boots in the air), 'tap', 'patter'
    shake: 0, // stage units
    lean: 0,
    gone: false, // out of sight, or burst
    burst: false,
    hum: null, // the note it is humming from inside
    flat: 1, // how tall it wants to be
    place: () => layout.eggHome(),
    at: () => ({ x: egg.x, y: egg.y }),
    // How far its middle is above the head it stands on.
    above(l) {
      const s = l.scale() * SINGERS[l.name].head;
      return (48 + (l.name === 'mabel' ? 24 : 0)) * s + (SOLE - 4) * layout.eggWalk().scale;
    },
  };

  const poked = { left: 0, more: 0, eye: 0, wobble: 0, point: null };
  egg.poke = pt => {
    if (egg.gone || egg.burst) return false;
    const reach = { x: Math.max(75, 70 * egg.scale), y: Math.max(75, 98 * egg.scale) };
    if (Math.hypot((pt.x - egg.x) / reach.x, (pt.y - egg.y) / reach.y) > 1) return false;
    kit.sfx('click', { pitch: 0.8 });
    kit.sfx('click', { pitch: 1.1 });
    kit.sfx('squeak', { pitch: kit.rand(0.7, 0.9) });
    if (egg.flying) {
      if (poked.left > 0) poked.more = 1;
      else poked.left = SPIN_MS;
    } else {
      body.parts.tall.v -= 5;
      poked.wobble = 620;
    }
    poked.eye = 600;
    poked.point = pt;
    return true;
  };

  // --- cracking ---
  egg.crack = () => {
    const i = egg.cracks++;
    find(`.crack-${i}`)?.setAttribute('display', 'inline');
    kit.sfx('click', { vol: 1.4, pitch: 0.7 });
    kit.sfx('ding', { pitch: 0.7 });
    const flash = find('.flash');
    flash.setAttribute('d', crackPath(i));
    kit.tween(420, k => flash.setAttribute('opacity', f(1 - k)));
    kit.sparkle(egg.x, egg.y - 40 * egg.scale, { n: 10, color: '#ffffff' });
    body.parts.tall.v += 6;
    const name = PARTS[i];
    if (!name) return;
    find(`.${name}`).setAttribute('display', 'inline');
    if (name in grown) kit.tween(640, k => { grown[name] = Math.max(0.01, k); }, 'elastic');
    else body.parts.wide.v += 14;
    kit.sfx('pop', { pitch: 1.3 });
  };
  const grown = { tuft: 0, earA: 0, earB: 0, tail: 0 };
  egg.twitch = () => { body.parts.ears.v += kit.pick([-1, 1]) * 900; };
  egg.squash = (amount = 6) => { body.parts.tall.v -= amount; };
  egg.spinOnce = (ms = 400) => {
    egg.extra = 0;
    return kit.tween(ms, k => { egg.extra = 360 * k; }, 'inOut').then(() => { egg.extra = 0; });
  };

  // Back onto its boots after a landing on its head.
  egg.flip = async () => {
    const from = { y: egg.y - layout.eggHome().y };
    let k = 0;
    egg.pose = 'tuck';
    egg.place = () => {
      const h = layout.eggHome();
      return { ...h, y: h.y + from.y * (1 - k) - Math.sin(Math.PI * k) * 90, rot: 180 + 180 * k };
    };
    kit.sfx('boing', { vol: 0.5, pitch: 1.2 });
    await kit.tween(380, q => { k = q; }, 'inOut');
    egg.place = layout.eggHome;
    egg.pose = 'stand';
    egg.squash(6);
    kit.sfx('squeak');
  };

  egg.shatter = () => {
    egg.burst = egg.gone = true;
    sprite.set({ opacity: 0 });
    const { x, y, scale } = egg;
    egg.place = () => ({ x, y, scale });
    shellPieces(kit, pattern).forEach((p, i) => {
      const bit = world.quiet(kit.stage.add(p.svg, { layer: 'front', x: x + p.x * scale, y: y + p.y * scale, scale }));
      const vx = p.x * 9 + kit.rand(-60, 60), vy = -520 - kit.rand(0, 320) - (i < 3 ? 160 : 0), turn = kit.rand(-500, 500);
      const from = { x: bit.x, y: bit.y };
      kit.tween(1700, k => {
        const s = k * 1.7;
        bit.set({ x: from.x + vx * s, y: from.y + vy * s + 780 * s * s, rot: turn * s });
      }, 'linear').then(() => bit.remove());
    });
  };

  // --- every frame ---
  let dance = 0; // 0…1: a neck is being pulled, so it bounces to the hum
  function boots(t) {
    const p = POSES[egg.pose] || POSES.stand;
    const g = { lx: p.l[0], ly: p.l[1], lr: p.l[2], rx: p.r[0], ry: p.r[1], rr: p.r[2] };
    if (egg.pose === 'tap') g.rr = Math.sin(t / 70) > 0.1 || t % 1760 > 900 ? 0 : -24;
    if (egg.pose === 'patter') {
      const w = Math.sin(t / 38);
      Object.assign(g, { ly: 55 - Math.max(0, w) * 16, ry: 55 - Math.max(0, -w) * 16, lr: -10 * w, rr: 10 * w });
    }
    if (egg.pose === 'kick') {
      const w = Math.sin(t / 110);
      Object.assign(g, { lx: -26, rx: 18, ly: 52 + 14 * w, ry: 52 - 14 * w, lr: 26 * w, rr: -26 * w });
    }
    if (poked.wobble > 0 && egg.pose !== 'kick') Object.assign(g, { rx: 54, ry: 40, rr: -26 + 14 * Math.sin(t / 40) });
    return g;
  }

  function look(p) {
    if (poked.eye > 0) p = poked.point;
    if (!p) return { lookX: 0, lookY: 0 };
    const d = Math.max(1, dist(p, egg));
    return { lookX: (p.x - egg.x) / d, lookY: (p.y - egg.y) / d };
  }

  function draw() {
    const a = body.at;
    for (const [side, x, y, r, hip] of [['l', a.lx, a.ly, a.lr, -22], ['r', a.rx, a.ry, a.rr, 20]]) {
      part[`.boot-${side}`].setAttribute('transform', `translate(${f(x)} ${f(y)}) rotate(${f(r)})`);
      part[`.leg-${side}`].setAttribute('d', `M${hip} ${HIP}Q${f(lerp(hip, x, 0.8))} ${f(lerp(HIP, y, 0.3))} ${f(x)} ${f(y)}`);
    }
    const tall = clamp(a.tall, 0.6, 1.4);
    part['.shell'].setAttribute('transform', `translate(0 50) scale(${(1 / Math.sqrt(tall)).toFixed(3)} ${tall.toFixed(3)}) translate(0 -50)`);
    const flop = egg.droop ? 70 : 0;
    part['.earA-tip'].setAttribute('transform', `rotate(${f(a.ears - flop)}) scale(${grown.earA.toFixed(3)})`);
    part['.earB-tip'].setAttribute('transform', `rotate(${f(-a.ears * 0.8 + flop)}) scale(${grown.earB.toFixed(3)})`);
    part['.tuft-tip'].setAttribute('transform', `rotate(${f(a.ears * 0.5)}) scale(${grown.tuft.toFixed(3)})`);
    part['.tail-wag'].setAttribute('transform', `rotate(${f(a.ears * 0.8)}) scale(${(grown.tail * 0.9).toFixed(3)})`);
    const big = 1 + 0.25 * a.wide;
    for (const [sel, x] of [['.eyeA-ball', 25], ['.eyeB-ball', -27]]) {
      part[sel].setAttribute('transform', `translate(${f(x + a.lookX * 4)} ${f(-14 + a.lookY * 4)}) scale(${big.toFixed(2)}) translate(${-x} 14)`);
    }
  }

  egg.step = (dt, t) => {
    for (const k of ['eye', 'wobble']) poked[k] = Math.max(0, poked[k] - dt);
    if (poked.left > 0 && (poked.left -= dt) <= 0 && poked.more) {
      poked.more = 0;
      poked.left += SPIN_MS;
    }
    const spin = poked.left > 0 ? 360 * (1 - poked.left / SPIN_MS) : 0;
    const p = egg.place(dt, t);
    dance += ((egg.place === layout.eggHome && world.choir.pulled ? 1 : 0) - dance) * Math.min(1, dt / 90);
    Object.assign(egg, { x: p.x, y: p.y - 14 * dance * Math.abs(Math.sin(t / 130)), scale: p.scale, rot: p.rot || 0 });
    voice(hzAt(egg.hum ?? 0), egg.hum === null ? 0 : 1);
    if (egg.burst) return;
    const g = { ...boots(t), tall: (p.tall || 1) * egg.flat, tilt: egg.lean + dance * 7 * Math.sin(t / 130) + (poked.wobble > 0 ? 9 * Math.sin(t / 70) : 0), ears: 0, wide: poked.eye > 0 ? 1 : 0, ...look(world.choir.pulled?.at()) };
    body.chase(g, dt);
    const j = egg.shake;
    sprite.set({
      x: egg.x + (j ? Math.sin(t / 9) * j : 0), y: egg.y + (j ? Math.cos(t / 11) * j * 0.6 : 0),
      scale: egg.scale, rot: egg.rot + body.at.tilt + spin + (egg.extra || 0),
    });
    draw();
  };
  return egg;
}
