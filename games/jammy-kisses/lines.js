// Everything Tipi can say in this game, as fixed strings.
export const LINES = {
  start: { lamb: 'Bruno kisses goodnight! Press a lamb!', kitten: 'Bruno kisses goodnight! Press a kitten!', bunny: 'Bruno kisses goodnight! Press a bunny!' },
  otherCheek: 'The other cheek too! One more each!',
  roosterNone: 'Rooster has none yet! Two for him too!',
  took: { calf: 'Calf has two already! Now the others!', foal: 'Foal has two already! Now the others!', puppy: 'Puppy has two already! Now the others!' },
  tookBoth: 'Two of them have two! Who has none?',
  pretending: "They're only pretending! Who needs a kiss?",
  forgotten: 'Wait! Somebody has none!',
  noKisses: 'Look, no kisses at all!',
  tooMany: 'Rooster has too many! Pull one off!',
  andBruno: 'All the animals have two. And Bruno?',
  you: 'And who has none now? YOU!',

  one: 'One for you!',
  lastOne: 'And one for you!',
  two: 'Now you have two!',
  found: { mouse: 'You found the mouse!', duckling: 'You found the duckling!', kitten: 'You found the kitten!' },
  empty: "The jam's all gone!",
  oneBruno: 'One for Bruno!',
  twoBruno: 'Bruno has two now!',
  twoYou: 'Now you have two! The same for everybody!',
  licked: 'He LICKED it!',
  night: 'Good night! Everybody got the same.',

  allTwo: { lamb: 'All the lambs have two! Good night!', kitten: 'All the kittens have two! Good night!', bunny: 'All the bunnies have two! Good night!' },
  everybody: 'Everybody has two! Good night!',
  nobody: 'Nobody forgotten! Good night!',
};

export function allLines() {
  const flat = v => (typeof v === 'string' ? [v] : Object.values(v).flatMap(flat));
  return [...new Set(flat(LINES))];
}
