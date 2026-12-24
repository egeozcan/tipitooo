// Turns numbers (a pose, an ear full of air, a look) into transforms on Dumpling's drawing.
import { clamp, lerp } from './art-base.js';
import { earShape, mouthShapes } from './art-pony.js';

const HIPS = { nearBack: [-50, -42], farBack: [-26, -42], nearFront: [30, -42], farFront: [54, -42] };
const BODY_PIVOT = [-44, -36]; // his bottom: he rears up around it
const NECK = [50, -104];
const TAIL = [-78, -84];
const MIDDLE = [0, -80];
export const EAR_BASE = { earL: [34, -158], earR: [90, -159] };

// Angles in degrees; legs hang down at 0, negative swings them forward.
const STAND = {
  lift: 0, tilt: 0, headX: 0, headY: 0, headTilt: 0, tail: 0,
  nearBack: 0, farBack: 0, nearFront: 0, farFront: 0,
  shoulder: 0, // moves the near front leg along the body, so it can swing out like a left arm
};
export const POSES = {
  stand: STAND,
  tuck: { ...STAND, lift: -4, tilt: -8, headY: -4, headTilt: -6, tail: 38, nearBack: 58, farBack: 40, nearFront: -62, farFront: -84 },
  kick: { ...STAND, lift: -4, tilt: 16, headY: -6, headTilt: 6, tail: 60, nearBack: 96, farBack: 74, nearFront: -20, farFront: -44 },
  curtsy: { ...STAND, lift: 5, tilt: 7, headY: 4, headTilt: 10, tail: 26, nearFront: 22, farFront: -96 },
  rear: { ...STAND, lift: 2, tilt: -26, headY: -2, headTilt: 5, tail: 14, nearFront: -122, farFront: -92 },
  wide: { ...STAND, lift: 3, tilt: -34, headX: -4, headY: -4, headTilt: -10, tail: 40, nearBack: 14, farBack: -16, nearFront: 118, farFront: -118, shoulder: -34 },
  bottom: { ...STAND, lift: 27, tilt: -26, headY: 4, headTilt: -5, tail: 74, nearBack: -78, farBack: -92, nearFront: 128, farFront: -112, shoulder: -32 },
  splits: { ...STAND, lift: 30, tilt: 0, headY: 0, headTilt: -4, tail: 50, nearBack: 86, farBack: 86, nearFront: -86, farFront: -92 },
  sit: { ...STAND, lift: 25, tilt: -30, headY: 2, headTilt: -8, tail: 95, nearBack: -88, farBack: -100, nearFront: 146, farFront: -128, shoulder: -30 },
  bow: { ...STAND, lift: 7, tilt: 13, headY: 12, headTilt: 14, tail: 18, nearBack: 4, nearFront: 34, farFront: -76 },
  eat: { ...STAND, tilt: -5, headTilt: -3, tail: 8, nearFront: -8, farFront: -132 },
  hoof: { ...STAND, tilt: -4, headTilt: -4, headX: -4, nearFront: -98 },
  reach: { ...STAND, lift: 0, tilt: -16, headY: -8, headTilt: -14, tail: 10, nearFront: -30, farFront: -138 },
  rumble: { ...STAND, lift: 4, tilt: 0, headY: 3, headTilt: 9, nearBack: 12, farBack: -10, nearFront: 10, farFront: -14 },
};
export const POSE_KEYS = Object.keys(STAND);

