// The bend: a body cut into strips that slide sideways by the child's own line, from head to feet.
import { friendArt } from './friends-art.js';
import { hic } from './sounds.js';

const TOP = -160, HEIGHT = 284; // a little more than the friends' box, for feelers and crowns
const WIDE = 300;
const clipId = (n, i) => `wobbly-phone-s${n}-${i}`;
const wowId = id => `wobbly-phone-${id}-wow`;

export function bendDefs(kit, ids) {
  const clips = n => Array.from({ length: n }, (_, i) =>
    `<clipPath id="${clipId(n, i)}"><rect x="${-WIDE}" width="${WIDE * 2}" y="${(TOP + (i * HEIGHT) / n - 0.7).toFixed(2)}" height="${(HEIGHT / n + 1.4).toFixed(2)}"/></clipPath>`).join('');
  return clips(16) + clips(10) + ids.map(id => `<g id="${wowId(id)}">${friendArt(kit, id, 'wow')}</g>`).join('');
}

// Puts strips in place of a friend's art and slides them: offsets(j) for j = 0..1 from head to feet.
export class Strips {
  constructor(friend, n = 16) {
    this.friend = friend;
    this.n = n;
    this.parts = [];
  }

  open() {
    if (this.parts.length) return;
    const host = this.friend.sprite.artEl;
    host.innerHTML = Array.from({ length: this.n }, (_, i) =>
      `<g clip-path="url(#${clipId(this.n, i)})"><use href="#${wowId(this.friend.id)}"/></g>`).join('');
    this.parts = [...host.children];
  }

  slide(offset) {
    const h = HEIGHT / this.n;
    let a = offset(0);
    this.parts.forEach((part, i) => {
      const b = offset((i + 1) / this.n);
      const k = (b - a) / h;
      part.setAttribute('transform', `matrix(1 0 ${k.toFixed(4)} 1 ${(a - k * (TOP + i * h)).toFixed(2)} 0)`);
      a = b;
    });
  }
}

const PEAK = { wave: 62, zigzag: 62, one: 74 };
const REACH = { wave: 0.66, zigzag: 0.8, one: 0.5 };

// Runs a shape (see stroke.js) through a friend's body. ms: how long the line itself takes; loops add to it.
// boost(): 1, or more while the child tickles. voice(p): called with the profile under the head.
// Resolves with false if something else took over the friend's body.
export async function bendFriend(kit, friend, shape, { ms = 1600, strips = 16, boost = () => 1, voice, quiet, spins = 5 } = {}) {
  const size = PEAK[shape.bumps] || 58, reach = REACH[shape.bumps] || 0.45;
  const body = new Strips(friend, strips);
  const loops = biggest(shape.loops, spins);
  const total = loops.reduce((sum, l) => sum + spinTime(l), 0);
  const events = [
    ...shape.corners.map(at => ({ s: at / shape.reading.length, corner: true })),
    ...loops.map(l => ({ s: l.at / shape.reading.length, loop: l })),
  ].sort((a, b) => a.s - b.s);
  friend.straighten('wow');
  friend.bending = true;
  const id = (friend.bendId = {});
  body.open();
  let head = 0, busy = false;
  await new Promise(done => {
    const stop = kit.frame(dt => {
      if (friend.bendId !== id) { stop(); return done(); }
      if (!busy) head += ((1 + reach) * dt) / ms;
      body.slide(j => size * boost() * (1 - 0.6 * j) * shape.profile(head - reach * j));
      voice?.(shape.profile(head), head);
      while (!busy && events.length && head >= events[0].s) {
        const e = events.shift();
        if (e.corner) hiccup(kit, friend, quiet);
        else {
          busy = true;
          spin(kit, friend, e.loop, spinTime(e.loop) * Math.min(1, 2000 / total), quiet).then(() => { busy = false; });
        }
      }
      if (head < 1 + reach || busy) return;
      stop();
      done();
    });
  });
  if (friend.bendId !== id) return false;
  friend.bending = false;
  friend.face(loops.length ? 'dizzy' : 'giggle');
  return true;
}

const spinTime = l => Math.max(260, Math.min(700, 2.2 * l.size));
const biggest = (loops, n) => [...loops].sort((a, b) => b.size - a.size).slice(0, n);

function hiccup(kit, friend, quiet) {
  if (!quiet) hic(kit);
  friend.bounce(34);
  friend.bubble();
}

// Once round as big as the loop was drawn, swinging out on the way.
async function spin(kit, friend, { dir, size }, ms, quiet) {
  if (!quiet) kit.sfx('whoosh', { pitch: 0.7 + 60 / size, vol: 0.8 });
  const out = size / 4;
  const id = friend.bendId;
  await kit.tween(ms, k => {
    if (friend.bendId !== id) return;
    const a = k * Math.PI * 2;
    friend.off.rot = k === 1 ? 0 : dir * 360 * k;
    friend.off.x = dir * Math.sin(a) * out;
    friend.off.y = (Math.cos(a) - 1) * out;
  }, 'inOut');
}

// A flat line: down like a pancake, two blinking eyes, and up again, too tall.
export async function pancake(kit, friend, { hold = 600, quiet } = {}) {
  friend.face('wow');
  const feet = 112;
  const squash = async (sx, sy, ms, ease) => {
    const from = { ...friend.squeeze };
    await kit.tween(ms, k => { friend.squeezeTo(from.x + (sx - from.x) * k, from.y + (sy - from.y) * k, feet); }, ease);
  };
  await squash(0.8, 1.25, 160, 'out');
  await squash(1.7, 0.14, 110, 'in');
  if (!quiet) kit.sfx('thud', { pitch: 0.8 });
  friend.pancakeEyes(true);
  await kit.wait(hold);
  friend.pancakeEyes(false);
  if (!quiet) kit.sfx('boing', { pitch: 0.7 });
  await squash(0.78, 1.25, 190, 'out');
  await squash(1, 1, 420, 'elastic');
}
