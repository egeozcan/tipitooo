// The cow and the ducks watch the show; a mouse peeks out of the hayloft.
import { clamp } from './art-base.js';
import { cowCapSvg, cowSvg, duckSvg, mouseSvg } from './art-audience.js';
import { Spring, wave } from './motion.js';

export function createAudience(kit, { layout, pony, sounds }) {
  const { stage } = kit;
  // `ducked` is how far it has ducked: 0 looks out, 1 is hidden.
  const mouse = { sprite: stage.add('', { layer: 'back' }), ducked: new Spring(0, 12, 0.45) };
  const cow = watcher(p => p.cow, face => cowSvg(kit, face), 82, -80);
  const ducks = [0, 1].map(i => watcher(p => p.ducks[i], face => duckSvg(kit, face, i === 1), 66, -40));
  ducks.forEach(d => { d.here = false; });
  cow.chew = 1;
  let gaze = null; // where everybody looks; null follows Dumpling
  let hushed = false;
  let capped = null;

  function watcher(at, art, r, cy) {
    const sprite = stage.add('');
    const w = {
      at, sprite, here: true, away: 0,
      head: new Spring(0, 14, 0.45), hop: new Spring(0, 20, 0.6), lookX: new Spring(0, 14, 0.2), lookY: new Spring(0, 14, 0.2), stamp: new Spring(1, 22, 0.6),
      draw() {
        const p = at(layout.place().audience);
        sprite.art(`${art(p.face)}<circle cy="${cy}" r="${r / p.scale}" fill="transparent"/>`);
        w.face = p.face;
        for (const name of ['head', 'look', 'jaw', 'cap']) w[`${name}El`] = sprite.find(`.${name}`);
      },
    };
    return w;
  }

  kit.frame((dt, t) => {
    for (const w of [cow, ...ducks]) {
      for (const spring of [w.head, w.hop, w.lookX, w.lookY, w.stamp]) spring.step(dt);
      const p = w.at(layout.place().audience);
      const from = p.face > 0 ? stage.view.x + stage.view.w + 90 : stage.view.x - 90;
      const x = w.here ? p.x + (from - p.x) * w.away : from;
      const waddle = w.away > 0 ? wave(t, 260) * 9 : 0;
      const breath = hushed ? 0 : wave(t, 2700, p.x * 0.001) * 0.012;
      w.sprite.set({ x, y: p.y + Math.min(0, w.hop.value), scale: p.scale, rot: waddle });
      const target = gaze || { x: pony.at.x, y: pony.at.y - 100 * pony.at.s };
      const dx = (target.x - x) * p.face, dy = target.y - (p.y - 130 * p.scale);
      const far = Math.max(140, Math.hypot(dx, dy));
      w.lookX.goal = dx / far;
      w.lookY.goal = dy / far;
      const tip = clamp(-w.lookY.value) * 9 + w.head.value;
      w.headEl?.setAttribute('transform', `rotate(${tip.toFixed(1)} -30 -100) scale(1 ${(w.stamp.value + breath).toFixed(3)})`);
      w.lookEl?.setAttribute('transform', `translate(${(w.lookX.value * 4).toFixed(1)} ${(w.lookY.value * 4.5).toFixed(1)})`);
    }
    if (cow.jawEl) {
      const chew = cow.chew;
      cow.jawEl.setAttribute('transform', hushed ? 'translate(0 0)' : `translate(${(wave(t, 900 / chew) * 6).toFixed(1)} ${(3 + 4 * wave(t, 450 / chew)).toFixed(1)})`);
      cow.chew += (1 - cow.chew) * dt * 0.0006;
    }
    const { hatch } = layout.place().barn;
    mouse.ducked.step(dt);
    mouse.sprite.set({ x: hatch.x, y: hatch.y });
    mouse.headEl?.setAttribute('transform', `translate(0 ${(48 * mouse.ducked.value + 8 + wave(t, 1900) * (hushed ? 0 : 2)).toFixed(1)})`);
  });

  const hop = (w, v = 420) => { w.hop.jump(w.hop.value, -v); };

  const audience = {
    cow, ducks, mouse,
    rebuild() {
      for (const w of [cow, ...ducks]) w.draw();
      const { hatch } = layout.place().barn;
      mouse.sprite.art(`<clipPath id="popcorn-pony-hatch"><circle r="34"/></clipPath><g clip-path="url(#popcorn-pony-hatch)"><g class="head">${mouseSvg(kit)}</g></g><circle r="66" fill="transparent"/>`);
      mouse.sprite.set(hatch);
      mouse.headEl = mouse.sprite.find('.head');
      if (capped) audience.cap(capped);
    },
    async join(i) {
      const duck = ducks[i];
      if (duck.here) return;
      duck.here = true;
      duck.away = 1;
      sounds.quack();
      await kit.tween(1500, k => { duck.away = 1 - k; }, 'inOut');
      duck.away = 0;
      hop(duck);
      sounds.quack();
    },
    look(point) { gaze = point; },
    hush(on) { hushed = on; },
    // One or two stamps and hops, in time with the fanfare.
    applaud(times = 1) {
      for (let i = 0; i < times; i++) {
        kit.after(i * 240, () => {
          hop(cow, 190);
          kit.sfx('thud', { pitch: 1.5, vol: 0.25 });
          ducks.forEach((d, j) => { if (d.here) kit.after(60 + j * 70, () => hop(d, 380)); });
        });
      }
    },
    // She starts to stamp ... and stops with her head up.
    falter() {
      hop(cow, 130);
      cow.head.jump(cow.head.value, 90);
    },
    moo() {
      sounds.moo();
      cow.head.velocity += 160;
      cow.stamp.jump(1.12);
      cow.chew = 3.4;
    },
    quack(i) {
      sounds.quack();
      hop(ducks[i]);
    },
    peek() {
      mouse.ducked.jump(1);
      sounds.peep(0.8, 0.5);
    },
    cap(tint) {
      capped = tint;
      if (cow.capEl) cow.capEl.innerHTML = cowCapSvg(kit, tint);
    },
    cowNose: () => ({ x: cow.sprite.x - 46 * cow.sprite.scale * (cow.face || 1), y: cow.sprite.y - 128 * cow.sprite.scale }),
    // Snaps at a popcorn that pops close by.
    snap(point, r) {
      for (const w of [cow, ...ducks]) {
        if (!w.here || Math.hypot(w.sprite.x - point.x, w.sprite.y - 90 - point.y) > r) continue;
        hop(w, 300);
        w.head.velocity += 260;
        kit.sfx('chomp', { pitch: 1.3, vol: 0.35 });
      }
    },
    all: () => [cow, ...ducks.filter(d => d.here)],
  };
  return audience;
}
