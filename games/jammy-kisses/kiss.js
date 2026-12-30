// The kiss: press, stick, stretch, bonk, SMACK. One queue of jobs, one job at a time.
//   kiss   a new print for somebody who needs one   (fetch: the jam comes off the rooster first)
//   thrown a print the child has pulled off the rooster and let go
//   quilt  for a face that has enough: only the quilt gets kissed
import { LIFT, LIFT_LONG } from './sleeper.js';
import { clamp, distance, dough, ease, f1 } from './shapes.js';

export function createKisser(world) {
  const { kit, bruno, sound } = world;
  const { color, mix } = kit;
  const queue = [];
  let job = null, mmm = null, shownOnce = false;
  const blob = world.blob;

  const waiting = () => queue.length > 0;
  const next = job => { job.phaseT = 0; };
  const to = (j, phase) => { j.phase = phase; next(j); PHASES[phase].enter?.(j); };

  // --- from the hand and the story ---
  function add(j, first = false) {
    const face = j.face;
    Object.assign(j, { dx: 0, dy: 0, t: 0, stuck: 0, phaseT: 0, still: 0 });
    const late = !!job || waiting();
    if (first) queue.unshift(j); else queue.push(j);
    if (late && j.child && face) { face.offerQueued = true; if (face.mode === 'rest') { face.squashV = 6; if (!face.cover) face.setMood(world.pretending?.(face) ? 'pretend' : 'scrunch'); } }
    if (j.child) kit.sfx('pop', { vol: 0.3 });
    if (!job && !first) start();
    return j;
  }
  function kiss(face, opts = {}) {
    if (!opts.counted) face.n++;
    return add({ type: 'kiss', face, slot: face.n - 1, held: false, ...opts }, opts.first);
  }
  function quilt(face) {
    if (queue.some(q => q.type === 'quilt') || (job?.type === 'quilt' && job.face === face)) { face.squashV = 6; kit.sfx('pop', { vol: 0.3 }); return null; }
    face.quilted = (face.quilted || 0) + 1;
    return add({ type: 'quilt', face, child: true, held: true, sleepy: face.quilted > 1 });
  }

  // Something the story does with Bruno's lips, in its turn.
  function script(run) { return add({ type: 'script', face: null, run }); }

  function start() {
    job = queue.shift() || null;
    if (!job) return;
    bruno.busy = true;
    world.busySince = kit.now();
    to(job, job.type === 'script' ? 'script' : 'travel');
  }

  function finish() {
    if (job?.face?.mode === 'stuck') job.face.letGo();
    job = null;
    if (queue.length) return start();
    bruno.busy = false;
    bruno.freeAt = kit.now();
    blob.set('');
  }

  // --- where the lips go ---
  const contact = j => (j.type === 'quilt' ? j.face.cover ? { x: j.face.centre().x + j.face.cover.x, y: j.face.cover.top - 8 } : j.face.centre() : inside(j.face.cheekOut(j.slot, 16 + (j.stretch || 0))));
  const inside = p => ({ ...p, x: clamp(p.x, 56, world.L.w - 56) });
  function stuckTip(j) {
    if (j.type === 'quilt') return contact(j);
    // The lips follow only a third of the way, so the cheek is drawn out long and slanting.
    const out = j.face.cheekOut(j.slot, 18 + j.stretch), s = j.face.steer;
    return inside({ x: out.x - s.x * 0.62, y: out.y - s.y * 0.55 });
  }

  const PHASES = {
    script: { enter(j) { j.run(() => queue.length > 0).then(() => { j.over = true; }); }, step(j) { if (j.over) finish(); } },
    travel: {
      enter(j) {
        const quick = waiting(), at = world.kissPlace(j.face, j.type === 'quilt' ? 0 : j.slot % 2 ? 1 : -1);
        j.ms = quick ? 100 : 180;
        if (Math.abs(bruno.p.x - at.x) < 30 && Math.abs(bruno.p.y - at.y) < 24) j.ms = quick ? 50 : 90;
        bruno.goTo({ x: at.x, y: at.y, rot: at.rot }, j.ms);
        bruno.setFace(j.type === 'quilt' || j.own ? 'open' : 'half', [0, 1]);
        bruno.setBrow(0.5);
        if (j.type === 'quilt') { cover(j.face); return; }
        if (!j.thrown) j.face.offer(j.slot);
        if (!j.thrown && !j.fetch) startMmm();
      },
      step(j) {
        if (j.phaseT < j.ms) return;
        if (j.fetch) return to(j, 'suck');
        if (j.thrown) { j.face.offer(j.slot); if (!world.pull.ready(j)) return; return to(j, 'catch'); }
        to(j, 'shoot');
      },
    },
    // Round 4: the jar is empty, so the jam has to come off the rooster.
    suck: {
      enter(j) { world.pull.suck(j); bruno.puff = 1; j.suckMs = waiting() ? 100 : 180; startMmm(); sound.suck(j.suckMs + 200); },
      step(j) {
        const hold = j.held && !waiting() ? 400 : j.suckMs;
        world.pull.stretch(j, Math.min(1, j.phaseT / hold));
        if (j.phaseT >= hold) to(j, 'catch');
      },
    },
    catch: {
      enter(j) { j.ms = waiting() ? 180 : 300; world.pull.fly(j, j.ms); },
      step(j) {
        if (!j.caught) return;
        bruno.puff = 0;
        bruno.setLips(true);
        startMmm();
        to(j, 'shoot');
      },
    },
    shoot: {
      enter(j) {
        j.ms = waiting() ? 60 : 85;
        j.stretch = 0;
        sound.fwip();
        bruno.reach(() => (j.phase === 'stick' ? stuckTip(j) : contact(j)), j.ms);
      },
      step(j) { if (j.phaseT >= j.ms) to(j, 'stick'); },
    },
    stick: {
      enter(j) {
        j.face.stick();
        j.swungAt = 0;
        j.pops = 0;
        j.nextPop = 350;
        if (j.type !== 'quilt') blob.color(j.face.r.coat ? j.face.r.fur : j.face.r.fur);
        world.wagon?.kick?.(1.2, 0);
        world.onStick?.(j);
      },
      step(j, dt) {
        const f = j.face;
        j.stuck += dt;
        j.still = j.moved ? j.still + dt : 9999;
        j.moved = j.moved && j.still < 500;
        const k = clamp(j.stuck / 1600, 0, 1);
        f.liftGoal = f.onPost ? 60 + 25 * k : LIFT + (LIFT_LONG - LIFT) * k;
        if (j.type !== 'quilt') j.stretch += (90 * (1 - (1 - k) ** 2) + 4 - j.stretch) * ease(dt, 90);
        const at = world.kissPlace(f);
        bruno.p.y = at.y + (at.top - at.y) * k;
        bruno.puff = 0.25 * k;
        steer(j, dt);
        mmm?.set(j.stuck, clamp(f.steer.x / 80, -1, 1));
        if (f.r.slip && j.type === 'kiss' && !j.thrown && (j.stuck > j.nextPop || (Math.abs(f.steer.x) > 60 && j.stuck > j.nextPop - 300 && !j.sidePop))) slip(j);
        const least = waiting() ? 70 : !shownOnce && j.child && j.type === 'kiss' ? 900 : j.own?.ms || 120;
        if (j.stuck < least) return;
        const most = j.type === 'quilt' ? (j.sleepy ? 90 : 700) : j.still > 400 ? 1500 : 2700;
        if (!j.held || waiting() || j.stuck > most) release(j);
      },
    },
    hook: { // the goat's crooked tooth
      enter() { sound.tone({ type: 'sawtooth', from: 120, to: 340, ms: 240, vol: 0.09, low: 900 }); },
      step(j) {
        const k = Math.min(1, j.phaseT / j.face.r.hook);
        bruno.p.y = world.kissPlace(j.face).top - 26 * k;
        bruno.setFace('wide', [0, 1]);
        if (k < 1 && !waiting()) return;
        sound.twang();
        bruno.retract(70);
        bruno.setFace('squeeze');
        bruno.p.rot += 9;
        bruno.goTo({ rot: 0, y: world.kissPlace(j.face).y }, 260, 'back');
        j.face.react();
        kit.after(300, () => { if (!job) bruno.setFace('open'); });
        finish();
      },
    },
  };

  function startMmm() { mmm ||= sound.mmm(); }
  function stopMmm() { mmm?.stop(); mmm = null; }

  function slip(j) {
    if (Math.abs(j.face.steer.x) > 60) j.sidePop = true;
    sound.pop(j.pops++ % 6);
    j.stretch = -14;
    j.nextPop = j.stuck + j.face.r.slip;
    j.face.squashV = 9;
    j.face.part = null;
    bruno.flap = 0.8;
    world.glide(bruno, { flap: 0 }, 160, 'linear');
    kit.after(300, () => { j.sidePop = false; });
  }

  // The finger swings the dough; the first few units count most.
  const soft = (d, limit) => Math.sign(d) * limit * (1 - Math.exp(-Math.abs(d) / 28));
  function steer(j, dt) {
    const f = j.face;
    if (j.own?.steer) { const s = j.own.steer(j.stuck); j.dx = s; j.dy = 0; }
    const small = Math.hypot(j.dx, j.dy) < 3;
    const goal = small ? { x: 0, y: 0 } : { x: soft(j.dx, f.reach), y: soft(j.dy, 40) };
    const [lo, hi] = world.L.clampX, rest = f.rest().x;
    goal.x = clamp(goal.x, Math.min(0, lo - rest), Math.max(0, hi - rest));
    const e = ease(dt, 110);
    f.steer.x += (goal.x - f.steer.x) * e;
    f.steer.y += (goal.y - f.steer.y) * e;
    if (j.type !== 'quilt' && Math.abs(f.steer.x) > 8 && !f.onPost) f.setMood('scrunch');
    if (f.wagon) hits(j, f);
  }
  function hits(j, f) {
    const x = f.steer.x, dir = Math.sign(x), a = Math.abs(x);
    const limit = Math.abs((dir > 0 ? world.L.clampX[1] : world.L.clampX[0]) - f.rest().x);
    const reach = Math.min(58, Math.max(14, limit - 4));
    if (a < Math.min(40, reach * 0.7)) { j.armed = 0; if (j.ducked) unduck(j, true); return; }
    if (f.reach > 100 && a > 118 && j.armed === dir && !j.ducked) duck(j, f, dir);
    if (a < reach || j.armed === dir) return;
    j.armed = dir;
    if (j.child && Math.abs(j.dx) > 20) world.hasSwung = true;
    knock(f, f.wagon.neighbour(f, dir), dir);
  }
  function knock(f, other, dir) {
    const c = f.centre();
    if (other.kind === 'face') {
      const o = other.who, q = o.centre(), gap = { x: c.x - q.x, y: c.y - q.y }, d = Math.hypot(gap.x, gap.y) || 1;
      const go = clamp(d - 165 * f.scale, 12, 130);
      o.bonkedFrom((gap.x / d) * go, (gap.y / d) * go);
      kit.after(60, () => {
        sound.bonk();
        kit.sfx('giggle', { vol: 0.18, pitch: 1.2 });
        for (const s of [f, o]) { s.crossEyes(); s.squashV = 6; s.part = s.part || null; }
        const m = { x: (f.centre().x + o.centre().x) / 2, y: Math.min(f.centre().y, o.centre().y) - 10 };
        kit.puff(m.x, m.y, { n: 4 });
      });
    } else if (other.kind === 'post') {
      sound.tok();
      f.wagon.kick(2.4, dir);
      f.squashV = 6;
    } else {
      sound.cabbage();
      const cab = f.wagon.cabbages[other.bed];
      world.glide(cab, { off: dir * 34 }, 90).then(() => world.glide(cab, { off: 0 }, 420, 'back'));
      f.squashV = 5;
    }
  }
  function duck(j, f, dir) {
    const o = f.wagon.neighbour(f, dir);
    if (o.kind !== 'face') return;
    j.ducked = o.who;
    world.glide(o.who, { duck: 70 }, 110);
    kit.sfx('whoosh', { vol: 0.2, pitch: 1.4 });
  }
  function unduck(j, back) {
    const o = j.ducked;
    j.ducked = null;
    world.glide(o, { duck: 0 }, 160, 'back');
    if (back) kit.after(90, () => { sound.bonk(); o.crossEyes(); });
  }

  function release(j) {
    const f = j.face, held = j.stuck;
    stopMmm();
    if (j.child && j.type === 'kiss' && !waiting()) shownOnce = true;
    if (j.ducked) unduck(j, false);
    bruno.puff = 0;
    blob.set('');
    const pull = f.letGo();
    sound.smack(held, { soft: j.type === 'quilt', grand: j.aimed });
    if (held > 300 || pull > 30) kit.after(40, () => sound.boing(clamp(pull / 90 + held / 3000, 0.2, 1)));
    f.wagon?.kick(clamp(2 + held / 420, 2, 6), Math.sign(f.swing.from.x) * clamp(pull / 40, 0, 2.4));
    if (j.type === 'quilt') {
      if (j.sleepy) { bruno.retract(120); uncover(f); f.setMood('yawn'); world.showOff(f, true); }
      else { bruno.retract(130); uncover(f); world.showOff(f); }
      return finish();
    }
    f.shown++;
    f.setPrint(f.shown - 1, true);
    f.light(f.shown - 1, 520);
    f.offerQueued = false;
    f.setMood(world.pretending?.(f) ? 'pretend' : 'delighted');
    sound.sing(f.shown);
    if (j.child) world.given.push({ f, i: f.shown - 1 });
    const c = f.slot(f.shown - 1);
    kit.sparkle(c.x, c.y, { color: color.berry.light, n: 5 });
    if (f.r.slip && !j.pops) kit.after(110, () => { sound.pop(0); f.squashV = 8; });
    if (f.r.hook && !waiting()) { j.done = true; world.onSmack(j); bruno.tip.k = 1; world.afterJam?.(); return to(j, 'hook'); }
    f.react();
    bruno.retract();
    world.afterJam?.();
    world.onSmack(j);
    finish();
  }

  // --- the quilt over the head ---
  const flapFill = mix(color.lagoon.base, color.ink.base, 0.2);
  function cover(f) {
    if (f.cover) return;
    const el = world.svg('g');
    el.innerHTML = `<path class="sheet" fill="${flapFill}"/><path class="glint" fill="none" stroke="${mix(flapFill, '#ffffff', 0.3)}" stroke-width="12" stroke-linecap="round"/><path class="seam" fill="none" stroke="${mix(color.sand.light, color.ink.base, 0.12)}" stroke-width="5" stroke-dasharray="12 11" stroke-linecap="round"/>`;
    f.wagon.g.flaps.append(el);
    f.cover = { el, k: 0, x: 0, top: f.centre().y - 80 };
    kit.sfx('whoosh', { vol: 0.25 });
    world.glide(f.cover, { k: 1 }, 90);
  }
  function uncover(f) {
    const c = f.cover;
    if (!c) return;
    f.cover = null;
    c.el.remove();
  }
  function drawCover(f) {
    const c = f.cover, s = f.scale, at = f.centre(), b = f.base();
    const x = at.x - b.x, y = at.y - b.y, rest = f.place, foot = f.wagon.hemAt(f.bed) + 14;
    const stuck = job?.face === f && job.phase === 'stick';
    const peak = stuck ? 24 + 46 * Math.min(1, job.stuck / 500) : 0;
    c.top = at.y - (92 * s + peak) * c.k;
    const top = c.top - b.y, w = 122 * s;
    c.el.querySelector('.sheet').setAttribute('d', `M${f1(rest.x - w)} ${f1(foot)}C${f1(x - w)} ${f1(y + 40)} ${f1(x - w * 1.02)} ${f1(top + 30 + peak)} ${f1(x - 36)} ${f1(top + 12 + peak * 0.4)}Q${f1(x)} ${f1(top - 12)} ${f1(x + 36)} ${f1(top + 12 + peak * 0.4)}C${f1(x + w * 1.02)} ${f1(top + 30 + peak)} ${f1(x + w)} ${f1(y + 40)} ${f1(rest.x + w)} ${f1(foot)}Q${f1(rest.x)} ${f1(foot + 20)} ${f1(rest.x - w)} ${f1(foot)}Z`);
    c.el.querySelector('.glint').setAttribute('d', `M${f1(x - w * 0.72)} ${f1(y + 20)}Q${f1(x - w * 0.7)} ${f1(top + 50 + peak)} ${f1(x - 30)} ${f1(top + 34 + peak * 0.5)}`);
    c.el.querySelector('.seam').setAttribute('d', `M${f1(rest.x - w + 16)} ${f1(foot - 16)}Q${f1(rest.x)} ${f1(foot + 2)} ${f1(rest.x + w - 16)} ${f1(foot - 16)}`);
  }

  function step(dt) {
    if (!job && queue.length) start();
    if (job) {
      job.t += dt;
      job.phaseT += dt;
      PHASES[job.phase].step(job, dt);
    }
    const j = job;
    if (j?.phase === 'stick' && j.type !== 'quilt') {
      // The drawn-out cheek, from inside the head to the lips.
      const f = j.face, s = f.scale, a = f.cheekOut(j.slot, -26), b = bruno.tipAt || stuckTip(j), side = a.side;
      const len = distance(a, b), w = 74 * s * Math.sqrt(60 / Math.max(60, len));
      const bow = { x: side * Math.min(34, len * 0.3), y: 0 };
      const c1 = { x: a.x + (b.x - a.x) * 0.3 + bow.x, y: a.y + (b.y - a.y) * 0.3 }, c2 = { x: a.x + (b.x - a.x) * 0.7 + bow.x, y: a.y + (b.y - a.y) * 0.7 };
      blob.set(dough(a, c1, c2, b, t => w * (1 + 0.5 * (1 - t) ** 2 + 0.15 * t * t)));
    }
    world.sleepers().forEach(f => { if (f.cover) drawCover(f); });
  }

  return {
    kiss, quilt, script, step, waiting,
    thrown: j => add({ type: 'kiss', thrown: true, held: false, ...j }),
    get job() { return job; },
    get idle() { return !job && !queue.length; },
    pendingFor: f => (job?.face === f ? 1 : 0) + queue.filter(q => q.face === f).length,
    letGoAll() { if (job) job.held = false; queue.forEach(q => { q.held = false; }); },
    dropQuilts() { for (let i = queue.length - 1; i >= 0; i--) if (queue[i].type === 'quilt') queue.splice(i, 1); },
  };
}
