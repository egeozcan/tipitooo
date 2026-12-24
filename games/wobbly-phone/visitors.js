// Who will fall down in the end, and what it lost. Its thing is among Trudy's wrong guesses from
// the first rounds on, so a child who has met it can guess who is up there.
import { shoutHello } from './sounds.js';

export const VISITORS = {
  snowman: { clue: 'carrot' },
  gull: { clue: 'pillow' },
  duck: { clue: 'soap' },
  rowing: { clue: 'spoon' },
  whale: { clue: 'umbrella' },
};
const NEW_ON = [1, 2, 4, 6, 8]; // the plays that bring somebody new

export function chooseVisitor(kit) {
  const met = kit.load('visitors', []);
  const all = Object.keys(VISITORS);
  const fresh = all.filter(id => !met.includes(id));
  const last = met[met.length - 1];
  const known = all.filter(id => met.includes(id) && id !== last);
  const wantsNew = NEW_ON.includes(met.length + 1) || !known.length;
  const id = kit.pick(wantsNew && fresh.length ? fresh : known);
  return { id, clue: VISITORS[id].clue, remember: () => kit.save('visitors', [...met, id]) };
}

export function visitorNoise(kit, id, vol = 1) {
  switch (id) {
    case 'snowman': for (let i = 0; i < 9; i++) kit.after(i * 55, () => kit.sfx('shaker', { vol, pitch: i % 2 ? 0.8 : 1 })); break;
    case 'gull': kit.sfx('snore', { vol: vol * 1.6 }); break;
    case 'duck': kit.sfx('squeak', { vol, pitch: 0.75 }); kit.after(170, () => kit.sfx('squeak', { vol, pitch: 0.95 })); break;
    case 'rowing': kit.sfx('toot', { vol }); break;
    default: shoutHello(kit, 0.5, vol);
  }
}
