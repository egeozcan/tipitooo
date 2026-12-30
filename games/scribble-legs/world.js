// Everybody and everything on the beach, the one finger, and the one flag that stops them all: `drawing`.
import { box, clamp } from './geometry.js';
import { layout } from './layout.js';
import { makeBeach } from './beach.js';
import { makeOskar } from './oskar.js';
import { makeSand } from './groove.js';
import { makeSea } from './sea.js';
import { makeTurn } from './turn.js';
import { makeNoises } from './noises.js';
import { LINES } from './lines.js';

const MOST = 18; // lines in the sand at one time
const NEAR = 130; // so close to a finger Oskar jumps
const SLOTS = { back: ['foam', 'ripple', 'sea', 'his', 'sand'], main: ['actors'], front: ['over', 'sandFace', 'air'] };

export function makeWorld(kit) {
  const { stage } = kit;
  const slots = {};
  for (const [layer, names] of Object.entries(SLOTS)) for (const name of names) {
    const sprite = stage.add('', { layer });
    // One pointer hears everything. Whatever moves in front of others must never carry the finger away with it.
    sprite.el.setAttribute('pointer-events', 'none');
    slots[name] = sprite.artEl;
  }

  const w = {
    kit, slots, lines: LINES,
    L: () => layout(kit),
    drawing: false, finger: null, stroke: null,
    actors: new Set(),
    held: 0, // how often he stood a moment longer, so that she sees the statue
    catches: 0, // how often he was caught in this drawing
    ctx: null,
    move: null,
    child: () => ({ x: stage.w / 2, y: stage.h * 1.5 }), // where the child sits
    dry: () => layout(kit).shore + 24, // lines hold from here on, a little above the wet sand
    floor: () => layout(kit).sand + 4, // nobody's feet go higher than this
  };
  w.noises = makeNoises(w);
  w.beach = makeBeach(w);
  w.sea = makeSea(w);
  w.mine = makeSand(kit, slots.sand);
  w.his = makeSand(kit, slots.his, { his: true });
  w.oskar = makeOskar(w);
  w.turn = makeTurn(w);
  w.colours = bag(kit, ['berry', 'grape', 'lagoon', 'leaf']);

  // --- time that only passes while no finger is on the glass ---

  const jobs = new Set();
  w.gap = {
    frame(fn) { jobs.add(fn); return () => jobs.delete(fn); },
    wait: ms => w.gap.tween(ms, () => {}),
    tween: (ms, fn) => new Promise(done => {
      let t = 0;
      const stop = w.gap.frame(dt => {
        t += dt;
        const k = Math.min(1, t / ms);
        fn(k);
        if (k < 1) return;
        stop();
        done();
      });
    }),
  };

  // --- who draws where ---

  w.use = ctx => {
    w.ctx = ctx;
    w.drawOver(false);
  };
  // Lines for a guest are drawn over the guest; others lie in the sand.
  w.drawOver = on => (on ? slots.over : slots.sand).append(w.mine.el);
  w.colourBut = name => { const c = w.colours(); return c === name ? w.colours() : c; };

  // Where a caught Oskar lands: behind the drawing, or beside it where there is no sand behind.
  // caught: how often he was caught before; from the third time on he lies there, and needs more room.
  function hideout(p, caught) {
    const lying = caught >= 2, half = lying ? 230 : 190, W = stage.w;
    if (w.ctx.spots) {
      const { first, second } = w.ctx.spots();
      const far = q => Math.hypot(p.x - q.x, p.y - clamp(p.y, q.y - 330, q.y));
      const to = far(first) >= NEAR || far(first) >= far(second) ? first : second;
      return { x: clamp(to.x, lying ? half : 0, W - (lying ? half : 0)), y: to.y };
    }
    const L = w.L();
    const b = box([...w.mine.strokes.flatMap(s => s.p), [p.x, p.y]]);
    const x = clamp(b.cx, half, W - half);
    const behind = { x, y: Math.min(b.y0 - 34 - (lying ? 66 : 20), p.y - 90) };
    // All of him has to be on the screen, crest and leap included.
    if (behind.y >= Math.max(w.floor(), stage.view.y + 372)) return behind;
    const y = clamp(b.cy + 110, w.floor() + 150, L.field[3] - 30);
    const left = { x: b.x0 - 4 - half, y }, right = { x: b.x1 + 4 + half, y };
    const side = b.x0 > W - b.x1 ? left : right;
    if (side.x >= half && side.x <= W - half) return side;
    // The drawing is everywhere: as far from the finger as he can get.
    return { x: p.x > W / 2 ? half : W - half, y: p.y > (L.sand + stage.h) / 2 ? w.floor() + 60 : L.field[3] - 30 };
  }
  function jumpAside(p, force) {
    const o = w.oskar;
    // On the big bird nobody has to jump aside.
    if (o.ride) { if (force) o.statue(w.catches); return; }
    if (!force && !o.under(p, 92)) return;
    const to = hideout(p, force ? w.catches : w.catches - 1);
    const flip = Math.abs(to.x - p.x) < 60 ? (to.x > stage.w / 2 ? -1 : 1) : to.x < p.x ? 1 : -1;
    if (force) o.statue(w.catches, to, flip);
    else if (Math.hypot(to.x - o.x, to.y - o.y) > 30) { o.leap(to, { flip, h: 70 }); w.noises.pip(1.2); }
  }

  function begin(p) {
    w.stroke = w.mine.begin(p);
    w.noises.groove(p);
  }

  // --- the finger ---

  let waiting = null; // a line that was lifted but not handed over yet
  function handOver() {
    if (!waiting) return;
    const s = waiting;
    waiting = null;
    // Sand that is full of waiting lines swallows the oldest.
    while (w.mine.strokes.length > MOST) w.mine.drop(w.mine.strokes[0]);
    w.ctx.lifted(s);
  }
  const top = p => w.ctx.top?.(p) ?? w.dry();

  const pointer = kit.pointer({
    down(p) {
      // A palm that lay still and gave way to a finger was not a drawing.
      if (waiting?.ball && waiting.rest > 650 && waiting.at === kit.now()) { w.mine.drop(waiting); waiting = null; }
      handOver();
      w.drawing = true;
      w.finger = p;
      const swimmer = w.sea.at(p);
      const wet = !swimmer && p.y >= top(p);
      if (wet) begin(p);
      w.ctx.touched?.(p);
      jumpAside(p, true);
      w.catches++;
      w.noises.pip();
      w.noises.freeze(true);
      const whom = [...w.actors].find(a => a.mode !== 'swim' && !a.big && a.tickle && touches(a, p, 40));
      if (whom) { whom.tickle(); whom.voice(0.6); }
      if (!wet) {
        if (swimmer) swimmer.duck();
        else if (!whom) w.beach.splash(p);
      }
    },
    move(p) {
      w.finger = p;
      if (!w.stroke) {
        if (p.y < top(p)) return;
        begin(p);
      }
      if (p.y < top(p) - 30) return;
      const d = w.mine.extend(w.stroke, { x: p.x, y: Math.max(p.y, top(p)) });
      if (d) w.noises.drag(p, d);
      jumpAside(p, false);
    },
    up() {
      w.drawing = false;
      w.noises.freeze(false);
      w.noises.lift();
      w.oskar.freed();
      const s = w.stroke;
      w.stroke = null;
      if (s) {
        w.mine.lift(s);
        s.at = kit.now();
        waiting = s;
      } else w.turn.again();
      w.ctx.released?.(!!s);
    },
  });

  // Behind the win card the beach is no longer to be touched.
  w.close = () => { w.over = true; pointer.enabled = false; };

  function touches(a, p, r) {
    const q = a.at(p.x, p.y);
    return Math.abs(q.x) < a.spec.w / 2 + r && q.y < r && q.y > -a.spec.h - r;
  }

  // --- the frame ---

  let field = null;
  let order = '';
  kit.frame(dt => {
    handOver();
    if (!w.drawing) {
      w.turn.tick(dt);
      for (const j of [...jobs]) j(dt);
    }
    w.mine.tick(dt);
    w.his.tick(dt);
    w.beach.tick(dt);
    for (const a of [...w.actors]) a.tick(dt);
    for (const a of [...w.things]) if (a !== w.oskar) a.tick?.(dt);
    w.oskar.tick(dt);
    w.ctx?.tick?.(dt);
    w.noises.tick(dt);
    sort();
  });

  // Whoever stands lower on the screen stands in front.
  w.things = new Set([w.oskar]);
  function sort() {
    const all = [...w.actors, ...w.things].filter(a => a.mode !== 'swim' && a.el.parentNode === slots.actors).sort((a, b) => a.z - b.z);
    const key = all.map(a => (a.key ||= `k${kit.now()}-${Math.floor(kit.rand(0, 1e9))}`)).join();
    if (key === order) return;
    order = key;
    all.forEach(a => slots.actors.append(a.el));
  }

  kit.onLayout(() => {
    w.beach.lay();
    w.sea.relay();
    turned();
    w.ctx?.relay?.();
  });

  // The screen turned: the line under the finger ends there, and the drawing moves to the same part of the new beach.
  function turned() {
    const from = field;
    field = w.L().field;
    if (!from || from === field) return;
    // Oskar too stands in the same part of the beach.
    const o = w.oskar, part = (v, a, b) => clamp((v - a) / (b - a), 0, 1);
    if (!o.ride) o.set({ x: field[0] + 130 + part(o.x, from[0] + 130, from[1] - 130) * (field[1] - field[0] - 260), y: field[2] + part(o.y, from[2], from[3]) * (field[3] - field[2]) });
    if (w.stroke) {
      waiting = w.mine.lift(w.stroke);
      w.stroke = null;
    }
    if (!w.mine.strokes.length) return;
    const b = box(w.mine.strokes.flatMap(s => s.p)), k = Math.min(1, (field[1] - field[0] - 60) / (b.w || 1), (field[3] - field[2] - 60) / (b.h || 1));
    const at = (v, a, z, c, d, half) => clamp(c + ((v - a) / (z - a)) * (d - c), c + half, Math.max(c + half, d - half));
    const x = at(b.cx, from[0], from[1], field[0], field[1], (b.w * k) / 2 + 30), y = at(b.cy, from[2], from[3], field[2], field[3], (b.h * k) / 2 + 30);
    w.mine.remap(p => [x + (p[0] - b.cx) * k, y + (p[1] - b.cy) * k]);
  }
  return w;
}

// Takes everything out in a random order before anything comes twice.
export function bag(kit, items) {
  let left = [];
  return () => {
    if (!left.length) left = kit.shuffle(items);
    return left.pop();
  };
}
