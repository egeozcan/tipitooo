// The backing band. It keeps quiet while Tipi speaks, and grows with every crack of round 4.
const WALK = ['C3', 'E3', 'G3', 'A3'];

export function makeBand(world) {
  const { kit } = world;
  return {
    // half: which half beat of the lap this is. size: 0…3, how big the song has become.
    tick(half, size) {
      const vol = world.talk.busy ? 0.6 : 1;
      const beat = half / 2;
      kit.sfx('shaker', { vol: 0.3 * vol, pitch: half % 2 ? 1.15 : 1 });
      if (half % 2) {
        if (size >= 1) kit.sfx('drum', { pitch: 1.7, vol: 0.3 * vol });
        return;
      }
      if (size >= 2) kit.note(WALK[beat % 4], { type: 'bass', vol: 0.35 * vol, ms: 260 });
      else if (beat % 2) kit.note(beat % 4 === 1 ? 'C3' : 'G2', { type: 'bass', vol: 0.35 * vol, ms: 320 });
      if (size >= 3) {
        kit.sfx('click', { vol: 0.5 * vol });
        world.choir.llamas.forEach(l => { l.flap = Math.max(l.flap, 90); });
      }
    },
  };
}
