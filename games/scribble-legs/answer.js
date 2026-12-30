// What Oskar does with a scribble that belongs to nobody yet: eyes, "may I?", feet, plop.
import { Being } from './being.js';
import { build } from './build.js';
import { EYE_KINDS, makeFace } from './face.js';
import { footSvg } from './feet.js';
import { bag } from './world.js';
import { box, clamp, dist, lerp, r1 } from './geometry.js';

const HELD = 550;
const SCALE = ['C4', 'E4', 'G4', 'A4', 'C5'];

// "Ta-daa!" He hops beside it and shows it off, with room for his wing and his beak. On a narrow beach
// he lands behind it, above its head; and where there is no room at all he throws his head back.
function present({ oskar, kit, floor }, at, { box, legs }, goes = at.x) {
  const room = kit.stage.w, reach = box.w / 2 + 190, EDGE = 165;
  // Not in its way to the sea.
  const sides = goes < at.x ? [1, -1] : [-1, 1];
  const side = sides.find(s => at.x + s * reach > EDGE && at.x + s * reach < room - EDGE);
  const top = at.y - legs - box.h;
  let x = at.x + (side || 0) * reach, y = at.y - 26, flip = -side, over = {};
  if (!side && top > floor()) {
    x = clamp(at.x + sides[0] * Math.min(140, box.w * 0.3), 200, room - 200);
    y = top + 14;
    flip = x < at.x ? 1 : -1;
    over = { bend: -32, fan: -12 }; // his beak up out of its way
  } else if (!side) {
    flip = at.x > room / 2 ? 1 : -1;
    x = clamp(at.x - flip * reach, 200, room - 200);
    if (Math.abs(x - at.x) < reach - 30) over = { bend: -58, fan: -48 };
  }
  oskar.leap({ x, y }, { ms: 240, h: 70, flip });
  oskar.pose('proud', 160, over);
}

