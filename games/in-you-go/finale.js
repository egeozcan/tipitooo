// The sky was a lid, and it is Pip's: the picture draws back until giant Pip stands there with the whole street in his tummy.
import { ceiling, enormous, room, smallStreet, windowAt } from './art-room.js';
import { gapSvg, pipPrint } from './art-street.js';
import { Doll } from './doll.js';
import { makeTricks } from './tricks.js';
import { LINES } from './lines.js';

const SEAT = 63 / 280; // the small street is drawn this much smaller than giant Pip
const FOLK = 0.5; // ... and the dolls in it are half as big as in the real one
// Where everybody stands in the small street, and where they slide to when it tips over: [x, y, x, tilt].
const PLACES = { G: [-40, -4, 30, 9], T: [130, -2, 176, 12], B: [-192, 4, -132, 16], front: [-112, 26, -64, 16], rim: [30, 34, 40, 0] };
const RIM = { x: 8, y: -37, scale: SEAT * 0.62 };

export function makeFinale(world, flyer) {
  const { kit, layout, sound, street, day, dolls } = world, { stage } = kit;
  const other = flyer === dolls.P ? dolls.S : dolls.P; // the one who gave the push stands with the others
  const folk = { G: dolls.G, T: dolls.T, B: dolls.B, front: other };
  const everybody = [...Object.values(folk), flyer];
  let giant = null, scene = null, back = null, streetEl = null;
  let zoom = 1, lid = 0, heap = 0, phase = 'watch', knocks = 0, lastTouch = 0, eyesAt = null, lookUntil = 0, drag = null;
  let face = { mouth: 'o' }, small = { mouth: 'open' };
  const spot = () => layout.giant();

  // --- the picture ---
  function build() {
    const at = spot();
    giant = new Doll(world, 'P', 'pip', { scale: at.scale, squash: at.squash, open: at.open, keep: stage.portrait ? 1 : -1, mark: `<g class="mark">${pipPrint(kit, world.sky)}</g>` });
    scene = stage.add('');
    scene.artEl.append(giant.el);
    giant.slotEl.innerHTML = `<g class="small">${smallStreet(kit)}</g>`;
    streetEl = giant.slotEl.firstElementChild;
    const crowd = streetEl.querySelector('.folk');
    giant.frontEl.innerHTML = `<g transform="translate(${RIM.x} ${RIM.y}) scale(${RIM.scale})"></g>`;
    for (const d of everybody) {
      Object.assign(d, { host: null, guest: null, isOpen: null, standing: false, flight: null, leaving: false, calm: true, pose: {}, shaded: d !== flyer });
      d.setLayer(false);
      d.setTopInFront(false);
      d.setRings([]);
      d.set({ x: 0, y: 0, depth: 0, lift: 0, back: 0, rot: 0, dx: 0, tilt: 0, spin: 0, sx: 1, sy: 1, stick: 0, opacity: 1 });
      d.scale = d.art.size * (d === flyer ? 1 : FOLK);
      d.kicks = {};
      if (d !== flyer) crowd.append(d.el);
    }
    giant.frontEl.firstElementChild.append(flyer.el);
    world.dolls = {};
    world.inside = {};
    world.ownFaces = true;
    kit.frame((dt, now) => { everybody.forEach(d => d.step(now)); place(); giant.step(now); faces(now); });
  }
  function relayout() {
    if (!giant) return;
    const at = spot();
    back = stage.background(room(kit, stage.portrait, day.sky));
    giant.scale = at.scale;
    giant.squash = at.squash;
    giant.open = at.open;
    giant.set({ x: at.x, y: at.y });
    giant.slotEl.setAttribute('transform', `translate(0 ${giant.art.j}) scale(${1 / at.scale})`);
    streetEl.setAttribute('transform', `translate(0 ${2 * at.scale}) scale(${SEAT * at.scale})`);
    const side = stage.portrait ? 1 : -1;
    giant.liningEl.querySelector('.mark').setAttribute('transform', `translate(${side * 17} ${stage.portrait ? -46 : -44}) scale(${stage.portrait ? 0.17 : 0.15} ${stage.portrait ? 0.136 : 0.12})`);
    if (phase !== 'watch') top(lid);
    else if (giant.held) giant.set({ lift: at.held });
    else if (giant.looksDown) top(0);
    drag = null;
    camera();
  }
  // While the picture draws back, small Auntie Pom starts exactly where and as big as the real one was.
  function camera() {
    const at = spot(), full = 1 / (FOLK * SEAT * at.scale), z = full ** zoom, w = full === 1 ? 0 : (z - 1) / (full - 1);
    const m = { x: at.x + at.scale * SEAT * PLACES.G[0], y: at.y + at.scale * (-50 + SEAT * PLACES.G[1]) }, real = layout.home('G');
    const p = { x: m.x + (real.x - m.x) * w, y: m.y + (real.y - m.y) * w };
    const t = { x: p.x - m.x * z, y: p.y - m.y * z };
    scene.set({ ...t, scale: z });
    back.setAttribute('transform', `translate(${t.x} ${t.y}) scale(${z})`);
  }
  function place() {
    for (const k in folk) {
      const [x, y, tipped, tilt] = PLACES[k], d = folk[k];
      d.p.x = x + (tipped - x) * heap;
      d.p.y = y;
      d.p.tilt = tilt * heap;
    }
  }
  // Up at the child's finger, or down into his own bowl, wherever that is on this screen.
  const look = () => (!giant.looksDown ? [0, -1] : stage.portrait ? [0.2, 1.7] : [1.7, 1.4]);
  function faces(now) {
    const up = now < lookUntil && eyesAt;
    const m = { x: giant.p.x + giant.p.dx, y: giant.p.y - giant.p.lift - 100 * giant.scale };
    if (up && !face.eyes) {
      const dx = eyesAt.x - m.x, dy = eyesAt.y - m.y, len = Math.hypot(dx, dy) || 1;
      giant.express({ ...face, eyes: { look: [Math.round((dx / len) * 5) / 4, Math.round((dy / len) * 5) / 4] } });
    } else giant.express(face.eyes ? face : { ...face, eyes: { look: look() } });
    everybody.forEach(d => d.express(d.own || small));
  }

  // --- the top on its way down: 0 = he looks into the bowl, 1 = shut ---
  const lidAt = k => {
    const { down, over } = spot(), q = 1 - k;
    if (over === null) return { dx: down.dx * q, lift: down.lift * q };
    return { dx: down.dx * q * q, lift: down.lift * q * q - 2 * q * k * over };
  };
  function top(k) {
    const { down, face: f } = spot(), at = lidAt(k), q = 1 - k;
    giant.set({ ...at, rot: down.rot * q, back: 0, faceX: f[0] * q, faceY: f[1] * q });
  }
  const lidPoint = k => { const at = spot(), l = lidAt(k); return { x: at.x + l.dx, y: at.y - l.lift - 100 * at.scale }; };

  // All the little ones hop, and giant Pip's eyes go to the finger.
  let third = 0;
  function cheerUp(p) {
    eyesAt = p;
    lookUntil = kit.now() + 900;
    everybody.forEach((d, i) => kit.after(i * 40, () => { d.jump(46, 380); d.hopTop(30, 300); }));
    const d = everybody[third++ % everybody.length];
    sound.cuckoo(d.who, { vol: 0.8 });
  }
  function lower(k) {
    const before = Math.floor(lid * 3 + 0.01);
    lid = Math.max(lid, k);
    top(lid);
    if (Math.floor(lid * 3 + 0.01) > before) cheerUp(null);
    if (lid >= 0.8 && phase === 'lid') shutTop();
  }
  async function push() {
    if (phase !== 'lid' || giant.sliding) return;
    giant.sliding = true;
    const from = lid, goal = Math.min(1, lid + 1 / 3 + 0.001);
    sound.squeak(0.6, 0.7);
    await kit.tween(320, k => { if (phase === 'lid') lower(from + (goal - from) * k); }, 'inOut');
    giant.sliding = false;
  }

  let whenShut = null;
  async function shutTop() {
    phase = 'closing';
    drag = null;
    world.input.release();
    // The one on the rim hops down to the others.
    flyer.jump(70, 260);
    const hop = kit.tween(130, k => { flyer.p.x = 60 * k; }, 'linear');
    const from = lid;
    await hop;
    streetEl.querySelector('.folk').append(flyer.el);
    flyer.scale = flyer.art.size * FOLK;
    flyer.shaded = true;
    folk.rim = flyer;
    await kit.tween(200, k => { lid = from + (1 - from) * k; top(lid); }, 'in');
    lid = 1;
    sound.clack(0.42, 1.4);
    sound.clack(0.85, 0.5);
    kit.sfx('thud', { vol: 0.7 });
    giant.squashDown(0.09, 600);
    heap = 0;
    face = { mouth: 'smile', puff: true, eyes: { happy: true } };
    small = { mouth: 'open', eyes: { happy: true } };
    const at = spot();
    for (const s of [-1, 1]) kit.puff(at.x + s * 63 * at.scale, at.y - 52 * at.scale, { color: kit.color.sand.base, n: 8 });
    glow(1);
    sound.chord(['G', 'T', 'S', 'B', 'P'], { delay: 120 });
    whenShut?.();
  }
  let light = null;
  function glow(strength) {
    if (!light) {
      const { sun } = kit.color;
      giant.frontEl.insertAdjacentHTML('beforeend', `<radialGradient id="in-you-go-belly"><stop stop-color="${sun.light}" stop-opacity=".9"/><stop offset="1" stop-color="${sun.base}" stop-opacity="0"/></radialGradient><ellipse class="belly" cy="-38" rx="58" ry="44" fill="url(#in-you-go-belly)" opacity="0"/>`);
      light = giant.frontEl.querySelector('.belly');
      kit.frame((dt, now) => light.setAttribute('opacity', (0.38 + 0.14 * Math.sin(now / 420)).toFixed(2)));
    }
    kit.tween(700, k => { light.setAttribute('transform', `translate(0 -38) scale(${(1 + Math.sin(Math.PI * k) * 0.35 * strength).toFixed(3)}) translate(0 38)`); }, 'linear');
  }

  // A knock on full Pip: up hops his top with today's noise, light shines out, and everybody sings.
  let ringing = 0;
  function knock() {
    // The third knock is the last: after it the joke comes, even while the child keeps on tapping.
    if (kit.now() < ringing || knocks >= 3) return sound.tok(0.8);
    ringing = kit.now() + 620;
    knocks++;
    sound.tok(0.5, 1.2);
    sound.pop(0.45, 0.8, 60);
    const at = spot();
    giant.kick('top', 560, k => ({ lift: Math.sin(Math.PI * Math.min(1, k * 1.05)) * 34 * at.scale }));
    giant.squashDown(0.05, 400);
    everybody.forEach((d, i) => { kit.after(60 + i * 45, () => d.jump(60, 420)); sound.cuckoo(d.who, { delay: 90 + i * 70, vol: 0.6 }); });
    face = { mouth: 'open', eyes: { happy: true } };
    kit.after(600, () => { sound.clack(0.45, 1.1); glow(1); });
    kit.sparkle(at.x, at.y - 60 * at.scale, { color: kit.color.sun.light, n: 16 });
    makeNoise();
  }
  const makeNoise = () => ({ sneeze: () => kit.sfx('sneeze', { pitch: 0.9, vol: 0.5 }), laugh: () => kit.sfx('giggle', { pitch: 0.75, vol: 0.9 }), yawn: () => kit.sfx('snore', { pitch: 1.3, vol: 0.8 }) }[day.trick])();

  // --- a finger ---
  world.custom = null;
  const hands = {
    next() {
      if (phase === 'brew') return { tap: lidPoint(0) };
      if (phase === 'lid') return giant.sliding ? null : { drag: [lidPoint(lid), lidPoint(1)] };
      if (phase === 'shut') { const at = spot(); return { tap: { x: at.x, y: at.y - 62 * at.scale } }; }
      return null;
    },
    nudge() { if (phase === 'lid') push(); else if (phase === 'shut') knock(); },
    down(p) {
      lastTouch = kit.now();
      if (phase === 'shut') {
        const w = windowAt(stage.portrait);
        if (Math.abs(p.x - w.x) < 120 && Math.abs(p.y - w.y) < 160 && Math.abs(p.x - spot().x) > 66 * spot().scale) return rattle();
        return knock();
      }
      sound.tok(0.9, 0.7);
      if (phase === 'lid') {
        const goal = lidPoint(1), now = lidPoint(lid);
        drag = { from: lid, goal: { x: goal.x + p.x - now.x, y: goal.y + p.y - now.y } };
        drag.far = Math.hypot(drag.goal.x - p.x, drag.goal.y - p.y) || 1;
        eyesAt = p; lookUntil = kit.now() + 500;
        return true;
      }
      if (phase === 'watch' || phase === 'brew') { cheerUp(p); rattleAt(p); }
    },
    move(p) {
      if (phase !== 'lid' || !drag) return;
      lastTouch = kit.now();
      const rest = Math.hypot(drag.goal.x - p.x, drag.goal.y - p.y);
      lower(drag.from + (1 - drag.from) * Math.min(1, 1 - rest / drag.far));
    },
    up(moved) {
      lastTouch = kit.now();
      if (phase === 'lid' && drag && moved < 60) push();
      drag = null;
    },
  };
  function rattle() {
    kit.sfx('click', { pitch: 0.6 }); kit.after(90, () => kit.sfx('click', { pitch: 0.7 }));
    const el = back.querySelector('.pane');
    kit.tween(420, k => el.setAttribute('transform', `rotate(${(Math.sin(k * Math.PI * 6) * 2.5 * (1 - k)).toFixed(2)})`), 'linear');
  }
  function rattleAt(p) { const w = windowAt(stage.portrait); if (zoom === 0 && Math.abs(p.x - w.x) < 120 && Math.abs(p.y - w.y) < 160) rattle(); }

  // --- the story ---
  async function pullBack() {
    const flash = stage.add('<rect x="-1500" y="-1500" width="4200" height="4200" fill="#FFF6C9"/>', { layer: 'front', opacity: 0 });
    flash.el.setAttribute('pointer-events', 'none');
    sound.pop(0.42, 1.5);
    sound.pop(0.9, 0.5);
    kit.sfx('drum', { pitch: 0.7, vol: 0.6 });
    await flash.to({ opacity: 1 }, 90);
    street.close();
    build();
    kit.onLayout(relayout);
    giant.set({ lift: 0, back: 0 });
    const at = spot();
    giant.to({ lift: at.held, back: 1 }, 650, 'back', 120);
    giant.held = true;
    world.custom = hands;
    await kit.wait(110);
    flash.to({ opacity: 0 }, 420).then(() => flash.remove());
    sound.fweee(900, 0.6, 0.9);
    await kit.tween(1150, k => { zoom = 1 - k; camera(); }, 'inOut');
    zoom = 0;
    camera();
  }
  async function lookDown() {
    const { down, face: f } = spot();
    giant.held = false;
    giant.looksDown = true;
    giant.setTopInFront(true);
    kit.instruction(LINES.notEmpty);
    giant.to({ back: 0 }, 260);
    // First down, then aside, so that he never passes in front of the progress row.
    giant.to({ lift: down.lift, faceX: f[0], faceY: f[1] }, 380, 'inOut');
    giant.to({ dx: down.dx, rot: down.rot }, 520, 'inOut', 80);
    sound.squeak(0.45, 1.3);
    await kit.wait(500);
    // Tiny Pip waves up at himself.
    const tiny = dolls.P;
    tiny.jump(90, 480);
    tiny.wobble(16, 700);
    sound.cuckoo('P', { octave: 1.19 });
    await kit.wait(250);
  }
  const tricks = makeTricks(world, {
    everybody, face: v => { face = v; }, small: v => { small = v; },
    heap: v => { heap = v; }, get giant() { return giant; }, get streetEl() { return streetEl; },
  });

  // Tok, tok, from above the room: the ceiling is a top as well.
  async function lastJoke() {
    phase = 'joke';
    const high = () => { const r = layout.rim(); return { ...r, low: kit.pos(66, 150) }; };
    // It comes out of the crack: in front of the lower rim, behind the upper one.
    const gap = stage.add('', { layer: 'back', opacity: 0 });
    const thing = stage.add(enormous(kit, day.big), { layer: 'back', y: -700 });
    const lidSprite = stage.add('', { layer: 'back', y: -420 });
    let open = 0;
    const thingAt = () => kit.pos({ x: 270, y: 380, scale: 0.9 }, { x: { teapot: 170, cactus: 130, elephant: 300 }[day.big], y: day.big === 'elephant' ? 330 : 390, scale: day.big === 'elephant' ? 0.72 : 0.9 });
    kit.onLayout(() => {
      lidSprite.art(ceiling(kit, high(), world.sky, stage.portrait));
      gap.art(gapSvg(kit, high()));
      thing.set({ x: thingAt().x, scale: thingAt().scale, ...(open ? { y: thingAt().y } : {}) });
    });
    const knockAbove = () => { sound.tok(0.45, 1.6); sound.skyTok(0.8); giant.squashDown(0.03, 200); lidSprite.react?.(200, k => ({ y: Math.sin(Math.PI * k) * 14 })); };
    face = { mouth: 'o', eyes: { look: [0, -1] } };
    lidSprite.to({ y: 0 }, 260, 'out');
    knockAbove();
    await kit.wait(330);
    knockAbove();
    await kit.wait(420);
    open = 1;
    gap.to({ opacity: 1 }, 160);
    lidSprite.to({ y: -56, rot: -1.6 }, 380, 'back');
    sound.pop(0.35, 1.6);
    face = { mouth: 'o', eyes: { look: [stage.portrait ? -0.6 : -1, -1] } };
    thing.to({ y: thingAt().y }, 520, 'back');
    await kit.wait(420);
    if (day.big === 'teapot') {
      kit.sfx('toot', { pitch: 0.5, vol: 0.7 });
      for (let i = 0; i < 7; i++) kit.after(i * 130, () => kit.puff(thingAt().x + 8, thingAt().y + 26, { n: 6 }));
    } else if (day.big === 'cactus') {
      [0, 260, 520].forEach(ms => kit.after(ms, () => sound.tok(0.6, 1)));
      kit.tween(1500, k => thing.set({ rot: Math.sin(k * Math.PI * 6) * 9 }), 'linear');
    } else {
      [0, 420, 840].forEach(ms => kit.after(ms, () => kit.sfx('whoosh', { pitch: 0.7, vol: 0.7 })));
      kit.tween(1700, k => thing.set({ rot: Math.sin(k * Math.PI * 6) * 11 }), 'linear');
    }
    await kit.wait(750);
    // Slowly he looks at the child.
    face = { mouth: 'shut', eyes: { look: [0, 0] } };
    kit.say(LINES.again);
    await kit.wait(1500);
    face = { mouth: 'open', eyes: { happy: true } };
    kit.sfx('giggle', { pitch: 0.7, vol: 0.8 });
    everybody.forEach((d, i) => sound.cuckoo(d.who, { delay: 200 + i * 60, vol: 0.4 }));
    await kit.wait(500);
  }

  return {
    async play() {
      await pullBack();
      await world.pause(800, 450);
      await lookDown();
      // He holds it back, three times, each time bigger. A touch, and out it comes; without one it comes by itself.
      phase = 'brew';
      for (let i = 0, start = kit.now(); i < 3 && world.lastTouch <= start; i++) {
        tricks.brew(day.trick, i);
        await world.pause(760, 0);
      }
      phase = 'watch';
      await tricks[day.trick]();
      face = { mouth: 'smile' };
      phase = 'lid';
      top(0);
      // The little ones wave the top down.
      kit.instruction(LINES.lid, { queue: true });
      const wave = kit.every(1500, () => { if (phase === 'lid' && !drag) everybody.forEach((d, i) => kit.after(i * 70, () => d.jump(34, 360))); });
      await new Promise(done => { whenShut = done; });
      wave();
      await kit.wait(500);
      kit.say(LINES.allIn);
      sound.tok(0.55, 1.2);
      giant.squashDown(0.03, 200);
      await kit.wait(240);
      sound.tok(0.55, 1.2);
      giant.squashDown(0.03, 200);
      await kit.wait(200);
      sound.squeak(0.5, 1.2);
      kit.tween(420, k => giant.set({ rot: Math.sin(Math.PI * k) * 6 }), 'inOut');
      phase = 'shut';
      lastTouch = kit.now();
      await world.until(() => (knocks >= 3 && kit.now() > ringing + 200) || (kit.now() - lastTouch > 4500 && !world.input.down && kit.now() > ringing));
      await lastJoke();
    },
  };
}
