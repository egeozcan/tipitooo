// Maureen the cow: a carrot for a beak, leaves for wings, and no doubts at all.
import { maureen as maureenArt, MAUREEN_HEAD, MAUREEN_SHOULDER, WINGS } from './art-maureen.js';
import { Member } from './members.js';
import { clamp, distance, ease, lerp, pose, show } from './rig.js';

// Moo by moo she gets closer to a honk: how honky it sounds, and how many spikes the bubble has.
const ATTEMPTS = [[0, 0], [0.25, 2], [0.5, 4], [0.7, 7]];

const kind = {
  line: 0.7,
  heavy: true,
  weight: 100,
  build(m) {
    const wings = { near: m.part('wing-near'), far: m.part('wing-far') };
    const legs = ['leg-a', 'leg-b', 'leg-c', 'leg-d'].map(n => m.part(n));
    const [head, tail, cheeks, carrot, mouth] = ['head', 'tail', 'cheeks', 'carrot', 'mouth'].map(n => m.part(n));
    const eyes = { open: m.part('eyes-open'), shut: m.part('eyes-shut'), innocent: m.part('eyes-innocent') };
    Object.assign(m, { wind: 0, flapping: 'practising', legs: 'stand', cheeks: 0, look: 'open', headTilt: 0 });
    let phase = 0;
    let lift = 0;
    let shown = 'open';
    let lag = 0;

    return ({ dt, t, fast, vy }) => {
      const running = m.legs === 'run';
      const beats = { practising: 2.2, frozen: 0, limp: 1.2, backwards: 2.6 + 2 * fast }[m.flapping];
      phase += (dt / 1000) * Math.PI * 2 * beats;
      lift = ease(lift, { practising: 0.8, frozen: 0.05, limp: 0.12 + 0.88 * m.wind, backwards: 1 }[m.flapping], 9, dt);
      // Everybody else pushes the air down and back. She scoops it up and forwards.
      const beat = Math.sin(phase);
      const wing = { rot: lerp(-34, 14 + Math.cos(phase) * 26, lift), sx: lerp(0.86, 1, lift), sy: lerp(-0.72 + beat * 0.05, 0.42 + beat * 0.62, lift) || 0.01 };
      pose(wings.near, { ...MAUREEN_SHOULDER, ...wing });
      pose(wings.far, { x: MAUREEN_SHOULDER.x + 24, y: MAUREEN_SHOULDER.y - 2, ...wing, rot: wing.rot + 10 });

      legs.forEach((leg, i) => pose(leg, { rot: running ? Math.sin(t / 55 + i * 1.7) * 34 : m.legs === 'dangle' ? 14 * Math.sin(t / 240 + i) + 10 + 24 * fast : 0 }));
      lag = ease(lag, clamp(-vy * 0.02, -9, 9), 8, dt);
      const nod = m.flapping === 'practising' ? Math.sin(phase) * 3 : Math.sin(t / 600) * 1.5;
      pose(head, { x: MAUREEN_HEAD.x, y: MAUREEN_HEAD.y + lag + nod, rot: m.headTilt + lag * 0.4 - m.gape * 10 });
      pose(tail, { rot: Math.sin(t / 260) * 14 + 20 * fast });
      pose(cheeks, { x: -14, y: 20, sx: 1 + m.cheeks * 0.9, sy: 1 + m.cheeks * 0.9 });
      pose(carrot, { rot: -m.gape * 16 + Math.sin(t / 420) * 1.5, y: -m.gape * 5 });
      show(mouth, m.gape > 0.15);
      if (m.look !== shown) {
        shown = m.look;
        for (const name in eyes) show(eyes[name], name === shown);
      }
    };
  },
};

export function createMaureen(sky, layer) {
  const { kit, places } = sky;
  const wings = WINGS[(sky.plays + 1) % WINGS.length];
  const m = new Member(sky, 'maureen', { ...places.at.cow, layer, markup: maureenArt(kit, { wings }), kind });
  m.onHill = true;
  let shy = 0;

  m.beak = () => {
    const s = m.size + (Math.max(m.full, m.size) - m.size) * m.swell;
    return { x: m.x + m.facing * 118 * s, y: m.y - 30 * s, facing: m.facing };
  };

  // Caught practising. Who, her?
  m.actInnocent = (ms = 1300) => { shy = Math.max(shy, sky.now + ms); };

  m.idle = dt => {
    if (!m.onHill) return;
    const { cow } = places.at;
    const watched = distance(sky.gerda, m) < 230;
    if (watched) m.actInnocent(500);
    const hiding = sky.now < shy;
    m.flapping = hiding ? 'frozen' : 'practising';
    m.look = hiding ? 'innocent' : 'open';
    m.headTilt = ease(m.headTilt, hiding ? -12 : 0, 10, dt);
    const bounce = hiding ? 0 : Math.max(0, Math.sin(sky.now / 210)) * 7;
    m.moveTo(cow.x, cow.y - bounce, dt);
    m.facing = 1;
  };

  // One more try at honking. Resolves when it has faded away.
  m.attempt = async n => {
    const [honky, spikes] = ATTEMPTS[n];
    m.look = 'shut';
    shy = 0;
    let ms = 0;
    sky.sounds.solo(() => { ms = sky.sounds.moo(1, honky, 1.25); });
    kit.tween(ms || 900, (_, k) => {
      m.gape = Math.sin(Math.PI * Math.min(1, k * 1.05)) ** 0.6 || 0;
      m.squeeze = Math.sin(Math.PI * k);
    }, 'linear').then(() => { m.gape = 0; });
    const middle = places.at.middle;
    const up = () => ({ x: lerp(m.x, middle.x, 0.45), y: lerp(m.y, middle.y, 0.55) });
    await sky.air.show(m.beak, { width: 118, spikes, ms: Math.max(ms, 900) + 250, to: m.onHill ? up : null });
    m.actInnocent(n === 2 ? 0 : 1600);
    m.look = 'open';
  };

  m.moveWhenTurned = () => {
    if (m.onHill) Object.assign(m, places.at.cow);
  };
  return m;
}
