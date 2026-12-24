// Everything Tipi says.
const NUMBERS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
const lower = n => NUMBERS[n].toLowerCase();
export const count = n => `${NUMBERS[n]}!`;
export const pops = n => (n === 1 ? 'One pop!' : `${NUMBERS[n]} pops!`);

const spoken = parts => parts.map((n, i) => (i ? lower(n) : NUMBERS[n]));

export const LINES = {
  start: 'A chick is stuck! Feed Dumpling some corn!',
  rule: 'One kernel, one pop! Now two!',
  cheerTwo: 'Two kernels, two pops!',
  wish: 'That chick is looking for snow!',
  which: 'How many pops to that chick?',
  sleepy: 'Wait ... there\'s one left in there!',
  cheerExact: n => `${n === 1 ? 'One pop' : `${NUMBERS[n]} pops`}, right to the chick!`,
  twoChicks: 'Two chicks! Feed him, and you count!',
  oneMore: 'One more chick! How many more?',
  cheerBoth: 'Both chicks are on board!',
  high: 'So high! This one needs two cobs!',
  more: 'More! How many more?',
  cheerSum: (parts, total) => (parts.length > 3 ? pops(total)
    : `${spoken(parts).join(' and ')} make${parts.length === 1 ? 's' : ''} ${lower(total)}!`),
  short: ['Not there yet. How many more?', 'He needs more pops! How many?'],
  nearly: 'Nearly! Just one more pop!',
  far: ['Whoosh! Right past the chick!', 'Wheee! Too high! Down again!'],
  roof: 'Wheee! All the way to the roof!',
  vane: 'Round he goes! And down again!',
  cloud: 'He\'s up on a cloud!',
  giant: 'Ooh, the giant cob! Feed him!',
  isItSnow: 'Is that ... snow?',
  snow: 'It\'s snowing popcorn! Pop it!',
  gotSnow: 'The chicks have their snow!',
  whoseEars: 'Whose ears are those?',
  tada: 'Ta-daa!',
};
