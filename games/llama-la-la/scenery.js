// A rosy dawn above the clouds: sky, sun, mountain tips, the harp of five wisps, and the hills
// that the tunes of this play leave behind on the horizon.
import { f, lerp, smoothstep, throughPoints } from './shapes.js';
import { NOTES } from './notes.js';

const LEFT = -1500, RIGHT = 2700, DEEP = 2700;
const HILL_COLORS = ['berry', 'grape', 'lagoon', 'tangerine'];
const SHIVER_MS = 600;

const scallops = (y, r, wobble) => {
  let d = `M${LEFT} ${DEEP}V${y}`;
  for (let x = LEFT, i = 0; x < RIGHT; i++) {
    const w = r * (1 + 0.35 * Math.sin(i * 2.4 + wobble));
    d += `a${f(w)} ${f(w * 0.72)} 0 0 1 ${f(w * 2)} ${f(8 * Math.sin(i * 1.7 + wobble))}`;
    x += w * 2;
  }
  return `${d}V${DEEP}Z`;
};

export function makeScenery(world) {
  const { kit, layout } = world;
  const { stage, color, mix } = kit;
  const pale = (name, k) => mix(color[name].light, '#ffffff', k);
  const sun = { height: 0, scale: 1 };

  stage.defs(`
    <linearGradient id="llama-la-la-sky" x2="0" y2="1">
      <stop stop-color="${pale('ocean', 0.42)}"/><stop offset=".5" stop-color="${mix(pale('ocean', 0.6), pale('berry', 0.6), 0.5)}"/>
      <stop offset=".78" stop-color="${pale('berry', 0.5)}"/><stop offset="1" stop-color="${mix(color.sun.light, '#ffffff', 0.15)}"/></linearGradient>
    <linearGradient id="llama-la-la-day" x2="0" y2="1">
      <stop stop-color="${pale('ocean', 0.35)}"/><stop offset=".7" stop-color="${pale('ocean', 0.72)}"/><stop offset="1" stop-color="${mix(color.sun.light, '#ffffff', 0.35)}"/></linearGradient>
    <radialGradient id="llama-la-la-halo"><stop offset=".45" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`);

  function mountains(base) {
    const rock = pale('grape', 0.62), dark = mix(rock, color.grape.light, 0.28);
    const peak = (x, w, h) => {
      const at = (dx, dy) => `${f(x + dx * w)} ${f(base - dy * h)}`;
      return `<path d="M${at(-1, 0)}C${at(-0.6, 0.1)} ${at(-0.3, 1)} ${at(0, 1)}C${at(0.3, 1)} ${at(0.6, 0.1)} ${at(1, 0)}Z" fill="${rock}"/>
        <path d="M${at(0.02, 1)}C${at(0.3, 1)} ${at(0.6, 0.1)} ${at(1, 0)}H${f(x + w * 0.2)}C${at(0.3, 0.4)} ${at(0.1, 0.7)} ${at(0.02, 1)}Z" fill="${dark}"/>
        <path d="M${at(-0.24, 0.72)}C${at(-0.14, 0.95)} ${at(-0.06, 1)} ${at(0, 1)}C${at(0.08, 1)} ${at(0.16, 0.94)} ${at(0.25, 0.71)}C${at(0.17, 0.62)} ${at(0.12, 0.8)} ${at(0.05, 0.7)}C${at(0, 0.6)} ${at(-0.06, 0.78)} ${at(-0.12, 0.68)}C${at(-0.17, 0.62)} ${at(-0.2, 0.68)} ${at(-0.24, 0.72)}Z" fill="#fff"/>`;
    };
    const mid = stage.w / 2;
    return peak(mid - 380, 300, 300) + peak(mid + 470, 330, 350) + peak(mid - 50, 250, 200);
  }

  function paint() {
    const base = kit.pos(660, 920);
    const v = stage.view;
    stage.background(`
      <rect x="${LEFT}" y="${f(v.y - 20)}" width="${RIGHT - LEFT}" height="${f(v.h + 40)}" fill="url(#llama-la-la-sky)"/>
      <rect class="day" x="${LEFT}" y="${f(v.y - 20)}" width="${RIGHT - LEFT}" height="${f(v.h + 40)}" fill="url(#llama-la-la-day)"/>
      <g class="sun"><circle r="190" fill="url(#llama-la-la-halo)"/><circle r="95" fill="${color.sun.light}"/>
        <path d="M-78-22C-68-62-34-82 4-82C-30-66-52-40-58-6C-66-2-78-8-78-22Z" fill="#fff" opacity=".6"/></g>
      ${mountains(base)}
      <path d="${scallops(base - 26, 96, 1)}" fill="${pale('grape', 0.76)}"/>`);
    mist.art(`<path d="${scallops(base + 26, 122, 4)}" fill="${pale('berry', 0.78)}"/>`);
    placeSun();
    drawHills();
  }
  function placeSun() {
    const p = layout.sun(sun.height);
    stage.bg.querySelector('.sun').setAttribute('transform', `translate(${f(p.x)} ${f(p.y)})`);
    stage.bg.querySelector('.day').setAttribute('opacity', f(sun.height * 0.75));
  }

  // --- hills: each remembers its notes, so it can be drawn for any screen ---
  const hillLayer = world.quiet(stage.add('', { layer: 'back' }));
  const mist = world.quiet(stage.add('', { layer: 'back' })); // the hills stand in it
  const hills = [];
  function hillPath({ notes, k }) {
    const seat = i => layout.seatX({ n: notes.length, i });
    const y = note => lerp(layout.headY(note) - 48, layout.hillY(note), k);
    const last = notes.length - 1;
    const reach = seat(1) - seat(0);
    const pts = [
      { x: seat(0) - reach * 3, y: y(-0.6) }, { x: seat(0) - reach * 1.3, y: y(notes[0] * 0.4 - 0.2) },
      ...notes.map((n, i) => ({ x: seat(i), y: y(n) })),
      { x: seat(last) + reach * 1.3, y: y(notes[last] * 0.4 - 0.2) }, { x: seat(last) + reach * 3, y: y(-0.6) },
    ];
    return `${throughPoints(pts)}L${f(pts[pts.length - 1].x)} ${DEEP}L${f(pts[0].x)} ${DEEP}Z`;
  }
  const drawHills = () => hills.forEach(h => h.el.setAttribute('d', hillPath(h)));

  async function addHill(notes) {
    const name = HILL_COLORS[hills.length % HILL_COLORS.length];
    const near = color.sun.light, far = pale(name, 0.55);
    const sprite = stage.add(`<path fill="${near}"/>`, { parent: hillLayer });
    const h = { notes: [...notes], k: 0, el: sprite.find('path') };
    hills.push(h);
    await kit.tween(900, k => {
      h.k = k;
      h.el.setAttribute('d', hillPath(h));
      h.el.setAttribute('fill', mix(near, far, smoothstep(k * 1.2)));
    }, 'inOut');
  }

  // --- five strings in the sky ---
  const wispLayer = world.quiet(stage.add(NOTES.map(() => '<path fill="none" stroke="#fff" stroke-linecap="round"/>').join(''), { layer: 'back' }));
  const wisps = wispLayer.findAll('path').map((el, note) => ({ el, note, left: 0, glow: 0, lit: false, drawn: '' }));

  function drawWisp(w, t) {
    const { x, w: wide } = stage.view;
    const y = layout.headY(w.note);
    const swing = 13 * (w.left / SHIVER_MS) ** 1.5 * Math.sin(t / 24);
    const key = `${f(y)} ${f(swing)} ${w.glow.toFixed(2)} ${f(x)} ${f(wide)}`;
    if (key === w.drawn) return;
    w.drawn = key;
    const n = 26;
    const pts = Array.from({ length: n + 1 }, (_, i) => {
      const px = x - 60 + ((wide + 120) * i) / n;
      return { x: px, y: y + 8 * Math.sin(px / 150 + w.note * 1.9) + swing * Math.sin(px / 62 + w.note) };
    });
    w.el.setAttribute('d', throughPoints(pts));
    w.el.setAttribute('opacity', (0.42 + 0.53 * w.glow).toFixed(2));
    w.el.setAttribute('stroke-width', f(8 + 6 * w.glow));
  }
  function twang(note, vol = 0.4) {
    const w = wisps[note];
    if (!w) return;
    if (w.left < SHIVER_MS * 0.85) kit.note(NOTES[note], { type: 'pluck', vol, ms: 400 });
    w.left = SHIVER_MS;
  }

  // The sky itself catches every touch that nothing else wanted.
  const sky = stage.add('<rect x="-3000" y="-3000" width="7200" height="7200" fill="transparent"/>', { layer: 'back' });
  kit.tap(sky, pt => {
    if (world.egg?.poke(pt)) return;
    const note = Math.round(layout.noteAt(pt.y));
    if (note < 0) {
      kit.puff(pt.x, pt.y, { n: 6 });
      kit.sfx('rustle');
    } else {
      twang(Math.min(4, note));
      world.choir.glance(pt);
    }
  });

  // The bank of cloud nearest to us hides everybody's feet a little.
  const bank = world.quiet(stage.add('', { layer: 'front' }));

  kit.onLayout(() => {
    paint();
    bank.art(`<path d="${scallops(stage.h + 6, 80, 2)}" fill="${pale('ocean', 0.7)}"/><path d="${scallops(stage.h + 22, 92, 5)}" fill="#fff"/>
      <path d="${scallops(stage.h + 96, 120, 1)}" fill="${pale('ocean', 0.84)}"/><path d="${scallops(stage.h + 190, 140, 3)}" fill="${pale('berry', 0.84)}"/>`);
  });

  return {
    addHill, twang,
    // glowing: the notes that some head is resting on
    step(dt, t, glowing) {
      for (const w of wisps) {
        w.left = Math.max(0, w.left - dt);
        w.glow += ((glowing.has(w.note) ? 1 : 0) - w.glow) * Math.min(1, dt / 160);
        drawWisp(w, t);
      }
    },
    raiseSun(height) {
      const from = sun.height;
      kit.tween(2400, k => { sun.height = lerp(from, height, k); placeSun(); }, 'inOut');
    },
  };
}
