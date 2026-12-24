// Everything Tipi says. {G} is the thing he got, {W} the thing he wants, {a G} adds the article.

export const LINES = {
  rain: {
    first: 'Rain! Poke the {W} to keep it dry!',
    second: 'Into the cheek! Now the {W}!',
    rounds: ['', "Rain again? Where's the sun? Poke, poke, poke!", 'Is Nub... glowing? Uh-oh, rain! Poke, poke!', "No sun anywhere! It's pouring! Poke, poke, poke!"],
    // From the second play on, the child is in on the secret.
    knowing: ['', "Shh, we know what's in there! Poke, poke!", 'Poor sun! Where could it be? Poke, poke!', "Don't tell Mr. Crumpet! Poke, poke, poke!"],
  },
  allFull: 'All full! Nub? Any room?',
  rollCall: 'Who has what?',
  swap: 'Oh! Watch the faces!',
  firstWish: 'Who has his {W}? Poke that cheek!',
  wish: {
    cup: "He wants a sip. Where's his cup?",
    trumpet: "He wants to toot. Where's his trumpet?",
    cake: "Cake time! Where's the cake?",
    hat: "His head is cold. Where's his hat?",
    umbrella: 'NOW he wants the umbrella! Where is it?',
    pillow: "He's sleepy. Where's his pillow?",
    phone: "Ring ring! Where's his phone?",
    boot: "One cold foot. Where's his boot?",
  },
  pair: 'Two things! The {G} and the {W}!',
  pairNext: 'And the {W}! Where is it?',
  found: ['There it is!', 'You remembered!', 'Straight from the cheek!', 'Ptoo! Got it!'],
  foundUmbrella: "NOW he's ready for rain!",
  joke: {
    cup: 'Tea from {a G}?',
    trumpet: 'Can you toot {a G}?',
    cake: 'A bite of {G}? Chewy!',
    hat: '{A G} for a hat?',
    umbrella: '{A G} for an umbrella?',
    pillow: 'A nap on {a G}?',
    phone: 'Hello? This is {a G}!',
    boot: '{A G} on his foot?',
  },
  afterJoke: ["So that's where the {G} is!", 'The {W} is still in a cheek.'],
  help: 'Look! That cheek looks like {a W}!',
  nubFirst: 'What has Nub got in there?',
  nubKnowing: "Nub's STILL not telling!",
  roundEnd: ['You found them both!', 'All three! You remembered!', 'They moved! You still knew!', 'You found all four things!'],
  storm: 'Oh no! Save the party!',
  askNub: 'Nub? What IS in that cheek? Poke it!',
  again: 'Again!',
  sun: "The SUN! It was in Nub's cheek!",
  why: 'Nub was keeping it dry!',
  otherCheek: "What's in the OTHER cheek?",
  encore: { moon: 'Nub! Was that the moon?', rainbow: 'Nub! Was that a rainbow?', snowman: 'Nub! Was that a snowman?', star: 'Nub! Was that a star?' },
};

const article = id => (id === 'umbrella' ? 'an' : 'a');

export function fill(line, { got, want } = {}) {
  const words = { G: got, W: want };
  return line
    .replace(/\{a (\w)\}/g, (_, k) => `${article(words[k])} ${words[k]}`)
    .replace(/\{A (\w)\}/g, (_, k) => `${article(words[k]) === 'an' ? 'An' : 'A'} ${words[k]}`)
    .replace(/\{(\w)\}/g, (_, k) => words[k]);
}

export const nameOf = id => `${id[0].toUpperCase()}${id.slice(1)}!`;
