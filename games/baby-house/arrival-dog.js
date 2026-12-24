// The long dog walks in, and in, and in: half of him was packed in the suitcase.
// Then his bottom is stuck in the door, until somebody gives it a push.
import { createDoorstep } from './doorstep.js';
import { LINES } from './lines.js';
import { fill, line } from './shapes.js';

const BACK_SCALE = 1.25;
const THROUGH = 'M112 -30C116 -104 74 -112 46 -78C26 -54 2 -70 2 -180'; // from the suitcase, in at the door, up the stairs
const STRIPE = 13;

export function createDogArrival(g) {
  const { kit, view, house, rig, friends, talk, sounds } = g;
  const { sfx, wait } = kit;
  const { ocean, sun } = kit.color;
  const step = createDoorstep(g);
  const zoom = () => view.now.S / view.layout().door.S;
  let back = null;
  // His bottom belongs to the door, and is put there afresh every frame, so a turn of the screen takes it along.
  const plug = { in: false, up: 0, size: 1 };
  const backAt = () => {
    const p = view.P(0, 0);
    return { x: p.x, y: p.y - 88 * BACK_SCALE * zoom() - plug.up, scale: BACK_SCALE * zoom() * plug.size };
  };
  let tail = null;
  const arrival = {
    waiting: () => step.waiting,
    tapped: step.tapped,
    near: pt => kit.near(pt, back, 140),
    touch: push,
    nextMove: () => (step.waiting ? { tap: back } : null),
  };

  arrival.comeIn = async () => {
    await step.squeezeIn();
    await walkIn();
    await getStuck();
    step.waitForTap(struggle);
  };

  // His striped jumper runs out of the suitcase and into the door. Inside it is clipped by the doorway;
  // outside it passes in front of the door frame.
  async function walkIn() {
    step.openSuitcase();
    const strip = line(THROUGH, ocean.shade, 58) + line(THROUGH, ocean.base, 52) + line(THROUGH, sun.base, 52, `class="stripes" stroke-linecap="butt" stroke-dasharray="${STRIPE} ${STRIPE}"`) + line(THROUGH, '#ffffff', 8, 'opacity=".25" transform="translate(-2 -16)"');
    const inside = house.add('.hall', `<g>${strip}</g>`);
    const outside = house.add('.marks', `<g><clipPath id="baby-house-outside">${fill('M44 -400H300V60H44Z', '#000')}</clipPath><g clip-path="url(#baby-house-outside)">${strip}</g></g>`);
    const stripes = [inside, outside].map(el => el.querySelector('.stripes'));
    rig.look(() => [0.5, 0.8]);
    const paws = kit.every(150, () => { sfx('tap', { pitch: kit.rand(0.9, 1.3), vol: 0.45 }); step.suitcase.wiggle(); });
    kit.after(600, () => { rig.face('door', { ms: 100 }); rig.to({ pupil: 1.2, lift: 14 }, 160); rig.look(() => [0, 0.2]); });
    await kit.tween(1300, k => {
      const bob = Math.sin(k * 28) * 2.5;
      for (const el of stripes) el.setAttribute('stroke-dashoffset', (-k * STRIPE * 16).toFixed(1));
      for (const el of [inside, outside]) el.setAttribute('transform', `translate(0 ${bob.toFixed(1)})`);
    }, 'linear');
    paws();
    outside.remove();
    kit.after(200, () => inside.remove());
  }
  // The last of him hops out of the suitcase, and does not fit.
  async function getStuck() {
    const suitcase = () => ({ x: step.suitcase.x, y: step.suitcase.y - 40 });
    back = g.stage.add(friends.dogBottom(), { ...suitcase(), scale: 0.5, layer: 'front' });
    kit.tap(back, () => {
      g.touched();
      push();
    }, { hit: 88 });
    sfx('boing');
    await kit.tween(380, k => {
      const [from, to] = [suitcase(), backAt()];
      back.set({ x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k - Math.sin(Math.PI * k) * 130, scale: 0.5 + (to.scale - 0.5) * k });
    }, 'linear');
    plug.in = true;
    sfx('thud', { pitch: 0.7 });
    rig.squash();
    back.squash();
    rig.to({ w: 48 }, 90).then(() => rig.to({ w: 42 }, 200));
  }
  function push() {
    sfx('squeak', { pitch: 0.7 });
    back.squash();
    step.tap();
  }
  function struggle() {
    sfx('hum', { pitch: 1.5, vol: 0.6 });
    back.shake();
    rig.squash();
    rig.glance(() => [0, 0.9], 700);
  }

  arrival.everybodyIn = async ride => {
    // Squash, and in he goes like a cork.
    await kit.tween(170, k => { plug.size = 1 + 0.12 * k; }, 'out');
    sfx('pop', { pitch: 0.6 });
    sounds.voice([[260, 40], [420, 120]], 700, 1200, 0.2);
    kit.ring(back.x, back.y);
    rig.to({ w: 56, t: 64 }, 70);
    await kit.tween(190, k => { plug.up = 26 * k; plug.size = 1.12 - 0.62 * k; }, 'in');
    back.remove();
    // His tail still wags in the hall.
    tail = house.add('.hall', `<g>${friends.dogTail()}</g>`);
    rig.to({ w: 40, t: 56 }, 260);
    talk.comment(LINES.flood.dog);
    rig.look(() => [0, -1]);
    kit.after(350, ride);
    await wait(500);
    rig.face('happy', { ms: 420 });
    step.clearAway();
  };

  const wag = (el, t, speed) => el?.setAttribute('transform', `translate(8 -34) rotate(${(Math.sin(t / speed) * 24).toFixed(1)})`);
  arrival.frame = (dt, t) => {
    step.frame(dt, t);
    if (back && !back.removed) {
      if (plug.in) back.set(backAt());
      back.find('.tail').setAttribute('transform', `translate(6 -30) rotate(${(Math.sin(t / 90) * 26).toFixed(1)})`);
    }
    wag(tail, t, 110);
  };
  return arrival;
}
