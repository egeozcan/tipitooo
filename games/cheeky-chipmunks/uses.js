// What Mr. Crumpet does with things, and what they do to him when they are the wrong thing.
// Eight uses times eight kinds of mischief: every mix-up is its own joke.
import { cream, feather, snail, steam, stream, teaDrop } from './art-things.js';
import { release } from './motion.js';

// Lets a small drawing loose in front of everything.
const loose = (kit, markup, at) => {
  const s = kit.stage.add(markup, { ...at, layer: 'front' });
  s.el.setAttribute('pointer-events', 'none');
  return s;
};

function crumbs(kit, thing) {
  const p = thing.sprite.center();
  for (let i = 0; i < 6; i++) {
    const { sand, berry } = kit.color;
    const c = loose(kit, `<circle r="${5 + (i % 3) * 2}" fill="${i % 3 ? sand.light : berry.light}"/>`, { x: p.x - 44, y: p.y - 6 });
    c.to({ x: p.x - 90 + i * 20 }, 460, 'out');
    c.to({ y: p.y + 70 + (i % 2) * 24, opacity: 0.2 }, 460, k => k * k * 1.7 - k * 0.7).then(() => c.remove());
  }
}

const curl = (kit, p) => loose(kit, steam(kit), { x: p.x, y: p.y - 60, scale: 0.7 }).to({ y: p.y - 170, scale: 1.3, opacity: 0 }, 900);

