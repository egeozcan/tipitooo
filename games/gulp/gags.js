// What happens when a snack meets the wrong door. These are the best jokes in the game,
// and every one of them leaves something on Bernard that he keeps until the end.
// Times are the plan's, from the end of his pause; x and y are tile units.
import { STAND } from './stop.js';
import { append, line, move, show } from './shapes.js';
import { antArt } from './souvenir-art.js';
import { corkArt } from './cork-art.js';

export const SOUVENIRS = {
  'mouse+carrot': 'beard', 'mouse+cream': 'showercap', 'mouse+jelly': 'wreath',
  'frog+carrot': 'lilypad', 'frog+cream': 'pants', 'frog+blueberry': 'feather',
  'badger+carrot': 'moustache', 'badger+jelly': 'strawberry', 'badger+blueberry': 'ant', 'cat+blueberry': 'daisy',
};

const HOUSE_JAM = kit => kit.mix(kit.color.coral.shade, kit.color.berry.shade, 0.55);

// Everybody freezes, and he looks at the child.
async function stare({ kit, town, b }, ms, mood = 'oh') {
  b.mood(mood);
  b.to({ lookX: 0, lookY: 0, turn: 0 }, 70);
  town.still = true;
  await kit.wait(ms);
  town.still = false;
}

// Strands of jam from two spots on the tile to his feet.
function jamStrings({ kit, b, stop }, spots) {
  const el = append(stop.sprite.artEl, `<g>${spots.map(() => line('', HOUSE_JAM(kit), 9)).join('')}</g>`);
  const stopDrawing = kit.frame(() => {
    spots.forEach(([x, y], i) => {
      const foot = b.spot(i ? 27 : -27, 85 + b.pose.leg);
      const fx = (foot.x - stop.x()) / stop.k, fy = (foot.y - stop.town.layout.ground) / stop.k;
      el.children[i].setAttribute('d', `M${x} ${y}Q${(x + fx) / 2 + (i ? 8 : -8)} ${(y + fy) / 2} ${fx.toFixed(1)} ${fy.toFixed(1)}`);
      el.children[i].setAttribute('stroke-width', Math.max(2, 13 - Math.hypot(fx - x, fy - y) / 14));
    });
  });
  return () => {
    stopDrawing();
    el.remove();
  };
}

const splat = ({ kit, b, stop }, x) => {
  const p = stop.at(x, -6);
  kit.sfx('splash', { pitch: 0.6, vol: 0.8 });
  kit.puff(p.x, p.y, { color: HOUSE_JAM(kit), n: 12 });
  b.sounds.schlup();
};