// onUp(being): it has just got up. field(): where it may stand. show(): what Oskar does then, if not "ta-daa!".
export function makeAnswer(w, { onUp, field = () => w.L().field, show }) {
  const { kit, oskar, turn } = w;
  const eyeBag = (w.eyeBag ||= bag(kit, EYE_KINDS));
  let slid = 0; // how far the pieces have slid together, 0 to 1
  let newest = null; // the one that has just got up, and where it stands
  let sneaking = null;
  let plan = null, colour = null, eyes = null, face = null, feet = null, spot = null;

  function clearMarks() {
    face?.holder.remove();
    feet?.remove();
    face = feet = null;
  }
  // The piece that will carry this point of the finished body. Until the pieces have slid together,
  // whatever sits on it is still that far away from its final place.
  function carrier(point) {
    const q = plan.toSand(point);
    let best = 0, near = Infinity;
    w.mine.strokes.forEach((s, i) => {
      const [dx, dy] = plan.offsets[i];
      for (const p of s.p) { const d = dist([p[0] + dx, p[1] + dy], q); if (d < near) { near = d; best = i; } }
    });
    return best;
  }
  const behind = i => { const o = plan.offsets[i] || [0, 0]; return [o[0] * (slid - 1), o[1] * (slid - 1)]; };
  // Where the eyes belong once the pieces have slid together. Until then they are exactly as far behind as their piece.
  function faceSpot() {
    const { data, toSand } = plan;
    return data.dots.length ? toSand(data.dots[0]) : toSand([data.head[0], data.head[1] - (data.room ? 0 : data.w * 0.3)]);
  }
  const eyesAt = () => { const [dx, dy] = face && plan ? behind(plan.face) : [0, 0]; return { x: (face?.x ?? spot.x) + dx, y: (face?.y ?? spot.y) + dy }; };
  function putFace() {
    const key = plan.data.dots.length ? plan.data.dots.flat().map(v => Math.round(v / 8)).join() : `${eyes}${Math.round((plan.data.room || 0) / 8)}`;
    const at = plan.data.dots.length ? [0, 0] : faceSpot();
    if (face && face.key !== key) { face.holder.remove(); face = null; }
    if (!face) {
      w.slots.sandFace.insertAdjacentHTML('beforeend', '<g></g>');
      const holder = w.slots.sandFace.lastElementChild;
      const dots = plan.data.dots.map(d => [...plan.toSand(d), d[2] / plan.k]);
      const first = plan.data.dots.length ? plan.toSand(plan.data.dots[0]) : at; // where he and the others look
      face = { key, holder, x: first[0], y: first[1], to: first, size: 0, dots, from: oskar.tip() }; // they fly from his beak to their place
      face.f = makeFace(kit, holder, dots.length ? { spots: dots, mouth: 'none' } : { kind: eyes, r: plan.data.room ? plan.data.room / plan.k : 28, mouth: 'none' });
      kit.sfx('bubble', { pitch: 1.2, vol: 0.6 });
      kit.after(110, () => kit.sfx('bubble', { pitch: 1.5, vol: 0.6 }));
    }
    face.to = plan.data.dots.length ? plan.toSand(plan.data.dots[0]) : at;
    face.dots = plan.data.dots.map(plan.toSand);
  }

  // Feet need room: a drawing at the very edge of the beach comes up a little while the pieces slide.
  function raise() {
    const { data, toSand, offsets } = plan, ys = w.mine.strokes.flatMap((s, i) => s.p.map(p => p[1] + offsets[i][1]));
    const low = Math.max(...data.hips.map(h => toSand(h)[1])) + 90;
    const up = (plan.up = Math.min(Math.max(0, low - field()[3]), Math.max(0, Math.min(...ys) - w.floor() - 40)));
    plan.offsets = offsets.map(([x, y]) => [x, y - up]);
    plan.toSand = p => { const [x, y] = toSand(p); return [x, y - up]; };
  }

  let planned = -1; // for which lines
  function replan() {
    // A drawing that was waiting for him has no colour yet.
    colour ??= w.colours();
    eyes ??= eyeBag();
    planned = w.mine.changes;
    const was = face && behind(plan.face);
    w.mine.settle(); // pieces that have slid already stay where they are
    slid = 0;
    plan = build(w.mine.raw(), field());
    raise();
    plan.face = carrier(plan.data.dots[0] || plan.data.head);
    const now = behind(plan.face);
    if (face) { face.x += was[0] - now[0]; face.y += was[1] - now[1]; }
    const [x, y] = faceSpot().map((v, i) => v + now[i]);
    // His feet stay out of the drawing, so that she can see what she is working on.
    spot = oskar.reach({ x, y: y - 16 }, { clear: box(w.mine.strokes.flatMap(s => s.p)) });
  }

  const owner = {
    sneak(span) {
      replan();
      const go = ms => {
        oskar.gaze(w.child);
        oskar.pose('sneak', 170);
        oskar.trembling(1);
        oskar.sneak(spot, ms * 0.92, { flip: spot.flip }).then(() => { if (turn.owner === owner && !w.drawing) oskar.pose('draw', 120, { bend: spot.bend, by: spot.by }); });
      };
      // The very first times he stands for a moment longer: whoever was watching her own line looks up and sees the statue.
      const mine = (sneaking = {});
      if (span > 1000 && w.catches <= 2 && w.held < 2) { w.held++; w.gap.wait(HELD).then(() => { if (sneaking === mine && turn.owner === owner) go(span - HELD); }); } else go(span);
      if (face) { putFace(); feet?.remove(); feet = null; w.mine.tint(kit.color[colour], 0); }
    },
    beak() {
      if (planned !== w.mine.changes) replan();
      oskar.set(spot);
      oskar.pose('draw', 60, { bend: spot.bend, by: spot.by });
      oskar.gaze(eyesAt);
      oskar.trembling(0);
      putFace();
      const tip = oskar.tip();
      const e = eyesAt();
      face.f.look((tip.x - e.x) / 90, (tip.y - e.y) / 90);
      if (!w.toldTurn && !kit.talking) { w.toldTurn = true; kit.say(w.lines.hisTurn); }
    },
    ask() {
      face?.f.look(0, 0.5);
      oskar.pose('ask', 180, { bend: spot.bend - 4, by: spot.by });
      oskar.gaze(w.child);
      oskar.trembling(0.7);
      kit.after(420, () => { if (!w.drawing && turn.owner === owner) oskar.blink(420); });
    },
    feet(span) {
      const work = turn.owner;
      if (slid || planned !== w.mine.changes) replan(); // he may have been caught in the middle of it
      putFace();
      oskar.set(spot);
      oskar.pose('draw', 90, { bend: spot.bend, by: spot.by });
      oskar.trembling(2);
      oskar.gaze(() => { const e = eyesAt(); return { x: e.x, y: e.y + 60 }; });
      w.noises.tik(span * 0.8);
      const c = kit.color[colour], hips = plan.data.hips, on = hips.map(carrier);
      const under = i => { const [x, y] = plan.toSand(hips[i]), [dx, dy] = behind(on[i]); return `translate(${r1(x + dx)} ${r1(y + dy + 62)})`; };
      feet?.remove();
      w.slots.sandFace.insertAdjacentHTML('afterbegin', `<g>${hips.map((h, i) => `<g transform="${under(i)}"><g transform="scale(0)">${footSvg(kit, plan.data.feet)}</g></g>`).join('')}</g>`);
      feet = w.slots.sandFace.firstElementChild;
      const mine = feet, pops = [...mine.children].map(e => e.firstElementChild);
      let sounded = 0;
      if (plan.offsets.some(o => Math.abs(o[0]) + Math.abs(o[1]) > 4)) kit.sfx('munch', { pitch: 0.6, vol: 0.4 });
      w.gap.tween(span * 0.9, k => {
        if (feet !== mine || turn.owner !== work || planned !== w.mine.changes) return;
        w.mine.tint(c, k);
        slid = k * k * (3 - 2 * k);
        w.mine.slide(plan.offsets, slid);
        if (plan.up) oskar.set({ y: Math.max(w.floor(), spot.y - plan.up * slid) });
        pops.forEach((p, i) => {
          const q = Math.min(1, Math.max(0, (k * (hips.length + 1) - i) * 1.4));
          p.parentNode.setAttribute('transform', under(i));
          p.setAttribute('transform', `scale(${r1((q < 1 ? 1.15 * q : 1) * 100) / 100})`);
          if (q > 0 && sounded === i) { sounded++; kit.note(SCALE[i], { type: 'marimba', ms: 130, vol: 0.6 }); }
        });
      });
    },
    done() {
      w.mine.settle();
      // Built from the lines as they lie there now, with every piece where it slid to.
      plan = build(w.mine.raw(), field());
      const data = { ...plan.data, colour, eyes, spent: w.mine.strokes.reduce((n, s) => n + s.p.length, 0) };
      const being = new Being(w, data);
      const s0 = Math.min(1.3, Math.max(0.55, 1 / plan.k)), mid = data.box.h / 2;
      const [sx, sy] = plan.toSand([0, -(data.legs + (data.box.h - 60) / 2)]);
      const from = { x: sx, y: sy + (mid - 30) * s0 }, { place } = plan;
      // Asked again and again: the screen may turn while it gets up.
      const stand = () => {
        const [x0, x1, y0, y1] = field(), half = data.box.w / 2 + 10;
        return { x: clamp(place.x, x0 + half, Math.max(x0 + half, x1 - half)), y: Math.min(y1, Math.max(place.y, y0 + data.legs + data.box.h)) };
      };
      newest = { being, stand };
      being.rise = 0;
      Object.assign(being, from, { scale: s0, dir: from.x < kit.stage.w / 2 ? 1 : -1 });
      w.mine.clear();
      clearMarks();
      colour = eyes = null;
      w.catches = 0;
      w.noises.plop();
      kit.puff(from.x, from.y - 40, { color: kit.color.sand.light, n: 12 });
      kit.puff(from.x, from.y, { color: kit.color.sand.shade, n: 7 });
      being.squeezeV = 6;
      const e = k => kit.ease.back(k);
      kit.tween(330, k => {
        const q = e(k), to = stand();
        being.rise = lerp(0, 1, q);
        Object.assign(being, { x: lerp(from.x, to.x, k), y: lerp(from.y, to.y, k), scale: lerp(s0, 1, q) });
      }, 'linear');
      kit.after(430, () => {
        being.shut = 190;
        being.squeezeV = -3;
        kit.sfx('sneeze', { pitch: 1.9, vol: 0.35 });
        kit.after(170, () => { kit.puff(being.x + 60 * being.dir, being.y - data.legs - data.box.h * 0.6, { color: kit.color.sand.light, n: 5 }); });
      });
      // He was given all the time he needs: the two of them jump for joy.
      if (!turn.hurried) kit.after(345, () => {
        if (being.trip || w.drawing) return;
        being.jump(stand, { ms: 260, hop: 64 });
        being.giggling = 420;
        kit.sfx('giggle', { pitch: 1.5, vol: 0.45 });
        if (!oskar.ride && !oskar.busy && !turn.running) oskar.leap({ x: oskar.x, y: oskar.y }, { ms: 260, h: 64 });
      });
      onUp(being);
      if (!w.drawing) {
        oskar.trembling(0);
        oskar.gaze(w.child);
        if (show) show();
        else present(w, stand(), data, being.seat?.().x);
        kit.sfx('ding', { vol: 0.5 });
      }
    },
  };

  return {
    owner,
    ctx: {
      lifted() {
        w.mine.stir();
        turn.start(owner, w.mine.strokes.length);
      },
      tick(dt) {
        if (!face) return;
        const k = 1 - Math.exp(-dt / 55);
        const [mx, my] = behind(plan.face);
        face.x += (face.to[0] - face.x) * k;
        face.y += (face.to[1] - face.y) * k;
        face.size += (1 - face.size) * (1 - Math.exp(-dt / 65));
        const live = w.drawing && w.finger;
        if (live) face.f.look((w.finger.x - face.x - mx) / 120, (w.finger.y - face.y - my) / 120);
        const c = face.dots.length ? face.dots.reduce((a, p) => [a[0] + p[0] / face.dots.length, a[1] + p[1] / face.dots.length], [0, 0]) : [0, 0];
        const at = face.dots.length ? c : [face.x, face.y], q = face.size;
        const x = lerp(face.from.x, at[0] + mx, q) - c[0] * q, y = lerp(face.from.y, at[1] + my, q) - c[1] * q;
        face.holder.setAttribute('transform', `translate(${r1(x)} ${r1(y)}) scale(${q.toFixed(3)})`);
        face.f.tick(dt);
      },
      relay() {
        if (newest && !newest.being.trip && newest.being.mode === 'stand') Object.assign(newest.being, newest.stand());
        clearMarks();
        planned = -1;
        turn.restart();
      },
    },
    forget() { clearMarks(); colour = eyes = null; },
  };
}
