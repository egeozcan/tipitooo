// Evening. The house is tall, dark and empty, and nothing on the cart helps.
// Somebody with no house, for a house with nobody.
import { LINES } from './lines.js';
import { createDogArrival } from './arrival-dog.js';
import { createDollsHouse } from './dollshouse.js';
import { createSlugArrival } from './arrival-slug.js';
import { roomArt } from './art-rooms.js';

const FLOORS = 4;
export const DARK = 0.8;

export function createFinale(g) {
  const { kit, view, house, rig, hands, cart, talk, help, feelings, world, neighbours, lodger, sounds } = g;
  const { sfx, wait } = kit;
  const isDog = lodger.kind === 'dog';
  const finale = {};
  const arrival = (isDog ? createDogArrival : createSlugArrival)(g);
  const home = createDollsHouse(g, { isDog });
  let toysTried = 0;
  let arrived = () => {};

  // --- lonely ---
  finale.lonely = async () => {
    Object.assign(g, { phase: 'lonely', feeling: null, faceIsUp: true, open: false });
    help.prepare({ clue: lookAtLodger });
    cart.set(['duck', cart.things.find(t => t.kind !== 'duck').kind]);
    house.furnish(roomArt(kit, g.friends), isDog);
    world.sky('evening', 1100);
    for (let i = 1; i <= FLOORS + 1; i++) house.glass(i, { shine: 0, dark: DARK }, 1100);
    feelings.feel('lonely');
    rig.look(sadLook);
    neighbours.goHome();
    const moved = new Promise(resolve => { arrived = resolve; });
    await wait(900);
    if (g.phase === 'lonely') {
      g.open = true;
      g.rounds.serve();
      askWho();
    }
    await moved;
  };
  async function askWho() {
    const stillLonely = () => g.phase === 'lonely' && !toysTried;
    await talk.task(LINES.lonely, () => g.phase === 'lonely');
    if (stillLonely()) help.start();
  }
  // Down along its own dark floors, one by one, and then to the bench.
  function sadLook() {
    const t = g.now % 6200;
    if (t < 3200) return [0.1, -1 + Math.floor(t / 800) * 0.34];
    return g.drop.lookAt(lodger.sprite)();
  }
  function lookAtLodger() {
    help.clueOut = true;
    lodger.standUp();
    g.longsFor = lodger.sprite;
    rig.look(g.drop.lookAt(lodger.sprite));
    kit.thaw();
  }

  // A toy is nice. It gets a hug and a small smile, and then the smile just fades.
  g.hugToy = async toy => {
    await hands.take(toy, 220);
    hands.go(() => ({ x: 0, y: -124 }), 220);
    rig.face('smile', { ms: 220 });
    rig.look(() => [0, 0.5]);
    if (toy.kind === 'lantern') await shineIntoAttic(toy);
    else await wait(860);
    if (g.phase !== 'lonely') return; // somebody has moved in while it was hugging
    toysTried++;
    feelings.feel('lonely');
    sounds.sigh();
    if (toysTried === 1) talk.comment(LINES.notSomebody);
    if (toysTried >= 2) {
      if (toysTried === 2) talk.comment(LINES.noHouse[lodger.kind]);
      neighbours.lampOn();
      cart.things.forEach(cart.nap);
    }
    lookAtLodger();
    await g.rounds.handBack(toy);
  };
  // Held up, it lights the attic room. And the room is empty.
  async function shineIntoAttic(lantern) {
    lantern.spin.innerHTML = cart.art.lantern(true);
    await hands.go(() => ({ x: -96, y: house.attic + 26 }), 420);
    house.glass(FLOORS + 1, { dark: 0.1 }, 200);
    rig.look(() => [0, -1]);
    await wait(620);
    house.glass(FLOORS + 1, { dark: DARK }, 400);
  }

  // The closer she comes, the more dark windows begin to glimmer. This time there is room.
  let glimmering = 0;
  function glimmer() {
    if (g.phase !== 'lonely') return;
    let near = 0;
    if (lodger.sprite.dragging) {
      const [a, b] = [lodger.home(), view.P(0, -165)];
      const left = Math.hypot(lodger.sprite.x - b.x, lodger.sprite.y - b.y) / Math.hypot(a.x - b.x, a.y - b.y);
      near = Math.max(0, Math.min(FLOORS + 1, Math.ceil((1.05 - left) * (FLOORS + 1.6))));
    }
    if (near === glimmering) return;
    const up = near > glimmering;
    for (let i = 1; i <= FLOORS + 1; i++) if ((i <= near) !== (i <= glimmering)) house.glass(i, { dark: i <= near ? 0.45 : DARK }, 220);
    if (up) kit.note(['C4', 'E4', 'G4', 'C5', 'E5'][near - 1], { type: 'marimba', vol: 0.35 });
    rig.soften(Math.min(0.6, near * 0.14), 'curious');
    glimmering = near;
  }

  // --- the door opens for the first time ---
  g.moveIn = () => {
    Object.assign(g, { phase: 'door', open: false, longsFor: null });
    help.stop();
    talk.taskDone();
    lodger.stop();
    arrived();
  };
  finale.movingIn = async () => {
    glimmering = 0;
    for (let i = 1; i <= FLOORS + 1; i++) house.glass(i, { dark: DARK }, 500);
    view.closeUp = true;
    g.rounds.clearTongue();
    cart.hide();
    rig.look(g.drop.lookAt(lodger.sprite));
    rig.face('astonished', { ms: 160 });
    world.bend = 0.6;
    view.move(view.shots.door, 600);
    // She lands beside the door and wipes her foot on the tip of the tongue. It tickles.
    lodger.sprite.breathe(0.015, 1500);
    g.follow.to(lodger.sprite, () => { const p = view.P(105, 0); return { x: p.x, y: p.y - 95 * 1.25, scale: 1.25 }; }, 520, { easing: 'inOut', height: 70 });
    await wait(560);
    sfx('bubble', { pitch: 0.9 });
    kit.after(120, () => sfx('giggle', { pitch: 1.3, vol: 0.6 }));
    rig.slurp(520);
    lodger.sprite.wiggle();
    // The mouth straightens into a proper door.
    rig.face('door', { ms: 320 });
    await wait(360);
    lodger.sprite.nod();
    kit.note('E5', { vol: 0.6 });
    kit.note('C5', { vol: 0.6, delay: 180 });
    await wait(320);
    await openDoor();
    await arrival.comeIn();
    talk.task(LINES.door[lodger.kind], () => g.phase === 'door' && arrival.waiting());
    await arrival.tapped();
    talk.taskDone();
    await arrival.everybodyIn(() => home.rideUp());
  };
  async function openDoor() {
    const knob = house.one('.knob');
    sfx('click', { pitch: 0.8 });
    knob.setAttribute('r', 8.5);
    house.one('.hall').removeAttribute('display');
    house.one('.throat').setAttribute('display', 'none');
    house.one('.tongueIn').setAttribute('display', 'none');
    sounds.creak();
    const glow = house.add('.behindFace', '<circle r="230" cy="-60" fill="url(#baby-house-warm)" opacity="0"/>');
    await kit.tween(420, k => { rig.swing = k; glow.setAttribute('opacity', (k * 0.8).toFixed(2)); }, 'inOut');
  }

  finale.dollsHouse = home.play;
  finale.lastJoke = home.lastJoke;
  finale.nextMove = () => arrival.nextMove() || home.nextMove();
  finale.frame = (dt, t) => {
    glimmer();
    arrival.frame(dt, t);
    home.frame(dt, t);
  };
  g.knock = () => {
    sfx('giggle', { pitch: 1.1, vol: 0.5 });
    rig.squint();
  };
  // A finger that lands a little beside the one thing to tap means that thing. Returns true if it did.
  g.tapsGuest = pt => {
    if (g.phase !== 'door' || !arrival.waiting() || !arrival.near(pt)) return false;
    arrival.touch();
    return true;
  };
  return finale;
}
