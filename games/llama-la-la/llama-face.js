// A face made of springs: every frame it is given the expression it should have, and it gets there
// with a little overshoot. Nothing is ever redrawn from scratch, so the kit's blinking survives.
import { f, clamp, rig, spring } from './shapes.js';
import { eyeSize, SINGERS } from './llama-art.js';

const EAR_REST = 14;

const makeRig = who => rig({
  lookX: spring(5, 0.8), lookY: spring(5, 0.8),
  lid: spring(5, 0.75, who.lid), open: spring(6, 0.5), cross: spring(4, 0.45), pop: spring(5, 0.35),
  earL: spring(3.6, 0.32, EAR_REST), earR: spring(3.1, 0.32, EAR_REST),
  puff: spring(5, 0.4), tongue: spring(5, 0.5), knot: spring(5, 0.35, 1), tache: spring(4, 0.3), wobble: spring(7, 0.5), snore: spring(5, 0.7),
});

// The top of an eye, down to `lid` (0 = open, 1 = shut), closed by a lash line.
function lidPath(cx, lid) {
  if (lid < 0.03) return '';
  const r = eyeSize.r + 1.2;
  const y = clamp(-r + 2 * r * lid, -r + 0.5, r - 0.5);
  const x = Math.sqrt(r * r - y * y);
  return `M${f(cx - x)} ${f(eyeSize.y + y)}A${r} ${r} 0 ${y > 0 ? 1 : 0} 1 ${f(cx + x)} ${f(eyeSize.y + y)}Z`;
}

const MOUTH_Y = 26;
function drawMouth(find, open, wobble, tooth) {
  const mouth = find('.mouth'), jaw = find('.jaw');
  if (open < 0.08) {
    const q = clamp(wobble, -4, 4); // a gust that blows her topknot sideways only makes her lips curl
    mouth.setAttribute('d', `M-15 ${f(MOUTH_Y + 1 - q)}Q-8 ${f(MOUTH_Y + 7 + q)} 0 ${f(MOUTH_Y + 2)}Q8 ${f(MOUTH_Y + 7 - q)} 15 ${f(MOUTH_Y + 1 + q)}`);
    mouth.setAttribute('fill', 'none');
    mouth.setAttribute('stroke', '#2B2350');
    mouth.setAttribute('stroke-width', '4');
    jaw.setAttribute('d', '');
    tooth?.setAttribute('transform', `translate(5 ${MOUTH_Y + 6})`);
    return;
  }
  const w = 13 + 12 * Math.min(open, 1.3), h = 6 + 34 * open;
  mouth.setAttribute('d', `M${f(-w)} ${MOUTH_Y}Q0 ${MOUTH_Y - 6} ${f(w)} ${MOUTH_Y}C${f(w * 1.1)} ${f(MOUTH_Y + h * 0.7)} ${f(w * 0.7)} ${f(MOUTH_Y + h)} 0 ${f(MOUTH_Y + h)}C${f(-w * 0.7)} ${f(MOUTH_Y + h)} ${f(-w * 1.1)} ${f(MOUTH_Y + h * 0.7)} ${f(-w)} ${MOUTH_Y}Z`);
  mouth.setAttribute('fill', '#4A1B45');
  mouth.setAttribute('stroke', 'none');
  const j = w + 11, b = MOUTH_Y + h + 9;
  jaw.setAttribute('d', `M${f(-j - 2)} 16H${f(j + 2)}C${f(j + 3)} ${f(b * 0.8)} ${f(j * 0.7)} ${f(b)} 0 ${f(b)}C${f(-j * 0.7)} ${f(b)} ${f(-j - 3)} ${f(b * 0.8)} ${f(-j - 2)} 16Z`);
  tooth?.setAttribute('transform', `translate(3 ${f(MOUTH_Y + h - 1)})`);
}

// The tongue lies in an open mouth, or hangs out of it.
function tonguePath(open, out) {
  if (open < 0.08) return '';
  const w = 13 + 12 * Math.min(open, 1.3), h = 6 + 34 * open;
  const base = MOUTH_Y + h * 0.62;
  const tip = MOUTH_Y + h - 2 + out * 44;
  const t = w * (0.62 - 0.12 * out);
  return `M${f(-t)} ${f(tip - 4 - 10 * out)}C${f(-t)} ${f(base - 4)} ${f(t)} ${f(base - 4)} ${f(t)} ${f(tip - 4 - 10 * out)}C${f(t)} ${f(tip + 2)} ${f(-t)} ${f(tip + 2)} ${f(-t)} ${f(tip - 4 - 10 * out)}Z`;
}

