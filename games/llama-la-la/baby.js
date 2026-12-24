// The baby llama and its endless neck: up out of the top of the picture, and back in from the right.
import { clamp, dist, f, lerp, line, rig, sample, slices, smoothstep, spring, strip } from './shapes.js';
import { babyBodySvg, babyCoat, babyHeadSvg, SOUVENIRS } from './baby-art.js';

const SHORT = 20; // the neck it is born with
const TAIL = { x: 78, y: -10 };
const RISE = 88; // the head's place above the middle of the cloud
const LICK_NEAR = 120, LICK_DROP = 150;
const LICK_FROM = { x: 118, y: 0 }; // measured from the tail: only from the side the tongue can be seen to sweep over it
const LONG = { away: 130, tug: 40 }; // when the neck goes on by itself

const MIP = {
  spotty: kit => { kit.note('C6', { type: 'flute', ms: 130, vol: 0.6 }); kit.sfx('squeak', { pitch: 1.2, vol: 0.6 }); },
  stripy: kit => { kit.note('G5', { type: 'flute', ms: 70, vol: 0.5 }); kit.note('C6', { type: 'flute', ms: 90, vol: 0.6, delay: 120 }); kit.sfx('bubble', { pitch: 1.5, vol: 0.5 }); },
  tiny: kit => { kit.note('C2', { type: 'brass', ms: 420, vol: 1 }); kit.note('C3', { type: 'brass', ms: 420, vol: 0.5 }); },
};
const FAR_SOUNDS = {
  fish: ['splash', 'bubble'], pants: ['whoosh', 'boing'], chick: ['snore', 'squeak'], penguin: ['sneeze', 'shaker'], sock: ['slide', 'rustle'],
};

