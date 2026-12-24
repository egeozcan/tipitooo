// What the neighbours do: when poked, when the post arrives, and when they try to explain themselves.
import { lerp } from './motion.js';

// --- poked: the sound always comes, the act only when the last one is over ---
export const POKES = {
  cat: {
    sound: ({ kit }) => kit.sfx('boing', { pitch: 1.4, vol: 0.7 }),
    act: (n, { kit }) => n.act(async still => {
      n.to({ lookX: -1, hrot: -9, hx: -5 }, 160);
      await Promise.all([
        n.to({ py: -78, prot: 200 }, 210, 'out').then(() => still() && n.to({ py: 0, prot: 360 }, 330, 'bounce')),
        kit.wait(560),
      ]);
      n.set({ prot: 0, py: 0 });
    }),
  },
  mouse: {
    sound: ({ kit }) => kit.sfx('squeak', { pitch: 1.2 }),
    act: (n, { kit }) => n.act(async still => {
      n.mood({ big: true }, 'oh');
      await n.to({ py: 36, prot: 8 }, 130, 'in');
      await kit.wait(130);
      n.to({ lx: -30, ly: 10, rx: 30, ry: 10 }, 100);
      await kit.wait(110);
      await n.to({ py: 0, prot: 0, lx: -40, ly: -22, rx: 40, ry: -22 }, 140, 'back');
      if (still()) n.set({ py: 0, prot: 0 });
    }),
  },
  frog: {
    sound: ({ kit }) => kit.sfx('squeak', { pitch: 0.7 }),
    act: (n, { kit }) => n.act(async () => {
      n.mood({ happy: true }, 'open');
      n.to({ lx: -76, ly: -40, rx: 76, ry: -40 }, 120);
      await kit.tween(560, k => { n.pose.spin = 360 * k; }, 'inOut');
      n.pose.spin = 0;
    }),
  },
  badger: {
    sound: ({ kit }) => kit.sfx('munch', { vol: 0.8 }),
    act: (n, { kit }) => n.act(async () => {
      n.mood({ happy: true }, 'open');
      await n.to({ rx: 8, ry: 30, hrot: 7 }, 130);
      await n.to({ rx: 16, ry: 22, hrot: 3 }, 110);
      n.mood({ big: true, white: true }, 'smile');
      await n.to({ rx: 54, ry: 78, hrot: -5, sqx: 1.04 }, 180, 'back');
      await kit.wait(180);
      n.to({ sqx: 1 }, 100);
    }),
  },
  hippo: {
    sound: ({ sounds }) => sounds.sing(),
    act: (n, { kit, head }) => n.act(async () => {
      n.mood({ happy: true }, 'open');
      const p = head();
      [0, 200, 400].forEach(ms => kit.after(ms, () => kit.puff(p.x + kit.rand(-60, 60), p.y - 40, { n: 3 })));
      for (const side of [-1, 1, -1]) await n.to({ hrot: side * 8, hy: -4, lx: -60 + side * 12, rx: 58 + side * 12 }, 190, 'inOut');
    }),
  },
};

