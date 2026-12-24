// Everything Tipi says. At most eight words, and no words in capitals: some voices spell those out.
const NAME = { ball: 'ball', clock: 'clock', kettle: 'kettle', bikebell: 'bike bell', cowbell: 'big bell', tinybell: 'tiny bell' };
const WHO = { ball: 'Puppy', clock: 'Rooster', kettle: 'Piggy', bikebell: 'Duck', cowbell: 'Cow', tinybell: 'Chick' };

export const LINES = {
  // tasks: the voice button repeats the last one
  first: thing => `Olga gulped the ${NAME[thing]}! Push it up!`,
  find: thing => `Find ${WHO[thing]}'s ${NAME[thing]}!`,
  // the full line also names the sound
  listen: {
    ball: 'Puppy\'s ball squeaks. Find it!',
    clock: 'Rooster\'s clock rings. Find it!',
    kettle: 'Piggy\'s kettle whistles. Find it!',
    bikebell: 'Duck\'s bell goes ding-dong. Find it!',
    cowbell: 'Cow\'s big bell sings low. Find it!',
    tinybell: 'Chick\'s tiny bell sings high. Find it!',
  },
  key: 'Press the key!',
  keyAgain: 'Press the key again!',
  keyQuick: 'Quick! Press the key!',
  whereKey: 'Olga! Where is the key?',
  push: 'Everybody push! Push, push, push!',
  ride: 'Poke her tummy! Make it go!',
  helga: 'Helga! What have you got?',

  // comments
  burp: 'Well! Excuse me, Olga!',
  bigBurp: 'Olga! That was a big one!',
  tinyBurp: 'Such a tiny burp!',
  belongs: thing => `That's ${WHO[thing]}'s ${NAME[thing]}!`,
  listenTo: 'Listen to this one!',
  upNeck: 'Push it up her neck!',
  what: 'Olga! What else?',
  noise: 'What was that noise?',
  again: 'Olga! Not again!',
  hiccups: 'Hiccups! Listen again!',
  tractor: 'A whole tractor!',
  gulpedKey: 'Olga! You gulped the key!',
  excuse: 'Excuse me, Olga!',
  barn: 'Helga! Is that the barn?',
  sun: 'Olga! Not the sun!',
  cheers: ['Excuse me, Olga!', 'You heard every one!', 'Low and high!', 'Hiccups and all!'],
};
