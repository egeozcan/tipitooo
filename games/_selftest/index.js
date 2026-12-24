// Not a game: one step for every kind of input, so the test robot can prove the kit works.
export default async function start(kit) {
  const { stage, color, art } = kit;
  stage.background(`<rect x="-1500" y="-1500" width="4200" height="4200" fill="${color.lagoon.light}"/>`);
  let move = null;
  let relayout = () => {};
  kit.onLayout(() => relayout());
  kit.nextMove(() => move?.());
  const step = (n, setup) => {
    kit.progress(n, 6);
    return new Promise(resolve => setup(() => { move = null; relayout = () => {}; resolve(); }));
  };
  const dot = (r, fill) => `<circle r="${r}" fill="${fill}"/>`;
  kit.instruction('Testing.');

  // Tapping a child of a rotated, scaled parent: center() must be right.
  await step(0, done => {
    const parent = stage.add(dot(180, color.sun.base), { x: 400, y: 400, scale: 0.8, rot: 40 });
    const child = stage.add(dot(70, color.coral.base), { x: 120, y: 0, parent });
    kit.tap(child, async () => { await parent.hop(500, 380); parent.remove(); done(); });
    move = () => ({ tap: child });
  });

  await step(1, done => {
    const s = stage.add(dot(90, color.grape.base), { x: 400, y: 400 });
    // Something finished with, whose invisible circle covers the thing to hold.
    const old = stage.add(dot(20, color.ink.light), { x: 520, y: 400 });
    kit.tap(old, () => { throw new Error('this tap is switched off'); }, { hit: 220 }).off();
    let heldFor = 0;
    let hum = null;
    kit.hold(s, {
      start: () => { hum = kit.steady({ type: 'wind', pitch: 300 }); },
      tick: (dt, held) => { heldFor = held; hum.set({ pitch: 300 + held, vol: 0.2 }); s.set({ scale: 1 + Math.min(held, 1500) / 3000 }); },
      end: held => { hum.stop(); if (held >= 900 && heldFor > 0) { s.remove(); old.remove(); done(); } },
    });
    move = () => ({ hold: s, ms: 1100 });
  });

  // A target that refuses first, then accepts; the sprite must return home in between.
  await step(2, done => {
    const goal = stage.add(dot(110, color.leaf.base), { x: 400, y: 650, layer: 'back' });
    const s = stage.add(art.star(60), { x: 400, y: 200 });
    let tries = 0;
    kit.drag(s, {
      hit: 80,
      targets: () => [{ x: goal.x, y: goal.y, r: 150 }],
      onDrop: () => {
        if (++tries === 1) { kit.miss(goal); return false; }
        if (Math.hypot(s.x - goal.x, s.y - goal.y) > 170) throw new Error('dropped too far away');
        s.remove(); goal.remove(); done();
        return true;
      },
    });
    move = () => (Math.abs(s.y - 200) < 2 ? { drag: [s, goal] } : null);
  });

  // A path that crosses itself.
  await step(3, done => {
    let trace = null;
    const line = stage.add('');
    const d = () => kit.pos('M200 600C700 600 900 200 600 200S500 600 1000 600', 'M100 800C500 800 700 300 400 300S300 800 700 800');
    relayout = () => {
      trace?.off();
      line.art(`<path d="${d()}" fill="none" stroke="#fff" stroke-width="60" stroke-linecap="round"/>`);
      trace = kit.trace({ d: d(), onDone: () => { line.remove(); done(); } });
    };
    relayout();
    move = () => trace.move();
  });

  await step(4, done => {
    const paper = stage.paper({ w: 600, h: 400, x: 400, y: 400 });
    paper.ctx.fillStyle = '#fff';
    paper.ctx.fillRect(0, 0, 600, 400);
    let last = null;
    const pen = kit.pointer({
      down: p => { last = paper.local(p); },
      move: p => {
        const q = paper.local(p);
        paper.ctx.lineWidth = 30;
        paper.ctx.lineCap = 'round';
        paper.ctx.strokeStyle = color.berry.base;
        paper.ctx.beginPath();
        paper.ctx.moveTo(last.x, last.y);
        paper.ctx.lineTo(q.x, q.y);
        paper.ctx.stroke();
        last = q;
      },
      up: () => {
        const [r, , b] = paper.ctx.getImageData(300, 200, 1, 1).data;
        if (r === 255 && b === 255) return; // a stray stroke; the robot is stuck here if real ones miss too
        pen.off();
        kit.after(500, () => { paper.remove(); done(); });
      },
    });
    move = () => ({ path: [{ x: 200, y: 300 }, { x: 400, y: 400 }, { x: 600, y: 500 }] });
  });

  await step(5, done => {
    kit.save('visits', kit.load('visits', 0) + 1);
    const s = stage.add(art.tipi({ pose: 'fly' }), { x: 400, y: 400 }).breathe().float().sway();
    kit.sparkle(300, 300); kit.puff(500, 300); kit.ring(400, 400); kit.confetti();
    ['pop', 'sneeze', 'toot', 'drum'].forEach(n => kit.sfx(n));
    ['bell', 'marimba', 'flute', 'bass', 'pluck', 'organ', 'choir', 'brass'].forEach(type => kit.note('C4', { type }));
    kit.tap(s, () => done(), { hit: 100 });
    move = () => ({ tap: s });
  });
  kit.progress(6, 6);
  await kit.cheer();
  kit.win();
}
