// The inside of the screen in the finale: prints, a finger painting with jam, and the tongue that licks it all off.
import { dripSvg, glassDefs, tongueEdge, tongueSvg } from './art-glass.js';
import { LIPS, printSvg } from './art-print.js';
import { clamp, distance, ease, f1 } from './shapes.js';

const STEP = 24, MOST = 1200;

export function createGlass(world) {
  const { kit, sound, L } = world, { stage, color } = kit;
  stage.defs(glassDefs());
  const layer = stage.add('<g class="jam" clip-path="url(#jammy-kisses-wipe)"><g class="strokes" opacity=".86"></g><g class="splats"></g></g>', { layer: 'front' });
  layer.el.setAttribute('pointer-events', 'none');
  const wipe = stage.svg.querySelector('#jammy-kisses-wipe path');
  const strokesEl = layer.find('.strokes'), splats = layer.find('.splats');
  const tongue = { tip: 9999, state: 'away', x: 0, since: 0, vel: 0 };
  const slab = stage.add('', { layer: 'front' });
  slab.el.setAttribute('pointer-events', 'none');
  slab.el.setAttribute('display', 'none'); // only step() shows it, once it is in its place
  let half = 700, strokes = [], marks = [], points = 0, drop = null, drawn = '';

  const bottom = () => stage.view.y + stage.view.h;
  function relayout() {
    half = stage.view.w / 2 + 90;
    slab.art(tongueSvg(kit, half));
    drawn = '';
    strokes.forEach(draw);
    marks.forEach(m => m.el.setAttribute('transform', `translate(${f1(m.x * L.w)} ${f1(m.y * L.h)}) rotate(${m.rot}) scale(${m.s})`));
    if (drop) drop.set(corner());
    step(0, kit.now()); // never one frame at the old place
  }
  const corner = () => ({ x: L.w - 78, y: 84 });

  // Everything is kept as a fraction of the safe box, so it survives a turn of the screen.
  function mark(svg, p, s, rot = 0) {
    const el = world.svg('g');
    el.innerHTML = svg;
    splats.append(el);
    marks.push({ el, x: p.x / L.w, y: p.y / L.h, s, rot });
    el.setAttribute('transform', `translate(${f1(p.x)} ${f1(p.y)}) rotate(${rot}) scale(${s})`);
    return el;
  }
  function draw(s) {
    const at = s.pts.map(p => `${f1(p.x * L.w)} ${f1(p.y * L.h)}`);
    const d = `M${at.join('L')}${at.length < 2 ? 'h.1' : ''}`;
    s.a.setAttribute('d', d);
    s.b.setAttribute('d', d);
  }
  function begin(p) {
    const s = { pts: [{ x: p.x / L.w, y: p.y / L.h }], a: world.svg('path'), b: world.svg('path'), last: p };
    for (const [el, c, w] of [[s.a, color.berry.base, 80], [s.b, color.berry.light, 13]]) {
      el.setAttribute('fill', 'none'); el.setAttribute('stroke', c); el.setAttribute('stroke-width', w);
      el.setAttribute('stroke-linecap', 'round'); el.setAttribute('stroke-linejoin', 'round');
      strokesEl.append(el);
    }
    s.b.setAttribute('transform', 'translate(-15 -17)');
    s.b.setAttribute('opacity', '.8');
    strokes.push(s);
    draw(s);
    return s;
  }
  function extend(s, p) {
    if (distance(p, s.last) < STEP) return;
    s.last = p;
    s.pts.push({ x: p.x / L.w, y: p.y / L.h });
    draw(s);
    if (++points > MOST && strokes[0] !== s) { const old = strokes.shift(); points -= old.pts.length; old.a.remove(); old.b.remove(); }
  }
  function splat(p) {
    const r = kit.rand(0, 360), el = mark(`<path d="${kit.art.blob(46, 9, kit.int(1, 40))}" fill="${color.berry.base}"/><circle cx="58" cy="-20" r="12" fill="${color.berry.base}"/><circle cx="-34" cy="54" r="9" fill="${color.berry.base}"/><circle cx="-50" cy="-34" r="8" fill="${color.berry.base}"/><path d="M-20-16Q-8-28 8-26" stroke="${color.berry.light}" stroke-width="10" stroke-linecap="round" fill="none"/>`, p, 0.3, r);
    const m = marks.at(-1);
    kit.tween(180, k => { m.s = 0.3 + 0.75 * k; el.setAttribute('transform', `translate(${f1(m.x * L.w)} ${f1(m.y * L.h)}) rotate(${m.rot}) scale(${m.s.toFixed(3)})`); }, 'back');
    sound.smack(0, { soft: true });
  }

  function kissPrint(p, width) {
    const s = width / 76, el = mark(`<path d="${LIPS}" fill="none" stroke="${kit.mix(color.berry.light, '#ffffff', 0.45)}" stroke-width="5" stroke-linejoin="round" opacity=".85"/>` + printSvg(kit) + (width > 200 ? `<g transform="translate(14 22) scale(.24)">${dripSvg(kit)}</g>` : ''), p, s, width > 200 ? -4 : 9);
    const drip = el.lastChild;
    if (width > 200) {
      kit.tween(5200, k => drip.setAttribute('transform', `translate(14 22) scale(.24 ${(0.24 + 0.3 * k).toFixed(3)})`), 'out');
      if (!drop) {
        const c = corner();
        drop = stage.add(`<path d="${kit.art.blob(24, 7, 3)}" fill="${color.berry.base}"/><circle cx="-7" cy="-8" r="5" fill="#fff" opacity=".8"/>`, { ...p, layer: 'front', scale: 0.6 });
        drop.el.setAttribute('pointer-events', 'none');
        drop.hop(c.x, c.y, 420, 60);
        drop.to({ scale: 1 }, 420);
      }
    }
  }

  function step(dt, t) {
    const T = L.tongue, home = tongue.state === 'wait' ? T.y + 7 * Math.sin(t / 70) + 5 * Math.sin(t / 310) : tongue.state === 'duck' ? bottom() + 40 : null;
    if (tongue.state === 'away') tongue.tip = bottom() + 60;
    else if (home !== null) tongue.tip += (home - tongue.tip) * ease(dt, tongue.state === 'duck' ? 120 : 260);
    else if (tongue.state === 'held') {
      const goal = Math.min(tongue.tip, tongue.finger.y - 20);
      tongue.tip = Math.max(goal, tongue.tip - 2.6 * dt);
    }
    const key = f1(tongue.tip);
    if (key === drawn) return;
    drawn = key;
    const cx = stage.view.x + stage.view.w / 2;
    slab.set({ x: cx, y: tongue.tip });
    slab.el.setAttribute('display', tongue.tip > bottom() + 30 ? 'none' : '');
    wipe.setAttribute('d', `${tongueEdge(half)}L6000 130V-20000H-6000V130Z`);
    wipe.setAttribute('transform', `translate(${f1(cx)} ${f1(tongue.state === 'held' || tongue.state === 'slurp' ? tongue.tip + 6 : 9000)})`);
  }
  async function slurp() {
    tongue.state = 'slurp';
    sound.slurp();
    const from = tongue.tip, top = stage.view.y - 170;
    await kit.tween(Math.max(320, 720 * ((from - top) / (L.h + 200))), k => { tongue.tip = from + (top - from) * k; }, 'in');
    strokesEl.replaceChildren();
    splats.replaceChildren();
    strokes = [];
    marks = [];
    await kit.wait(130);
    kit.sfx('whoosh', { vol: 0.3 });
    const end = bottom() + 80;
    await kit.tween(420, k => { tongue.tip = top + (end - top) * k; }, 'in');
    tongue.state = 'away';
  }

  return {
    layer, slab, tongue, begin, extend, splat, kissPrint, step, slurp, relayout,
    get drop() { return drop; },
    dropDrop() { drop?.remove(); drop = null; },
    onTongue: p => tongue.state === 'wait' && tongue.tip < L.tongue.y + 40 && p.y > L.tongue.touch,
    clampLips: p => { const [a, b, c, d] = L.lipBox; return { x: clamp(p.x, a, b), y: clamp(p.y, c, d) }; },
  };
}
