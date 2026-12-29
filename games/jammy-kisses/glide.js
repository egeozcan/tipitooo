// Tweens numbers of any object. A newer glide on the same number takes over.
export function createGlide(kit) {
  const owners = new WeakMap();
  return (obj, goals, ms = 300, ease = 'out') => {
    let own = owners.get(obj);
    if (!own) owners.set(obj, (own = {}));
    const id = {}, from = {}, keys = Object.keys(goals);
    for (const k of keys) { from[k] = obj[k]; own[k] = id; }
    if (ms <= 0) { Object.assign(obj, goals); return Promise.resolve(); }
    return kit.tween(ms, t => {
      for (const k of keys) if (own[k] === id) obj[k] = from[k] + (goals[k] - from[k]) * t;
    }, ease);
  };
}
