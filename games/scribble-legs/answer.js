// What Oskar does with a scribble that belongs to nobody yet: eyes, "may I?", feet, plop.
import { Being } from './being.js';
import { build } from './build.js';
import { EYE_KINDS, makeFace } from './face.js';
import { footSvg } from './feet.js';
import { bag } from './world.js';
import { clamp, lerp, r1 } from './geometry.js';

const SCALE = ['C4', 'E4', 'G4', 'A4', 'C5'];
const child = (w) => () => ({ x: w.kit.stage.w / 2, y: w.kit.stage.h * 1.5 });

// "Ta-daa!" He hops beside it and shows it off. Where there is little room he throws his head back, so that his beak pokes nobody.
function present(oskar, at, width, room, goes = oskar.x < at.x ? room : 0) {
  // Not in its way to the sea.
  const reach = width / 2 + 190, sides = goes < at.x ? [1, -1] : [-1, 1];
  const side = sides.find(s => at.x + s * reach > 150 && at.x + s * reach < room - 150) || (at.x > room / 2 ? -1 : 1);
  const x = clamp(at.x + side * reach, 150, room - 150);
  oskar.leap({ x, y: at.y - 26 }, { ms: 240, h: 70, flip: -side });
  oskar.pose('proud', 160, Math.abs(x - at.x) < reach - 30 ? { bend: -58, fan: -48 } : {});
}

