// A tail that is much too long: right across the sky, until its tip pats Mup on the head.
import { TAILS } from './creatures.js';
import { clamp } from './shapes.js';
import { twang } from './sounds.js';

const lineTo = pts => (pts.length ? `M${pts.map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')}` : '');

function route(world) {
  const { kit, mup } = world;
  const f = world.frame();
  const m = mup.place();
  const top = m.y - mup.radius * 1.05;
  return kit.samplePath(`M${f.x + 120} ${f.y + 150}${kit.pos(
    `C1255 720 1255 20 780 22S330 60 330 260S250 ${top - 120} ${m.x} ${top}`,
    `C860 640 860 20 400 24S-40 420 40 700S250 ${top - 160} ${m.x} ${top}`,
  )}`);
}

export async function sproutTail(world, creature) {
  const { kit, slots, mup } = world;
  const c = kit.color[creature.colour];
  const { width, rings } = TAILS[creature.kind];
  const tail = kit.stage.add(`<g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path stroke="${c.shade}" stroke-width="${width}"/><path stroke="${c.base}" stroke-width="${width * 0.72}" transform="translate(-3 -4)"/>
    ${rings ? `<path stroke="${c.light}" stroke-width="${width * 0.7}" stroke-dasharray="34 60" style="stroke-linecap:butt" transform="translate(-3 -4)"/><path class="tip" stroke="#fff" stroke-width="${width * 0.72}" transform="translate(-3 -4)"/>` : ''}</g>`, { parent: slots.trail });
  tail.el.setAttribute('pointer-events', 'none');
  const paths = tail.findAll('path');

  let points = route(world);
  let out = 0; // how much of it is showing
  let pat = 0; // how far the tip is lifted
  const draw = () => {
    const n = Math.max(2, Math.round(points.length * out));
    const bent = points.slice(0, n).map((p, i) => ({ x: p.x, y: p.y - pat * clamp((i - points.length * 0.86) / (points.length * 0.14), 0, 1) ** 2 }));
    paths.forEach(el => el.setAttribute('d', lineTo(el.classList.contains('tip') ? bent.slice(-7) : bent)));
  };
  const offLayout = kit.onLayout(() => { points = route(world); draw(); });

  creature.look(0.8, 0.6);
  kit.sfx('whoosh');
  let note = -1;
  await kit.tween(900, k => {
    out = k;
    draw();
    const now = Math.floor(k * 8.99);
    if (now !== note) twang(kit, (note = now), 0.3);
  }, 'inOut');
  creature.look(-1, 0.4);
  for (let i = 0; i < 2; i++) {
    await kit.tween(210, k => { pat = 70 * Math.sin(k * Math.PI); draw(); }, 'linear');
    mup.wobble(0.8);
    kit.sfx('thud', { vol: 0.35, pitch: 1.5 });
  }
  mup.chinUp();
  creature.mood('happy', 700);
  creature.say(1.1);
  await kit.wait(350);
  kit.sfx('slide', { vol: 0.4, pitch: 0.8 });
  await kit.tween(300, k => { out = 1 - k; draw(); }, 'in');
  offLayout();
  tail.remove();
  creature.coil();
  creature.body.squash();
}
