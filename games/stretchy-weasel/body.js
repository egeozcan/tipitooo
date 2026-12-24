// Paints Wilf's stretched body: a pool of short striped pieces laid end to end, the later ones on top,
// so that loops read as over and under and only the pieces that changed are drawn again.
import { STEP } from './trail.js';
import { between, clamp, dist, unit } from './geometry.js';
import { part, show } from './paint.js';

const PIECE = 13;                    // points per piece: 208 units, four pairs of stripes
const POOL = 36;
const STRIPES = 52;
const WIDTH = 62;
const WAVE = { reach: 60, pace: 0.9, most: 6 };
const COLLAR = 14;                   // he enters the head a little above the nose

const strands = names => names.map(c => `<path class="${c}" fill="none" stroke-linejoin="round"/>`).join('');
const markup = () =>
  part('shadows', Array.from({ length: POOL }, () => '<path fill="none" stroke="#2B2350" stroke-opacity=".13" stroke-width="64" stroke-linejoin="round" display="none"/>').join(''), { at: [7, 13] }) +
  Array.from({ length: POOL }, () => part('piece', strands(['edge', 'edge-stripes', 'wool', 'stripes', 'shine']), { hidden: true })).join('') +
  part('slack', strands(['edge', 'edge-stripes', 'wool', 'stripes']), { hidden: true }) +
  Array.from({ length: 5 }, () => part('bulge', strands(['edge', 'stripes']), { hidden: true })).join('');

const xy = p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;