// onUp(being): it has just got up. field(): where it may stand.
export function makeAnswer(w, { onUp, field = () => w.L().field, host }) {
  const { kit, oskar, turn } = w;
  const eyeBag = (w.eyeBag ||= bag(kit, EYE_KINDS));
  let plan = null, colour = null, eyes = null, face = null, feet = null, spot = null, told = false;

  function clearMarks() {
    face?.holder.remove();
    feet?.remove();
    face = feet = null;
  }
  function faceSpot() {
    const { data, toSand } = plan;
    return data.dots.length ? toSand(data.dots[0]) : toSand([data.head[0], data.head[1] - data.w * 0.3]);
  }
  function putFace() {
    const key = plan.data.dots.length ? plan.data.dots.flat().map(v => Math.round(v / 8)).join() : eyes;
    const at = plan.data.dots.length ? [0, 0] : faceSpot();
    if (face && face.key !== key) { face.holder.remove(); face = null; }
    if (!face) {
      w.slots.sandFace.insertAdjacentHTML('beforeend', '<g></g>');
      const holder = w.slots.sandFace.lastElementChild;
      const dots = plan.data.dots.map(d => [...plan.toSand(d), d[2] / plan.k]);
      face = { key, holder, x: at[0], y: at[1], to: at, size: 0, dots };
      face.f = makeFace(kit, holder, dots.length ? { spots: dots, mouth: 'none' } : { kind: eyes, r: 28, mouth: 'none' });
      kit.sfx('bubble', { pitch: 1.2, vol: 0.6 });
      kit.after(110, () => kit.sfx('bubble', { pitch: 1.5, vol: 0.6 }));
    }
    face.to = at;
    face.dots = plan.data.dots.map(plan.toSand);
  }

  let planned = 0; // for how many lines
  function replan() {
    // A drawing that was waiting for him has no colour yet.
    colour ??= w.colours();
    eyes ??= eyeBag();
    planned = w.mine.strokes.length;
    plan = build(w.mine.raw(), field());
    const [x, y] = faceSpot();
    spot = oskar.reach({ x, y: y - 16 });
  }

  const owner = {
    sneak(span) {
      replan();
      oskar.gaze(child(w));
      oskar.pose('sneak', 170);
      oskar.trembling(1);
      oskar.sneak(spot, span * 0.92, { flip: spot.flip }).then(() => { if (turn.owner === owner && !w.drawing) oskar.pose('draw', 120, { bend: spot.bend, by: spot.by }); });
      if (face) { putFace(); feet?.remove(); feet = null; w.mine.tint(kit.color[colour], 0); }
    },
    beak() {
      if (planned !== w.mine.strokes.length) replan();
      oskar.set(spot);
      oskar.pose('draw', 60, { bend: spot.bend, by: spot.by });
      oskar.gaze(() => ({ x: face?.x ?? spot.x, y: face?.y ?? spot.y }));
      oskar.trembling(0);
      putFace();
      const tip = oskar.tip();
      face.f.look((tip.x - face.x) / 90, (tip.y - face.y) / 90);
      if (!w.toldTurn && !told) { told = w.toldTurn = true; if (!kit.talking) kit.say(w.lines.hisTurn); }
    },
    ask() {
      face?.f.look(0, 0.5);
      oskar.pose('ask', 180, { bend: spot.bend - 4, by: spot.by });
      oskar.gaze(child(w));
      oskar.trembling(0.7);
      kit.after(420, () => { if (!w.drawing && turn.owner === owner) oskar.blink(420); });
    },
    feet(span) {
      const now = kit.now(), work = turn.owner;
      if (planned !== w.mine.strokes.length) replan();
      putFace();
      oskar.set(spot);
      oskar.pose('draw', 90, { bend: spot.bend, by: spot.by });
      oskar.trembling(2);
      oskar.gaze(() => ({ x: face?.x ?? spot.x, y: (face?.y ?? spot.y) + 60 }));
      w.noises.tik(span * 0.8);
      const c = kit.color[colour], hips = plan.data.hips;
      feet?.remove();
      w.slots.sandFace.insertAdjacentHTML('afterbegin', `<g>${hips.map(h => { const [x, y] = plan.toSand(h); return `<g transform="translate(${r1(x)} ${r1(y + 62)})"><g transform="scale(0)">${footSvg(kit, plan.data.feet)}</g></g>`; }).join('')}</g>`);
      feet = w.slots.sandFace.firstElementChild;
      const mine = feet, pops = [...mine.children].map(e => e.firstElementChild);
      let sounded = 0;
      if (plan.offsets.some(o => Math.abs(o[0]) + Math.abs(o[1]) > 4)) kit.sfx('munch', { pitch: 0.6, vol: 0.4 });
      w.gap.tween(span * 0.9, k => {
        if (feet !== mine || turn.owner !== work || now > kit.now()) return;
        w.mine.tint(c, k);
        w.mine.slide(plan.offsets, 1 - (1 - k) ** 3);
        pops.forEach((p, i) => {
          const q = Math.min(1, Math.max(0, (k * (hips.length + 1) - i) * 1.4));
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
      const being = new Being(w, data, host?.());
      const s0 = Math.min(1.3, Math.max(0.55, 1 / plan.k)), mid = data.box.h / 2;
      const [sx, sy] = plan.toSand([0, -(data.legs + (data.box.h - 60) / 2)]);
      const from = { x: sx, y: sy + (mid - 30) * s0 }, to = plan.place;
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
        const q = e(k);
        being.rise = lerp(0, 1, q);
        Object.assign(being, { x: lerp(from.x, to.x, k), y: lerp(from.y, to.y, k), scale: lerp(s0, 1, q) });
      }, 'linear');
      kit.after(430, () => {
        being.shut = 190;
        being.squeezeV = -3;
        kit.sfx('sneeze', { pitch: 1.9, vol: 0.35 });
        kit.after(170, () => { kit.puff(being.x + 60 * being.dir, being.y - data.legs - data.box.h * 0.6, { color: kit.color.sand.light, n: 5 }); });
      });
      onUp(being);
      if (!w.drawing) {
        oskar.trembling(0);
        present(oskar, to, data.box.w, kit.stage.w, being.seat?.().x);
        oskar.gaze(child(w));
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
        face.x += (face.to[0] - face.x) * k;
        face.y += (face.to[1] - face.y) * k;
        face.size += (1 - face.size) * (1 - Math.exp(-dt / 45));
        const live = w.drawing && w.finger;
        if (live) face.f.look((w.finger.x - face.x) / 120, (w.finger.y - face.y) / 120);
        const c = face.dots.length ? face.dots.reduce((a, p) => [a[0] + p[0] / face.dots.length, a[1] + p[1] / face.dots.length], [0, 0]) : [0, 0];
        face.holder.setAttribute('transform', face.dots.length ? `translate(${r1(c[0] * (1 - face.size))} ${r1(c[1] * (1 - face.size))}) scale(${face.size.toFixed(3)})` : `translate(${r1(face.x)} ${r1(face.y)}) scale(${face.size.toFixed(3)})`);
        face.f.tick(dt);
      },
      relay() { clearMarks(); planned = 0; turn.restart(); },
    },
    forget() { clearMarks(); colour = eyes = null; },
  };
}
