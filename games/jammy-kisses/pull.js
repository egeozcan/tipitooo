// Round 4: the kisses on the rooster can move. A print is pulled off him by the child's finger, sucked off by Bruno,
// or, if nobody does anything for long, pulled off by himself. The rooster and the others always add up to eight.
import { printSvg, undersideSvg } from './art-print.js';
import { SLOTS } from './art-faces.js';
import { clamp, distance, dough, ease, f1, lerp, lerpPoint } from './shapes.js';

const PEEK = 200; // ms the child can see who is going to get it, however quick the tap

export function createPull(world) {
  const { kit, sound, glide } = world;
  const { color, mix } = kit;
  let rooster = null, held = null, flupAt = 0, firstOff = false, preview = [];
  const flying = new Set();

  const others = () => world.wagon.sleepers.filter(s => s !== rooster);
  const short = () => others().filter(s => s.n < 2);
  const spare = () => (rooster ? rooster.n - 2 - (held ? 1 : 0) : 0);
  // The loosest print that nobody has laid hands on yet.
  const loosest = () => { for (let i = 7; i >= 2; i--) if (rooster?.prints[i] && !rooster.prints[i].claimed) return i; return -1; };

  function begin(sleeper) { rooster = sleeper; firstOff = false; flupAt = kit.now() + 300; }
  function end() { rooster = null; held = null; clearPreview(); }

  // --- one print on its way ---
  function claim() {
    const i = loosest();
    if (i < 0) return null;
    rooster.prints[i].claimed = true;
    return { i, at: rooster.slot(i), rot: 0, flap: 0, size: SLOTS[i].s * rooster.scale, off: false, gum: true };
  }
  function lift(p) {
    if (p.off) return;
    p.off = true;
    p.sprite = kit.stage.add(`<g class="wing-a">${printSvg(kit)}</g>`, { ...p.at, layer: 'front', scale: p.size });
    p.sprite.el.setAttribute('pointer-events', 'none');
    p.wing = p.sprite.find('.wing-a');
    p.clean = rooster.setPrint(p.i, false, { clean: true });
    kit.sfx('pluck', { vol: 0.6, pitch: 1 + (8 - rooster.n) * 0.05 });
    p.gumEl = world.svg('path');
    p.gumEl.setAttribute('fill', mix(color.berry.base, color.berry.light, 0.25));
    p.gumEl.setAttribute('opacity', '.92');
    world.gum.append(p.gumEl);
    flying.add(p);
    if (!firstOff) firstOff = true;
  }
  function snap(p) {
    if (!p.gum) return;
    p.gum = false;
    p.gumEl.remove();
    sound.schlup();
    lighter();
  }
  function drop(p) { p.gumEl?.remove(); p.sprite?.remove(); flying.delete(p); }

  // Every print less makes him springier: taking off is as much fun as putting on.
  function lighter() {
    const gone = world.startFour - rooster.n, k = gone / Math.max(1, world.startFour - 2);
    glide(rooster, { leanBody: 0 }, 260, 'back');
    rooster.squashV = 9 + 5 * k;
    kit.tween(420, t => { rooster.hop = Math.sin(Math.PI * t) * (10 + 42 * k); }, 'linear');
    rooster.straws(Math.max(0, Math.min(6, rooster.n - 2)));
    rooster.wagon.kick(1.5 + 2 * k, 0);
    sound.sing(rooster.n, { vol: 0.24 });
    kit.after(160, () => { sound.voice('rooster', 0.6 + 0.4 * k); rooster.setMood(k > 0.3 ? 'delighted' : 'glum'); });
    kit.after(900, () => { if (world.phase === 'play' && rooster && rooster.n > 2) rooster.setMood(rooster.n > world.startFour - 2 ? 'glum' : 'eager'); });
    if (rooster.n <= 2) relief();
  }
  function relief() {
    const r = rooster;
    kit.after(500, () => {
      if (r.removed) return;
      glide(r, { tall: 0 }, 520, 'back');
      r.wagon.hems[r.bed].v && glide(r.wagon.hems[r.bed], { v: 134 }, 520, 'back');
      r.setMood('bliss');
      r.slotsChest.setAttribute('opacity', '0');
      sound.sigh();
      sound.hmm(2);
      kit.puff(r.centre().x, r.centre().y + 90, { n: 8, color: color.sand.light });
    });
  }

  // --- who gets it: one pure rule, for the preview and for the decision ---
  function aim(print, finger, start, moved) {
    const list = short();
    if (!list.length) return null;
    const least = Math.min(...list.map(s => s.n)), mid = rooster.rest().x;
    const near = (p, all) => all.reduce((a, b) => (distance(b.rest(), p) < distance(a.rest(), p) ? b : a));
    if (moved < 60) {
      const tied = list.filter(s => s.n === least), side = Math.sign(finger.x - mid) || 1;
      const there = tied.filter(s => Math.sign(s.rest().x - mid) === side);
      return { face: near({ x: finger.x, y: rooster.rest().y }, there.length ? there : tied), tied, aimed: false };
    }
    const reach = s => Math.min(distance(s.rest(), print), distance(s.rest(), finger));
    const close = list.filter(s => reach(s) < 170).sort((a, b) => reach(a) - reach(b));
    if (close.length) return { face: close[0], aimed: close[0].n === least };
    const full = others().filter(s => s.n >= 2 && reach(s) < 110)[0];
    if (full) return { back: full };
    const dir = Math.atan2(finger.y - start.y, finger.x - start.x), from = rooster.rest();
    const off = s => { const p = s.rest(), a = Math.atan2(p.y - from.y, p.x - from.x) - dir; return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); };
    return { face: list.reduce((a, b) => (off(b) < off(a) ? b : a)), aimed: false };
  }

  // The face that is going to get it rises, calls and holds out its cheek. Bruno slides over it.
  function show(goal) {
    const face = goal?.face || null;
    for (const s of others()) {
      const want = s === face ? 1 : goal?.tied?.includes(s) ? 0.45 : 0;
      if ((s.wanted || 0) === want) continue;
      const before = s.wanted || 0;
      s.wanted = want;
      glide(s, { rise: 26 * want }, 140, 'back');
      if (world.kisser.pendingFor(s)) continue;
      s.cheek = want ? (s.n === 0 ? -1 : 1) : 0;
      if (want === 1) { s.setMood('eager'); if (before < 1 && kit.now() - (s.calledAt || -999) > 350) { s.calledAt = kit.now(); sound.voice(s.r.voice); } }
      else if (want) s.setMood('eager'); else s.calm();
    }
    preview = goal ? others() : [];
    if (face && world.kisser.idle) {
      const at = world.kissPlace(face);
      if (Math.abs(world.bruno.p.x - at.x) > 4 && face !== show.over) { show.over = face; world.bruno.goTo({ x: at.x, y: at.y, rot: at.rot }, 180); }
      world.bruno.puff = 0.7;
    }
  }
  function clearPreview() {
    show.over = null;
    if (world.bruno && world.kisser.idle) world.bruno.puff = 0;
    for (const s of preview) if (s.wanted) { s.wanted = 0; glide(s, { rise: 0 }, 160); if (!world.kisser.pendingFor(s)) { s.cheek = 0; s.calm(); } }
    preview = [];
  }

  // --- the child's hand on the rooster ---
  function grab(pt, { own = false } = {}) {
    if (held) letGo();
    if (rooster.n <= 2 || loosest() < 0 || !short().length) {
      rooster.squashV = 7;
      kit.sfx('giggle', { vol: 0.35 });
      return null;
    }
    const print = claim();
    lift(print);
    held = { print, start: pt, finger: pt, moved: 0, t0: kit.now(), still: 0, own };
    rooster.setMood('delighted');
    const mine = held;
    return {
      move(dx, dy, p) {
        if (held !== mine) return;
        mine.finger = p;
        const far = Math.hypot(dx, dy);
        if (Math.abs(far - (mine.lastFar || 0)) > 6) { mine.still = 0; mine.lastFar = far; }
        mine.moved = far;
      },
      up() { if (held === mine) letGo(); },
      cancel() { if (held === mine) putBack(); },
    };
  }

  function letGo() {
    const h = held;
    held = null;
    const goal = aim(h.print.at, h.finger, h.start, h.moved);
    clearPreview();
    if (!goal) return bounce(h.print);
    if (goal.back) {
      world.clean = false;
      bounce(h.print, goal.back);
      world.showOff(goal.back);
      return;
    }
    rooster.n--;
    const f = goal.face;
    f.n++;
    f.cheek = f.n === 1 ? -1 : 1;
    h.print.hover = () => { const c = f.centre(); return { x: lerp(h.print.at.x, c.x, 0.4), y: c.y - 190 }; };
    world.kisser.thrown({ face: f, slot: f.n - 1, child: !h.own, print: h.print, aimed: goal.aimed, readyAt: h.moved < 60 ? h.t0 + PEEK : 0 });
  }
  function putBack() { const h = held; held = null; clearPreview(); bounce(h.print); }
  function bounce(p, off) {
    kit.sfx('boing', { vol: 0.4 });
    if (off) { off.squashV = 9; kit.puff(p.at.x, p.at.y, { n: 5 }); }
    const from = { ...p.at };
    p.driven = true;
    kit.tween(320, k => { const to = rooster.slot(p.i); p.at = lerpPoint(from, to, k); p.at.y -= Math.sin(Math.PI * k) * 60; }, 'inOut').then(() => {
      drop(p);
      if (!rooster || rooster.removed) return;
      p.clean?.el.remove();
      rooster.setPrint(p.i, true);
      glide(rooster, { leanBody: 0 }, 260, 'back');
      kit.sfx('drop', { vol: 0.3 });
      rooster.setMood('eager');
    });
  }

  // --- called by the kiss ---
  const ready = j => kit.now() >= j.readyAt;
  function suck(j) {
    const m = world.bruno.mouth(), r = rooster.centre();
    glide(world.bruno, { lipTurn: clamp((m.x - r.x) * 0.12, -40, 40) }, 120);
    j.print.from = rooster.slot(j.print.i);
    lift(j.print);
    j.print.driven = true;
    rooster.setMood('delighted');
  }
  function stretch(j, k) {
    const from = rooster.slot(j.print.i), to = world.bruno.mouth();
    j.print.at = lerpPoint(from, to, 0.62 * k ** 0.7);
    rooster.leanBody = clamp((to.x - from.x) * 0.1 * k, -40, 40);
  }
  function fly(j, ms) {
    const p = j.print, from = { ...p.at };
    p.driven = true;
    snap(p);
    glide(world.bruno, { lipTurn: 0 }, ms);
    world.bruno.puff = 1;
    kit.tween(ms, k => {
      const to = world.bruno.mouth();
      p.at = lerpPoint(from, to, k);
      p.at.y -= Math.sin(Math.PI * k) * 46;
      p.flap = Math.sin(k * Math.PI * 7);
      p.rot = (to.x > from.x ? 1 : -1) * 14 * Math.sin(Math.PI * k);
    }, 'inOut').then(() => { drop(p); j.caught = true; sound.blup(); });
  }
  function landed(j) { // at the SMACK: from there, to here
    const c = j.print?.clean;
    if (!c) return;
    c.el.querySelector('path').setAttribute('stroke', color.sun.base);
    c.el.querySelector('path').setAttribute('stroke-width', '9');
    kit.after(260, () => { const q = c.el.querySelector('path'); q?.setAttribute('stroke-width', '3'); q?.setAttribute('stroke', mix(color.snow.shade, color.cocoa.base, 0.25)); });
  }

  // --- he does one himself, the whole move from start to end ---
  async function demo() {
    const goal = world.fewest();
    if (!goal || held || !rooster || rooster.n <= 2) return;
    const from = rooster.slot(loosest()), hand = grab(from, { own: true });
    if (!hand) return;
    sound.voice('ak');
    await kit.tween(1100, k => { const c = goal.rest(), p = lerpPoint(from, { x: c.x, y: c.y + 40 }, k); hand.move(p.x - from.x, p.y - from.y, p); }, 'inOut');
    await kit.wait(250);
    hand.up();
  }

  function step(dt) {
    if (!rooster) return;
    const now = kit.now();
    if (held) {
      const h = held, p = h.print;
      if (loosenTimeout(h, dt)) return;
      const goal = aim(p.at, h.finger, h.start, h.moved);
      show(goal);
      let want;
      if (h.moved < 12) {
        const from = rooster.slot(p.i), to = goal?.face?.centre() || from, d = distance(from, to) || 1;
        want = { x: from.x + ((to.x - from.x) / d) * 90, y: from.y + ((to.y - from.y) / d) * 90 - 20 };
      } else want = { x: h.finger.x, y: h.finger.y - 60 };
      const e = ease(dt, 90);
      p.at = lerpPoint(p.at, want, e);
      p.rot = clamp((want.x - p.at.x) * 0.2, -20, 20);
      const s = rooster.slot(p.i);
      rooster.leanBody = lerp(rooster.leanBody || 0, clamp((p.at.x - s.x) * 0.1, -40, 40), e);
    }
    for (const p of flying) {
      if (!p.driven && p !== held?.print && p.hover) { p.at = lerpPoint(p.at, p.hover(), ease(dt, 420)); p.flap = Math.sin(now / 45); }
      p.sprite.set({ x: p.at.x, y: p.at.y, rot: p.rot });
      p.wing.setAttribute('transform', `scale(${(1 + 0.08 * Math.abs(p.flap)).toFixed(3)} ${(1 - 0.45 * Math.abs(p.flap)).toFixed(3)})`);
      if (p.gum) {
        const a = rooster.slot(p.i), b = p.at, len = distance(a, b), w = Math.max(9, 46 * Math.sqrt(60 / Math.max(60, len)));
        const sag = Math.min(40, len * 0.12);
        p.gumEl.setAttribute('d', dough(a, { x: lerp(a.x, b.x, 0.3), y: lerp(a.y, b.y, 0.3) + sag }, { x: lerp(a.x, b.x, 0.7), y: lerp(a.y, b.y, 0.7) + sag }, b, t => w + Math.max(0, 34 - w) * (2 * t - 1) ** 4));
      }
    }
    // One print on his chest has come loose: pull here.
    const i = loosest(), q = i >= 0 && rooster.n > 2 && rooster.prints[i];
    if (q && !q.fold) {
      q.fold = true;
      const g = world.svg('g');
      g.innerHTML = `<g transform="translate(22 -14) rotate(28) scale(.46 .5)">${undersideSvg(kit)}</g>`;
      q.mark.append(g);
    }
    if (q && now > flupAt && world.phase === 'play') {
      flupAt = now + (firstOff ? 3000 : 1200);
      kit.tween(620, k => { q.wob = Math.abs(Math.sin(k * Math.PI * 2.5)) * (1 - k * 0.6); }, 'linear').then(() => { q.wob = 0; });
      if (!held) { sound.flup(); kit.after(190, sound.flup); }
    }
  }
  function loosenTimeout(h, dt) {
    h.still += dt;
    if (h.still < 2000 || h.own) return false;
    letGo();
    return true;
  }

  return {
    begin, end, grab, claim, ready, suck, stretch, fly, landed, demo, step, spare, aim,
    get rooster() { return rooster; },
    get held() { return held; },
    loosePoint: () => { const i = loosest(); return i >= 0 ? rooster.slot(i) : null; },
    cancel() { if (held) putBack(); },
    inReach(p) {
      if (!rooster || rooster.tall < 0.5) return false;
      const r = rooster.rest(), L = world.L, half = L.pos ? 0 : L.portrait ? 98 : 118;
      return distance(p, { x: r.x, y: r.y - 30 }) < L.circle(4) || (Math.abs(p.x - r.x) < half && p.y > r.y && p.y < r.y + 178);
    },
    fmt: f1,
  };
}