const turnAround = ([px, py], degrees) => {
  const a = (degrees * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return ([x, y]) => [px + (x - px) * c - (y - py) * s, py + (x - px) * s + (y - py) * c];
};
const n = v => v.toFixed(2);

// Legs grow a little when he throws them up, like arms.
const rubber = degrees => 1 + 0.35 * clamp((Math.abs(degrees) - 60) / 60);

// Where a point drawn on his body is while he leans; pose needs only tilt and lift.
export function turnOnBody(point, { tilt, lift }) {
  const [x, y] = turnAround(BODY_PIVOT, tilt)(point);
  return [x, y + lift];
}

// root: anything with querySelector that holds ponySvg().
export function createRig(root) {
  const part = Object.fromEntries(['rig', 'body', 'head', 'tailRoot', 'lumps', 'wander', 'chin', 'hole', 'tongue', 'teeth', 'lip', 'eyes', 'happy', 'dizzy', ...Object.keys(HIPS)]
    .map(name => [name, root.querySelector(`.${name}`)]));
  const ears = Object.fromEntries(Object.keys(EAR_BASE).map(name => {
    const el = root.querySelector(`.${name}`);
    return [name, { el, outer: el.querySelector('.outer'), inner: el.querySelector('.inner'), gloss: el.querySelector('.gloss') }];
  }));
  const eyes = ['left', 'right'].map(side => {
    const el = root.querySelector(`.eye.${side}`);
    return { el, at: el.getAttribute('transform'), pupil: el.querySelector('.pupil') };
  });
  const lumps = [...root.querySelectorAll('.lumps .lump')].map(el => ({ el, glow: el.querySelector('.glow') }));
  const shown = {}; // what each part looked like last, so unchanged parts cost nothing
  const changed = (key, value) => shown[key] !== value && ((shown[key] = value), true);
  const move = (el, key, transform) => { if (changed(key, transform)) el.setAttribute('transform', transform); };
  const show = (el, key, visible) => { if (changed(key, visible)) el.setAttribute('display', visible ? 'inline' : 'none'); };

  let headTransform = p => p;

  function limbs(pose) {
    const onBody = p => turnOnBody(p, pose);
    move(part.body, 'body', `translate(0 ${n(pose.lift)}) rotate(${n(pose.tilt)} ${BODY_PIVOT})`);
    for (const [name, hip] of Object.entries(HIPS)) {
      const [x, y] = onBody(name === 'nearFront' ? [hip[0] + pose.shoulder, hip[1] - Math.abs(pose.shoulder) * 0.6] : hip);
      move(part[name], name, `translate(${n(x)} ${n(y)}) rotate(${n(pose[name])}) scale(1 ${n(rubber(pose[name]))})`);
    }
    const [tx, ty] = onBody(TAIL);
    move(part.tailRoot, 'tail', `translate(${n(tx)} ${n(ty)}) rotate(${n(pose.tail + pose.tilt * 0.5)})`);
    const [hx, hy] = onBody(NECK);
    const dx = hx - NECK[0] + pose.headX, dy = hy - NECK[1] + pose.headY;
    move(part.head, 'head', `translate(${n(dx)} ${n(dy)}) rotate(${n(pose.headTilt)} ${NECK})`);
    const nod = turnAround(NECK, pose.headTilt);
    headTransform = p => { const [x, y] = nod(p); return [x + dx, y + dy]; };
  }

  function ear(name, { puff, turn, size }) {
    const e = ears[name];
    const [x, y] = EAR_BASE[name];
    move(e.el, name, `translate(${x} ${y}) rotate(${n(turn)}) scale(${n(size)})`);
    const air = puff.toFixed(2);
    if (!changed(`${name}-air`, air)) return;
    e.outer.setAttribute('d', earShape.outer(+air));
    e.inner.setAttribute('d', earShape.inner(+air));
    e.gloss.setAttribute('d', earShape.gloss(+air));
  }

  function face({ jaw, wide, look, mood }) {
    if (changed('jaw', jaw.toFixed(2))) {
      const m = mouthShapes(jaw);
      part.chin.setAttribute('d', m.chin);
      part.hole.setAttribute('d', m.hole);
      part.tongue.setAttribute('transform', m.tongue);
      part.teeth.setAttribute('transform', `translate(63 -74) scale(1 ${n(clamp(jaw * 2.4))})`);
    }
    show(part.eyes, 'eyes', mood === 'normal');
    show(part.happy, 'happy', mood === 'happy');
    show(part.dizzy, 'dizzy', mood === 'dizzy');
    const size = lerp(1, 1.42, wide), pupil = lerp(1, 0.72, clamp(wide));
    const reach = 14 - 9.4 * pupil;
    eyes.forEach((eye, i) => {
      move(eye.el, `eye${i}`, `${eye.at} scale(${n(size)})`);
      move(eye.pupil, `pupil${i}`, `translate(${n(look.x * reach)} ${n(look.y * reach)}) scale(${n(pupil)})`);
    });
  }

  function tummy(list) {
    lumps.forEach(({ el, glow }, i) => {
      const l = list[i];
      show(el, `lump${i}`, !!l);
      if (!l) return;
      move(el, `lump${i}-at`, `translate(${n(l.x)} ${n(l.y)}) scale(${n(l.size)})`);
      if (changed(`lump${i}-glow`, n(l.glow))) {
        glow.setAttribute('opacity', n(l.glow * 0.7));
        el.setAttribute('opacity', n(0.45 + 0.55 * clamp(l.glow * 2)));
      }
    });
  }

  function wanderer(w) {
    show(part.wander, 'wander', !!w);
    if (w) move(part.wander, 'wander-at', `translate(${n(w.x)} ${n(w.y)}) scale(${n(w.size)})`);
  }

  return {
    draw({ pose, spin = 0, turn = 1, stretch = 1, widen = 1, ears: e, face: f, lumps: l = [], wander = null }) {
      move(part.rig, 'rig', `scale(${n(widen)} ${n(stretch)}) translate(${MIDDLE}) rotate(${n(spin)}) scale(${n(turn)} 1) translate(${-MIDDLE[0]} ${-MIDDLE[1]})`);
      limbs(pose);
      ear('earL', e.earL);
      ear('earR', e.earR);
      face(f);
      tummy(l);
      wanderer(wander);
    },
    // Where a point of the head drawing is now, in the pony's own units.
    headPoint: p => headTransform(p),
  };
}
