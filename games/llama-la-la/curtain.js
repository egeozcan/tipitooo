// A small smug cloud that has swallowed a note, and hides the whole column with its fluff.
// Its face stays on top and shows how close the llama is.
import { clamp, f, lerp, rig, smoothstep, spring } from './shapes.js';
import { hzAt, makeVoice } from './notes.js';

const PUFFS = 9;
const PUFF = 'M-52 40C-86 44-94 8-66 0C-76-32-40-50-20-36C-6-60 36-58 42-32C70-40 90-10 70 8C90 26 76 48 50 42C34 56 12 56 2 48C-12 58-38 56-52 40Z';

export function makeCurtain(world, l, note) {
  const { kit, groups } = world;
  const { color, art, mix } = kit;
  const puff = `<path d="${PUFF}" fill="${mix(color.lagoon.light, '#ffffff', 0.35)}" transform="translate(4 6)"/><path d="${PUFF}" fill="${mix(color.lagoon.light, '#ffffff', 0.86)}"/>`;
  const tint = mix(color.berry.light, color.coral.light, 0.4);
  const sprite = kit.stage.add(`
    <g class="fluff">${Array.from({ length: PUFFS }, () => `<g class="puff">${puff}<path d="M-30 14C-22 26-6 24-4 12M24-14C32-6 46-12 44-22" fill="none" stroke="${color.lagoon.light}" stroke-width="5" stroke-linecap="round" opacity=".7"/></g>`).join('')}</g>
    <circle class="glow" r="52" fill="${tint}" opacity="0"/>
    <g class="face">${`<path d="${PUFF}" fill="${mix(color.lagoon.light, '#ffffff', 0.35)}" transform="translate(4 6)"/><path d="${PUFF}" fill="#fff"/>`}
      <g class="blush" fill="${color.coral.base}"><ellipse cx="-44" cy="8" rx="15" ry="11"/><ellipse cx="42" cy="8" rx="15" ry="11"/></g>
      <g class="eyes">${art.eyes(-1, -14, 52, 12.5, { white: true })}</g>
      <path class="lids" fill="#fff" stroke="${color.lagoon.shade}" stroke-width="3.500" stroke-linecap="round"/>
      <path class="lips" stroke="${color.ink.base}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g>`, { parent: groups.curtain });
  const face = sprite.find('.face'), lips = sprite.find('.lips'), lids = sprite.find('.lids'), blush = sprite.find('.blush'), glow = sprite.find('.glow');
  const puffs = sprite.findAll('.puff');
  const pupils = [...sprite.find('.eyes').querySelectorAll('.tp-eyes > g')].map(g => [...g.children].slice(1));
  const r = rig({ lookX: spring(4, 0.8), lookY: spring(4, 0.8), open: spring(6, 0.4), puff: spring(4, 0.4), push: spring(4, 0.4), jolt: spring(5, 0.25) });
  const voice = makeVoice(kit, 'curtain');

  const c = {
    l, note, sprite,
    state: 'coming', // still, falling, shut, gone
    drop: 0, // 0…1, how far the fluff has come down
    slide: 1, // 1 = still off to the right
    nerve: 0, // 0 calm, 1 trembling, 2 bursting
    loud: 0, // its own hum, 0…1
    lookAt: null,
    slip: 0, // ms left of a "la!" that slips out
    help: false,
    column: () => ({ x: l.x(), ...kit.pos({ top: 105, bottom: 625 }, { top: 245, bottom: 880 }) }),
    covers(pt) {
      const { x, top, bottom } = c.column();
      return c.state === 'shut' && Math.abs(pt.x - x) < 78 && pt.y > top - 60 && pt.y < bottom + 30;
    },
    async come() {
      kit.sfx('whoosh');
      await kit.tween(420, k => { c.slide = 1 - k; }, 'back');
      c.state = 'still';
    },
    async swallow() {
      r.parts.open.value = 1.2;
      kit.sfx('drop', { pitch: 0.6 });
      r.parts.jolt.v = 260;
      c.state = 'falling';
      await kit.wait(160);
      kit.sfx('slide', { pitch: 0.7, vol: 0.4 });
      await kit.tween(520, k => { c.drop = k; }, 'bounce');
      c.state = 'shut';
    },
    ripple() { rippling = 1; },
    // It can't hold it in any longer.
    async burst() {
      c.state = 'gone';
      world.quiet(sprite);
      c.loud = 1;
      r.parts.open.value = 1.5;
      kit.sfx('yay', { vol: 0.5, pitch: 1.2 });
      await kit.wait(240);
      const p = c.column();
      kit.sfx('whoosh', { pitch: 1.3 });
      [...puffs.map((_, i) => lerp(p.bottom, p.top, i / PUFFS)), p.top].forEach((y, i) => tuft(p.x, y, i));
      sprite.set({ opacity: 0 });
      await kit.wait(700);
      c.loud = 0;
      await kit.wait(500);
      stop();
      sprite.remove();
    },
  };
  let rippling = 0;

  function tuft(x, y, i) {
    const s = world.quiet(kit.stage.add(puff, { layer: 'front', x, y, scale: 0.8 }));
    const a = kit.rand(-0.5, 0.5) + (i % 2 ? 0 : Math.PI);
    kit.puff(x, y, { n: 4 });
    s.to({ x: x + Math.cos(a) * kit.rand(260, 420), y: y - kit.rand(20, 160), rot: kit.rand(-200, 200), scale: 0.15, opacity: 0.2 }, 900, 'out').then(() => s.remove());
  }

  function drawMouth(t, a) {
    if (a.open > 0.1) {
      const w = 12 + 12 * a.open, h = 10 + 22 * a.open;
      lips.setAttribute('d', `M${f(-w)} 12Q0 6 ${f(w)} 12C${f(w * 1.1)} ${f(12 + h * 0.8)} ${f(w * 0.6)} ${f(12 + h)} 0 ${f(12 + h)}C${f(-w * 0.6)} ${f(12 + h)} ${f(-w * 1.1)} ${f(12 + h * 0.8)} ${f(-w)} 12Z`);
      lips.setAttribute('fill', '#4A1B45');
      return;
    }
    const q = Math.sin(t / 24) * (1.2 + 2.4 * a.push);
    lips.setAttribute('fill', 'none');
    lips.setAttribute('d', c.nerve || c.loud > 0.1
      ? `M-15 ${f(17 + q)}Q-10 ${f(11 - q)} -5 ${f(17 + q)}T5 ${f(17 - q)}T15 ${f(17 + q)}` // lips pressed on a hum
      : 'M-14 15Q0 21 13 12'); // smug
  }

  function step(dt, t) {
    const p = c.column();
    const v = kit.stage.view;
    const goal = c.lookAt || { x: p.x - 50, y: p.top + 200 };
    const dx = goal.x - p.x, dy = goal.y - p.top, d = Math.max(1, Math.hypot(dx, dy));
    const a = r.chase({
      lookX: dx / d, lookY: dy / d, open: c.state === 'gone' ? 1.5 : c.slip > 0 ? 0.35 : 0, push: c.nerve,
      puff: c.nerve * 0.5, jolt: 0,
    }, dt);
    c.slip = Math.max(0, c.slip - dt);
    rippling = Math.max(0, rippling - dt / 800);
    const shiver = [0, 3, 9][Math.round(clamp(c.nerve, 0, 2))] || 0;
    const right = v.x + v.w + 200;
    const top = p.top - Math.max(0, p.top + 34 * l.scale() - (l.head.y - 92 * l.scale())) - a.jolt * 0.2; // tall ears lift it like a hat
    sprite.set({ x: lerp(p.x, right, c.slide), y: 0 });
    const s = 0.92 * l.scale();
    puffs.forEach((el, i) => {
      const y = lerp(p.top, p.bottom, smoothstep(c.drop) * ((PUFFS - i) / PUFFS));
      const wave = rippling * 16 * Math.sin(rippling * 14 - i);
      el.setAttribute('transform', `translate(${f((i % 2 ? 6 : -6) + Math.sin(t / 21 + i * 2) * shiver + wave)} ${f(y)}) scale(${(s * (i % 2 ? 1 : -1)).toFixed(3)} ${s.toFixed(3)})`);
    });
    const swell = 1 + 0.1 * a.puff + (c.loud > 0 ? 0.03 * Math.sin(t / 60) : 0);
    face.setAttribute('transform', `translate(${f(Math.sin(t / 19) * shiver * 0.6)} ${f(top + Math.sin(t / 600) * 4)}) scale(${(s * swell * 1.02).toFixed(3)} ${(s * swell).toFixed(3)})`);
    for (const set of pupils) for (const dot of set) dot.setAttribute('transform', `translate(${f(a.lookX * 4.6)} ${f(a.lookY * 4.6)})`);
    const lidded = c.nerve < 0.5 && c.state !== 'gone';
    lids.setAttribute('d', lidded ? 'M-41-15A14 14 0 0 1-13-15ZM11-15A14 14 0 0 1 39-15Z' : '');
    blush.setAttribute('opacity', (0.25 + 0.35 * clamp(a.puff, 0, 1)).toFixed(2));
    blush.setAttribute('transform', `scale(${(1 + 0.25 * a.puff).toFixed(2)})`);
    drawMouth(t, a);
    glow.setAttribute('cy', f(world.layout.headY(note)));
    glow.setAttribute('opacity', c.help && c.state === 'shut' ? f(0.35 + 0.15 * Math.sin(t / 260)) : 0);
    voice(hzAt(note), c.loud);
  }
  const stop = kit.frame(step);
  step(0, world.t); // out of sight before it is painted for the first time
  kit.tap(sprite, pt => {
    if (world.egg.poke(pt)) return;
    c.onPoke?.();
  });
  return c;
}