// slot: where the thing sits on the head (or leg). pose: how the head is held meanwhile.
// A full act takes about 1300 ms and ends in a happy figure of eight; a quick one, before a joke, 500.
export const USES = {
  cup: {
    slot: { x: 112, y: 40, rot: -35 }, pose: { rot: -18 },
    async act({ c, kit, sounds, thing, alive, quick }) {
      sounds.sip();
      c.look('sip', 'happy');
      c.pose({ x: -8, y: -8, rot: -30 }, 260, 'out');
      thing.sprite.to({ rot: -58 }, 260);
      await kit.wait(quick ? 380 : 480);
      if (!alive()) return;
      thing.sprite.to({ rot: -35 }, 120);
      if (quick) return void await kit.wait(120);
      sounds.aaah();
      curl(kit, thing.sprite.center());
      c.look('laugh', 'happy');
      await c.pose({ rot: -10 }, 320);
      await c.happyEight(alive, { rot: -10 });
    },
    async mime({ c, kit, sounds, alive }) {
      c.look('sip');
      sounds.sip();
      c.pose({ x: -8, y: -8, rot: -32 }, 300, 'inOut');
      await kit.wait(520);
      if (!alive()) return;
      c.look('oh');
      await c.pose({ rot: -8 }, 300, 'inOut');
    },
  },

  trumpet: {
    slot: { x: 134, y: 26, rot: -4 }, pose: { rot: -12 },
    async act({ c, kit, sounds, thing, alive, quick }) {
      c.look('sip', 'wide');
      c.head.squash();
      await kit.wait(140);
      if (thing.id === 'trumpet') { thing.noise(); c.game.loud(); } else sounds.sip();
      c.look('sip', 'asleep');
      thing.sprite.pop();
      c.pose({ x: 6, y: -10, rot: -24 }, 180);
      const p = thing.sprite.center();
      if (thing.id === 'trumpet') kit.sparkle(p.x + 60, p.y - 20, { n: 8 });
      await kit.wait(quick ? 360 : 650);
      if (!alive() || quick) return;
      await c.happyEight(alive, { rot: -12 });
    },
    async mime({ c, kit, alive }) {
      c.look('oh', 'wide');
      c.head.squash();
      await kit.wait(200);
      if (!alive()) return;
      kit.sfx('whoosh', { pitch: 1.7, vol: 0.4 });
      c.look('sip', 'asleep');
      const p = c.head.center();
      kit.puff(p.x + 100, p.y + 26, { n: 4 });
      await c.pose({ x: 14, rot: -20 }, 260);
      await kit.wait(260);
    },
  },

  cake: {
    slot: { x: 118, y: 30 }, pose: {},
    async act({ c, kit, thing, alive, quick }) {
      for (let i = 0; i < (quick ? 1 : 2); i++) {
        c.look('laugh', 'open');
        await c.pose({ x: -16, rot: -6 }, 160, 'out');
        if (!alive()) return;
        c.head.to({ x: c.head.x + 40, rot: 6 }, 90, 'in');
        await kit.wait(100);
        if (!alive()) return;
        kit.sfx('munch', { pitch: 1.1 - i * 0.15 });
        c.look('smile', 'happy');
        if (thing.id === 'cake' && !quick) thing.bite();
        thing.sprite.squash();
        crumbs(kit, thing);
        await kit.wait(quick ? 240 : 130);
        if (!alive()) return;
      }
      if (!quick) await c.happyEight(alive);
    },
    async mime({ c, kit, alive }) {
      for (let i = 0; i < 2; i++) {
        c.look('laugh', 'open');
        await c.pose({ x: -14, rot: -8 }, 170, 'out');
        if (!alive()) return;
        c.look('smile', 'happy');
        kit.sfx('munch', { vol: 0.4 });
        await c.pose({ x: 20, rot: 6 }, 150, 'in');
        await kit.wait(110);
        if (!alive()) return;
      }
    },
  },

  hat: {
    slot: { x: 0, y: -112 }, pose: { y: 12 },
    async act({ c, kit, thing, alive, quick }) {
      c.head.squash();
      kit.sfx('pop', { pitch: 0.8, vol: 0.6 });
      c.look('smile', 'happy');
      await kit.wait(200);
      if (!alive()) return;
      if (quick) return void await kit.wait(280);
      thing.sprite.wiggle();
      await c.pose({ y: 8, rot: 15 }, 240, 'inOut');
      if (!alive()) return;
      await c.pose({ y: 0, rot: -6 }, 260, 'inOut');
      await c.happyEight(alive);
    },
    async mime({ c, kit, alive }) {
      c.look('oh', 'open');
      for (let i = 0; i < 2; i++) {
        await c.pose({ y: 24, rot: 20 }, 210, 'inOut');
        if (!alive()) return;
        kit.sfx('tap', { pitch: 0.7, vol: 0.4 });
        await c.pose({ y: 4, rot: 4 }, 180, 'inOut');
        if (!alive()) return;
      }
      await c.head.shake();
    },
  },

  umbrella: {
    slot: { x: 0, y: -146 }, pose: { y: 30 },
    async act({ c, kit, thing, alive, quick }) {
      c.look('smile', 'happy');
      const ms = quick ? 480 : 840;
      const { rot } = thing.sprite;
      kit.tween(ms, k => { if (alive()) thing.sprite.set({ rot: rot + Math.sin(k * Math.PI * 4) * 9 * (1 - k) }); }, 'linear');
      await kit.tween(ms, k => { if (alive()) c.head.set({ x: c.head.x + Math.cos(k * Math.PI * 4) * 0.9, rot: Math.sin(k * Math.PI * 4) * -4 }); }, 'linear');
      if (!alive() || quick) return;
      await c.happyEight(alive, { y: 30 });
    },
    async mime({ c, kit, alive }) {
      c.look('smile', 'open');
      for (const x of [-22, 22, 0]) {
        await c.pose({ x, y: 22, rot: -14 + x * 0.3 }, 260, 'inOut');
        if (!alive()) return;
      }
      kit.sfx('whoosh', { pitch: 1.3, vol: 0.25 });
    },
  },

  pillow: {
    slot: { x: 8, y: 62 }, pose: { y: 85, rot: 14 }, behind: true,
    async act({ c, kit, sounds, thing, alive, quick }) {
      c.look('smile', 'asleep');
      thing.sprite.squash();
      kit.sfx('rustle', { pitch: 0.7 });
      await kit.wait(quick ? 440 : 160);
      if (!alive() || quick) return;
      sounds.shortSnore();
      await c.pose({ y: 92, rot: 17 }, 340, 'inOut');
      await c.pose({ y: 85, rot: 14 }, 220, 'inOut');
      if (!alive()) return;
      await c.pose({}, 160);
      await c.happyEight(alive);
    },
    async mime({ c, kit, sounds, alive }) {
      c.look('smile', 'asleep');
      sounds.shortSnore();
      await c.pose({ y: 94, rot: 18 }, 480, 'inOut');
      if (!alive()) return;
      await kit.wait(260);
    },
  },

  phone: {
    slot: { x: -88, y: -14, rot: -60 }, pose: { rot: -20 },
    async act({ c, kit, sounds, alive, quick }) {
      for (let i = 0; i < (quick ? 1 : 2); i++) {
        c.look('oh', 'happy');
        sounds.mumble(1);
        c.head.nod();
        await kit.wait(quick ? 480 : 420);
        if (!alive()) return;
        c.look('smile');
      }
      if (!quick) await c.happyEight(alive, { rot: -20 });
    },
    async mime({ c, kit, sounds, alive }) {
      sounds.ring();
      c.springs.flowerIn.kick(6);
      c.look('oh', 'wide');
      await kit.wait(380);
      if (!alive()) return;
      sounds.mumble(0.7);
      await c.head.nod();
    },
  },

  boot: {
    slot: { x: 6, y: -6 }, pose: { x: 10, y: 24, rot: 12 }, foot: true,
    async act({ c, kit, alive, quick }) {
      c.look('smile', 'down');
      kit.sfx('bubble', { pitch: 0.5 });
      c.leg.wiggle();
      await kit.wait(quick ? 480 : 380);
      if (!alive() || quick) return;
      c.look('laugh', 'happy');
      await c.leg.to({ y: 70, rot: -30 }, 130, 'in');
      kit.sfx('thud', { pitch: 1.1 });
      c.game.loud();
      if (!alive()) return;
      await c.liftLeg(true, 300);
      if (alive()) await c.happyEight(alive, { x: 10, y: 24 });
    },
    async mime({ c, kit, alive }) {
      c.look('oh', 'down');
      for (let i = 0; i < 2; i++) {
        c.leg.wiggle();
        kit.sfx('squeak', { pitch: 0.6, vol: 0.3 });
        await kit.wait(480);
        if (!alive()) return;
      }
    },
  },
};

