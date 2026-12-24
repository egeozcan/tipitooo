// Every popcorn that has popped: first on the bale it belongs to, later in the yard, where it stays.
import { POPCORN_SHAPES, popcornSvg } from './art-corn.js';
import { arc } from './motion.js';

const MOST_IN_YARD = 40;

export function createPopcorn(kit, layout, under) {
  const { stage } = kit;
  let pieces = []; // { sprite, bale } or { sprite, yard: { u, v } }; both missing while it flies
  let tints = [undefined];

  const make = (at, tint = kit.pick(tints)) => {
    const sprite = stage.add(popcornSvg(kit, kit.int(0, POPCORN_SHAPES - 1), tint), { ...at, rot: kit.rand(-40, 40) });
    under.el.parentNode.insertBefore(sprite.el, under.el);
    return sprite;
  };
  const onBale = (i, offset) => {
    const s = layout.spot(i);
    return { x: s.x + offset * layout.squeeze, y: s.y + 2 };
  };
  const home = p => (p.yard ? layout.yardSpot(p.yard) : onBale(p.bale, p.offset));

  async function flyTo(piece, target, ms, height) {
    const { sprite } = piece;
    const from = { x: sprite.x, y: sprite.y, s: 1 }, rot = sprite.rot, by = kit.rand(-260, 260);
    piece.flying = true;
    await kit.tween(ms, k => {
      const to = target();
      const p = arc(from, { ...to, s: 1 }, height)(k);
      sprite.set({ x: p.x, y: p.y, rot: rot + by * k });
    }, 'linear');
    piece.flying = false;
    sprite.squash();
  }

  function toYard(piece, { ms = kit.rand(380, 620), height = kit.rand(50, 130), near } = {}) {
    delete piece.bale;
    const u = near === undefined ? kit.rand() : near;
    piece.yard = { u: Math.max(0, Math.min(1, u)), v: kit.rand() };
    kit.after(ms, () => kit.sfx('tap', { pitch: kit.rand(1.4, 2), vol: 0.25 }));
    return flyTo(piece, () => layout.yardSpot(piece.yard), ms, height).then(tidy);
  }

  function tidy() {
    const lying = pieces.filter(p => p.yard && !p.flying);
    for (const p of lying.slice(0, Math.max(0, lying.length - MOST_IN_YARD))) {
      pieces.splice(pieces.indexOf(p), 1);
      p.sprite.to({ scale: 0 }, 300).then(() => p.sprite.remove());
    }
  }

  return {
    set tints(list) { tints = list; },
    // Shot out of an ear; it comes down on the front lip of the bale he lands on.
    async shoot(from, spot, ms) {
      const piece = { sprite: make({ ...from, scale: 0.5 }) };
      pieces.push(piece);
      piece.sprite.to({ scale: 1 }, 120, 'back');
      if (layout.kind(spot) !== 'bale') return toYard(piece, { ms: ms + 700, height: 200 });
      piece.offset = -kit.rand(24, 44);
      await flyTo(piece, () => onBale(spot, piece.offset), ms, 230);
      if (!piece.yard) piece.bale = spot;
      kit.sfx('tap', { pitch: 1.7, vol: 0.3 });
    },
    // He slides past: whatever lies on bale i is flicked into the yard.
    sweep(i) {
      for (const p of pieces.filter(p => p.bale === i)) toYard(p, { near: (layout.spot(i).x / stage.w) + kit.rand(-0.2, 0.2) });
    },
    // A popcorn that lands in the yard from anywhere.
    drop(from, tint) {
      const piece = { sprite: make(from, tint) };
      pieces.push(piece);
      return toYard(piece, { near: from.x / stage.w + kit.rand(-0.06, 0.06) });
    },
    hopNear(point, r) {
      for (const p of pieces) if (!p.flying && kit.near(p.sprite, point, r)) p.sprite.hop(p.sprite.x, p.sprite.y, 300, kit.rand(30, 70));
    },
    hopOnBale(i) {
      for (const p of pieces) if (p.bale === i && !p.flying) p.sprite.hop(p.sprite.x, p.sprite.y, 260, 34);
    },
    relayout() {
      for (const p of pieces) if (!p.flying && (p.yard || p.bale)) p.sprite.set(home(p));
    },
    clearBales() { for (const p of pieces.filter(p => p.bale)) toYard(p); },
  };
}
