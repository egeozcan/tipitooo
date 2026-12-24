// The Egg's tune, one bubble per note. Low notes are big and slow, high notes small and quick.
import { coatOf } from './llama-art.js';
import { dist, f, lerp } from './shapes.js';
import { hzAt, makeVoice, NOTES } from './notes.js';

const RADIUS = [60, 56, 52, 48, 44];
const FLIGHT = 600;
const TOUCH = 70;

const wobbly = (r, wave, t) => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2;
    const q = r * (1.02 + wave * Math.sin(a * 3 + t));
    return [Math.cos(a) * q, Math.sin(a) * q];
  });
  const mid = (a, b) => `${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2)}`;
  return `M${mid(pts[9], pts[0])}${pts.map((p, i) => `Q${f(p[0])} ${f(p[1])} ${mid(p, pts[(i + 1) % 10])}`).join('')}Z`;
};

export function makeBubble(world, l, note) {
  const { kit, egg, groups } = world;
  const r = RADIUS[note];
  const c = coatOf(kit, l.name);
  const sprite = kit.stage.add(`<path class="skin" fill="${kit.mix(c.light, kit.color.lagoon.light, 0.6)}" fill-opacity=".5" stroke="${kit.color.lagoon.base}" stroke-opacity=".75" stroke-width="7"/>
    <circle r="${r - 5}" fill="none" stroke="#fff" stroke-width="4" opacity=".85"/>
    <path d="M${-r * 0.62} ${-r * 0.1}C${-r * 0.6} ${-r * 0.45} ${-r * 0.35} ${-r * 0.65} ${-r * 0.1} ${-r * 0.66}" stroke="#fff" stroke-width="${f(r * 0.17)}" stroke-linecap="round" fill="none"/>
    <ellipse cx="${f(r * 0.42)}" cy="${f(r * 0.46)}" rx="${f(r * 0.13)}" ry="${f(r * 0.09)}" fill="#fff" transform="rotate(-40 ${f(r * 0.42)} ${f(r * 0.46)})"/>`, { parent: groups.bubbles, scale: 0.12 });
  const skin = sprite.find('.skin');
  const voice = makeVoice(kit, 'egg');
  voice.style.bright = 3;
  const start = { x: egg.x, y: egg.y - 78 * egg.scale };
  let age = 0, wild = 0, humming = 0;

  const b = {
    l, note, r, sprite,
    state: 'flying', // hanging, popped
    hidden: false, // behind the curtain
    target: () => l.target(note),
    at: () => ({ x: sprite.x, y: sprite.y }),
    get out() { return b.state !== 'popped'; },
    hum(ms) { humming = Math.max(humming, ms); },
    // The nearest a forehead or chin may come without touching it, in stage units.
    get reach() { return 48 * l.scale() + r; },
    touches: () => b.state === 'hanging' && Math.abs(l.head.y - b.target().y) < b.reach,
    sway() { wild = 1; },
    pop() {
      b.state = 'popped';
      const p = b.target();
      kit.sfx('bubble');
      kit.note(NOTES[note], { type: 'bell', vol: 0.5, ms: 500 });
      kit.sparkle(p.x, p.y, { n: 12 });
      kit.ring(p.x, p.y);
      sprite.remove();
    },
    step(dt, t) {
      if (b.state === 'popped') return;
      age += dt;
      const slow = 1.25 - note * 0.12;
      const k = Math.min(1, age / FLIGHT);
      if (k === 1 && b.state === 'flying') b.state = 'hanging';
      const to = b.target();
      const e = 1 - (1 - k) ** 3;
      const swell = Math.min(1, Math.max(0, age - FLIGHT * 0.55) / 380);
      wild = Math.max(0, wild - dt / 900);
      humming = Math.max(0, humming - dt);
      voice(hzAt(note), humming > 0 ? 0.55 : 0);
      sprite.set({
        x: lerp(start.x, to.x, e) + Math.sin(t / 90) * 12 * wild, y: lerp(start.y, to.y, e) - Math.sin(Math.PI * k) * 70 + Math.sin(t / (700 * slow) + note) * 5,
        scale: 0.12 + 0.88 * swell * (1 + 0.16 * Math.sin(Math.PI * swell)), opacity: b.hidden ? 0 : 1,
      });
      skin.setAttribute('d', wobbly(r, 0.025 + 0.06 * wild + (humming > 0 ? 0.03 : 0), t / (260 * slow)));
    },
  };
  kit.tap(sprite, pt => {
    if (egg.poke(pt)) return;
    b.onPoke?.();
  }, { hit: TOUCH });
  b.step(0, world.t); // a marble in the crack before it is painted for the first time
  b.covers = pt => b.state === 'hanging' && !b.hidden && dist(pt, b.target()) < TOUCH;
  return b;
}