// About 600 ms each. `foot`: the thing is on his foot. `onFace`: it is in front of his face or on top of his head.
export const MISCHIEF = {
  async cup({ kit, thing }) {
    const p = thing.sprite.center();
    thing.sprite.wiggle();
    kit.sfx('splash', { pitch: 1.3, vol: 0.6 });
    for (let i = 0; i < 4; i++) {
      const drop = loose(kit, teaDrop(kit), { x: p.x - 10 + i * 8, y: p.y - 40, scale: 0.5 });
      drop.to({ x: p.x - 70 + i * 26, scale: 1.5 }, 460, 'out');
      drop.to({ y: p.y + 60 + (i % 2) * 30 }, 460, k => k * k * 1.6 - k * 0.6).then(() => {
        kit.sfx('bubble', { pitch: 1.4 + i * 0.15, vol: 0.5 });
        drop.to({ scale: 0, opacity: 0 }, 160).then(() => drop.remove());
      });
      await kit.wait(60);
    }
    await kit.wait(360);
  },

  async trumpet({ c, kit, thing }) {
    thing.noise();
    c.game.loud();
    thing.sprite.pop();
    c.springs.specs.kick(-1900);
    const p = thing.sprite.center();
    kit.sparkle(p.x + 40, p.y, { n: 10 });
    await kit.wait(600);
  },

  async cake({ c, kit, thing, foot }) {
    thing.noise();
    const blob = foot
      ? kit.stage.add(cream(kit), { parent: c.leg, x: 20, y: -30, scale: 0.3 })
      : kit.stage.add(cream(kit), { parent: c.head.find('.held'), x: Math.max(-40, Math.min(70, thing.sprite.x * 0.6)), y: thing.sprite.y < -60 ? -62 : 14, scale: 0.3 });
    blob.to({ scale: 1.15 }, 260, 'elastic');
    thing.sprite.react(600, k => ({ sy: 1 - 0.55 * Math.sin(k * Math.PI) ** 0.6, sx: 1 + 0.4 * Math.sin(k * Math.PI) ** 0.6 }), 'settle');
    kit.after(1700, () => blob.to({ y: blob.y + 60, opacity: 0 }, 500, 'in').then(() => blob.remove()));
    await kit.wait(600);
  },

  async hat({ c, kit, thing, onFace, alive }) {
    const { sprite } = thing;
    const down = { x: 24, y: -44, rot: 8 };
    if (!onFace) {
      release(kit.stage, sprite, 'front');
      thing.ride(c.head.find('.held'), { ...down, y: -170 }, 'crumpet');
    }
    kit.sfx('drop', { pitch: 0.7 });
    c.look('oh');
    await sprite.to({ ...down, scale: 1.12 }, 180, 'bounce');
    for (const rot of [-14, 12]) {
      if (!alive()) return;
      await c.pose({ x: rot, rot }, 200, 'inOut');
    }
  },

  async umbrella({ c, kit, thing, alive }) {
    [0, 160, 320].forEach(ms => kit.after(ms, () => kit.sfx('whoosh', { pitch: 1.2 + ms / 500, vol: 0.5 })));
    thing.sprite.react(600, k => ({ sx: Math.cos(k * Math.PI * 8), y: -34 * Math.sin(k * Math.PI) }), 'settle');
    c.pose({ y: -34, rot: -4 }, 300, 'out');
    await kit.wait(360);
    if (alive()) await c.pose({ y: 6 }, 240, 'in');
  },

  async pillow({ c, kit, sounds, thing }) {
    const p = thing.sprite.center();
    kit.sfx('pop', { pitch: 0.6 });
    kit.sfx('rustle');
    thing.sprite.pop();
    for (let i = 0; i < 6; i++) {
      const f = loose(kit, feather(kit), { ...p, scale: 0.4, rot: i * 60 });
      const a = (i / 6) * Math.PI * 2 + 0.4;
      f.to({ x: p.x + Math.cos(a) * 110, scale: 1, rot: i * 60 + 160 }, 1300, 'out');
      f.to({ y: p.y + Math.sin(a) * 70 - 50 }, 420, 'out').then(() => f.to({ y: p.y + 150, opacity: 0 }, 900, 'in')).then(() => f.remove());
    }
    c.look('smile', 'asleep');
    kit.after(120, sounds.shortSnore);
    await kit.wait(600);
  },

  async phone({ c, kit, sounds, thing, foot }) {
    sounds.ring();
    c.game.loud();
    const shiver = k => ({ rot: Math.sin(k * Math.PI * 24) * 6 });
    (foot ? c.leg : c.head).react(600, shiver, 'settle');
    thing.sprite.react(600, k => ({ y: -Math.abs(Math.sin(k * Math.PI * 12)) * 12 }), 'settle');
    c.springs.specsIn.kick(-260);
    await kit.wait(600);
  },

  async boot({ kit, thing }) {
    const p = thing.sprite.center();
    kit.sfx('splash', { pitch: 1.1, vol: 0.7 });
    const { scale } = thing.sprite;
    const pour = loose(kit, stream(kit), { x: p.x - 34, y: p.y - 28, scale: 0.2 });
    pour.to({ scale }, 160, 'out');
    kit.after(420, () => pour.to({ y: pour.y + 90, opacity: 0 }, 260, 'in').then(() => pour.remove()));
    const guest = loose(kit, snail(kit), { x: p.x - 30, y: p.y - 44, scale: 0.4 });
    guest.to({ scale: 0.95 }, 200, 'back');
    kit.after(160, () => kit.sfx('squeak', { pitch: 1.2 }));
    kit.after(380, async () => {
      await guest.to({ x: p.x - 60, y: p.y + 150, rot: -30 }, 420, 'in');
      await guest.to({ x: p.x + 30, rot: 0, opacity: 0 }, 900, 'inOut');
      guest.remove();
    });
    await kit.wait(600);
  },
};
