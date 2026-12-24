// What each creature does with its brand new body. Acts move `body`, which is drawn in the
// creature's own units, so they look the same on a tiny perch.
import { wool } from './creatures.js';
import { scaleRound } from './motion.js';

const wave = (k, times) => Math.sin(k * Math.PI * 2 * times);
const hump = k => Math.sin(k * Math.PI);

// Bump tummies, fall over, get up.
async function bump({ kit, me }) {
  for (let i = 0; i < 2; i++) {
    await kit.tween(260, k => [0, 1].forEach(s => me.setTwin(s, { x: (s ? 1 : -1) * 90 * hump(k), y: -24 * hump(k) })), 'linear');
    kit.sfx('boing', { vol: 0.5, pitch: 1.2 + i * 0.2 });
    me.say(1.1 + i * 0.1);
    [0, 1].forEach(s => me.setTwin(s, { sx: 0.86, sy: 1.1 }));
    await kit.wait(70);
  }
  me.mood('happy', 900);
  await kit.tween(420, k => [0, 1].forEach(s => me.setTwin(s, { x: (s ? 1 : -1) * 40 * k, y: 26 * k, rot: (s ? 78 : -78) * k })), 'bounce');
  kit.sfx('thud', { vol: 0.5 });
  await kit.wait(260);
  await kit.tween(420, k => [0, 1].forEach(s => me.setTwin(s, { x: (s ? 1 : -1) * 40 * (1 - k), y: 26 * (1 - k), rot: (s ? 78 : -78) * (1 - k) })), 'back');
}

export const ACTS = {
  // Quacks so hard that it tips over backwards and rolls upright again.
  async duck({ kit, me: { body, say, mood } }) {
    for (let i = 0; i < 3; i++) {
      say(1 + i * 0.12);
      body.react(180, k => ({ rot: 9 * hump(k), sx: 1 + 0.07 * hump(k) }));
      await kit.wait(190);
    }
    mood('happy', 800);
    kit.sfx('whoosh');
    await kit.tween(820, (_, k) => body.set({ rot: 360 * k, x: 90 * hump(k), y: 30 * Math.abs(wave(k, 1)) }), 'inOut');
    body.set({ rot: 0, x: 0, y: 0 });
    body.squash();
  },
  // Turns its whole self round twice and ends up standing on its head.
  async owl({ kit, me: { body, say } }) {
    say();
    kit.sfx('whoosh', { pitch: 0.8 });
    await body.react(1000, k => ({ sx: Math.cos(k * Math.PI * 4) || 0.05 }));
    body.to({ rot: 180 }, 420, 'back');
    await kit.wait(300);
    say(0.8);
  },
  // Jumps right out of the picture and drops back in.
  async frog({ kit, me: { body, say, mood } }) {
    await body.react(220, k => ({ sx: 1 + 0.2 * k, sy: 1 - 0.32 * k, y: 60 * k }));
    say(1.2);
    body.react(1, () => ({}));
    await body.to({ y: -1100 }, 330, 'in');
    await kit.wait(330);
    mood('happy', 700);
    await body.to({ y: 0 }, 300, 'in');
    kit.sfx('boing');
    body.react(520, k => ({ sx: 1 + 0.3 * (1 - k) * Math.cos(k * 14), sy: 1 - 0.36 * (1 - k) * Math.cos(k * 14) }), 'settle');
    say();
  },
  // Goes after its own tail, twice round.
  async fox({ kit, me: { body, say } }) {
    say();
    await kit.tween(1300, k => {
      const a = k * Math.PI * 4;
      body.set({ rot: 720 * k, x: Math.sin(a) * 60, y: (1 - Math.cos(a)) * 26 });
    }, 'inOut');
    body.set({ rot: 0, x: 0, y: 0 });
    body.squash();
    say(1.2);
  },
  // Hides, as if a mouse this size could, and peeps out.
  async mouse({ kit, me }) {
    me.mood('asleep', 900);
    me.say(1.2);
    await me.body.to({ scale: 0.62, y: 110 }, 240, 'back');
    await me.body.react(560, k => ({ x: wave(k, 7) * 6 }), 'settle');
    me.say();
    await me.body.to({ scale: 1, y: 0 }, 460, 'elastic');
  },
  // Swings from its tail.
  async monkey({ kit, me: { body, say, mood } }) {
    const hangs = 420;
    say();
    mood('happy', 1200);
    await kit.tween(1400, (_, k) => {
      const a = wave(k, 1.5) * 24 * hump(k) * (Math.PI / 180);
      body.set({ rot: -(a * 180) / Math.PI, x: Math.sin(a) * hangs, y: (Math.cos(a) - 1) * hangs - 30 * hump(k) });
    }, 'linear');
    body.set({ rot: 0, x: 0, y: 0 });
    say(1.2);
  },
  bunnies: bump,
  piglets: bump,
  elephants: bump,
  // A yawn that takes up most of its face.
  async cat({ kit, me: { body, whos, say, mood } }) {
    whos[0].querySelector('.parts').insertAdjacentHTML('beforeend', `<g class="yawn">${kit.art.smile(-155, 14, 96, { open: true })}</g>`);
    const yawn = whos[0].querySelector('.yawn');
    mood('asleep', 1250);
    say(0.75);
    body.react(1300, k => ({ sx: 1 - 0.07 * hump(k), sy: 1 + 0.12 * hump(k), y: -20 * hump(k) }), 'settle');
    await kit.tween(1300, (_, k) => scaleRound(yawn, -155, 20, Math.min(1, hump(k) * 1.6), Math.min(1.25, hump(k) * 1.9)));
    yawn.remove();
  },
  // Claps, because it is so pleased with its paws.
  async bear({ kit, me: { whos, say, mood, body } }) {
    const arms = ['arm-l', 'arm-r'].map(name => whos[0].querySelector(`[data-name="${name}"]`));
    mood('happy', 1300);
    say();
    for (let i = 0; i < 4; i++) {
      await kit.tween(280, (_, k) => arms.forEach((el, s) => scaleRound(el, s ? 262 : -262, 20, 1 + 0.45 * hump(k), 1, (s ? 1 : -1) * -34 * hump(k))));
      kit.sfx('drum', { vol: 0.4, pitch: 1.6 });
      body.react(140, k => ({ sy: 1 - 0.03 * hump(k) }), 'settle');
    }
  },
  // Stretches its neck to see how far it goes.
  async dino({ kit, me, shape }) {
    const skin = me.whos[0].querySelector('.wool');
    const head = [me.whos[0].querySelector('.eyes'), ...me.whos[0].querySelectorAll('[data-head]')];
    const rest = head.map(el => el.getAttribute('transform') || '');
    const reach = q => {
      const dx = -30 * q, dy = -84 * q;
      const long = { ...shape, p: shape.p.map(([x, y], i) => (i === 2 || i === 3 ? [x + dx, y + dy] : [x, y])), bl: shape.bl.map(([x, ...more], i) => (i ? [x, ...more] : [x + dx, more[0] + dy, more[1], more[2]])) };
      skin.innerHTML = wool(kit, me.colour, long, {});
      head.forEach((el, i) => el.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)}) ${rest[i]}`));
    };
    me.say();
    await kit.tween(700, k => reach(k), 'back');
    me.look(0, 1);
    await kit.wait(260);
    me.say(1.25);
    await kit.tween(420, k => reach(1 - k), 'back');
  },
};

