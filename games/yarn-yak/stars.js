// One star: a number, as many beads, and a life on the end of a yarn.
import { starSvg, beadSvg, beadPaint, beadSpot } from './art.js';
import { clamp, dist } from './shapes.js';
import { glide, leap } from './motion.js';
import { sing } from './sounds.js';

const BEAD_REACH = 112; // from the star's middle to the outer edge of a bead

// Leans the arc of beads inwards until none leaves the safe box.
function beadTilt(x, n, width) {
  const over = tilt => {
    const xs = [beadSpot(0, n, tilt).x, beadSpot(n - 1, n, tilt).x];
    return Math.max(14 - (x + xs[0]), x + xs[1] + 14 - width, 0);
  };
  const way = x < width / 2 ? 1 : -1;
  let tilt = 0;
  while (Math.abs(tilt) < 10 && over(tilt) > 0) tilt += way;
  return tilt;
}

export function makeStar(world, { n, place, asleep = false, copy = false, delay = 0, onTap }) {
  const { kit } = world;
  const holder = kit.stage.add('', place());
  const body = kit.stage.add('<g class="beads"></g><g class="star"></g>', { parent: holder, scale: 0 });
  const beads = body.find('.beads');
  const picture = body.find('.star');
  const star = { n, holder, body, copy, asleep, yarn: null, away: false, near: 0, answered: false, ducked: false };
  const size = () => (star.asleep ? 0.6 : 1);

  const paint = face => { picture.innerHTML = starSvg(kit, face, star.yarn); };
  const dots = () => [...beads.children];

  function drawBeads() {
    beads.innerHTML = star.asleep || star.away ? '' : Array.from({ length: n }, () => `<g>${beadSvg()}</g>`).join('');
    layBeads();
    star.dim();
  }
  function layBeads() {
    const tilt = beadTilt(place().x, n, kit.stage.w);
    dots().forEach((el, i) => {
      const p = beadSpot(i, n, tilt);
      el.dataset.x = p.x;
      el.dataset.y = p.y;
      el.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
    });
  }
  function paintBead(el, lit) {
    const tone = beadPaint(kit, lit);
    el.querySelector('.shade').setAttribute('fill', tone.shade);
    el.querySelector('.ball').setAttribute('fill', tone.ball);
    el.querySelector('.glint').setAttribute('opacity', tone.glint);
  }

  Object.assign(star, {
    place,
    dim: () => dots().forEach(el => paintBead(el, false)),
    light(i) {
      const el = dots()[i];
      if (!el) return;
      paintBead(el, true);
      const x = Number(el.dataset.x), y = Number(el.dataset.y);
      kit.tween(260, (_, k) => {
        const up = Math.sin(Math.PI * k);
        el.setAttribute('transform', `translate(${(x * (1 + 0.14 * up)).toFixed(1)} ${(y - up * 16).toFixed(1)}) scale(${(1 + 0.3 * up).toFixed(3)})`);
      });
    },

    // Counts itself, bead by bead. `pause` resolves to false once somebody interrupts.
    async count(pause) {
      holder.front();
      const home = place();
      const reach = BEAD_REACH * 1.5;
      const { w } = kit.stage;
      body.to({ scale: 1.5, x: clamp(home.x, reach, w - reach) - home.x, y: clamp(home.y, reach, kit.stage.h - 120) - home.y }, 200, 'back');
      if (!await pause(260)) return;
      for (let i = 0; i < n; i++) {
        star.light(i);
        sing(kit, i, 0.3);
        if (!await pause(300)) return;
      }
      star.flip(star.face());
      kit.sfx('pop');
      world.talk(world.lines.number(n));
      await pause(900);
    },
    settle() {
      star.dim();
      body.to({ scale: size(), x: 0, y: 0 }, 220, 'back');
    },

    face: () => (star.asleep ? 'asleep' : n),
    // Turns round like a coin and shows another face.
    flip(face) {
      kit.tween(240, (_, k) => {
        if (star.away) return;
        if (k >= 0.5 && star.shown !== face) paint(star.shown = face);
        picture.setAttribute('transform', `scale(${Math.max(0.08, Math.abs(1 - 2 * k)).toFixed(3)} 1)`);
      }).then(() => picture.removeAttribute('transform'));
    },
    laugh(ms) {
      star.flip('laugh');
      kit.after(ms, () => star.flip(star.face()));
    },
    hop: (height = 26, vol = 0.15) => {
      leap(body, height);
      kit.after(110, () => sing(kit, n - 1, vol));
    },
    mumble() {
      kit.sfx('snore', { vol: 0.3, pitch: 1.5 });
      body.react(900, k => ({ rot: Math.sin(k * Math.PI) * 26, sx: 1 + Math.sin(k * Math.PI * 3) * 0.05 }), 'settle');
    },
    async wake() {
      star.asleep = false;
      body.react(300, k => ({ sx: 1 - 0.1 * Math.sin(k * Math.PI), sy: 1 + 0.28 * Math.sin(k * Math.PI) }), 'settle');
      await kit.wait(200);
      drawBeads();
      star.flip(star.yarn ? n : star.face());
      body.to({ scale: 1 }, 380, 'back');
      kit.sfx('pop', { pitch: 1.2 });
      await kit.wait(300);
      if (!star.yarn) star.hop(30, 0.2);
    },
    // Gets out of the way of the yarn, and comes back when it has passed.
    duck(from) {
      star.ducked = true;
      const home = place();
      const d = Math.max(1, dist(home, from));
      kit.sfx('squeak', { vol: 0.3, pitch: 0.8 + n * 0.05 });
      body.to({ scale: 0.7, x: ((home.x - from.x) / d) * 40, y: ((home.y - from.y) / d) * 40 }, 130);
    },
    // Leans out from under a finger at p, to where its face can be seen: as far from the others as it gets.
    peek(p, others) {
      star.ducked = true;
      const home = place();
      const room = q => Math.min(q.x - 70, kit.stage.w - 70 - q.x, q.y - 70, kit.stage.h - 70 - q.y, ...others.filter(o => o !== star).map(o => dist(q, o.place()) - 60));
      const ways = Array.from({ length: 8 }, (_, i) => ({ x: p.x + Math.sin(i * 0.785) * 116, y: p.y - Math.cos(i * 0.785) * 116 }));
      const best = ways.reduce((a, b) => (room(b) > room(a) + 8 ? b : a));
      body.to({ scale: 0.95, x: best.x - home.x, y: best.y - home.y }, 240, 'back');
    },
    // Where its picture is right now, wherever it is hopping about.
    shownAt: () => ({ x: holder.x + body.x, y: holder.y + body.y }),
    unduck() {
      star.ducked = false;
      body.to({ scale: size(), x: 0, y: 0 }, 360, 'elastic');
    },
    popUpAgain() {
      body.to({ scale: 0.6 }, 90).then(() => kit.wait(40)).then(() => !star.away && body.to({ scale: 1 }, 200, 'back'));
    },
    tie(yarn) {
      star.asleep = false;
      star.yarn = yarn;
      star.ducked = false;
      drawBeads();
      star.shown = n;
      paint(n);
      body.to({ scale: 1, x: 0, y: 0 }, 200, 'back');
      body.react(420, k => {
        const a = Math.sin(k * Math.PI * 3) * (1 - k) * 0.3;
        return { sx: 1 + a, sy: 1 - a };
      }, 'settle');
    },

    // Lets go of the yarn and flies to its own spot high in the sky, where it stays for good.
    async fly(spot, colour) {
      star.away = true;
      star.place = spot;
      star.yarn = null;
      beads.innerHTML = '';
      picture.removeAttribute('transform');
      picture.innerHTML = kit.art.star(68, kit.mix('#FFF6DC', kit.color[colour].light, 0.4), kit.color[colour].base);
      body.to({ scale: 0.2, x: 0, y: 0, rot: 144, opacity: 0.55 }, 700, 'inOut');
      await glide(kit, holder, spot, 700, { arc: 60 });
      world.slots.stars.artEl.append(holder.el);
    },
    twinkle() {
      body.react(420, k => {
        const s = 1 + Math.sin(k * Math.PI) * 0.7;
        return { sx: s, sy: s, rot: k * 72 };
      }, 'settle');
      sing(kit, n - 1, 0.35);
    },
    shine: () => body.to({ scale: 0.42, opacity: 1 }, 420, 'back'),
    async vanish() {
      star.away = true;
      kit.sparkle(holder.x, holder.y, { n: 8 });
      kit.sfx('bubble', { pitch: 1.4 });
      await body.to({ scale: 0, rot: 360 }, 240, 'in');
      holder.remove();
    },
    relayout() {
      if (!holder.gliding) holder.set(star.place());
      if (!star.away) layBeads();
    },
  });

  kit.tap(holder, () => {
    world.quiet();
    if (star.away) star.twinkle();
    else onTap(star);
  }, { hit: 70 });

  drawBeads();
  paint(star.shown = star.face());
  kit.after(delay, () => {
    if (star.away || star.yarn) return;
    kit.sfx('bubble', { vol: 0.5, pitch: 0.8 + n * 0.07 });
    body.to({ scale: size() }, 420, 'back');
  });
  return star;
}
