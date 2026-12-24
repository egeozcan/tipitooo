// How each snack gets the parcel to a door it fits. x and y are tile units.
import { STAND } from './stop.js';

const toCat = scene => scene.parcel.handOver(scene.stop, -16, -340, 200);
const catReaches = ({ stop }) => stop.main.to({ lx: -52, ly: 34, hx: -8, lookX: -1 }, 140);

export const DELIVERIES = {
  async 'cat+carrot'(scene) {
    const { kit, b, stop } = scene;
    await b.tall(800);
    b.to({ turn: 0.9, lookX: 1 }, 120);
    stop.main.to({ lookX: -1, hx: -10, hrot: -4 }, 120);
    await kit.wait(130);
    b.mood('bliss');
    stop.main.mood({ asleep: true });
    await kit.wait(120);
    b.mood('hopeful');
    stop.main.mood();
    catReaches(scene);
    await toCat(scene);
  },

  async 'cat+cream'(scene) {
    const { b, parcel } = scene;
    b.floaty(190, 1100);
    await scene.kit.wait(620);
    // Upside down, his feet are the better hands.
    await parcel.go(() => ({ ...b.spot(-26, 132), rot: 0 }), 380, 0);
    await scene.kit.wait(100);
    catReaches(scene);
    await toCat(scene);
  },

  async 'cat+jelly'(scene) {
    const { kit, b, sounds } = scene;
    sounds.motif('jelly', 0.7);
    b.mood('oh');
    for (const pitch of [1, 1.25]) {
      kit.after(230, () => b.honk(0.25));
      await b.hop(330, 500, { pitch });
    }
    const last = b.hop(245, 500, { pitch: 1.5 });
    catReaches(scene);
    await kit.wait(230);
    b.mood('bliss');
    await toCat(scene);
    await last;
  },

  async 'mouse+blueberry'(scene) {
    const { kit, b, stop, parcel } = scene;
    await b.tiny(400);
    b.to({ dx: 4 - STAND.mouse }, 400, 'linear');
    [0, 130, 260].forEach(ms => kit.after(ms, () => kit.sfx('squeak', { pitch: 1.6, vol: 0.35 })));
    await b.trot(400);
    b.to({ turn: 0.8, lean: 26 }, 130);
    await stop.main.to({ hrot: -24, x: -5, hx: -10 }, 130);
    kit.sfx('tap', { pitch: 1.2 });
    b.mood('shut');
    stop.main.mood({ happy: true }, 'open');
    kit.sfx('giggle', { pitch: 1.5, vol: 0.4 });
    b.to({ lean: -4 }, 110, 'back');
    stop.main.to({ hrot: 4, x: 0, hx: 0 }, 110, 'back');
    await parcel.handOver(stop, 40, -76, 170, 0.56);
  },

  async 'frog+jelly'(scene) {
    const { kit, b, stop, sounds, parcel } = scene;
    sounds.motif('jelly', 0.7);
    b.to({ turn: 0.7, lookX: 1 }, 120);
    stop.main.to({ lookX: -1 }, 120);
    await b.hop(165, 1000, { pitch: 0.9, dx: 8 });
    b.hop(165, 1000, { pitch: 1.1 });
    stop.main.mood({ happy: true }, 'open');
    await kit.wait(330);
    stop.main.to({ lx: -92, ly: -10 }, 120);
    b.to({ wingR: 105 }, 120);
    await kit.wait(120);
    kit.sfx('tap', { pitch: 0.7, vol: 1 });
    const hand = stop.at(-30, -260);
    kit.sparkle(hand.x, hand.y, { n: 8 });
    await parcel.handOver(stop, 50, -165, 90, 0.56);
  },

  async 'badger+cream'(scene) {
    const { b, stop, parcel } = scene;
    b.floaty(158, 1100, 60 - STAND.badger);
    stop.main.to({ lookY: -1, hy: -4 }, 200);
    await scene.kit.wait(1080);
    b.mood('bliss');
    stop.main.to({ lx: -30, ly: 0, rx: 30, ry: 0 }, 200);
    await parcel.handOver(stop, 60, -58, 260);
  },
};
