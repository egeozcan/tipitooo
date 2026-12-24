// One cloud llama. Its neck is a slide whistle: the hum is always the pitch of where the head really is.
import { clamp, dist, f, lerp, sample, smoothstep, slices, spring, strip } from './shapes.js';
import { bellSvg, bodySvg, coatOf, headSvg, SINGERS } from './llama-art.js';
import { makeFace } from './llama-face.js';
import { hzAt, makeVoice, NOTES } from './notes.js';

const PULL = 14; // stage units before a touch counts as a pull
const STRETCH = 0.6; // how far past the ends a neck gives, in notes
const GIVE = 1 / 3;
const LOOSE = { hz: 4, damping: 0.15 }; // let go: mwo-wo-wo-woing
const HELD = { hz: 12, damping: 1 }; // in the hand: right behind the finger
const SLIDE = { hz: 2.6, damping: 0.5 }; // glides into the note it has found
const SLIDE_MS = 420;
const FADE = 500;
const YANK = { notes: 2, ms: 160, rest: 700 };

export function makeLlama(world, name, seat) {
  const { kit, layout, groups } = world;
  const { stage } = kit;
  const who = SINGERS[name];
  const coat = coatOf(kit, name);

  const neck = stage.add(`<path class="fur" fill="${coat.fur}"/><path class="dark" fill="${coat.shade}"/><path class="wool" fill="none" stroke="${coat.light}" stroke-width="6" stroke-linecap="round"/>`, { parent: groups.necks });
  const body = stage.add(bodySvg(kit, name), { parent: groups.bodies });
  const bell = name === 'olive' ? stage.add(bellSvg(kit), { parent: groups.headsBehind }) : null;
  const head = stage.add(headSvg(kit, name), { parent: groups.headsBehind });
  const face = makeFace(head, name);
  const voice = makeVoice(kit, name);
  const part = { fur: neck.find('.fur'), dark: neck.find('.dark'), wool: neck.find('.wool'), footL: body.find('.foot-l'), footR: body.find('.foot-r') };

  const handle = stage.add('<circle fill="transparent"/><rect fill="transparent"/>', { layer: 'front' });
  const grip = { circle: handle.find('circle'), rect: handle.find('rect') };

  const neckSpring = spring(LOOSE.hz, LOOSE.damping);
  const dip = spring(4.5, 0.3); // the bounce of somebody landing on it, in stage units
  const bow = spring(2.6, 0.25);
  const tilt = spring(3, 0.35);
  const lean = spring(1.6, 0.6);
  const tiptoe = spring(3.5, 0.45);

  const l = {
    name, voice, handle, head, body, neck, face,
    note: 0, // where the head really is
    home: 0, // the note it rests on
    seat: { from: seat, to: seat, k: 1 },
    asleep: false,
    held: false, // a finger is on it
    pulling: false, // and has moved
    lock: null, // { note, raw }: it has found its note, for the rest of this pull it only gives a little
    act: null, // a strain, sneeze or yawn: { ms, t, offset(k), done }
    mood: {}, // what the story wants its face to do
    dull: null, // { lean } while a neighbour is just as high, which is boring
    slip: 0, // notes between the finger and the head, when it had to move under a finger that rests on it
    crown: 0, // how far above its head it can be grabbed, too
    bulges: [],
    bowed: 0, // 0…1, taking a bow
    carrying: 0, // 0…1, the Egg stands on its head
    yankRest: 0, flap: 0, spin: 0, singLeft: 0, level: 0, taps: 0, sinceLetGo: 9999,
  };
  l.ctl = kit.drag(handle, {
    lift: 1,
    quiet: true, // the settling note is the sound of letting go
    onGrab: () => { l.touched = true; l.grabY = l.fingerY = handle.y; },
    onMove: () => { l.fingerY = handle.y; },
  });

  // --- where things are ---
  l.x = () => lerp(layout.seatX(l.seat.from), layout.seatX(l.seat.to), l.seat.k);
  l.scale = () => lerp(layout.seatScale(l.seat.from), layout.seatScale(l.seat.to), l.seat.k);
  l.baseY = () => layout.headY(l.note) + dip.value + (l.asleep ? 35 * l.scale() * l.slump : 0);
  l.slump = 0; // 0…1, how far a sleeper has sunk onto its cloud
  l.aloft = 0; // stage units above its place, while it drops in from the sky
  l.inAir = true; // whether it was drawn (and can be touched) up there: `aloft` is a frame ahead of that
  l.at = () => ({ x: head.x, y: head.y });
  l.target = note => ({ x: l.x(), y: layout.headY(note) });
  l.moveTo = (to, ms = 600, ease = 'back') => {
    l.seat = { from: l.seat.k > 0.5 ? l.seat.to : l.seat.from, to, k: 0 };
    const mine = l.seat;
    return kit.tween(ms, k => { mine.k = k; }, ease);
  };

  // --- things it can be told ---
  l.sing = ms => { l.singLeft = Math.max(l.singLeft, ms); };
  l.hush = () => { l.singLeft = 0; };
  l.press = units => { dip.v += units * 42; };
  l.nudge = v => { bow.v += v; };
  // Whoever is being pulled stays with its finger, so ask `pulling` first. A finger that only rests on it does not hold it.
  l.settle = note => {
    if (l.held) l.slip += note - l.home;
    l.home = note;
    l.act = null;
  };
  l.perform = act => {
    l.act?.done?.(true);
    l.act = { t: 0, ...act };
  };

  // Reaches towards something it can't quite get to: tiptoe (or a crouch), trembling, flop.
  l.strain = (dir, { size = STRETCH, onFlop } = {}) => l.perform({
    kind: 'strain', ms: 1050, dir,
    offset: k => dir * size * (k < 0.3 ? smoothstep(k / 0.3) : k < 0.72 ? 1 + 0.05 * Math.sin(k * 190) : 0),
    marks: [[0.72, () => { l.press(-dir * 5); onFlop?.(); }]],
  });
  l.sneeze = (limit = 0.5) => {
    if (l.act?.kind === 'sneeze') return;
    kit.sfx('sneeze');
    l.perform({
      kind: 'sneeze', ms: 900,
      offset: k => (k < 0.45 ? -0.12 * smoothstep(k / 0.45) : k < 0.62 ? limit : 0),
      marks: [[0.47, () => {
        l.flap = 500;
        kit.puff(head.x, head.y + 34 * l.scale(), { n: 7 });
        body.squash();
      }]],
    });
  };
  l.yawn = (notes = 2) => {
    l.perform({ kind: 'yawn', ms: 1900, offset: k => notes * Math.sin(Math.PI * smoothstep(k)) });
    l.sing(1500);
  };

  // A bulge runs from where the neck was touched up to the head.
  l.squeeze = from => {
    if (l.bulges.length < 5) l.bulges.push({ s: clamp(from, 0, 0.9) });
    kit.sfx('squeak', { pitch: kit.rand(0.9, 1.15) });
  };
  l.puffBody = (x, y) => {
    kit.puff(x, y, { n: 7, color: coat.cloudLight });
    kit.sfx('rustle');
    body.squash();
    bow.v += kit.rand(-1, 1) * 160;
  };

  // --- touch ---
  function poke(pt) {
    if (world.egg.poke(pt)) return;
    if (world.scene?.poke?.(l, pt)) return;
    const s = l.scale();
    l.taps++;
    if (l.asleep) return world.scene?.snort?.(l);
    if (dist(pt, l.at()) < 60 * s + 8) {
      l.sing(400);
      kit.note(NOTES[clamp(Math.round(l.note), 0, 4)], { type: 'marimba', vol: 0.25 });
      head.pop();
      l.flap = 160;
    } else if (pt.y < layout.rootY) {
      const root = layout.rootY;
      l.squeeze((root - pt.y) / Math.max(60, root - head.y));
    } else {
      l.puffBody(pt.x, pt.y);
      l.bodyTap = true;
    }
  }
  l.tap = kit.tap(handle, pt => { poke(pt); }); // returns nothing, or the kit would wait for it

  const rubber = raw => {
    if (l.lock) return l.lock.note + clamp((raw - l.lock.raw) * 0.16, -0.35, 0.35);
    if (raw > 4) return 4 + Math.min(STRETCH, (raw - 4) * GIVE);
    const sink = (30 * l.scale()) / layout.step;
    return raw < 0 ? -Math.min(sink, -raw * GIVE) : raw;
  };

  let bellSwing = 0;
  const track = []; // recent heights, to notice a yank
  function feelYank(t) {
    track.push({ t, note: l.note });
    while (track.length && t - track[0].t > YANK.ms) track.shift();
    if (l.yankRest > 0 || Math.abs(l.note - track[0].note) < YANK.notes || !l.pulling) return;
    l.yankRest = YANK.rest;
    l.yodel = 360;
    l.flap = 520;
  }

  // A touch may begin, move and end between two frames, so the drag only takes notes and this reads them.
  function touch() {
    const down = handle.dragging || l.touched;
    l.touched = false;
    if (!down && !l.held) return;
    if (!l.held) {
      l.held = true;
      l.reach = l.slip = 0;
      track.length = 0;
    }
    l.reach = Math.max(l.reach, Math.abs(l.fingerY - l.grabY));
    if (!l.pulling && l.reach >= PULL) {
      l.pulling = true;
      l.act = null;
      l.pulledFrom = l.note;
      world.scene?.onPull?.(l);
    }
    l.raw = layout.noteAt(l.fingerY) + l.slip;
    if (!down) lift();
  }
  function lift() {
    l.held = false;
    const pulled = l.pulling;
    l.pulling = false;
    if (pulled) letGo();
    else if (l.bodyTap && !l.asleep && l.taps % 3 === 0) world.scene?.onSneeze?.(l) ?? l.sneeze();
    l.bodyTap = false;
    l.lock = null;
  }
  function letGo() {
    // Where the finger was, not the head: after a quick flick the neck is still on its way.
    const nearest = l.lock ? l.lock.note : clamp(Math.round(l.raw), 0, 4);
    l.home = world.scene?.snap?.(l, nearest) ?? nearest;
    // Like a rubber band: always at least a few swings, however gently it was let go.
    const far = l.note - l.pulledFrom;
    neckSpring.v -= Math.sign(far) * clamp(3 + 2.5 * Math.abs(far), 3, 11);
    l.sing(420);
    l.sinceLetGo = 0;
    world.scene?.onLetGo?.(l);
  }

  // --- every frame ---
  function runAct(dt) {
    const a = l.act;
    if (!a) return 0;
    const before = a.t / a.ms;
    a.t += dt;
    const k = a.t / a.ms;
    for (const [at, fn] of a.marks || []) if (before < at && k >= at) fn();
    if (k >= 1) {
      if (l.act === a) l.act = null;
      a.done?.();
      return 0;
    }
    return a.offset(k);
  }

  function move(dt) {
    const found = l.lock && (l.lock.age = (l.lock.age || 0) + dt) < SLIDE_MS;
    Object.assign(neckSpring, found ? SLIDE : l.pulling ? HELD : LOOSE);
    const extra = runAct(dt);
    neckSpring.goal = l.pulling ? rubber(l.raw) : l.home + extra;
    slices(dt, s => {
      neckSpring.step(s);
      dip.step(s);
      bow.goal = clamp(-neckSpring.v * 2.4, -18, 18) * (l.x() > stage.w / 2 ? 1 : -1);
      bow.step(s);
      lean.step(s);
      tilt.step(s);
      tiptoe.step(s);
    });
    const was = l.note;
    l.note = neckSpring.value;
    l.speed = neckSpring.v;
    brushWisps(was, l.note);
  }

  function brushWisps(a, b) {
    if (!l.pulling) return;
    for (let n = 0; n < 5; n++) if ((a < n) !== (b < n)) world.scenery.twang(n, 0.1);
  }

  function hum(dt) {
    l.singLeft = Math.max(0, l.singLeft - dt);
    const loud = l.pulling || l.singLeft > 0;
    l.level = loud ? Math.min(1, l.level + dt / 40) : Math.max(0, l.level - dt / FADE);
    if (l.level === 1 && loud) l.sung = (l.sung || 0) + dt;
    if (!l.level) l.sung = 0;
    let hz = hzAt(layout.noteAt(l.baseY()));
    if (l.yodel > 0) {
      hz *= [1, 2, 1.5, 2][Math.floor((360 - l.yodel) / 90)] ?? 1;
      l.yodel -= dt;
    }
    const lazy = voice.style.lazy;
    if (lazy) hz *= 2 ** ((-lazy * Math.max(0, 1 - (l.sung || 0) / 260)) / 12);
    voice(hz, l.asleep && !l.pulling && !l.act ? 0 : l.level * (l.volume ?? 1));
  }

  // What its face does, from everything that is going on. The story can overrule any of it.
  function expression(t) {
    const top = l.note > 3.75 && !l.asleep;
    const e = gaze();
    const flat = clamp(l.carrying, 0, 1);
    e.open = l.level * (0.45 + 0.1 * Math.sin(t / 90)) + clamp((l.note - 3) * 0.2, 0, 0.3) * l.level;
    e.lid = who.lid;
    if (name === 'mabel' && world.choir.busy(l)) e.lid = 0.52;
    if (l.sinceLetGo < 900 && l.sinceLetGo > 620) e.lid = 1; // a dignified blink
    if (l.held && !l.asleep) e.puff = 0.25;
    if (l.bulges.some(b => b.s > 0.8)) e.puff = 1;
    if (top && l.level > 0.2) Object.assign(e, topTrick());
    if (l.act?.kind === 'strain') Object.assign(e, { open: 0, puff: 1, lid: Math.max(0.35, who.lid), wobble: 3 * Math.sin(t / 22), lookY: -l.act.dir * 1.2 });
    if (l.act?.kind === 'sneeze') Object.assign(e, l.act.t < 420 ? { lid: 0.8, open: 0.5 } : { lid: 1, open: 0.9 });
    if (l.act?.kind === 'yawn') Object.assign(e, { lid: 0.94, open: 1.1 * Math.sin(Math.PI * clamp(l.act.t / l.act.ms, 0, 1)) });
    if (flat > 0) {
      e.earL = lerp(e.earL ?? 14, 82, flat);
      e.earR = lerp(e.earR ?? 14, 82, flat);
      e.knot = 1 - 0.62 * flat;
    }
    if (l.flap > 0) {
      e.earL = 40 + 42 * Math.sin(l.flap / 26);
      e.earR = 40 + 42 * Math.sin(l.flap / 26 + 0.6);
    }
    e.snore = l.asleep && !l.act && !l.held ? 0.55 + 0.45 * Math.sin(t / 700 + l.x()) : 0;
    if (l.asleep) Object.assign(e, { lid: 1, open: l.act ? e.open : 0.12 + 0.1 * Math.sin(t / 700), earL: 58, earR: 58, puff: 0 });
    if (l.dull && !l.pulling) {
      const yawn = Math.max(0, Math.sin(t / 620 + l.x())) ** 3;
      Object.assign(e, { lid: Math.max(0.58, e.lid, yawn), open: Math.max(e.open, 0.95 * yawn), earL: 52, earR: 52 });
    }
    return Object.assign(e, l.mood);
  }
  function topTrick() {
    switch (name) {
      case 'basil': return { tache: 1, pop: 0.35, lid: 0 };
      case 'fizz': return { pop: 0.4, lookY: -1 };
      case 'otis': return { lid: (l.sung || 0) < 900 ? 0 : 0.5, pop: (l.sung || 0) < 900 ? 1 : 0 };
      case 'olive': return { tongue: 1, open: 0.75, puff: 0.6 };
      default: return { cross: 1, pop: 1, lid: 0 };
    }
  }
  function gaze() {
    const p = world.choir.focus(l);
    if (!p) return { lookX: 0, lookY: 0 };
    const dx = p.x - head.x, dy = p.y - head.y, d = Math.max(1, Math.hypot(dx, dy));
    const k = Math.min(1, d / 80);
    return { lookX: (dx / d) * k, lookY: (dy / d) * k };
  }

  function draw(t, dt) {
    const x = l.x(), s = l.scale();
    const breath = Math.sin(t / 900 + x);
    const bend = smoothstep(l.bowed);
    const y = l.baseY() + breath * 2.2 * s + bend * (150 + 200 * (l.dive || 0)) * s - l.aloft;
    const leaning = lean.value * 40 * s;
    const sway = Math.sin(t / 1300 + x * 2) * 1.5;
    const hx = x + leaning + bow.value * 0.25 * s;
    const breathIn = 1 + (l.mood.inhale || 0);
    head.set({ x: hx, y, scale: s * breathIn, rot: sway + tilt.value + lean.value * 14 + bow.value * 0.35 + bend * 35 + (l.asleep ? 12 * l.slump : 0) });
    const up = tiptoe.value * 14;
    body.set({ x, y: layout.bodyY + breath * 1.5 - up * 0.6 - l.aloft, scale: s });
    part.footL.setAttribute('transform', `translate(-34 60) scale(1 ${f(1 + up / 30)})`);
    part.footR.setAttribute('transform', `translate(36 60) scale(1 ${f(1 + up / 30)})`);
    drawNeck({ x: x + 2, y: layout.rootY + 20 * s - up * 0.6 - l.aloft }, { x: hx, y: y + 20 * s }, s, leaning);
    if (bell) {
      const rattle = l.note > 3.75 && l.level > 0.2 ? 14 * Math.sin(t / 28) : 0;
      bell.set({ x: hx - bow.value * 0.2, y: y + 66 * s, scale: s * 0.95, rot: rattle - bow.value * 0.8 });
      if (rattle > 0 && !(bellSwing > 0)) kit.sfx('ding', { vol: 0.12, pitch: 1.6 });
      bellSwing = rattle;
    }
    l.spin = name === 'fizz' && l.note > 3.75 && l.level > 0.2 ? l.spin + dt * 1.1 : l.spin > 0 ? spinHome(l.spin, dt) : 0;
    face.show(expression(t), dt, l.spin);
    placeHandle(x, y, s);
    const behind = !(l.asleep || l.bowed > 0.02);
    const group = behind ? groups.headsBehind : groups.headsFront;
    if (head.el.parentNode !== group.artEl) group.artEl.append(head.el);
  }
  const spinHome = (a, dt) => { // runs on to the next full turn
    const next = a + dt * 1.1;
    return Math.floor(next / 360) > Math.floor(a / 360) ? 0 : next;
  };

  function drawNeck(root, top, s, leaning) {
    const long = clamp((root.y - top.y) / layout.longest, 0, 1.1);
    const wide = lerp(62, 34, long) * s;
    const curve = q => ({
      x: lerp(root.x, top.x, smoothstep(q)) + Math.sin(Math.PI * q) * (bow.value * s + leaning * 0.35),
      y: lerp(root.y, top.y, q),
    });
    const pts = sample(curve, 14);
    const half = q => (wide / 2) * (1 + 0.42 * (1 - q) ** 4 + 0.16 * q ** 6) + l.bulges.reduce((a, b) => a + 15 * s * Math.exp(-(((q - b.s) / 0.09) ** 2)), 0);
    part.fur.setAttribute('d', strip(pts, q => -half(q), half));
    part.dark.setAttribute('d', strip(pts, q => half(q) * 0.42, half));
    // Little curls of wool show how far it is stretched.
    part.wool.setAttribute('d', root.y - top.y < 90 * s ? '' : [3, 6, 9].map((i, j) => {
      const p = pts[i], o = half(p.s) * (j % 2 ? 0 : -0.5), w = wide * 0.13;
      return `M${f(p.x + o - w)} ${f(p.y - 3)}q${f(w)} ${f(9)} ${f(w * 2)} 0`;
    }).join(''));
    part.wool.setAttribute('stroke-width', f(5 * s));
  }

  function placeHandle(x, y, s) {
    const r = layout.grip(l.seat.to);
    const top = handle.dragging ? handle.y : y;
    const bottom = layout.bodyY + 70 * s;
    grip.circle.setAttribute('r', r);
    grip.rect.setAttribute('x', -r);
    grip.rect.setAttribute('width', r * 2);
    grip.rect.setAttribute('y', -l.crown);
    grip.rect.setAttribute('height', f(Math.max(10, bottom - top) + l.crown));
    if (!handle.dragging) handle.set({ x, y });
    l.inAir = l.aloft > 0;
  }

  l.step = (dt, t) => {
    l.sinceLetGo += dt;
    l.yankRest = Math.max(0, l.yankRest - dt);
    l.flap = Math.max(0, l.flap - dt);
    l.slump += ((l.asleep && !l.pulling && l.act?.kind !== 'yawn' ? 1 : 0) - l.slump) * Math.min(1, dt / 120);
    lean.goal = l.dull && !l.pulling ? l.dull.lean : 0;
    tilt.goal = l.mood.tilt || 0;
    tiptoe.goal = l.act?.kind === 'strain' ? l.act.dir : l.note > 4.1 && l.pulling ? 1 : l.mood.tiptoe || 0;
    for (const b of l.bulges) b.s += dt / 420;
    l.bulges = l.bulges.filter(b => b.s < 1.05);
    touch();
    move(dt);
    feelYank(t);
    hum(dt);
    draw(t, dt);
  };
  l.jumpTo = note => { neckSpring.jump(note); l.home = l.note = note; };
  return l;
}
