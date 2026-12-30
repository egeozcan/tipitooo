// What each animal does after a kiss, for 400 to 700 ms: one moving part of its own. k runs from 0 to 1.
const bump = k => Math.sin(Math.PI * k);
const wave = (k, n) => Math.sin(Math.PI * 2 * n * k) * (1 - k);

export const REACT = {
  lamb: { ms: 420, at: k => ({ parts: { '.tuft': `scale(${1 + 0.2 * bump(k)})`, '.puffy': `scale(${1 + 0.12 * bump(k)})` } }) },
  kitten: { ms: 420, at: k => ({ ear: 34 * bump(k) }) },
  bunny: { ms: 900, at: k => ({ ear: 8 * wave(k, 3), straight: k < 0.92 }) },
  calf: { ms: 480, at: k => ({ ear: 360 * k }) },
  foal: { ms: 560, at: k => ({ earLong: 1 - 0.75 * Math.min(1, bump(k) * 1.3) }) },
  puppy: { ms: 460, at: k => ({ ear: -105 * bump(k) }) },
  goose: { ms: 420, at: k => ({ parts: { '.cap': `translate(0 ${-34 * bump(k)}) rotate(${10 * wave(k, 1)})` } }) },
  goat: { ms: 560, at: k => ({ chew: 5 * wave(k, 3), ear: 14 * wave(k, 2) }) },
  piglet: { ms: 420, at: k => ({ ear: -46 * Math.abs(wave(k, 1.5)) }) },
  duckling: { ms: 480, at: k => ({ parts: { '.feather': `translate(0 -84) rotate(${720 * k}) translate(0 84)` } }) },
  mouse: { ms: 620, at: k => ({ flat: k < 0.7 ? Math.min(1, k * 5) : 1 - (k - 0.7) / 0.3 }) },
  owl: { ms: 620, at: k => ({ spin: 360 * (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2) }) },
  rooster: { ms: 420, at: k => ({ parts: { '.comb': `translate(0 -80) rotate(${16 * wave(k, 3)}) scale(1 ${1 + 0.25 * bump(k)}) translate(0 80)`, '.wattle': `translate(0 46) rotate(${24 * wave(k, 2)}) translate(0 -46)` } }) },
};
