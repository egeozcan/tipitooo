// The one who was forgotten: a lump under the quilt, then the little one in bed, then a rider between Bruno's horns.
import { headSvg, eyesSvg, mouthSvg, SLOTS } from './art-faces.js';
import { printSvg } from './art-print.js';
import { clamp, f1 } from './shapes.js';

export function createLump(world, who) {
  const { kit, sound } = world, { color, mix } = kit;
  const cloth = mix(color.lagoon.base, color.ink.base, 0.2), patch = mix(color.sand.base, color.ink.base, 0.2);
  const lump = { who, out: false, called: false, hop: 0, jump: 0, giggleAt: 0, stretch: 0 };

  lump.refresh = wagon => {
    wagon.g.lump.innerHTML = lump.out ? '' : `<path class="shape" fill="${cloth}"/><path class="hi" fill="none" stroke="${mix(cloth, '#ffffff', 0.3)}" stroke-width="10" stroke-linecap="round"/>` +
      `<g class="patch"><rect x="-24" y="-20" width="50" height="44" rx="6" fill="${patch}"/><rect x="-24" y="-20" width="50" height="44" rx="6" fill="none" stroke="${mix(color.sand.light, color.ink.base, 0.1)}" stroke-width="4" stroke-dasharray="9 8"/></g>`;
  };
  lump.at = wagon => { const p = wagon.places[wagon.empty]; return { x: p.x + wagon.x, y: p.y + 138 }; };
  lump.draw = (wagon, t) => {
    if (lump.out || !wagon.g.lump.firstChild) return;
    const p = wagon.places[wagon.empty], x = p.x, foot = p.y + 214;
    const breathe = Math.sin(t / (lump.called ? 160 : 420)) * (lump.called ? 6 : 4);
    const h = 118 + breathe + lump.hop + lump.stretch, w = 88 - lump.stretch * 0.12;
    const top = foot - h;
    wagon.g.lump.querySelector('.shape').setAttribute('d', `M${f1(x - w - 18)} ${foot}C${f1(x - w)} ${f1(foot - 30)} ${f1(x - w)} ${f1(top + 16)} ${f1(x - 30)} ${f1(top + 4)}Q${x} ${f1(top - 8)} ${f1(x + 30)} ${f1(top + 4)}C${f1(x + w)} ${f1(top + 16)} ${f1(x + w)} ${f1(foot - 30)} ${f1(x + w + 18)} ${foot}Z`);
    wagon.g.lump.querySelector('.hi').setAttribute('d', `M${f1(x - w * 0.72)} ${f1(foot - 36)}Q${f1(x - w * 0.74)} ${f1(top + 28)} ${f1(x - 24)} ${f1(top + 20)}`);
    wagon.g.lump.querySelector('.patch').setAttribute('transform', `translate(${f1(x + 26)} ${f1(foot - h * 0.42)}) rotate(9)`);
  };
  lump.wriggle = (big = false) => {
    sound.voice(who);
    kit.sfx('giggle', { vol: 0.25, pitch: 1.4 });
    kit.tween(420, k => { lump.hop = Math.sin(Math.PI * k) * (big ? 34 : 18) + Math.sin(k * 20) * 4 * (1 - k); }, 'linear').then(() => { lump.hop = 0; });
  };
  return lump;
}

// Asleep in Bruno's tuft, both prints in sight.
export function createRider(world, who) {
  const { kit, bruno } = world, r = world.recipes[who];
  const face = mood => headSvg(kit, r).replace('<g class="mouth">', `<g class="mouth">${mouthSvg(kit, r, mood)}`).replace('<g class="eyes">', `<g class="eyes">${eyesSvg(kit, r, mood)}`)
    .replace('<g class="slots">', `<g class="slots">${SLOTS.slice(0, 2).map(q => `<g transform="translate(${q.x} ${q.y}) rotate(${q.rot})">${printSvg(kit)}</g>`).join('')}`);
  const arm = side => `<g class="arm" data-side="${side}"><path d="M0 0C10-30 20-60 14-88C12-104 40-106 42-88C46-56 34-10 16 14Z" transform="scale(${side} 1)" fill="${r.coat || r.fur}"/></g>`;
  const body = `<path d="M-60 128C-74 96-52 70 0 70C52 70 74 96 60 128C48 156-48 156-60 128Z" fill="${r.coat || r.fur}"/>`;
  const sprite = kit.stage.add('', { layer: 'back' });
  const rider = { who, sprite, hop: 0, at: null, spot: { x: 0, y: -128 }, scale: 0.42, wave: 0, tilt: 0 };
  rider.mood = mood => { sprite.art(body + `<g class="arms">${arm(-1)}${arm(1)}</g>` + face(mood)); rider.arms = sprite.findAll('.arm'); };
  rider.mood('asleep');
  rider.step = (dt, t) => {
    const p = rider.at || bruno.local(rider.spot), s = rider.at ? rider.size : rider.scale * bruno.p.scale;
    sprite.set({ x: p.x, y: p.y - rider.hop, rot: bruno.p.rot + rider.tilt + (rider.wave ? 0 : 6 * Math.sin(t / 900)), scale: s });
    rider.arms.forEach(a => {
      const side = +a.dataset.side;
      a.setAttribute('transform', `translate(${side * 56} 100) rotate(${f1(side * (rider.wave ? -10 + 26 * Math.sin(t / 90) : 150))})`);
      a.setAttribute('opacity', clamp(rider.wave, 0, 1) > 0.05 ? '1' : '0');
    });
  };
  return rider;
}
