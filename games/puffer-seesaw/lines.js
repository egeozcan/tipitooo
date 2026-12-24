// Everything Tipi says.
const SAME = ['The same size!', "Look, it's level!", 'Now they can play!'];
const BUBBLE = [f => `A bubble as big as ${f}!`, f => `${f} fits just right!`, f => `Bye-bye, ${f}!`];
const SMALLER = ['Still smaller. Give him more!', 'A little bigger!', 'One more sip!'];

export const LINES = {
  start: 'Poff is too small! Press him and hold!',
  keepHolding: 'Keep your finger on him!',
  push: 'The same size! Now push, and let go!',
  same: SAME,
  bubble: BUBBLE,
  smaller: SMALLER,
  seated: f => `${f}! Make Poff the same size!`,
  now: 'Now! Let go!',
  up: f => `Up goes ${f}!`,
  upAgain: f => `Up goes ${f}! Let go when it's level!`,
  fill: 'Fill the bubble!',
  choose: (a, b) => `Make him as big as ${a}, or ${b}!`,
  other: f => `Now ${f}! How big is ${f}?`,
  byEye: 'Just right! You saw that by yourself!',
  close: 'Ooh, those two are nearly the same!',
  nobody: 'Nobody is as big as Whale!',
  whale: 'As big as Whale? Hold!',
  asWhale: 'As big as a WHALE!',
  everybody: 'Everybody on! Push!',
  tooHeavy: "Now they're ALL too heavy! One last sip!",
  asEverybody: 'As big as EVERYBODY!',
  whaleInside: "There's a WHALE in the bubble!",
  waitForPoff: 'Wait for Poff! Press, and let go!',
  highest: 'The smallest one sits highest of all!',
  pop: 'Pop the bubble!',
  byHimself: 'Poff can do it all by himself!',
};

// Picks one of several lines, never the same one twice running.
export function chooser(kit) {
  const last = new Map();
  return (list, ...args) => {
    const line = kit.pick(list.filter(l => l !== last.get(list)));
    last.set(list, line);
    return typeof line === 'function' ? line(...args) : line;
  };
}