export const GAGS = {
  // His head goes straight in at the bathroom window.
  async 'mouse+carrot'(scene) {
    const { kit, b, stop, sounds } = scene;
    const { hippo } = stop;
    await b.tall(800);
    hippo.seize();
    hippo.mood({ big: true }, 'oh');
    hippo.to({ hx: -34, lookX: -1, hrot: -6 }, 90);
    b.to({ turn: 0.8, lookX: 1 }, 90);
    kit.sfx('tap', { pitch: 0.7 });
    await stare(scene, 800);
    kit.sfx('squeak', { pitch: 0.45, vol: 1.4 });
    kit.after(110, () => kit.sfx('squeak', { pitch: 0.4, vol: 1.4 }));
    hippo.mood({ happy: true }, 'open');
    hippo.to({ py: 44, hx: 10, hrot: 8 }, 130);
    b.mood('shut');
    for (let i = 0; i < 4; i++) {
      hippo.to({ lx: -106, ly: 6 + (i % 2) * 44, rx: 40 }, 90);
      kit.sfx('splash', { pitch: 1 + i * 0.12, vol: 0.6 });
      const p = b.spot(kit.rand(-20, 30), -20);
      kit.puff(p.x, p.y, { n: 9 });
      if (i === 1) b.wear('beard');
      b.wobble('lean', 5, 160, 1);
      await kit.wait(200);
    }
    sounds.honk(0.8);
    hippo.to({ py: 0, hx: 0, hrot: 0 }, 200);
  },

  // Feet first. She takes one of them for a hook.
  async 'mouse+cream'(scene) {
    const { kit, b, stop, sounds } = scene;
    const { hippo } = stop;
    await b.floaty(196, 1100, -8);
    hippo.seize();
    hippo.mood({ happy: true }, 'open');
    sounds.sing();
    hippo.to({ hrot: -8, rx: 8, ry: -62 }, 260);
    await kit.wait(300);
    hippo.to({ lx: -30, ly: -62 }, 120);
    await hippo.to({ px: -60, py: -30, prot: -20, rx: -50, ry: -86 }, 300, 'inOut');
    show(hippo.parts.prop, false);
    show(stop.find('n-hairs'), true);
    b.wear('showercap');
    kit.sfx('pop', { pitch: 1.3 });
    b.wobble('kink', 8, 260, 2);
    await hippo.to({ rx: 40, ry: 40, lx: -60, ly: 50, hrot: 0 }, 220);
    kit.sfx('ding', { pitch: 0.7, vol: 0.4 });
    hippo.mood({ big: true }, 'oh');
    hippo.to({ lookX: -1, hrot: -5 }, 90);
    await stare(scene, 800);
    kit.after(700, () => {
      hippo.set({ px: 0, py: 0, prot: 0 });
      show(hippo.parts.prop, true);
      show(stop.find('n-hairs'), false);
    });
  },

  // Bonk, bonk, and then he fits after all, but only the front of him.
  async 'mouse+jelly'(scene) {
    const { kit, b, stop } = scene;
    const { main } = stop;
    main.seize();
    main.mood({ big: true }, 'oh');
    for (const dx of [38, 52]) {
      const hop = b.hop(90, 480, { dx });
      main.to({ y: 10, sqy: 0.7, sqx: 1.1 }, 200);
      await kit.wait(260);
      kit.sfx('drum', { pitch: 1.5, vol: 0.7 });
      stop.swell = 1;
      kit.tween(200, k => { stop.swell = 1 - k; });
      b.mood('shut');
      await hop;
      b.pose.dx = 10;
      b.mood('hopeful');
    }
    main.to({ x: -40, y: -6, sqx: 1, sqy: 1 }, 120);
    await b.hop(110, 240, { dx: 100 });
    // From here on we see what is left outside.
    show(b.sprite.el, false);
    show(b.shadow.el, false);
    show(stop.find('n-wreath'), false);
    const cork = append(stop.find('n-door'), corkArt(kit));
    const kick = kit.frame((dt, t) => {
      const w = stop.wriggle || 0;
      move(cork, 60, -52, Math.sin(t / 60) * 3 * w, 1 + Math.sin(t / 45) * 0.03 * w);
      move(cork.querySelector('.cork-l'), -24, 30, 18 + Math.sin(t / 48) * 24 * w);
      move(cork.querySelector('.cork-r'), 24, 30, -18 + Math.sin(t / 48 + 2) * 24 * w);
    });
    kit.sfx('thud', { pitch: 1.4 });
    kit.sfx('pop', { pitch: 0.5 });
    stop.swell = 1;
    stop.wriggle = 1;
    main.mood({ big: true }, 'flat');
    main.to({ lookX: 1, hrot: 6 }, 90);
    await kit.wait(800);
    // Up at the letter flap, with a toothbrush.
    show(stop.find('n-flap-lid'), false);
    main.set({ x: 0, y: -112, sqx: 0.9, sqy: 0.9 });
    show(main.host.querySelector('.n-lower'), false);
    const brush = append(main.parts.armR, line('M0 0L6 34', kit.color.lagoon.base, 7) + line('M-2 38H16', '#ffffff', 12));
    main.mood({}, 'oh');
    const follow = kit.frame(() => move(brush, main.pose.rx, main.pose.ry));
    for (let i = 0; i < 3; i++) {
      await main.to({ rx: 22, ry: 84, hrot: 8 }, 130);
      kit.sfx('squeak', { pitch: 0.8 + i * 0.2, vol: 0.5 });
      stop.wriggle = 2;
      await main.to({ ry: 48 }, 130);
    }
    follow();
    brush.remove();
    kick();
    cork.remove();
    stop.wriggle = 0;
    kit.sfx('pop', { pitch: 0.6, vol: 1.4 });
    kit.sfx('whoosh', { pitch: 1.2 });
    kit.tween(260, k => { stop.swell = 1 - k; });
    const p = stop.at(60, -50);
    kit.puff(p.x, p.y, { n: 10 });
    show(b.sprite.el, true);
    show(b.shadow.el, true);
    b.wear('wreath');
    b.set({ dx: 90, lift: 10, sqx: 1, sqy: 1 });
    b.mood('dizzy');
    b.to({ roll: -360, dx: 0 }, 400, 'linear').then(() => b.set({ roll: 0 }));
    await b.to({ lift: 120 }, 200);
    await b.to({ lift: 0 }, 200, 'in');
    show(main.host.querySelector('.n-lower'), true);
    show(stop.find('n-flap-lid'), true);
    main.set({ x: 0, y: 0, sqx: 1, sqy: 1 });
  },

  // Tall enough at last, only she never stays anywhere.
  async 'frog+carrot'(scene) {
    const { kit, b, stop } = scene;
    const { main } = stop;
    await b.tall(800);
    main.seize();
    main.mood({ happy: true }, 'open');
    kit.tween(200, k => { stop.air = 1 - k; });
    for (let i = 0; i < 2; i++) {
      b.to({ lookY: -1, nod: -7, turn: 0.5 }, 380);
      kit.sfx('slide', { pitch: 1.2, vol: 0.35 });
      await main.to({ x: -36, y: -350, sqy: 1.12 }, 480, 'out');
      if (i) b.mood('dizzy');
      b.to({ lookY: 1, nod: 9 }, 380);
      kit.sfx('slide', { pitch: 0.7, vol: 0.3 });
      await main.to({ y: 0, sqy: 0.9 }, 480, 'in');
      kit.sfx('boing', { pitch: 0.8 + i * 0.2, vol: 0.5 });
    }
    kit.sfx('squeak', { pitch: 0.6 });
    b.sounds.twang();
    b.to({ bow: 1, leg: 190 }, 420, 'back');
    main.to({ x: -101, y: -420, sqy: 1 }, 380, 'out');
    await kit.wait(400);
    b.wear('lilypad');
    await main.to({ y: -318 }, 110, 'in');
    kit.sfx('thud', { pitch: 1.6, vol: 0.5 });
    b.wobble('cap', -10, 260, 1);
    main.to({ lx: -30, ly: 30, rx: 30, ry: 30 }, 120);
    await stare(scene, 700, 'dizzy');
    b.to({ bow: 0 }, 160);
    main.to({ x: 0, y: -120 }, 200).then(() => kit.tween(300, k => { stop.air = k; }));
  },

  // The washing line gives as good as it gets.
  async 'frog+cream'(scene) {
    const { kit, b, stop } = scene;
    const washing = stop.find('n-washing');
    await b.floaty(210, 1000, 50 - STAND.frog);
    const sag = kit.frame(() => move(washing, 0, Math.max(-60, Math.min(0, 210 - b.pose.lift) * 0.4)));
    await kit.wait(330);
    kit.sfx('boing', { pitch: 1.3, vol: 1 });
    b.mood('shut');
    stop.main.mood({ big: true, white: true }, 'oh');
    await b.to({ lift: 330, sqy: 0.8, sqx: 1.15 }, 170);
    show(stop.find('n-pants'), false);
    b.wear('pants');
    b.sounds.twang();
    b.fizz?.();
    b.to({ roll: 360, dx: -30, float: 0 }, 420, 'inOut');
    await b.to({ lift: 0 }, 420, 'in');
    sag();
    move(washing, 0, 0);
    b.set({ roll: 0 });
    kit.sfx('thud');
    b.dust(9);
    b.set({ sqx: 1.5, sqy: 0.45 });
    b.to({ sqx: 1.2, sqy: 0.75 }, 300, 'elastic');
    await stare(scene, 900);
  },

  // Zip. And then nothing at all for a while.
  async 'frog+blueberry'(scene) {
    const { kit, town, b, stop } = scene;
    await b.tiny(400);
    kit.sfx('squeak', { pitch: 1.7, vol: 0.5 });
    b.to({ dx: 20 - STAND.frog }, 420, 'linear');
    await b.trot(420);
    b.set({ lift: 34 });
    b.mood('oh');
    stop.main.to({ x: 26 }, 200);
    await town.beat.landing();
    kit.sfx('boing', { pitch: 1.6, vol: 1 });
    kit.sfx('slide', { pitch: 2 });
    stop.main.mood({ big: true, white: true }, 'oh');
    b.to({ sqx: 0.7, sqy: 1.6 }, 80);
    await b.to({ lift: b.outOfSight + 400 }, 300, 'in');
    stop.main.to({ lookY: -1, hy: -6 }, 100);
    town.lookUp = true;
    await kit.wait(860);
    town.lookUp = false;
    b.set({ sqx: 1, sqy: 1, dx: 0, lift: b.outOfSight });
    b.mood('oh');
    b.wear('feather');
    await town.pigeons.carryDown(b, 900);
    stop.main.to({ x: 0 }, 200);
  },

  // Both feet stick, so the legs do the walking.
  async 'badger+carrot'(scene) {
    const { kit, b, stop, parcel } = scene;
    const { main } = stop;
    b.to({ dx: 34 }, 200);
    await b.tall(700);
    splat(scene, -100);
    const untie = jamStrings(scene, [[-128, 4], [-74, 4]]);
    await b.wobble('kink', 14, 160, 1);
    b.to({ leg: 205, turn: 0.8, lookX: 1, wingR: 40 }, 800, 'inOut');
    parcel.go(() => b.spot(66, 78), 700);
    kit.sfx('slide', { pitch: 0.4, vol: 0.5 });
    main.seize();
    main.mood({ big: true, white: true }, 'open');
    main.to({ rx: 26, ry: -72, lx: -34, ly: -74, lookY: -1 }, 700);
    await b.to({ lean: 41 }, 820, 'inOut');
    b.wobble('kink', 6, 700, 6);
    await stare(scene, 700);
    b.sounds.twang();
    main.to({ rx: 26, ry: 40, lx: -26, ly: 40, lookY: 0 }, 260);
    main.mood({ happy: true, white: true }, 'smile');
    parcel.grown = 0;
    b.to({ lean: -16, leg: 40 }, 130);
    await kit.wait(130);
    b.mood('shut');
    await b.to({ lean: 76, leg: 14 }, 190, 'in');
    splat(scene, -30);
    b.wear('moustache');
    b.set({ sqy: 0.8, sqx: 1.2 });
    await kit.wait(200);
    untie();
  },

  // One proud hop.
  async 'badger+jelly'(scene) {
    const { kit, b, stop } = scene;
    b.mood('bliss');
    await b.hop(135, 500, { dx: 78 });
    splat(scene, -60);
    b.set({ sqx: 1.6, sqy: 0.3, wingL: 95, wingR: 95 });
    stop.main.mood({ big: true, white: true }, 'oh');
    await stare(scene, 800, 'oh');
    const untie = jamStrings(scene, [[-92, 6], [-28, 6]]);
    b.mood('shut');
    for (const [i, note] of ['C4', 'D4', 'E4', 'F4', 'G4'].entries()) {
      kit.note(note, { type: 'pluck', ms: 200, vol: 0.5 });
      b.to({ sqy: 0.45 + i * 0.22, sqx: 1.45 - i * 0.13, lift: i * 16, wingL: 95 - i * 12, wingR: 95 - i * 12 }, 190, 'back');
      await kit.wait(200);
    }
    b.sounds.schlup();
    untie();
    b.wear('strawberry');
    b.to({ dx: 0, sqx: 1, sqy: 1 }, 380, 'linear');
    await b.to({ lift: 110 }, 180);
    await b.to({ lift: 0 }, 190, 'in');
  },

  // Six ants were just passing.
  async 'badger+blueberry'(scene) {
    const { kit, b, stop } = scene;
    await b.tiny(360);
    b.to({ dx: 62 }, 320, 'linear');
    await b.trot(320);
    b.sounds.schlup();
    b.set({ sqy: 0.9 });
    b.mood('oh');
    const ants = append(stop.sprite.artEl, `<g>${Array.from({ length: 6 }, () => `<g>${antArt(kit)}</g>`).join('')}</g>`);
    let x = -330;
    const march = kit.frame((dt, t) => [...ants.children].forEach((ant, i) => move(ant, x + i * 26, 12 + (i % 2) * 7 - Math.abs(Math.sin(t / 55 + i)) * 7, 0, 0.72)));
    const hup = () => kit.sfx('shaker', { vol: 0.9 });
    [0, 150, 300, 450, 600].forEach(ms => kit.after(ms, hup));
    await kit.tween(640, k => { x = -330 + k * 193; }, 'linear');
    kit.sfx('grab', { pitch: 1.5 });
    b.to({ lift: 26, sqy: 1 }, 160, 'back');
    stop.main.mood({ big: true, white: true }, 'oh');
    [0, 200, 400, 600, 800, 1000].forEach(ms => kit.after(ms, hup));
    const start = b.pose.dx, from = x;
    b.owner.dx = null;
    b.to({ lookX: 0, lookY: 0, turn: 0 }, 80);
    await kit.tween(1250, k => {
      b.pose.dx = start - k * 74;
      b.pose.lift = 26 + Math.abs(Math.sin(k * 19)) * 6;
      x = from - k * 74;
    }, 'linear');
    b.wear('ant');
    b.to({ lift: 0 }, 140, 'in');
    kit.tween(900, k => { x = from - 74 - k * 420; }, 'in').then(() => {
      march();
      ants.remove();
    });
  },

  // The parcel is the size of a pea, and so is he.
  async 'cat+blueberry'(scene) {
    const { kit, b, stop, sounds } = scene;
    const { main } = stop;
    await b.tiny(420);
    b.to({ wingL: 150, wingR: 150, lookY: -1 }, 120);
    sounds.honk(2.2, 0.35);
    await b.hop(26, 300, { pitch: 1.8 });
    main.seize();
    main.mood({ lid: 0.2 }, 'flat');
    const shrug = (async () => {
      await main.to({ lookX: -1, hrot: -7 }, 160);
      await kit.wait(130);
      await main.to({ lookX: 1, hrot: 7 }, 200);
      await kit.wait(120);
      main.mood({ asleep: true }, 'flat');
      await main.to({ lx: -52, ly: 46, rx: 52, ry: 46, hy: 5, lookX: 0, hrot: 0 }, 160);
    })();
    await stare(scene, 900);
    await shrug;
    // One careless elbow.
    main.to({ rx: 74, ry: 58 }, 110, 'back');
    kit.sfx('tap', { pitch: 0.8 });
    main.mood({ lid: 0.3 }, 'oh');
    const daisy = stop.find('n-daisy');
    const target = () => ({ x: STAND.cat + b.pose.dx - 112, y: 314 - 78 });
    kit.sfx('slide', { pitch: 0.7, vol: 0.3 });
    await kit.tween(520, k => {
      const to = target();
      move(daisy, to.x * k + Math.sin(k * 9) * 26 * (1 - k), -56 + (to.y + 56) * k, k * 340, 1 + k * 1.6);
    }, 'inOut');
    b.pose.sock = 1;
    kit.sfx('pop', { pitch: 0.7 });
    [0, 150, 300, 450].forEach(ms => kit.after(ms, () => kit.sfx('squeak', { pitch: 1.5, vol: 0.4 })));
    // Now it is a daisy with feet.
    const wander = kit.frame((dt, t) => {
      const to = target();
      move(daisy, to.x, to.y + Math.sin(t / 40) * 2, Math.sin(t / 60) * 9, 2.6);
    });
    b.to({ dx: 34 }, 300, 'inOut');
    await b.trot(300);
    b.to({ dx: -6 }, 300, 'inOut');
    await b.trot(300);
    wander();
    show(daisy, false);
    b.wear('daisy');
  },
};
