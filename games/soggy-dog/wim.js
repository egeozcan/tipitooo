// Wim the worm, the game's only pointer. His head looks out of one hole, his tail out of the other,
// and the tail says what to fetch (a sign) or where to bring it (a beckoning finger).
import { wormHead, wormTail, wormFinger, signArt, EXTRAS } from './guest-art.js';
import { dropArt, seedArt, sunArt, LOST } from './bits-art.js';
import { lerp } from './spring.js';

const f = v => v.toFixed(1);
const DOWN = 104;

export function createWim(kit, layout, farm) {
  const { stage, color, mix } = kit;
  stage.defs(`<clipPath id="soggy-dog-hole"><path d="M-120-260H120V0H30Q0 16-30 0H-120Z"/></clipPath>`);
  const layer = farm.layers.front;
  const rim = `<ellipse rx="36" ry="13" fill="${mix(color.cocoa.light, color.cocoa.base, 0.5)}"/><ellipse cy="1" rx="27" ry="8.5" fill="${color.cocoa.shade}"/>`;
  const holes = [0, 1].map(() => stage.add(rim, { parent: layer }));
  const inHole = art => `<g clip-path="url(#soggy-dog-hole)"><g class="rise" transform="translate(0 ${DOWN + 60})">${art}</g></g>`;
  const tail = stage.add(inHole('<g class="tailart"></g>'), { parent: layer });
  const head = stage.add(inHole(wormHead(kit)), { parent: layer });
  const pictures = { water: dropArt(kit), seeds: seedArt(kit), sun: sunArt(kit) };

  const wim = { head, tail, round: 0, swapped: false, says: null, onTouch: null, sprite: head };
  // Head and tail each count their own turns: news for the tail must never stop the head from coming up.
  let headUp = 0, tailUp = 0, moving = false, headTurn = 0, tailTurn = 0, bent = 0, gagging = 0;
  farm.addHit(head, -34, 75);
  farm.addHit(tail, -50, 62);
  // No promise for the kit here, so that he can be touched again while he is still giggling.
  kit.tap(head, () => { duck(); });
  kit.tap(tail, () => { duck(); });
  holes.forEach(h => kit.tap(h, () => { duck(); }));

  const rise = (s, k) => s.find('.rise').setAttribute('transform', `translate(0 ${f(k)})`);
  const show = (sel, on) => head.find(sel).setAttribute('display', on ? 'inline' : 'none');
  function mood(name) {
    show('.w-open', name !== 'happy');
    show('.w-shut', name === 'happy');
    show('.w-oh', name === 'oh');
    show('.w-tongue', name === 'pant');
    show('.w-smile', name !== 'oh' && name !== 'pant');
  }
  const wear = extra => { head.find('.w-extra').innerHTML = extra ? EXTRAS[extra]?.(kit) || extra : ''; };

  async function pop(part, up, ms = 220) {
    const from = part === head ? headUp : tailUp;
    const goal = up ? 0 : DOWN + 60;
    const id = {};
    part.moving = id;
    await kit.tween(ms, k => {
      if (part.moving !== id) return;
      const v = lerp(from, goal, k);
      if (part === head) headUp = v; else tailUp = v;
      rise(part, v);
    }, up ? 'back' : 'in');
  }
  headUp = tailUp = DOWN + 60;

  // says: null, { sign: 'water' } or 'come'
  wim.say = async (what, quick = false) => {
    const same = JSON.stringify(what) === JSON.stringify(wim.says);
    if (same) return;
    const before = wim.says;
    wim.says = what;
    if (moving) return; // he says it when he has come up in his new hole
    const id = ++tailTurn;
    if (before?.sign && what === 'come') tossSign(before.sign);
    else if (before) await pop(tail, false, quick ? 80 : 150);
    if (id === tailTurn) await showTail();
  };
  async function showTail() {
    const what = wim.says;
    dressTail();
    if (!what) return;
    if (what.sign) { kit.sfx('pop', { pitch: 1.2 }); mood('happy'); kit.after(900, () => !gagging && mood('open')); }
    await pop(tail, true, 260);
  }
  function dressTail() {
    const art = tail.find('.tailart');
    if (wim.says === 'come') art.innerHTML = wormFinger(kit);
    else if (wim.says) art.innerHTML = `<g transform="translate(0 -50)">${signArt(kit, pictures[wim.says.sign])}</g><g transform="scale(.9 .5)">${wormTail(kit)}</g>`;
    else art.innerHTML = '';
    bend(0, 0);
  }
  // Over his shoulder it goes: no longer needed.
  function tossSign(kind) {
    const s = stage.add(signArt(kit, pictures[kind]), { layer: 'front', x: tail.x, y: tail.y - 50 });
    s.el.setAttribute('pointer-events', 'none');
    kit.sfx('whoosh', { pitch: 1.5, vol: 0.6 });
    kit.tween(620, k => s.set({ x: tail.x + 170 * k, y: tail.y - 50 - Math.sin(Math.PI * Math.min(1, k * 1.05)) * 190 + 60 * k, rot: 420 * k, scale: 1 - k * 0.6, opacity: k > 0.8 ? (1 - k) * 5 : 1 }), 'linear').then(() => s.remove());
    tailUp = DOWN;
    rise(tail, tailUp);
  }

  // The finger: upright, curls "come here" twice, points at the mound, starts over.
  function bend(curl, lean) {
    const under = tail.find('.w-under');
    if (!under) return;
    const at = (x, y, deg, len) => [x + Math.sin((deg * Math.PI) / 180) * len, y - Math.cos((deg * Math.PI) / 180) * len];
    const a = at(0, 8, lean * 14, 50), b = at(a[0], a[1], lean * 34 + curl * 60, 26), c = at(b[0], b[1], lean * 44 + curl * 150, 24);
    const d = `M0 14L${f(a[0])} ${f(a[1])}Q${f(b[0])} ${f(b[1])} ${f(c[0])} ${f(c[1])}`;
    under.setAttribute('d', d);
    const over = tail.find('.w-over');
    over.setAttribute('d', d);
    over.setAttribute('transform', 'translate(-3 -1)');
  }

  // Peekaboo: down here, up there, and he shows what he has to say.
  async function duck() {
    kit.sfx('pop');
    if (moving) return;
    const turn = goUnder();
    wim.onTouch?.();
    pop(tail, false, 90);
    await pop(head, false, 110);
    if (turn !== headTurn) return;
    wim.swapped = !wim.swapped;
    place();
    kit.sfx('giggle', { pitch: 1.25 });
    if (!gagging) mood('happy');
    moving = false;
    showTail();
    await pop(head, true, 200);
    await kit.wait(500);
    if (turn === headTurn && !gagging) mood('open');
  }
  // Until he is back up, what he has to say only gets noted down.
  function goUnder() {
    moving = true;
    tailTurn++;
    return ++headTurn;
  }

  wim.arrive = async round => {
    goUnder();
    wim.says = null;
    if (headUp < DOWN) { pop(tail, false, 100); await pop(head, false, 140); }
    wim.round = round;
    wim.swapped = false;
    wear(null);
    place();
    holes.forEach(h => { h.set({ scale: 0 }); h.to({ scale: 1 }, 260, 'back'); });
    await kit.wait(160);
    kit.sfx('pop', { pitch: 0.9 });
    mood('happy');
    await pop(head, true, 300);
    moving = false;
    mood('open');
    showTail();
  };
  wim.hide = on => {
    pop(head, !on, 160);
    pop(tail, !on && !!wim.says, 160);
    holes.forEach(h => h.to({ scale: on ? 0 : 1 }, 220));
  };

  // --- his jokes about a load that doesn't fit: the garden answers through him ---
  const JOKES = {
    async waterForSeeds() { wear('umbrella'); mood('oh'); kit.sfx('bubble', { pitch: 0.4 }); await kit.wait(260); mood('happy'); kit.sfx('splash', { pitch: 1.7, vol: 0.5 }); wim.fountain?.({ x: head.x, y: head.y - 60 }); },
    async sunForSeeds() { wear('shades'); mood('open'); kit.sfx('hum', { pitch: 1.1 }); head.to({ rot: -16 }, 240); await kit.wait(420); head.to({ rot: 0 }, 160); mood('oh'); },
    async seedsForWater() { mood('oh'); [0, 90, 180].forEach((d, i) => kit.after(d, () => kit.sfx('click', { pitch: 1 + i * 0.2 }))); wear(`<g>${[[-14, -20], [10, -30], [-6, -62], [16, -56], [2, -8]].map(([x, y], i) => `<g transform="translate(${x} ${y}) rotate(${i * 70}) scale(.4)">${seedArt(kit)}</g>`).join('')}</g>`); await kit.wait(200); head.react(300, k => ({ rot: Math.sin(k * 40) * 14 }), 'settle'); kit.sfx('drum', { pitch: 2, vol: 0.3 }); await kit.wait(270); wear('fluff'); kit.sfx('squeak'); head.pop(); },
    async sunForWater() { mood('pant'); kit.sfx('squeak', { pitch: 0.8 }); head.react(600, k => ({ y: -Math.abs(Math.sin(k * Math.PI * 4)) * 16 }), 'settle'); },
    async anyForSun() { mood('pant'); head.react(700, k => ({ x: Math.sin(k * 60) * 5 }), 'settle'); for (let i = 0; i < 5; i++) kit.after(i * 90, () => kit.sfx('click', { pitch: 1.2, vol: 0.5 })); },
    async nothing() { mood('oh'); kit.sfx('sneeze', { pitch: 1.7, vol: 0.6 }); await kit.wait(330); head.react(260, k => ({ rot: Math.sin(k * Math.PI) * -22 }), 'settle'); wear(`<g transform="translate(6 -84) rotate(-76) scale(.8)">${LOST.sock(kit)}</g>`); },
  };
  wim.joke = async name => {
    gagging++;
    const id = gagging;
    kit.miss(head);
    await JOKES[name]();
    kit.after(1500, () => { if (id !== gagging) return; gagging = 0; wear(null); mood('open'); });
  };
  wim.excited = () => { if (!gagging) { mood('happy'); head.react(700, k => ({ y: -Math.abs(Math.sin(k * Math.PI * 3)) * 18 }), 'settle'); kit.after(900, () => !gagging && mood('open')); } };

  wim.step = (dt, t) => {
    if (wim.says === 'come') {
      const beat = (bent += dt) % 2200;
      const curl = beat < 1100 ? Math.max(0, Math.sin((beat / 550) * Math.PI * 2 - Math.PI / 2) * 0.5 + 0.5) : 0;
      const lean = beat > 1200 && beat < 2000 ? Math.sin(((beat - 1200) / 800) * Math.PI) : 0;
      // The strip lies in front of him, so there he points straight down.
      if (wim.round > 2) bend(Math.max(curl * 0.9, lean * 1.25), 0);
      else bend(curl * 0.9, lean * (wim.swapped ? 0.5 : -1));
      if (beat < dt) wim.excited();
      if (beat >= 1500 && beat - dt < 1500) wim.onPoint?.();
    } else if (wim.says) tail.find('.tailart').setAttribute('transform', `rotate(${f(Math.sin(t / 260) * 3)})`);
    if (!gagging) head.find('.w-face').setAttribute('transform', `translate(${f(Math.sin(t / 800) * 1.5)} ${f(Math.sin(t / 500) * 1.2)})`);
  };

  // The holes: head to the left, tail to the right, or the other way round.
  function place() {
    const p = layout.wim(wim.round);
    const spots = [{ x: p.x, y: p.y }, { x: p.x + 88, y: p.y }];
    holes.forEach((h, i) => h.set(spots[i]));
    head.set(spots[wim.swapped ? 1 : 0]);
    tail.set(spots[wim.swapped ? 0 : 1]);
  }
  wim.place = place;
  place();
  mood('open');
  return wim;
}
