// Everything Tipi says. The game can be understood without a word of it.
export const LINES = {
  call: {
    jelly: 'Ring ring! Take the phone to Jelly!',
    snip: 'Snip went zigzag! Take him the phone!',
    twirl: 'Twirl went loopy! Take her the phone!',
  },
  own: 'Now draw your OWN wobbly line!',
  wants: { wave: 'Jelly wants a wave!', zigzag: 'Snip wants a zigzag!', loop: 'Twirl wants a loop!' },
  zig: 'Zig!', zag: 'Zag!', loop: 'Loop!',
  hello: 'Hello-o-o!',
  again: { zigzag: 'Now a zigzag one!', other: 'Now zig AND zag!', loop: 'Now a loopy one!', follow: 'Follow the bubbles!' },
  guess: {
    banana: 'A banana?', teapot: 'A teapot?', cheese: 'Some cheese?', carrot: 'A carrot?', pillow: 'A pillow?', soap: 'Some soap?',
    spoon: 'A spoon?', umbrella: 'Umbrella?', spaghetti: 'Spaghetti?', scarf: 'A scarf?',
  },
  three: 'Three happy friends!',
  tangled: 'All tangled! Take Ding round and round!',
  skipping: 'I know! Skipping!',
  turn: 'Turn the rope! Big circles!',
  wellies: 'Eight wellies! Turn!',
  count: ['One!', 'Two!', 'THREE!'],
  who: "Who's THAT?",
  answer: 'Ring ring! Answer it!',
};

const HIS = { snip: "He's", jelly: "She's", twirl: "She's" };
const LOOPS = ['One loop!', 'Two loops!', 'So many loops!'];

// The cheer names what was drawn, never how well.
export function cheerFor(kit, shape, friendId) {
  const { loops, bumps } = shape;
  if (loops.length && bumps === 'wave') return 'Loopy AND wavy!';
  if (loops.length && bumps === 'zigzag') return 'Loopy AND crinkly!';
  if (loops.length) return `${LOOPS[Math.min(loops.length, 3) - 1]} So dizzy!`;
  if (bumps === 'wave') return kit.pick(['What a wobbly hello!', `${HIS[friendId]} all wavy!`]);
  if (bumps === 'zigzag') return kit.pick(['Zigzag! All crinkled!', 'Hic! Hic! Hiccup hello!']);
  return bumps ? 'One big bump!' : 'Flat as a pancake!';
}