export function makeFace(sprite, name) {
  const who = SINGERS[name];
  const r = makeRig(who);
  const cache = {};
  const find = sel => (cache[sel] ??= sprite.find(sel));
  const eyes = [...find('.open').querySelectorAll('.tp-eyes > g')];
  const pupils = eyes.map(g => [...g.children].slice(1));
  const tooth = find('.tooth');
  let shown = '';

  function draw(spin) {
    const a = r.at;
    const key = Object.values(a).map(v => v.toFixed(2)).join() + spin;
    if (key === shown) return;
    shown = key;
    const shut = a.lid > 0.9;
    find('.open').setAttribute('display', shut ? 'none' : 'inline');
    find('.shut').setAttribute('display', shut ? 'inline' : 'none');
    if (!shut) {
      const size = 1 + a.pop * 0.3;
      eyes.forEach((g, i) => {
        const side = i ? -1 : 1;
        const cx = (-side * eyeSize.gap) / 2;
        g.setAttribute('transform', `translate(${f(cx * (1 - size) + side * a.pop * (1.5 + 4 * clamp(a.cross, 0, 1)))} 0) scale(${size.toFixed(3)})`);
        const dx = clamp(a.lookX * (1 - a.cross) + side * a.cross * 1.75, -1.8, 1.8) * eyeSize.r * 0.36;
        const dy = clamp(a.lookY * (1 - a.cross * 0.7), -1.2, 1.2) * eyeSize.r * 0.36;
        const small = 1 - 0.38 * clamp(a.cross, 0, 1);
        for (const p of pupils[i]) p.setAttribute('transform', `translate(${f(dx + cx * (1 - small))} ${f(dy)}) scale(${small.toFixed(2)})`);
        find(i ? '.lid-r' : '.lid-l').setAttribute('d', lidPath(cx, a.lid));
      });
    }
    find('.snore').setAttribute('transform', `translate(9 13) scale(${Math.max(0, a.snore).toFixed(3)})`);
    drawMouth(find, a.open, a.wobble, tooth);
    find('.lick').setAttribute('d', tonguePath(a.open, Math.max(0, a.tongue)));
    find('.ear-l').setAttribute('transform', `rotate(${f(-a.earL - spin)})`);
    find('.ear-r').setAttribute('transform', `rotate(${f(a.earR + spin)})`);
    const puff = 1 + Math.max(0, a.puff) * 0.9;
    find('.cheeks').setAttribute('transform', `translate(0 14) scale(${f(1 + Math.max(0, a.puff) * 0.12)} ${puff.toFixed(2)}) translate(0 -14)`);
    find('.cheeks').setAttribute('opacity', (1 + Math.max(0, a.puff) * 0.9).toFixed(2));
    if (name === 'mabel') find('.knot').setAttribute('transform', `rotate(${f(a.wobble * 1.5)}) scale(${f(2 - Math.max(0.5, a.knot)).replace('.0', '')} ${Math.max(0.2, a.knot).toFixed(3)})`);
    if (name === 'basil') {
      const up = a.tache;
      find('.tache-l').setAttribute('transform', `translate(${f(-31 * up)} ${f(-4 * up)}) rotate(${f(up * 74)}) scale(${(1 + 0.25 * up).toFixed(2)} 1)`);
      find('.tache-r').setAttribute('transform', `translate(${f(31 * up)} ${f(-4 * up)}) rotate(${f(-up * 74)}) scale(${(1 + 0.25 * up).toFixed(2)} 1)`);
    }
  }

  const calm = { lookX: 0, lookY: 0, lid: who.lid, open: 0, cross: 0, pop: 0, earL: EAR_REST, earR: EAR_REST, puff: 0, tongue: 0, knot: 1, tache: 0, wobble: 0, snore: 0 };
  return {
    at: r.at,
    parts: r.parts,
    // spin: extra turn of both ears, for the one llama whose ears are propellers.
    show(expression, dt, spin = 0) {
      r.chase({ ...calm, ...expression }, dt);
      draw(spin);
    },
  };
}
