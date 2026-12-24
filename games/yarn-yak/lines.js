const NUMBERS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
const cap = word => word[0].toUpperCase() + word.slice(1);
const word = n => NUMBERS[n - 1];

const FEATURE = { duck: 'beak', owl: 'beak', frog: 'smile', fox: 'nose', mouse: 'nose', monkey: 'smile', cat: 'nose', bear: 'nose', dino: 'smile' };

export const LINES = {
  start: "Two eyes, no body! Pull Mup's yarn!",
  next: 'Pull the yarn to the next star!',
  find: 'Now you find the next number!',
  big: 'Big eyes! Pull the yarn to one!',
  light: 'Mup is too light! Off she goes!',
  number: n => `${cap(word(n))}!`,
  close: ['And back to one!', 'Now home to one!', 'Close the loop! Back to one!'],
  clue: kind => ['Who is it? Who is it?', 'I think I know who!', `Whose ${FEATURE[kind]} is that?`],
  two: 'Ooh, two of them!',
  // The row stops short where the next number belongs; after a miss it gives the answer.
  row: ns => `${ns.map((n, i) => (i ? word(n) : cap(word(n)))).join(', ')}...`,
  answer: (ns, right) => (ns.length ? `${ns.map((n, i) => (i ? word(n) : cap(word(n)))).join(', ')}... ${word(right)}!` : `${cap(word(right))}!`),
  notMe: [n => `Hee hee, I'm ${word(n)}!`, n => `Tickles! I'm ${word(n)}!`, n => `Not yet, I'm ${word(n)}!`],
  copycat: [n => `Copycat! I'm ${word(n)}!`, n => `Two ${word(n)}s? Copycat!`],
  reveal: {
    duck: 'A duck!', owl: 'An owl!', frog: 'A frog!',
    fox: 'A fox! What a long tail!', mouse: 'A mouse! What a long tail!', monkey: 'A monkey! What a long tail!',
    bunnies: 'Two bunnies!', piglets: 'Two piglets!', elephants: 'Two elephants!',
    cat: 'A giant cat!', bear: 'A giant bear!', dino: 'A dinosaur!',
  },
  pants: { spots: 'Spotty underpants!', stripes: 'Stripy underpants!', hearts: 'Heart underpants!', bananas: 'Banana underpants!' },
  eyes: 'Her eyes were always covered. Tap her!',
  cold: 'Brrr! Who can keep her warm?',
  worn: {
    duck: 'A duck hat!', owl: 'An owl hat!', frog: 'A frog hat!',
    fox: 'A fox scarf!', mouse: 'A mouse scarf!', monkey: 'A monkey scarf!',
    bunnies: 'Bunny slippers!', piglets: 'Piglet slippers!', elephants: 'Elephant slippers!',
  },
  blanket: 'One big blanket left. Tap!',
  end: 'You hung all those stars. Warm yak!',
};
