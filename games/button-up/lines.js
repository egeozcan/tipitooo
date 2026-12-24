// Everything Tipi says.
const WHO = { baker: 'baker', driver: 'driver', florist: 'flower seller', band: 'band leader' };

export const LINES = {
  dress: {
    first: who => `Shh! The ${WHO[who]}'s asleep. Dress the guinea pigs!`,
    again: () => 'Psst! Our secret again! Dress the guinea pigs!',
    second: who => `The ${WHO[who]} dreams too. Find the same clothes!`,
    third: () => 'Look closely! Which one is in the dream?',
    fourth: () => 'The rooster! Watch the bubbles. Find what\'s inside!',
  },
  buttons: ['Button up! Poke the buttons!', 'Three buttons left! Poke them!', 'Only two left! Poke them!', 'One last button. Poke it!'],
  noses: ['A nose! Poke it in!', 'Noses again! Poke them in!', 'They\'re peeking! Poke them in!', 'Look at them all! Poke them in!'],
  moreNoses: ['Quick, another one!', 'Hello, Pickle! Back in!', 'Shh, no peeking!'],
  bottom: 'That\'s not a nose! That\'s a bottom!',
  found: { hat: ['The hat!', 'Same as the dream!', 'That\'s the one!'], boots: ['Boots! Stomp, stomp!', 'Same as the dream!'], coat: ['Everybody in the coat!', 'That\'s the one!'] },
  shut: who => (who === 'band' ? 'The rooster\'s asleep! No wonder nobody woke up!' : `One perfectly normal ${WHO[who]}.`),
  mayor: { baker: () => 'Where did that bun go?', driver: () => 'Four tickets? For one Mayor?', florist: noise => `Did the Mayor ${noise}?` },
  done: { baker: ['The bakery is open!'], driver: ['The trains are running!'], florist: ['You matched all three!', 'You saw every little thing!'] },
  passedOn: 'The guinea pigs will wear it!',
  help: 'Look, that one is just like the dream!',
  finale: {
    uhOh: 'Uh-oh! Now they know!', hat: noise => `${noise[0].toUpperCase()}${noise.slice(1)}? Pull off the Mayor's hat!`, reveal: kids => `The Mayor was ${kids.toUpperCase()}!`,
    climb: kids => `Poke! Up go the ${kids}!`, tallest: 'The tallest grown-up in the world!', dress: 'Dress them! Anything you like!',
    buttons: 'All four buttons! Button up!', morning: 'Good morning, everybody!', nose: 'One more nose! Poke it!',
  },
};

export const NOISE = { duckling: 'quack', kitten: 'mew', piglet: 'oink', owlet: 'hoot' };

const EXTRA_LINES = { snorkel: 'A snorkel? Blub, blub!', saucepan: 'A saucepan? Dong!', ring: 'A swim ring? Wheee!', skates: 'Skates? Come back!' };
const OF_DETAIL = {
  1: ['One daisy!', 'has three'], 3: ['Three daisies!', 'has one'], spots: ['Spots!', 'has stripes'], stripes: ['Stripes!', 'has spots'],
  long: ['Long boots!', 'has short ones'], short: ['Short boots!', 'has long ones'], feather: ['A feather!', 'had a pompom'], pompom: ['A pompom!', 'had a feather'],
  stars: ['Stars!', 'had moons'], moons: ['Moons!', 'had stars'], bow: ['Bows!', 'had buckles'], buckle: ['Buckles!', 'had bows'],
};

// Names the difference as a fact: what this one has, and what the picture has.
export function missLine({ kind, detail }) {
  if (EXTRA_LINES[kind]) return EXTRA_LINES[kind];
  const [mine, theirs] = OF_DETAIL[detail] || ['Ooh, fancy!', 'has another one'];
  return `${mine} The ${theirs.startsWith('had') ? 'bubble' : 'dream'} ${theirs}.`;
}
