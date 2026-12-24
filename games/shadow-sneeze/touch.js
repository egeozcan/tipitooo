// Grass, sky, trees, log and bear: no touch goes unanswered.
import { dist } from './motion.js';

export function createAnswers(forest, stick) {
  const { kit, layout, magnus, leaves, scene } = forest;

  function shakeTree(trunk, pt) {
    kit.sfx('rustle');
    kit.sfx('thud', { pitch: 0.8, vol: 0.4 });
    trunk.shake();
    leaves.fall(5, { x: pt.x, y: pt.y - 160 });
  }

  function tickleSitter(sitter) {
    kit.sfx('giggle', { pitch: sitter.pitch });
    sitter.squish.kick(5);
    stick.play(sitter.kind, [sitter]);
  }

  function touchLog(pt) {
    const sitter = forest.nearest(forest.sitters(), pt);
    if (sitter) return tickleSitter(sitter);
    kit.sfx('tap', { pitch: 0.6 });
    scene.rattle();
  }

  function touchGrass(pt) {
    kit.puff(pt.x, pt.y, { n: 5, color: kit.color.lime.base });
    kit.sfx('rustle', { vol: 0.7 });
  }

  function touchSky(pt) {
    kit.puff(pt.x, pt.y, { n: 4 });
    kit.sfx('whoosh', { pitch: 1.5, vol: 0.3 });
    leaves.fall(1, { ...pt, spread: 20 });
    const c = forest.nearest(forest.floating(), pt);
    if (!c) return;
    c.lean.to = pt.x < c.sprite.x ? -10 : 10;
    c.hurryUntil = forest.now + 800;
    kit.after(800, () => { c.lean.to = 0; });
  }

  const touchOpen = pt => (pt.y > layout.horizon() ? touchGrass(pt) : touchSky(pt));

  forest.tap(magnus.sprite, () => { magnus.poke(); }, { hit: 130 });
  forest.tap(scene.log, touchLog);
  forest.tap(scene.everywhere, touchOpen);
  for (const trunk of scene.trunks) forest.tap(trunk, pt => shakeTree(trunk, pt));

  // The same answers by distance, for round 5, when the whole screen is one touch surface.
  return function answer(pt) {
    const sitter = forest.nearest(forest.sitters(), pt);
    if (sitter && dist(sitter.sprite, pt) < 80) return tickleSitter(sitter);
    if (dist(magnus.sprite, pt) < 170) return magnus.poke();
    return touchOpen(pt);
  };
}
