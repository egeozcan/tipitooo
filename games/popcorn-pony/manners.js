// How Dumpling behaves between the pops: hungry, curious, polite, ticklish, and always the star.
import { wave } from './motion.js';

const SHOW_OFF = ['curtsy', 'rear', 'wide'];

export function createManners(kit, { pony, audience, sounds }) {
  let calm = false; // true while he has nothing to do but wait for corn
  let watched = null;
  let playing = 0; // a small act is running until this time
  let nextLick = 0, nextShow = 0;
  let time = 0;

  kit.frame((dt, t) => {
    time = t;
    if (!calm || t < playing) return;
    if (watched) return gape(t);
    if (t > nextLick) lick(t);
    if (t > nextShow) showOff(t);
  });

  // The bigger the cob, the bigger his eyes.
  function gape(t) {
    const n = watched.n;
    pony.open(0.1 + 0.17 * n + 0.03 * wave(t, 300), n * 0.2);
  }

  function lick(t) {
    nextLick = t + 2500;
    pony.open(0.55);
    kit.after(260, () => { if (calm && !watched) pony.open(0); });
    kit.after(420, () => { if (calm && !watched) pony.open(0.3); });
    kit.after(600, () => { if (calm && !watched) pony.open(0); });
  }

  function showOff(t) {
    nextShow = t + 6000;
    act(kit.pick(SHOW_OFF), 1100, 'normal');
    pony.squash(0.86);
    pony.lookAt(() => audience.cow.sprite);
    kit.sfx('whoosh', { pitch: 1.4, vol: 0.2 });
  }

  function act(pose, ms, mood = 'happy') {
    playing = time + ms;
    pony.pose(pose, mood);
    kit.after(ms, () => { if (calm && time >= playing - 20) rest(); });
  }

  function rest() {
    pony.pose('stand', 'normal');
    pony.open(0);
    pony.lookAt(lookAtCobs);
  }

  const lookAtCobs = () => {
    if (watched) return watched.sprite;
    return { x: pony.at.x + 260 * pony.at.s + 60 * Math.sin(time / 900), y: pony.at.y + 130 };
  };

  return {
    // He is ready to eat, or he is not.
    calm(on) {
      calm = on;
      if (!on) return;
      nextLick = time + 700;
      nextShow = time + 6000;
      playing = 0;
      rest();
    },
    watch(cob) {
      watched = cob;
      if (!calm) return;
      if (cob) {
        playing = 0;
        pony.pose('stand', 'normal');
        pony.lookAt(lookAtCobs);
        pony.flick();
      } else pony.open(0, 0);
    },
    // Mouth full: "mm-mm!"
    refuse() {
      if (!pony.lumpCount() && calm) return;
      kit.sfx('munch', { pitch: 1.4, vol: 0.7 });
      kit.after(300, () => kit.sfx('munch', { pitch: 1.4, vol: 0.7 }));
      pony.wag();
    },
    sniff(point) {
      if (!calm) return;
      playing = time + 500;
      pony.lookAt({ x: point.x, y: point.y });
      pony.snatch({ x: (point.x + pony.at.x) / 2, y: point.y - 60 });
      kit.sfx('rustle', { pitch: 0.7, vol: 0.4 });
      kit.after(520, () => { if (calm) pony.lookAt(lookAtCobs); });
    },
    tickle() {
      kit.sfx('giggle', { pitch: kit.rand(0.75, 0.95) });
      pony.squash(kit.pick([0.74, 1.25]));
      pony.flick();
      pony.twitchTail();
      pony.open(0.7);
      act(kit.pick(['bottom', 'wide', 'rear']), 800);
    },
  };
}