export function createBody(kit, space) {
  const sprite = kit.stage.add(markup(), { layer: 'main' });
  const shadows = sprite.findAll('.shadows path');
  const layers = g => Object.fromEntries([...g.children].map(el => [el.getAttribute('class'), el]));
  const pieces = sprite.findAll('.piece').map((g, i) => ({ g, shadow: shadows[i], ...layers(g), visible: false }));
  const slack = { g: sprite.find('.slack'), ...layers(sprite.find('.slack')) };
  const bulges = sprite.findAll('.bulge').map(g => ({ g, ...layers(g), age: Infinity }));
  const dirty = new Array(POOL).fill(true);

  let trail = null;
  let jumper = null;
  let from = 0;                      // how much the bottom has already swallowed
  let lift = null;                   // { s, height }: the body rises to where the bottom is hopping
  let waves = [];
  let drawnNose = null;
  let drawnStripes = 0;

  // --- the shape, bent by waves ---

  const sideways = s => waves.reduce((sum, w) => sum + w.amp * Math.exp(-(((s - w.s) / WAVE.reach) ** 2)), 0);
  const raised = s => (lift ? lift.height * Math.exp(-(((s - lift.s) / 75) ** 2)) : 0);

  function bend(p, dir, s) {
    const off = sideways(s);
    const q = space.toStage({ x: p.x - dir.y * off, y: p.y + dir.x * off });
    q.y -= raised(s);
    return q;
  }
  function joint(i) {
    const { points } = trail;
    return bend(points[i], unit(points[Math.max(0, i - 1)], points[Math.min(points.length - 1, i + 1)]), i * STEP);
  }
  const neck = () => { const p = space.toStage(trail.nose); return { x: p.x, y: p.y - COLLAR }; };

  function at(s) {
    const p = trail.at(s);
    return { ...bend(p, p.dir, s), dir: space.turn(p.dir), puddle: { x: p.x, y: p.y } };
  }

  // --- drawing ---

  function drawPiece(k) {
    const piece = pieces[k];
    const end = trail.points.length - 1;
    const first = k * PIECE + 1, last = Math.min(end, first + PIECE - 1);
    const begins = (first - 0.5) * STEP;
    const ends = last === end ? trail.length : (last + 0.5) * STEP;
    const visible = end >= first && from < ends;
    if (piece.visible !== visible) {
      piece.visible = visible;
      show(piece.g, visible);
      show(piece.shadow, visible);
    }
    if (!visible) return;

    const eaten = from > begins;
    let i = eaten ? Math.min(last, Math.floor(from / STEP + 0.5)) : first;
    const goal = j => (j === end ? neck() : between(joint(j), joint(j + 1), 0.5));
    let d, lead;
    if (eaten) {
      const here = at(from), next = goal(i);
      const share = clamp((from - (i - 0.5) * STEP) / STEP, 0, 1);
      d = `M${xy(here)}Q${xy(between(joint(i), next, share))} ${xy(next)}`;
      lead = '';
      i++;
    } else {
      const before = joint(first - 1);
      const start = between(before, joint(first), 0.5);
      d = `M${xy(start)}`;
      lead = `M${xy(before)}L${xy(start)}`; // laps under the piece before, so no water shows through the seam
    }
    for (; i <= last; i++) d += `Q${xy(joint(i))} ${xy(goal(i))}`;

    const whole = lead ? lead + d.slice(d.indexOf('Q')) : d;
    piece.edge.setAttribute('d', whole);
    piece.wool.setAttribute('d', whole);
    piece.shadow.setAttribute('d', whole);
    piece.shine.setAttribute('d', d);
    for (const el of [piece.stripes, piece['edge-stripes']]) {
      el.setAttribute('d', d);
      el.setAttribute('pathLength', Math.max(1, ends - Math.max(from, begins)).toFixed(1));
      el.setAttribute('stroke-dashoffset', eaten ? (from - begins).toFixed(1) : 0);
    }
  }

  const pieceAt = s => clamp(Math.floor((s / STEP - 0.5) / PIECE), 0, POOL - 1);
  function redraw(s0, s1) {
    for (let k = pieceAt(s0); k <= pieceAt(s1); k++) dirty[k] = true;
  }

  // --- stripes popping in behind the finger ---

  function popStripes() {
    const count = Math.floor((trail.length - 40) / STRIPES);
    if (count > drawnStripes) {
      const free = bulges.reduce((a, b) => (b.age > a.age ? b : a));
      Object.assign(free, { age: 0, s: count * STRIPES + STEP / 2 });
      kit.sfx('pop', { pitch: 0.7 + (count % 5) * 0.08, vol: 0.18 });
    }
    drawnStripes = count;
  }
  function drawBulge(b, dt) {
    if (b.age === Infinity) return;
    b.age += dt;
    const k = b.age / 180;
    const done = k >= 1 || b.s + jumper.rhythm[0] > trail.length || b.s < from;
    show(b.g, !done);
    if (done) { b.age = Infinity; return; }
    const spots = [0, 0.5, 1].map(u => at(b.s + jumper.rhythm[0] * u));
    const d = `M${xy(spots[0])}Q${xy(spots[1])} ${xy(spots[2])}`;
    const width = WIDTH * (1 + 0.4 * Math.sin(Math.PI * k));
    b.edge.setAttribute('d', d);
    b.edge.setAttribute('stroke-width', width + 9);
    b.stripes.setAttribute('d', d);
    b.stripes.setAttribute('stroke-width', width);
  }

  // The slack of a fold or a loop whips together into one spot.
  function spring(points, into) {
    const mine = (slack.run = {});
    const spots = points.filter((_, i) => i % 2 === 0 || i === points.length - 1);
    show(slack.g, true);
    kit.tween(150, (e, k) => {
      if (slack.run !== mine) return;
      const target = space.toStage(into());
      const d = spots.map((p, i) => `${i ? 'L' : 'M'}${xy(between(space.toStage(p), target, e))}`).join('');
      for (const name of ['edge', 'edge-stripes', 'wool', 'stripes']) slack[name].setAttribute('d', d);
      if (k === 1) show(slack.g, false);
    }, 'in');
  }

  function wear(next) {
    jumper = next;
    const dress = el => {
      const paint = (part, colour, width) => {
        if (!el[part]) return;
        el[part].setAttribute('stroke', colour);
        el[part].setAttribute('stroke-width', width);
      };
      paint('edge', jumper.mainShade, WIDTH + 9);
      paint('edge-stripes', jumper.stripeShade, WIDTH + 9);
      paint('wool', jumper.main, WIDTH);
      paint('stripes', jumper.stripe, WIDTH);
      for (const part of ['edge-stripes', 'stripes']) el[part]?.setAttribute('stroke-dasharray', jumper.rhythm.join(' '));
      if (el.shine) {
        paint('shine', '#ffffff', 8);
        el.shine.setAttribute('stroke-opacity', 0.42);
        el.shine.setAttribute('stroke-linecap', 'round');
        el.shine.setAttribute('transform', 'translate(-9 -12)');
      }
      for (const part of ['edge', 'edge-stripes']) el[part]?.setAttribute('transform', 'translate(2 3)');
    };
    [...pieces, slack].forEach(dress);
    for (const b of bulges) {
      b.edge.setAttribute('stroke', jumper.stripeShade);
      b.stripes.setAttribute('stroke', jumper.stripe);
    }
  }

  function update(dt) {
    if (!trail || !jumper) return;
    for (const w of waves) {
      redraw(w.s - 170, w.s + 170);
      w.s += w.dir * WAVE.pace * dt;
      redraw(w.s - 170, w.s + 170);
    }
    const landed = waves.filter(w => w.s < from || w.s > trail.length);
    if (landed.length) {
      waves = waves.filter(w => !landed.includes(w));
      landed.forEach(w => w.arrived?.());
    }
    if (trail.changedFrom < Infinity) {
      redraw(trail.changedFrom * STEP - 2 * STEP, POOL * PIECE * STEP);
      trail.changedFrom = Infinity;
    }
    if (!drawnNose || dist(drawnNose, trail.nose) > 0.05) {
      redraw(trail.length - 2 * STEP, trail.length);
      drawnNose = { ...trail.nose };
      popStripes();
    }
    dirty.forEach((yes, k) => {
      if (!yes) return;
      dirty[k] = false;
      drawPiece(k);
    });
    for (const b of bulges) drawBulge(b, dt);
  }

  kit.onLayout(() => dirty.fill(true));

  return {
    sprite,
    at,
    wear,
    update,
    spring,
    follow(next) {
      trail = next;
      from = 0;
      lift = null;
      waves = [];
      drawnStripes = Math.floor((trail.length - 40) / STRIPES);
      dirty.fill(true);
    },
    // A bend that runs along him. dir: 1 towards the head, -1 towards the bed.
    wave(s, dir, amp, arrived) {
      waves.push({ s: clamp(s, 1, trail.length - 1), dir, amp: amp * (kit.chance(0.5) ? 1 : -1), arrived });
      if (waves.length > WAVE.most) waves.shift();
    },
    // The bottom has reached s and hops `height` above the road.
    swallow(s, height = 0) {
      if (lift) redraw(lift.s - 230, lift.s + 230);
      redraw(from, s);
      from = s;
      lift = height > 0.5 ? { s, height } : null;
      if (lift) redraw(s - 230, s + 230);
      redraw(s, s);
    },
    get from() { return from; },
    show: visible => show(sprite.artEl, visible),
  };
}
