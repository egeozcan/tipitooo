// White eyes: first alone in the dark, later on somebody's face.
import { clueSvg } from './creatures.js';
import { NOISES } from './sounds.js';
import { glide, leap, slices, spring } from './motion.js';
import { lerp } from './shapes.js';

// Fills an SVG group with a pair of eyes that can look about, close and laugh.
export function eyePair(kit, el, { gap, r, dark = false }) {
  const look = { x: spring(420, 26), y: spring(420, 26) };
  let mood = 'open';
  let size = { gap, r };

  function draw() {
    const shut = mood === 'happy' || mood === 'asleep';
    el.innerHTML = kit.art.eyes(0, 0, size.gap, size.r * (shut && !dark ? 0.8 : 1), { white: true, [mood]: true, ...(dark && { tint: '#fff' }) });
    if (!shut) el.firstElementChild.firstElementChild.style.animationDelay = `${-kit.rand(0, 5).toFixed(2)}s`;
    turn();
  }
  function turn() {
    if (mood === 'happy' || mood === 'asleep') return;
    const move = `translate(${(look.x.value * size.r * 0.32).toFixed(2)} ${(look.y.value * size.r * 0.32).toFixed(2)})`;
    for (const eye of el.querySelectorAll('.tp-eyes > g')) {
      for (const dot of [...eye.children].slice(1)) dot.setAttribute('transform', move);
    }
  }
  const stop = kit.frame(dt => {
    const before = look.x.value + look.y.value * 7;
    slices(dt, s => { look.x.step(s); look.y.step(s); });
    if (Math.abs(look.x.value + look.y.value * 7 - before) > 0.001) turn();
  });

  let change = null;
  const pair = {
    get mood() { return mood; },
    set(next) {
      if (next === mood) return;
      mood = next;
      draw();
    },
    // Changes face for a moment.
    flash(next, ms) {
      const id = (change = {});
      pair.set(next);
      kit.after(ms, () => { if (change === id && mood === next) pair.set('open'); });
    },
    look(x, y) {
      const d = Math.max(1, Math.hypot(x, y));
      look.x.goal = x / d;
      look.y.goal = y / d;
    },
    resize(next) {
      size = next;
      draw();
    },
    size: () => size,
    stop,
  };
  draw();
  return pair;
}

// Somebody without a body, bumping about in the dark.
export function makeLonelyEyes(world, { kind, colour, spot, scale = 1, deep = 1 }) {
  const { kit, slots } = world;
  const drift = { x: spring(26, 2.4), y: spring(26, 2.4) };
  const me = { spot, clue: null, removed: false };
  const place = () => {
    const f = world.frame();
    return { x: f.x + me.spot[0], y: f.y + me.spot[1] };
  };
  const holder = kit.stage.add('', { parent: slots.eyes, ...place() });
  const art = kit.stage.add('<g class="clue"></g><g class="pair"></g>', { parent: holder, scale }).float(8, 2300);
  const pair = eyePair(kit, art.find('.pair'), { gap: 90, r: 26, dark: true });

  const say = (pitch = 1) => NOISES[kind](kit, pitch * deep);
  const kick = (x, y) => { drift.x.v += x; drift.y.v += y; };

  const stop = kit.frame(dt => {
    slices(dt, s => { drift.x.step(s); drift.y.step(s); });
    art.x = drift.x.value;
    art.y = drift.y.value;
  });
  const stopBumping = kit.every(kit.rand(2100, 2900), () => {
    kick(kit.rand(-130, 130), kit.rand(-110, 110));
    pair.look(kit.rand(-1, 1), kit.rand(-1, 1));
  });

  kit.tap(holder, () => {
    world.quiet();
    pair.flash('asleep', 420);
    kick(kit.pick([-1, 1]) * 620, kit.rand(-300, 300));
    art.squash();
    say(1.1);
  }, { hit: 75 });

  return Object.assign(me, {
    holder, art, pair, place, say,
    look: p => pair.look((p.x - holder.x) / 160, (p.y - holder.y) / 160),
    // A star was strung: look there, jump for joy, call a little higher each time.
    cheer(p, step) {
      me.look(p);
      leap(art, 46, 520);
      say(1 + step * 0.05);
    },
    moveTo(next) {
      me.spot = next;
      glide(kit, holder, place, 500, { ease: 'back' });
    },
    showClue() {
      me.clue = art.find('.clue');
      me.clue.innerHTML = clueSvg(kit, kind, colour);
      me.clue.setAttribute('pointer-events', 'none');
      kit.tween(520, k => me.clue.setAttribute('transform', `scale(${Math.max(0, k).toFixed(3)})`), 'elastic');
      kit.sfx('pop', { pitch: 0.8 });
      leap(art, 40);
    },
    // Dashes to its place on a face and becomes part of it.
    async land(target, face) {
      art.still();
      if (me.clue) me.clue.innerHTML = '';
      stopBumping();
      drift.x.goal = drift.y.goal = 0;
      const from = pair.size();
      const small = art.scale;
      kit.tween(300, k => {
        pair.resize({ gap: lerp(from.gap, face.gap, k), r: lerp(from.r, face.r, k) });
        art.set({ scale: lerp(small, 1, k) });
      }, 'back');
      await glide(kit, holder, target, 300, { ease: 'back' });
      me.remove();
    },
    relayout: () => { if (!holder.gliding) holder.set(place()); },
    remove() {
      if (me.removed) return;
      me.removed = true;
      stop();
      stopBumping();
      pair.stop();
      holder.remove();
    },
  });
}