export function makeBaby(world, { coat, souvenir }) {
  const { kit, layout } = world;
  const { stage } = kit;
  const c = babyCoat(kit, coat);
  const size = coat === 'tiny' ? 0.75 : 1;

  // --- pictures, from back to front ---
  const picture = world.quiet(stage.add('', { layer: 'front' }));
  const add = (svg, o = {}) => stage.add(svg, { parent: picture, ...o });
  const neckSvg = `<path class="fur" fill="${c.fur}"/><path class="dark" fill="${c.shade}"/><path class="marks" fill="${c.mark}"/>`;
  const upNeck = add(neckSvg);
  const cloud = add(kit.art.cloud(230));
  const body = add(babyBodySvg(kit, coat), { scale: size });
  const head = add(babyHeadSvg(kit, coat), { scale: size });
  const backNeck = add(neckSvg, { opacity: 0 });
  const backHead = add(babyHeadSvg(kit, coat), { opacity: 0, scale: size });
  const tongue = add(`<path class="t" fill="${kit.color.coral.base}"/><path class="m" fill="none" stroke="${kit.color.coral.shade}" stroke-width="4" stroke-linecap="round"/>`);
  dress(backHead);
  const tailArt = body.find('.tail');
  const face = makeBabyFace(kit, head), backFace = makeBabyFace(kit, backHead);

  // --- what the child can hold ---
  const area = svg => stage.add(svg, { layer: 'front' });
  const whole = area('<circle r="90" fill="transparent"/><rect x="-90" width="240" fill="transparent"/>');
  const strip1 = area('<rect x="-75" width="150" fill="transparent"/>');
  const tailSpot = area('<circle r="75" fill="transparent"/>');
  const far = area('<path class="line" fill="none" stroke="#000" stroke-opacity="0" stroke-width="150" pointer-events="stroke"/><circle r="90" fill="transparent"/>');
  const switchOff = s => { s.el.setAttribute('pointer-events', 'none'); };
  [strip1, tailSpot, far].forEach(switchOff);

  const height = spring(3.2, 0.32, SHORT); // of the head above its cloud
  const wag = spring(3.5, 0.18);
  const hop = spring(3.4, 0.3);
  const place = { x: 0, y: 0 }; // the returned head, measured from the tail
  let bulges = [];
  let grab = null, mipLeft = 1200; // grab: how the short neck is being pulled
  let scroll = 0;

  const b = {
    phase: 'born', // short, running, gone, back, licking, done
    grown: 0, // 0…1: how much of the way out of the picture the running neck has done
    touches: 0,
    onRun: null, onLick: null,
    x: () => layout.baby().x,
    tail: () => { const p = layout.baby(); return { x: p.x + TAIL.x * size, y: p.y + TAIL.y * size }; },
    get handle() { return whole; },
    get farHandle() { return far; },
    headAt: () => (b.phase === 'back' || b.phase === 'licking' || b.phase === 'done' ? { x: backHead.x, y: backHead.y } : { x: head.x, y: head.y }),
    front() { [picture, whole, strip1, tailSpot, far].forEach(s => s.front()); },
    mip() {
      MIP[coat](kit);
      const now = b.phase === 'done' ? backFace : face;
      now.say(300);
      hop.v -= 260;
    },
    async born(from) {
      const to = layout.baby();
      whole.set(to);
      let k = 0;
      flying = { from, k: () => k };
      step(0, world.t); // on its way before it is painted for the first time
      await kit.tween(700, q => { k = q; }, 'linear');
      flying = null;
      hop.v = 260;
      kit.sfx('boing');
      kit.puff(to.x, to.y + 60, { n: 10 });
      cloud.squash();
      b.phase = 'short';
    },
    // One jump of the neck, up towards (and past) the top of the picture.
    stretchTo(k) {
      b.grown = k;
      hop.v += 90;
    },
    // A squeeze travels along the neck: up and out, or home from the other side.
    squeeze(s, dir = 1, speed = 1 / 700) { bulges.push({ s, dir, speed }); },
    async comeBack() {
      b.phase = 'back';
      switchOff(whole);
      const stop = layout.babyStops(), t = b.tail();
      Object.assign(place, { x: stop.x - t.x, y: stop.y - t.y });
      const away = () => stage.view.x + stage.view.w + 160 - layout.babyStops().x;
      sliding = away();
      drawBack(0, world.t); // beyond the edge before it is painted for the first time
      backHead.set({ opacity: 1 });
      backNeck.set({ opacity: 1 });
      backFace.say(400);
      await kit.tween(500, k => { sliding = away() * (1 - k); }, 'back');
      sliding = 0;
      far.el.removeAttribute('pointer-events');
      tailSpot.el.removeAttribute('pointer-events');
      far.ctl.home = null;
      ready = true;
    },
    get ready() { return ready; },
    faraway() { kit.sfx(FAR_SOUNDS[souvenir][farCount++ % 2], { vol: 0.25, pitch: 1.15 }); },
    sidle, lick, swallow, gulpDown, cheer,
    step,
  };
  let flying = null, sliding = 0, ready = false, farCount = 0, lickAt = null, wakeChick = false;

  // --- touch ---
  // Drags only take notes here, for a quick flick may begin and end between two frames.
  kit.drag(whole, {
    lift: 1, quiet: true,
    onGrab: () => { grab = { from: whole.y, y: whole.y, height: height.value, most: 0 }; },
    onMove: () => { grab.y = whole.y; },
  });
  kit.tap(whole, () => { if (b.phase === 'short') b.mip(); else touchNeck(whole.y); });
  function touchNeck(y) {
    const p = layout.baby();
    b.touches++;
    kit.sfx('squeak', { pitch: kit.rand(0.9, 1.3) });
    b.squeeze(clamp((p.y - y) / Math.max(200, p.y - (stage.view.y - 200)), 0, 0.9));
    if (b.phase === 'running' || b.phase === 'gone') kit.after(320, b.faraway);
  }
  kit.tap(strip1, pt => { touchNeck(pt.y); });
  kit.tap(tailSpot, () => {
    wag.v += 1500;
    kit.sfx('squeak', { pitch: 1.4 });
    if (b.phase !== 'back' || !ready) { if (b.phase !== 'back') hop.v -= 160; return; }
    backFace.tongueOut(700);
    creep();
  });
  far.ctl = kit.drag(far, {
    lift: 1, quiet: true,
    onGrab: () => { b.farHeld = true; },
    onMove: () => { if (b.phase === 'back') store(far); },
  });
  kit.tap(far, () => {
    if (b.phase !== 'back') { touchNeck(400); return; }
    backFace.tongueOut(500);
    b.faraway();
  });
  function store(p) {
    const q = layout.inside(p), t = b.tail();
    place.x = q.x - t.x;
    place.y = q.y - t.y;
    far.ctl.home = q;
  }
  const farAt = () => { const t = b.tail(); return layout.inside({ x: t.x + place.x, y: t.y + place.y }); };
  // The head can't resist and comes a little nearer to the tail.
  function creep() {
    const d = Math.hypot(place.x, place.y);
    const k = Math.max(0, d - 50) / d;
    const from = { ...place };
    kit.tween(320, q => {
      if (far.dragging || b.phase !== 'back') return;
      place.x = from.x * lerp(1, k, q);
      place.y = from.y * lerp(1, k, q);
    }, 'back').then(() => { if (b.phase === 'back' && Math.hypot(place.x, place.y) <= LICK_DROP) startLick(); });
  }
  function startLick() {
    if (b.phase !== 'back') return;
    b.phase = 'licking';
    switchOff(far);
    b.onLick?.();
  }

  // --- the great lick ---
  // Brought from above or below, the head would cover the tail: first it swings round to the right of it.
  function sidle() {
    const was = { ...place };
    const way = dist(was, LICK_FROM);
    if (way < 40) return null;
    backFace.hold({ open: 0.5, lookX: -1 });
    return kit.tween(clamp(way * 1.8, 120, 300), k => {
      place.x = lerp(was.x, LICK_FROM.x, k);
      place.y = lerp(was.y, LICK_FROM.y, k);
    }, 'inOut');
  }
  async function lick() {
    const stop = LICK_FROM;
    const was = { ...place };
    backFace.hold({ open: 0.9, lookX: -1 });
    await kit.tween(380, k => {
      const q = smoothstep(k * 2);
      place.x = lerp(was.x, stop.x, q);
      place.y = lerp(was.y, stop.y, q);
      lickAt = { out: Math.sin(Math.PI * Math.min(1, k * 1.05)), up: k };
      wag.value = -28 * Math.sin(Math.PI * k);
    }, 'linear');
    lickAt = null;
    backFace.hold({ open: 0, happy: true, puff: 1 });
    wag.v = 700;
  }
  // The news travels back along the neck, off to the right …
  function swallow() { bulges.push({ s: 1, dir: -1, speed: 1 / 420, far: true }); }
  // … and drops in again from the top, down into the body.
  function gulpDown() { bulges.push({ s: 1, dir: -1, speed: 1 / 260 }); }
  function cheer() {
    b.phase = 'done';
    wakeChick = true;
    backHead.find('.chick-open')?.setAttribute('display', 'inline');
    backHead.find('.chick-shut')?.setAttribute('display', 'none');
    backFace.hold({ open: 1.1, happy: true, earsUp: 1 });
    MIP[coat](kit);
    hop.v = -1500;
    wag.v = 2200;
    kit.after(700, () => backFace.hold({ open: 0.45, happy: true }));
  }

  // --- every frame ---
  function pullShort(dt) {
    const p = layout.baby();
    const base = p.y - RISE * size;
    if (grab) {
      const len = Math.max(SHORT, grab.height + grab.from - grab.y);
      height.jump(len);
      grab.most = Math.max(grab.most, len - grab.height);
      if (len - SHORT >= LONG.away) return run();
      if (!whole.dragging) {
        const { most } = grab;
        grab = null;
        if (most >= LONG.tug) return run();
        if (most > 14) { height.v = -60; kit.sfx('boing', { vol: 0.4, pitch: 1.3 }); }
      }
    }
    if (!whole.dragging) {
      whole.set({ x: p.x, y: base - height.value + SHORT });
      if ((mipLeft -= dt) < 0) { mipLeft = 3000; b.mip(); }
    }
    const rect = whole.find('rect');
    rect.setAttribute('height', f(Math.max(60, p.y + 60 - whole.y)));
  }
  function run() {
    b.phase = 'running';
    b.runFrom = height.value;
    switchOff(whole);
    strip1.el.removeAttribute('pointer-events');
    tailSpot.el.removeAttribute('pointer-events');
    b.onRun?.();
  }

  // How long the neck has to be to leave this screen. Children turn tablets, so it is asked all the time.
  const outside = () => layout.baby().y - RISE - (layout.top - 200);
  const headIsOut = () => !['born', 'short', 'running'].includes(b.phase);

  function step(dt, t) {
    const p = layout.baby();
    if (b.phase === 'short') pullShort(dt);
    if (b.phase === 'running') height.goal = lerp(b.runFrom, outside(), b.grown);
    if (headIsOut()) {
      height.goal = outside();
      if (Math.abs(height.value - height.goal) > 150) height.jump(height.goal); // the screen was turned
    }
    slices(dt, s => { height.step(s); wag.step(s); hop.step(s); });
    if (hop.value > 14) { hop.value = 14; hop.v *= -0.4; }
    bulges.forEach(q => { q.s += q.dir * q.speed * dt; });
    bulges = bulges.filter(q => q.s > -0.1 && q.s < 1.1);
    if (b.phase === 'gone') scroll += dt * 1.1;

    let at = { x: p.x, y: p.y + hop.value, rot: 0 };
    if (flying) {
      const k = flying.k();
      at = { x: lerp(flying.from.x, p.x, k), y: lerp(flying.from.y, p.y, k) - Math.sin(Math.PI * k) * 150, rot: 360 * k };
      head.set({ scale: size * lerp(0.6, 1, k) });
    }
    const air = Math.max(0, -hop.value);
    cloud.set({ x: p.x + 6, y: p.y + 74, scale: 0.9 });
    body.set({ x: at.x, y: at.y, rot: at.rot + (air > 20 ? 6 * Math.sin(t / 40) : 0) });
    tailArt.setAttribute('transform', `translate(${TAIL.x} ${TAIL.y}) rotate(${f(wag.value + 4 * Math.sin(t / 420))})`);
    const top = { x: at.x + 5 * Math.sin(t / 500), y: at.y - RISE * size - height.value + SHORT };
    const out = headIsOut() || (b.phase === 'running' && top.y < layout.top - 120);
    head.set({ x: top.x, y: top.y, rot: at.rot + 3 * Math.sin(t / 700), opacity: out ? 0 : 1 });
    face.show({ lookY: b.phase === 'short' ? -1 : -0.6, open: b.phase === 'running' ? 0.7 : 0 }, dt);
    if (!flying) drawUp(at, top, t);
    placeAreas(p);
    if (b.phase === 'back' || b.phase === 'licking' || b.phase === 'done') drawBack(dt, t);
  }

  function placeAreas(p) {
    const y = stage.view.y - 60;
    strip1.set({ x: p.x, y: 0 });
    strip1.find('rect').setAttribute('y', f(y));
    strip1.find('rect').setAttribute('height', f(p.y + 60 - y));
    tailSpot.set(b.tail());
  }

  const wide = (list, base) => q => (base / 2) * size + list.reduce((a, g) => a + 20 * size * Math.exp(-(((q - g.s) / 0.045) ** 2)), 0);

  function drawUp(at, top, t) {
    const root = { x: at.x, y: at.y - 10 * size };
    const len = root.y - top.y;
    const wave = Math.min(10, len / 60);
    const curve = q => ({ x: lerp(root.x, top.x, q) + Math.sin(q * 9 - t / 260) * wave * Math.sin(Math.PI * Math.min(1, q * 3)), y: lerp(root.y, top.y + 14 * size, q) });
    drawNeck(upNeck, curve, len, bulges.filter(q => !q.far), 38);
  }

  function drawBack(dt, t) {
    const at = farAt();
    if (far.dragging) { if (dist(at, b.tail()) <= LICK_NEAR) startLick(); } else {
      if (b.farHeld && dist(at, b.tail()) <= LICK_DROP) startLick();
      b.farHeld = false;
      far.set(at);
    }
    const hx = at.x + sliding, hy = at.y + 4 * Math.sin(t / 480) + (b.phase === 'done' ? hop.value * 0.6 : 0);
    const v = stage.view;
    const right = v.x + v.w + 200;
    const from = { x: right, y: hy - 130 };
    const bend = [from, { x: lerp(hx, right, 0.55), y: hy - 150 }, { x: hx + 170, y: hy + 60 }, { x: hx + 18 * size, y: hy + 16 * size }];
    const curve = q => {
      const m = 1 - q;
      const w = [m ** 3, 3 * m * m * q, 3 * m * q * q, q ** 3];
      return { x: bend.reduce((a, p, i) => a + p.x * w[i], 0), y: bend.reduce((a, p, i) => a + p.y * w[i], 0) };
    };
    drawNeck(backNeck, curve, dist(from, at), bulges.filter(q => q.far), 38);
    backHead.set({ x: hx, y: hy, rot: -5 + 3 * Math.sin(t / 620) });
    const lx = b.tail().x - hx;
    backFace.show({ lookX: clamp(lx / 60, -1, 1), lookY: 0.2 }, dt);
    drawTongue({ x: hx, y: hy + 27 * size });
    const pts = sample(curve, 10).map(p => ({ x: p.x - far.x, y: p.y - far.y }));
    far.find('.line').setAttribute('d', line(pts));
    const swim = backHead.find('.swim');
    if (swim) swim.setAttribute('transform', `translate(${f(9 * Math.sin(t / 420))} ${f(4 * Math.sin(t / 300))})`);
    const wave = backHead.find('.wave');
    if (wave) wave.setAttribute('transform', `rotate(${f(16 * Math.sin(t / 110) - 8)} 22 -10)`);
    if (wakeChick) backHead.find('.chick')?.setAttribute('transform', `translate(0 ${f(-6 * Math.abs(Math.sin(t / 90)))})`);
  }

  // Spots, stripes or zigzags are counted from the head, so they run along with it.
  function drawNeck(sprite, curve, len, list, base) {
    const n = clamp(Math.round(len / 34), 3, 34);
    const pts = sample(curve, n);
    const half = wide(list, base);
    sprite.find('.fur').setAttribute('d', strip(pts, q => -half(q), half));
    sprite.find('.dark').setAttribute('d', strip(pts, q => half(q) * 0.36, half));
    const gap = 58;
    let d = '';
    for (let u = 40 + (scroll % (gap * 2)) - gap * 2, i = 0; u < len; u += gap, i++) {
      const q = 1 - u / len;
      if (q < 0.03 || u < 34) continue;
      const p = pointOn(pts, q);
      const w = half(q);
      if (coat === 'stripy') d += band(p, w, 9);
      else if (coat === 'spotty') d += spot(p.x + p.nx * w * (i % 2 ? 0.42 : -0.38), p.y + p.ny * w * (i % 2 ? 0.42 : -0.38), 12);
      else d += zag(p, w, 6, 7);
    }
    sprite.find('.marks').setAttribute('d', d);
  }

  function drawTongue(mouth) {
    if (!lickAt) {
      tongue.set({ opacity: 0 });
      return;
    }
    const t = b.tail();
    const tip = { x: lerp(mouth.x, t.x - 14, lickAt.out), y: lerp(mouth.y, t.y + 34 - 84 * lickAt.up, lickAt.out) };
    const curve = q => ({ x: lerp(mouth.x, tip.x, q), y: lerp(mouth.y, tip.y, q) + Math.sin(Math.PI * q) * 30 * (1 - lickAt.up * 1.6) });
    const pts = sample(curve, 10);
    tongue.set({ opacity: 1 });
    const half = q => (12 + 9 * q) * Math.sqrt(Math.max(0, 1 - Math.max(0, (q - 0.82) / 0.18) ** 2)) * size;
    tongue.find('.t').setAttribute('d', strip(pts, q => -half(q), half));
    tongue.find('.m').setAttribute('d', line(pts.slice(1, 9)));
  }

  function dress(sprite) {
    const s = SOUVENIRS[souvenir](kit);
    sprite.find('.hat').innerHTML = s.front;
    if (s.ear) sprite.find('.ear-r').insertAdjacentHTML('beforeend', s.ear);
    if (s.earsOut) sprite.find('.hat').after(sprite.find('.ear-l').parentNode, sprite.find('.ear-r').parentNode);
  }
  return b;
}

