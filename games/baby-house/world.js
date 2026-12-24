// Sky, weather, and the grandmothers on either side.
const lerp = (a, b, k) => a + (b - a) * k;

export function createWorld(g) {
  const { kit, view, streetArt } = g;
  const { color, mix } = kit;
  g.stage.defs(streetArt.skyDefs());
  const clouds = [[120, 90, 190], [620, 40, 240], [1080, 130, 170]].map(([x, y, w]) => `<g class="cloud" data-x="${x}" data-y="${y}" opacity=".8">${kit.art.cloud(w, '#ffffff', mix(color.ocean.light, '#ffffff', 0.6))}</g>`).join('');
  const bg = g.stage.background(
    `${streetArt.skies()}<g class="stars" opacity="0">${streetArt.stars()}</g><g class="wheel"><g class="sunSpot">${streetArt.sunDisc()}</g><g class="moonSpot">${streetArt.moon()}</g></g>` +
    `<g class="clouds">${clouds}</g><g class="street">${streetArt.street()}</g><rect class="haze" x="-1500" y="-1500" width="4200" height="4200" fill="#fff" opacity="0"/>` +
    `<g class="evening" opacity="0"><g class="windowsL">${streetArt.eveningWindows(-1)}</g><g class="windowsR">${streetArt.eveningWindows(1)}</g></g>`);
  const one = sel => bg.querySelector(sel);
  const all = sel => [...bg.querySelectorAll(sel)];
  const parts = { street: [one('.street'), one('.evening')], sun: one('.sunSpot'), moon: one('.moonSpot'), clouds: all('.cloud') };
  const fades = {};

  // Fades one element to an opacity; a newer fade of the same element wins.
  function fade(key, els, to, ms) {
    const mine = (fades[key] = {});
    const list = [].concat(els);
    const from = list.map(el => Number(el.getAttribute('opacity') ?? 1));
    return kit.tween(ms, k => {
      if (fades[key] !== mine) return;
      list.forEach((el, i) => el.setAttribute('opacity', lerp(from[i], to, k).toFixed(3)));
    }, 'inOut');
  }

  const TIMES = {
    morning: { haze: ['#ffffff', 0], clouds: 0.85 },
    snow: { haze: ['#E9F0FA', 0.42], clouds: 0.5 },
    noon: { haze: ['#ffffff', 0], clouds: 0.95 },
    sunset: { haze: ['#F27C6B', 0.24], clouds: 0.55 },
    storm: { haze: [color.ink.base, 0.56], clouds: 0, moon: true },
    dusk: { sky: 'evening', haze: [mix(color.ink.base, color.ocean.shade, 0.35), 0.42], clouds: 0.06, moon: true },
    evening: { haze: [mix(color.ink.base, color.ocean.shade, 0.35), 0.52], clouds: 0.06, moon: true, night: true },
  };
  const world = { time: 'morning', bend: 0 };
  let spin = 0; // turns of the wheel that carries sun and moon

  world.sky = (time, ms = 600) => {
    world.time = time;
    const { sky = time, haze: [tone, amount], clouds: puffs, moon, night } = TIMES[time];
    // The new sky fades in on top of the old one, so nothing shows through in between.
    const next = one(`.sky-${sky}`);
    if (next.nextElementSibling?.classList.contains('sky')) {
      next.setAttribute('opacity', 0);
      all('.sky').at(-1).after(next);
    }
    fade('sky', next, 1, ms).then(() => all('.sky').forEach(el => { if (el !== next && world.time === time) el.setAttribute('opacity', 0); }));
    fade('clouds', one('.clouds'), puffs, ms);
    fade('stars', one('.stars'), night ? 1 : 0, ms);
    fade('evening', one('.evening'), night ? 1 : 0, ms);
    const haze = one('.haze');
    if (amount) haze.setAttribute('fill', tone);
    fade('haze', haze, amount, ms);
    const half = moon ? 0.5 : 0;
    const from = spin;
    const to = Math.floor(spin) + half + (Math.floor(spin) + half < spin - 0.01 ? 1 : 0);
    if (to !== from) kit.tween(ms * 1.6, k => { spin = lerp(from, to, k); }, 'inOut');
  };
  // A day goes by behind the growing house.
  world.dayPasses = () => {
    const from = spin;
    return kit.tween(1100, k => { spin = lerp(from, Math.ceil(from) + 1, k); }, 'inOut');
  };

  // --- bits in the air: one sprite, moved in one go ---
  const air = g.prop('', { layer: 'front' });
  let bits = [];
  let falling = null;
  function fill(kind, n, art) {
    falling = kind;
    air.art(Array.from({ length: n }, (_, i) => art(i)).join(''));
    const v = g.stage.view;
    bits = air.findAll('.bit').map((el, i) => ({ el, x: kit.rand(v.x, v.x + v.w), y: v.y + kit.rand(-0.9, 0.9) * v.h - 60, speed: kit.rand(0.75, 1.3), phase: i * 1.7 }));
    air.set({ opacity: 1 });
  }
  world.snow = () => fill('snow', 24, streetArt.flake);
  world.leaves = () => fill('leaves', 10, streetArt.blownLeaf);
  world.clear = async (ms = 500) => {
    const was = falling;
    await air.to({ opacity: 0 }, ms);
    if (falling === was) { bits = []; falling = null; air.art(''); }
  };
  world.gust = 0; // a yawn sucks the leaves towards the door
  function drift(dt, t) {
    if (!bits.length) return;
    const v = g.stage.view;
    const door = view.P(0, -60);
    for (const b of bits) {
      const snow = falling === 'snow';
      b.y += dt * (snow ? 0.075 : 0.05) * b.speed;
      b.x += dt * (snow ? Math.sin(t / 900 + b.phase) * 0.03 : -0.1 * b.speed);
      if (world.gust) { b.x += (door.x - b.x) * 0.0016 * dt * world.gust; b.y += (door.y - b.y) * 0.0016 * dt * world.gust; }
      if (b.y > v.y + v.h + 40) { b.y = v.y - 40; b.x = kit.rand(v.x, v.x + v.w); }
      if (b.x < v.x - 60) b.x = v.x + v.w + 40;
      const turn = snow ? t / 30 * (b.speed - 1) : Math.sin(t / 420 + b.phase) * 60;
      b.el.setAttribute('transform', `translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${turn.toFixed(0)})`);
    }
  }

  // --- the grumbling cloud ---
  let cloud = null;
  world.storm = on => {
    if (on && !cloud) {
      cloud = g.prop(streetArt.grumble(), { layer: 'back', scale: 0 });
      cloud.float(8, 3400);
      cloud.to({ scale: 1 }, 700, 'back');
    } else if (!on && cloud) {
      const old = cloud;
      cloud = null;
      old.to({ x: old.x + 900, opacity: 0 }, 900, 'in').then(() => old.remove());
    }
  };
  world.grumble = () => {
    g.sounds.grumble();
    if (!cloud) return;
    cloud.wiggle();
    const glow = cloud.find('.cloudGlow');
    kit.tween(500, k => glow.setAttribute('opacity', (Math.sin(Math.PI * k) * 0.7).toFixed(2)), 'linear');
  };

  // --- grandmothers ---
  const grannies = [-1, 1].map((side, i) => {
    const el = one(side < 0 ? '.grannyL' : '.grannyR');
    return { side, i, spots: [el.parentNode, one(side < 0 ? '.windowsL' : '.windowsR')], pupils: [...el.querySelectorAll('.grannyPupil')], lids: [...el.querySelectorAll('.grannyLid')], smile: el.querySelector('.grannyMouth'), ooh: el.querySelector('.grannyOoh'), nod: 0, blink: 0, look: 0, mouthFor: 0 };
  });
  world.ooh = side => {
    const who = grannies[side < 0 ? 0 : 1];
    g.sounds.ooh(side);
    who.mouthFor = 620;
    kit.tween(520, k => { who.blink = Math.sin(Math.PI * Math.min(1, k * 2.2)); who.nod = Math.sin(Math.PI * k) * 1.2; }, 'linear');
  };
  world.oohBoth = () => { world.ooh(-1); kit.after(160, () => world.ooh(1)); };
  // The left one bends right down to give a kiss.
  world.kiss = async () => {
    const who = grannies[0];
    await kit.tween(420, k => { who.nod = k * 11; }, 'out');
    const p = view.P(-90, -300);
    kit.sfx('pop', { pitch: 1.6 });
    g.floatHeart(p);
    await kit.wait(140);
    kit.tween(520, k => { who.nod = 11 * (1 - k); }, 'inOut');
  };
  let bend = 0;
  function poseGrannies(dt) {
    bend += (world.bend - bend) * (1 - Math.exp(-dt / 260));
    const { grannies: at } = view.layout();
    for (const w of grannies) {
      const { x, lean } = at[w.i];
      const pose = `translate(${x} 0) rotate(${(lean - w.side * (bend * 3 + w.nod)).toFixed(2)})`;
      for (const spot of w.spots) spot.setAttribute('transform', pose);
      // The taller the baby, the higher they have to look.
      const up = Math.min(1, g.house.n / 3.4);
      w.look += (up - w.look) * (1 - Math.exp(-dt / 300));
      for (const p of w.pupils) p.setAttribute('transform', `translate(${-w.side * 14} ${lerp(16, -18, w.look).toFixed(1)})`);
      for (const l of w.lids) l.setAttribute('transform', `translate(0 ${(w.blink * 70 - 8 * w.look).toFixed(1)})`);
      if (w.mouthFor > 0) w.mouthFor -= dt;
      w.ooh.style.display = w.mouthFor > 0 ? 'inline' : 'none';
      w.smile.style.display = w.mouthFor > 0 ? 'none' : '';
    }
  }
  // Which grandmother, if any, is at this point?
  world.grannyAt = pt => {
    const p = view.local(pt);
    const { grannies: at } = view.layout();
    if (p.y > 0 || p.y < -900) return 0;
    const hit = grannies.find(w => Math.abs(p.x - at[w.i].x - Math.sin(at[w.i].lean * Math.PI / 180) * -p.y) < 180);
    return hit ? hit.side : 0;
  };

  let cloudsAt = 0;
  world.frame = (dt, t) => {
    const { x, y, S } = view.now;
    for (const el of parts.street) el.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${S.toFixed(4)})`);
    const hub = { x: g.stage.w / 2, y: g.stage.h * 0.98 };
    const rest = view.layout().sun;
    const [dx, dy] = [rest.x - hub.x, rest.y - hub.y];
    const spotAt = turn => {
      const a = turn * Math.PI * 2;
      return `translate(${(hub.x + dx * Math.cos(a) - dy * Math.sin(a)).toFixed(1)} ${(hub.y + dx * Math.sin(a) + dy * Math.cos(a)).toFixed(1)})`;
    };
    parts.sun.setAttribute('transform', spotAt(spin));
    parts.moon.setAttribute('transform', spotAt(spin + 0.5));
    cloudsAt += dt * 0.009;
    const span = g.stage.view.w + 500;
    for (const c of parts.clouds) {
      const cx = g.stage.view.x - 250 + ((Number(c.dataset.x) + cloudsAt + 5000) % span);
      c.setAttribute('transform', `translate(${cx.toFixed(1)} ${c.dataset.y})`);
    }
    if (cloud) cloud.set(kit.pos({ x: 890, y: 120 }, { x: 610, y: 90 }));
    poseGrannies(dt);
    drift(dt, t);
  };
  return world;
}
