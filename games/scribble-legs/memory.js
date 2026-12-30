// What stays from one play to the next: one creature, and which jokes have been told.
import { Being } from './being.js';

const COLOURS = ['berry', 'grape', 'lagoon', 'leaf'];
const EYES = ['pair', 'one', 'three', 'odd'];
const FEET = ['bird', 'sock', 'flipper', 'spring'];
const KINDS = ['wellies', 'ends'], HAIR = ['wig', 'beard', 'tail'], ENDS = ['flies', 'jumps'];

const whole = v => (typeof v === 'number' ? Math.round(v) : Array.isArray(v) ? v.map(whole) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, q]) => [k, whole(q)])) : v);

// The creature with the most drawing on it is kept, all its numbers relative to its feet.
export function keep({ kit }, beings) {
  const [best] = [...beings].sort((a, b) => b.data.spent - a.data.spent);
  if (best) kit.save('friend', whole(best.data));
}

const number = v => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) < 2000;
const point = v => Array.isArray(v) && v.length >= 2 && v.slice(0, 2).every(number);
const line = s => s && Array.isArray(s.p) && s.p.length > 0 && s.p.every(point) && (s.r === undefined || number(s.r));

export function sound(d) {
  return !!d && COLOURS.includes(d.colour) && (EYES.includes(d.eyes) || d.dots?.length > 0) && FEET.includes(d.feet) && [d.w, d.legs, d.thin ?? 28, d.room ?? 28].every(number) &&
    ['body', 'marks'].every(k => Array.isArray(d[k]) && d[k].every(line)) && d.body.length > 0 && Array.isArray(d.dots) && d.dots.every(p => point(p) && number(p[2]) && p[2] > 0) && point(d.head) &&
    Array.isArray(d.hips) && d.hips.length > 0 && d.hips.every(point) && !!d.box && ['w', 'h'].every(k => number(d.box[k]));
}

// It is still swimming where it was left. Something broken is simply forgotten.
export function bringBack(w) {
  const data = w.kit.load('friend', null);
  if (!sound(data)) return null;
  const being = new Being(w, data);
  w.sea.settle(being);
  return being;
}

// The first visit always tells the clearest jokes; after that, all of them come before one comes again,
// and never the same one twice running.
export function choose(kit) {
  const next = (key, all) => {
    let left = kit.load(key, null);
    left = Array.isArray(left) ? left.filter(v => all.includes(v)) : [...all].reverse();
    if (!left.length) left = kit.shuffle(all);
    if (left.at(-1) === kit.load(`${key}Last`, null)) left.reverse();
    const v = left.pop();
    kit.save(`${key}Last`, v);
    kit.save(key, left);
    return v;
  };
  return { ends: next('sausage', KINDS) === 'ends', how: next('hair', HAIR), flies: next('end', ENDS) === 'flies' };
}