// --- the post is here ---
export const TAKES = {
  // Looks at it. Looks at the child. Very slowly pushes it to the edge.
  cat: (n, stop, { kit }) => n.act(async () => {
    const { gift } = stop;
    n.mood({ lid: 0.3 }, 'flat');
    await n.to({ lookX: -1, hrot: -8 }, 160);
    await kit.wait(140);
    n.mood();
    n.to({ lookX: 0, hrot: 2, hx: -4 }, 120);
    n.to({ lx: gift.pose.x - 48 + 36, ly: 62 }, 120);
    await kit.wait(120);
    const from = gift.pose.x, paw = n.pose.lx;
    kit.sfx('slide', { pitch: 0.35, vol: 0.35 });
    await kit.tween(480, k => {
      gift.pose.x = lerp(from, from - 40, k);
      gift.pose.rot = -9 * k;
      n.pose.lx = lerp(paw, paw - 40, k);
    }, 'linear');
    n.mood({}, 'open');
    kit.sfx('pop', { vol: 0.5 });
    gift.to({ x: from + 6, rot: 0 }, 220, 'back');
    await n.to({ lx: paw + 6, hrot: 0 }, 220, 'back');
    await kit.wait(80);
  }),

  // It will not go through the door, but she has a good hold of it.
  mouse: (n, stop, { kit }) => n.act(async () => {
    const { gift } = stop;
    n.mood({ happy: true }, 'open');
    n.to({ lx: -22, ly: -52, rx: 22, ry: -52, x: -44 }, 200);
    await gift.to({ x: 16, y: -100, s: 0.56 }, 200, 'back');
    kit.sfx('squeak', { pitch: 1.4, vol: 0.6 });
    n.to({ x: 0, sqx: 0.9, sqy: 0.9 }, 170, 'in');
    await gift.to({ x: 60, y: -96, s: 0.52 }, 170, 'in');
    kit.sfx('drum', { pitch: 1.6, vol: 0.6 });
    stop.swell = 1;
    kit.tween(260, k => { stop.swell = 1 - k; });
    n.mood({ asleep: true }, 'oh');
    n.to({ y: 22, sqx: 0.7, sqy: 0.4 }, 130);
    await gift.to({ y: -30, rot: 8 }, 200, 'bounce');
    n.mood({ happy: true }, 'smile');
    n.to({ y: -4, sqx: 0.86, sqy: 0.86, x: 6 }, 140, 'back');
    for (let i = 0; i < 2; i++) {
      await n.to({ rx: 6, ry: -34, lx: -20, ly: 50 }, 75);
      gift.to({ rot: 8 - 5 * (i + 1) }, 60);
      kit.sfx('tap', { pitch: 1.4, vol: 0.5 });
      await n.to({ rx: 12, ry: -50 }, 75);
    }
    n.neutral.y = -8;
  }).then(() => n.to({ x: 12, y: -10 }, 200)),

  // From now on it bounces too.
  frog: (n, stop, { kit }) => n.act(async () => {
    const { gift } = stop;
    n.mood({ happy: true }, 'open');
    n.to({ lx: -36, ly: -74, rx: 36, ry: -74 }, 160);
    gift.to({ x: 50, y: -172, s: 0.56 }, 200, 'back');
    stop.riding = true;
    for (let i = 0; i < 3; i++) {
      await n.to({ hrot: i % 2 ? 5 : -5 }, 300, 'inOut');
    }
    await kit.wait(80);
  }),

  // Everything is better with jam.
  badger: (n, stop, { kit }) => n.act(async () => {
    const { gift } = stop;
    n.mood({ big: true, white: true }, 'open');
    n.to({ lx: 26, ly: 58, rx: 62, ry: 66 }, 140);
    await gift.to({ x: 104, y: -22, s: 0.56 }, 180);
    kit.sfx('bubble', { pitch: 0.6 });
    n.to({ rx: 66, ry: 88, hrot: 8 }, 150);
    await gift.to({ y: 8, rot: 14 }, 150);
    n.mood({ happy: true, white: true }, 'open');
    n.to({ rx: 24, ry: 42, lx: -14, ly: 44, hrot: -3 }, 170);
    await gift.to({ x: 66, y: -48, rot: -8 }, 170, 'back');
    for (let i = 0; i < 2; i++) {
      kit.sfx('munch', { pitch: 1 + i * 0.1, vol: 0.7 });
      await n.to({ hy: 5, hrot: 4 }, 75);
      await n.to({ hy: 0, hrot: -4 }, 75);
    }
  }).then(() => stop.gift.to({ x: 66, y: -34, rot: 0 }, 160)),
};

// --- after a miss: showing what the trouble is ---
export const MIMES = {
  cat: (n, stop, { kit }) => n.act(async () => {
    n.mood({ lid: 0.2 }, 'oh');
    for (let i = 0; i < 3; i++) {
      kit.sfx('tap', { pitch: 0.8, vol: 0.4 });
      await n.to({ rx: 70, ry: 132, lookY: 1, hrot: 9, hy: 7 }, 220, 'back');
      await n.to({ ry: 104 }, 170);
    }
  }),
  mouse: (n, stop, { kit }) => n.act(async () => {
    n.mood({ big: true }, 'oh');
    for (let i = 0; i < 3; i++) {
      await n.to({ ry: -92, rx: 34, lookY: -1, y: -6 }, 150);
      kit.sfx('tap', { pitch: 1.5, vol: 0.5 });
      await n.to({ ry: -74 }, 90);
    }
    kit.sfx('squeak', { pitch: 0.9, vol: 0.5 });
    await n.to({ sqy: 0.55, sqx: 1.15, y: 16, ry: 30 }, 200);
    await kit.wait(260);
    await n.to({ sqy: 1, sqx: 1, y: 0 }, 220, 'back');
  }),
  frog: (n, stop, { kit }) => n.act(async () => {
    n.mood({ white: true }, 'open');
    for (let i = 0; i < 4; i++) {
      await n.to({ rx: 44, ry: 88, lx: -44, ly: 88, lookY: 1 }, 220, 'back');
      kit.sfx('boing', { pitch: 1.1, vol: 0.25 });
      await n.to({ rx: 56, ry: 62, lx: -56, ly: 62 }, 220);
    }
  }),
  badger: (n, stop, { kit, sounds }) => n.act(async () => {
    const string = stop.find('n-string');
    n.mood({ big: true, white: true }, 'oh');
    await n.to({ rx: 92, ry: 104, hrot: 10 }, 220);
    for (let i = 0; i < 2; i++) {
      const draw = kit.frame(() => string.setAttribute('d', `M${60 + n.pose.rx} ${-92 + n.pose.ry + 8}Q${66 + n.pose.rx} ${-40 + n.pose.ry * 0.4} ${150} 8`));
      await n.to({ ry: 18, rx: 104 }, 460);
      draw();
      string.setAttribute('d', '');
      sounds.schlup();
      n.to({ ry: 4 }, 80);
      await kit.wait(160);
      await n.to({ ry: 104, rx: 92 }, 200);
    }
  }),
};
