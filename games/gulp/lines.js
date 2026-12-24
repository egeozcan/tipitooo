// Everything Tipi says. A line that names a task is what the voice button repeats.
const DOORS = {
  cat: { first: "The cat's up high! Snack in the glass!", next: 'The cat lives way up there!', again: 'The cat is still way up high.' },
  mouse: { first: 'A tiny door! Snack in the glass!', next: 'Who lives behind that tiny door?', again: 'That door is very, very small.' },
  frog: { first: 'She keeps bouncing! Snack in the glass!', next: 'This frog never stops bouncing!', again: "She won't stop. He has to bounce along!" },
  badger: { first: 'Sticky jam! Snack in the glass!', next: 'Sticky jam! How can he cross?', again: 'The jam grabs his feet!' },
};

export const LINES = {
  first: kind => DOORS[kind].first,
  next: kind => DOORS[kind].next,
  again: kind => DOORS[kind].again,
  order: (a, b) => `First the ${a}. Then the ${b}!`,
  plan: 'Three stops! What comes first?',
  passedOn: 'Into the glass it goes!',
  notYet: kind => `The ${kind} is next!`,
  jam: 'Sticky jam! How can he cross?',
  mixed: 'Hey! That pigeon mixed it up!',
  hey: 'Hey!',
  swapped: 'He swapped them! Poke that pigeon!',
  plugged: "There's a pigeon in the glass!",
  fixed: 'You fixed it!',
  beard: 'Nice beard, Bernard!',
  pants: 'Are those pants?',
  sorry: 'Sorry, hippo!',
  cheers: ['Parcel delivered!', 'Special delivery!', 'Everyone got their post!', 'First, next, last. All done!'],
  lastParcel: 'One more parcel. Who is it for?',
  fill: 'Fill it up! Any way you like!',
  poke: 'Ready? Give him a poke!',
  flying: "He's FLYING!",
  end: 'Bernard can fly! And you mixed it.',
};
