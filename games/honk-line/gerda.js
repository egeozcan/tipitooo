// Gerda: a damped spring that chases the child's goal, and the bird drawn on top of it.
import { gerda as gerdaArt, GERDA_HEAD, neckPath, SHOULDER } from './art-birds.js';
import { clamp, ease, lerp, pose, show } from './rig.js';

const TOP_SPEED = 1100;
const GAZE_OFF = (25 * Math.PI) / 180; // she always looks slightly past the thing she means

// Wings of any bird drawn by art-birds.js. beat: -1 (down) to 1 (up).
export function beatWings({ near, far }, phase, { fold = 0 } = {}) {
  const beat = Math.cos(phase);
  const sy = lerp(0.12 + 0.88 * beat, -0.25, fold);
  const skew = Math.sin(phase) * 12;
  pose(near, { ...SHOULDER, skew, sy: sy || 0.01 });
  pose(far, { x: SHOULDER.x + 16, y: SHOULDER.y - 3, skew, sy: lerp(0.12 + 0.88 * Math.cos(phase - 0.35), -0.2, fold) || 0.01 });
}

export function createGerda(sky, layer) {
  const { kit, places, hand } = sky;
  const start = places.at.start;
  const cap = kit.int(0, 2);
  const sprite = kit.stage.add(gerdaArt(kit, { cap }), { ...start, parent: layer });
  const part = name => sprite.find(`.${name}`);
  const parts = {
    flip: part('flip'), near: part('wing-near'), far: part('wing-far'), head: part('head'), necks: sprite.findAll('.neck'),
    top: part('beak-top'), low: part('beak-low'), goggles: part('goggles'), realEyes: part('real-eyes'),
    flapNear: part('flap-near'), flapFar: part('flap-far'), legs: part('legs'), pupils: sprite.findAll('.pupil'),
  };

  const gerda = {
    x: start.x, y: start.y, vx: 0, vy: 0, speed: 0,
    facing: 1,
    heading: 0, // 1 or -1 forces which way she faces
    sprite,
    gogglesUp: false,
    autopilot: null, // () => {x, y}: formations fly her too
    softUntil: 0, // steering is weak until then: after a bounce or a tug
    topSpeed: TOP_SPEED,
  };

  let phase = 0;
  let flipScale = 1;
  let turning = 0;
  let mouth = 0;
  let squint = 0;
  let lean = 0;
  let puffed = 0;
  let extraBeats = 0;
  let headLag = { x: 0, y: 0 };
  let gaze = { at: null, until: 0 };
  let idleSince = 0;
  let goggleHeight = 0;

  gerda.step = seconds => {
    const goal = gerda.autopilot ? gerda.autopilot() : hand.goal;
    const soft = sky.now < gerda.softUntil && !gerda.autopilot;
    const pull = gerda.autopilot ? 160 : 81 * (soft ? 0.12 : 1);
    const damping = gerda.autopilot ? 22 : soft ? 4 : 15;
    gerda.vx += (pull * (goal.x - gerda.x) - damping * gerda.vx) * seconds;
    gerda.vy += (pull * (goal.y - gerda.y) - damping * gerda.vy) * seconds;
    const speed = Math.hypot(gerda.vx, gerda.vy);
    const top = soft ? gerda.topSpeed : TOP_SPEED;
    if (speed > top) {
      gerda.vx *= top / speed;
      gerda.vy *= top / speed;
    }
    gerda.speed = Math.min(speed, top);
    gerda.x += gerda.vx * seconds;
    gerda.y += gerda.vy * seconds;
  };

  gerda.settle = map => Object.assign(gerda, map(gerda), { vx: 0, vy: 0 });

  // Thrown by a trampoline or her own line; steering comes back by itself.
  gerda.fling = (vx, vy, ms, topSpeed = TOP_SPEED) => {
    Object.assign(gerda, { vx, vy, topSpeed, softUntil: sky.now + ms });
  };

  gerda.lookAt = (at, ms = 700) => { gaze = { at, until: sky.now + ms }; };
  gerda.beat = () => { extraBeats = 2; };
  gerda.puffUp = ms => { puffed = 1; kit.after(ms, () => { puffed = 0; }); };

  gerda.beak = () => ({
    x: gerda.x + gerda.facing * 104 + gerda.vx * 0.03,
    y: gerda.y - 66 + gerda.vy * 0.03,
    facing: gerda.facing * 0.5,
  });

  const mouthOpens = ms => kit.tween(ms, k => { mouth = Math.sin(Math.PI * Math.min(1, k * 1.15)) ** 0.5 || 0; }, 'linear').then(() => { mouth = 0; });

  gerda.honk = ({ width = 96, spikes = 12, picture = true, sound = () => sky.sounds.event(() => sky.sounds.honkOf('gerda')) } = {}) => {
    sound();
    mouthOpens(320);
    sprite.squash();
    if (picture) sky.air.show(gerda.beak, { width, spikes });
  };

  // Poked: she ruffles up, and says so.
  gerda.ruffle = () => {
    sprite.wiggle();
    sky.air.feathers(gerda, 3);
    gerda.beat();
    gerda.honk({ sound: () => sky.sounds.touch(() => sky.sounds.honkOf('gerda')) });
  };

  // She leans in, squints, nods, and signs up whatever it is.
  gerda.inspect = async thing => {
    gerda.lookAt(() => thing, 700);
    await kit.tween(250, k => { squint = k; lean = k; });
    sprite.nod();
    gerda.honk({ width: 120, sound: () => sky.sounds.event(() => sky.sounds.honkOf('gerda')) });
    kit.tween(260, k => { squint = 1 - k; lean = 1 - k; });
  };

  function turnRound(dt) {
    if (gerda.heading) {
      gerda.facing = gerda.heading;
      flipScale = ease(flipScale, gerda.facing, 16, dt);
      return;
    }
    const wanted = Math.abs(gerda.vx) > 120 ? Math.sign(gerda.vx) : 0;
    const hovering = gerda.speed < 60;
    if (gerda.autopilot && !hovering) turning = wanted && wanted !== gerda.facing ? turning + dt : 0;
    else if (wanted && wanted !== gerda.facing) turning += dt;
    else if (hovering) {
      // Hovering, she faces the wind.
      const breeze = Math.sign(sky.windAt(gerda).x) || 1;
      turning = -breeze !== gerda.facing ? turning + dt / 5 : 0;
    } else turning = 0;
    if (turning > 120) {
      gerda.facing *= -1;
      turning = 0;
    }
    flipScale = ease(flipScale, gerda.facing, 16, dt);
  }

  function drawHead(fast, t) {
    // The heavy head arrives a little late.
    headLag = { x: ease(headLag.x, -gerda.vx * gerda.facing * 0.012, 9, sky.dt), y: ease(headLag.y, -gerda.vy * 0.022, 9, sky.dt) };
    const stretch = 1 + 0.1 * fast + 0.06 * lean;
    const head = { x: GERDA_HEAD.x * stretch + clamp(headLag.x, -8, 8), y: GERDA_HEAD.y + 10 * fast + clamp(headLag.y, -16, 16) };
    parts.necks.forEach(n => n.setAttribute('d', neckPath(head.x, head.y)));
    pose(parts.head, { ...head, rot: clamp(headLag.y * 0.7, -12, 12) + lean * 10 - mouth * 12 });
    pose(parts.top, { rot: -20 * mouth });
    pose(parts.low, { rot: 26 * mouth });
    goggleHeight = ease(goggleHeight, gerda.gogglesUp ? 1 : 0, 14, sky.dt);
    pose(parts.goggles, { y: -36 * goggleHeight, rot: -8 * goggleHeight, sy: 1 - 0.3 * squint });
    const flutter = Math.sin(t / 60) * (3 + 6 * fast);
    pose(parts.flapNear, { rot: 26 - 28 * fast + flutter - clamp(headLag.y, -12, 12), sx: 0.9 + 0.12 * fast });
    pose(parts.flapFar, { rot: 34 - 28 * fast - flutter, sx: 0.9 });
  }

  function drawEyes() {
    const target = (sky.now < gaze.until && gaze.at?.()) || hand.goal;
    const a = Math.atan2(target.y - gerda.y, target.x - gerda.x) + GAZE_OFF;
    const reach = Math.hypot(target.x - gerda.x, target.y - gerda.y) > 30 ? 5 : 1.5;
    parts.pupils.forEach(p => pose(p, { x: Math.cos(a) * reach * gerda.facing, y: Math.sin(a) * reach }));
  }

  // Nothing to do: she polishes a lens with her wingtip.
  const polishing = t => gerda.speed < 40 && !gerda.autopilot && t - idleSince > 4000 && (t - idleSince) % 6500 < 1600;

  gerda.draw = (dt, t) => {
    if (gerda.speed > 60 || hand.held) idleSince = t;
    const fast = clamp(gerda.speed / TOP_SPEED, 0, 1);
    const rate = extraBeats > 0 ? 6.5 : 1.6 + 3.4 * fast;
    const turnBy = (dt / 1000) * rate * Math.PI * 2;
    phase += turnBy;
    if (extraBeats > 0) extraBeats -= turnBy / (Math.PI * 2);
    if (Math.sin(phase) >= 0 && Math.sin(phase - turnBy) < 0 && fast > 0.12) sky.sounds.flap(0.05 + 0.08 * fast);

    turnRound(dt);
    beatWings(parts, phase);
    if (polishing(t)) pose(parts.near, { x: SHOULDER.x + 6, y: SHOULDER.y, rot: 84 + Math.sin(t / 70) * 9, sy: 1 });
    pose(parts.flip, { sx: flipScale || 0.01, sy: 1 + 0.05 * puffed });
    pose(parts.legs, { x: -6 * fast, rot: 10 * fast + Math.sin(phase + 1) * 4 });
    drawHead(fast, t);
    drawEyes();
    show(parts.realEyes, goggleHeight > 0.3);
    const tilt = clamp((gerda.vy / 1100) * 32, -32, 32);
    sprite.set({ x: gerda.x, y: gerda.y - Math.sin(phase) * 5, rot: tilt * gerda.facing });
  };

  return gerda;
}