const pointOn = (pts, q) => {
  const at = clamp(q, 0, 0.9999) * (pts.length - 1), i = Math.floor(at), k = at - i;
  const a = pts[i], c = pts[i + 1];
  return { x: lerp(a.x, c.x, k), y: lerp(a.y, c.y, k), nx: a.nx, ny: a.ny };
};
const spot = (x, y, r) => `M${f(x - r)} ${f(y)}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
const band = (p, w, h) => { // across the neck; (ny, -nx) runs along it
  const at = (a, along) => `${f(p.x + p.nx * a + p.ny * along)} ${f(p.y + p.ny * a - p.nx * along)}`;
  return `M${at(-w, -h)}Q${at(0, -h - 7)} ${at(w, -h)}L${at(w, h)}Q${at(0, h - 7)} ${at(-w, h)}Z`;
};
const zag = (p, w, h, rise) => { // across the neck too, but pointing towards the head
  const at = (a, along) => `${f(p.x + p.nx * a + p.ny * along)} ${f(p.y + p.ny * a - p.nx * along)}`;
  return `M${at(-w, -h - rise)}L${at(0, rise - h)}L${at(w, -h - rise)}L${at(w, h - rise)}L${at(0, h + rise)}L${at(-w, h - rise)}Z`;
};

// A simpler face than the grown-ups': dot eyes, two milk teeth.
function makeBabyFace(kit, sprite) {
  const r = rig({ open: spring(6, 0.4), lookX: spring(4, 0.7), lookY: spring(4, 0.7), ears: spring(4, 0.25, 12), tongue: spring(5, 0.5) });
  const find = sel => sprite.find(sel);
  const el = Object.fromEntries(['.mouth', '.jaw', '.lick', '.open', '.happy', '.teeth', '.ear-l', '.ear-r'].map(s => [s, find(s)]));
  let talking = 0, lolling = 0, held = {};
  return {
    say(ms) { talking = ms; },
    tongueOut(ms) { lolling = ms; },
    hold(mood) { held = mood; lolling = 0; },
    show(goals, dt) {
      talking = Math.max(0, talking - dt);
      lolling = Math.max(0, lolling - dt);
      const g = { ears: 12, tongue: lolling > 0 ? 1 : 0, ...goals, ...held };
      if (talking > 0) g.open = 0.8;
      if (lolling > 0) g.open = 0.4;
      if (held.earsUp) g.ears = -8;
      const a = r.chase(g, dt);
      el['.happy'].setAttribute('display', g.happy ? 'inline' : 'none');
      el['.open'].setAttribute('display', g.happy ? 'none' : 'inline');
      el['.open'].setAttribute('transform', `translate(${f(a.lookX * 6)} ${f(a.lookY * 5)})`);
      el['.ear-l'].setAttribute('transform', `rotate(${f(-a.ears)})`);
      el['.ear-r'].setAttribute('transform', `rotate(${f(a.ears)})`);
      drawBabyMouth(el, Math.max(0, a.open), Math.max(0, a.tongue));
    },
  };
}

function drawBabyMouth(el, open, tongue) {
  const y = 25;
  if (open < 0.08) {
    el['.mouth'].setAttribute('d', `M-11 ${y}Q-5 ${y + 6} 0 ${y + 1}Q5 ${y + 6} 11 ${y}`);
    el['.mouth'].setAttribute('fill', 'none');
    el['.mouth'].setAttribute('stroke', '#2B2350');
    el['.mouth'].setAttribute('stroke-width', '4');
    el['.jaw'].setAttribute('d', '');
    el['.lick'].setAttribute('d', '');
    el['.teeth'].setAttribute('transform', `translate(0 ${y + 3})`);
    return;
  }
  const w = 10 + 10 * Math.min(1.2, open), h = 5 + 26 * open;
  el['.mouth'].setAttribute('d', `M${f(-w)} ${y}Q0 ${y - 5} ${f(w)} ${y}C${f(w * 1.1)} ${f(y + h * 0.7)} ${f(w * 0.7)} ${f(y + h)} 0 ${f(y + h)}C${f(-w * 0.7)} ${f(y + h)} ${f(-w * 1.1)} ${f(y + h * 0.7)} ${f(-w)} ${y}Z`);
  el['.mouth'].setAttribute('fill', '#4A1B45');
  el['.mouth'].setAttribute('stroke', 'none');
  const j = w + 9, b = y + h + 7;
  el['.jaw'].setAttribute('d', `M${f(-j)} 16H${f(j)}C${f(j)} ${f(b * 0.85)} ${f(j * 0.6)} ${f(b)} 0 ${f(b)}C${f(-j * 0.6)} ${f(b)} ${f(-j)} ${f(b * 0.85)} ${f(-j)} 16Z`);
  const t = w * 0.55, root = y + h * 0.5, tip = y + h - 2 + tongue * 34;
  el['.lick'].setAttribute('d', `M${f(-t * 0.8)} ${f(root)}Q0 ${f(root - 6)} ${f(t * 0.8)} ${f(root)}L${f(t)} ${f(tip - 7)}C${f(t)} ${f(tip + 3)} ${f(-t)} ${f(tip + 3)} ${f(-t)} ${f(tip - 7)}Z`);
  el['.teeth'].setAttribute('transform', `translate(0 ${y - 3})`);
}
