// The smallest chick's sledge, when somebody else needs it too.
export function createSledge(kit, { pony, chicks }) {
  const owner = chicks.all.at(-1);
  const sprite = owner.sledge;
  let where = null;
  kit.frame(() => { if (where) sprite.set(where()); });

  return {
    sprite,
    // Far too small for his bottom.
    under() {
      sprite.driven = true;
      where = () => ({ x: pony.at.x - 8 * pony.at.s, y: pony.at.y + 8, scale: 1.5 * pony.at.s, rot: 0 });
      sprite.to({ opacity: 1 }, 120);
    },
    follow(fn) {
      sprite.driven = true;
      where = fn;
      sprite.set({ opacity: 1 });
    },
    off() {
      where = null;
      sprite.set({ opacity: 0 });
      sprite.driven = false;
    },
  };
}
