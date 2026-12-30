// Everything Tipi says in this game.
export const LINES = {
  pipCold: 'Pip is cold. In you go!',
  pipIn: 'Pip is IN Auntie Pom!',
  knock: 'Knock knock! Where is Pip?',
  boCold: 'Bo is cold too!',
  pipOut: 'Pip is OUT!',
  pipInBo: 'Pip is in Bo, in Auntie Pom!',
  hic: "Hic! Knock on Auntie Pom's tummy!",
  onTop: 'ON top! Too big for Pip!',
  onBo: 'ON top! Too big for Bo!',
  empty: "Pip's tummy stays empty.",
  whoFirst: 'Everybody into Auntie Pom! Who goes first?',
  full: 'So big! No more room!',
  allOut: 'Hic! Everybody OUT!',
  room: {
    teapot: 'The teapot has room! In you go!',
    cactus: 'The cactus has room! In you go!',
    elephant: 'The elephant has room! In you go!',
  },
  nest: {
    teapot: 'Pip is in Bo, in the teapot, in Auntie Pom!',
    cactus: 'Pip is in Bo, in the cactus, in Auntie Pom!',
    elephant: 'Pip is in Bo, in the elephant, in Auntie Pom!',
  },
  nobodyCold: 'Everybody in! Nobody is cold!',
  small: {
    snail: 'The snail is cold! In you go!',
    mouse: 'The mouse is cold! In you go!',
  },
  push: 'Pip gives the push! In you go!',
  notEmpty: "Pip's tummy isn't empty! We're all IN it!",
  lid: 'Put the lid ON!',
  allIn: 'Now everybody is IN!',
  again: 'Tok tok? Not again!',
};

const strings = value => (typeof value === 'string' ? [value] : Object.values(value).flatMap(strings));
export const allLines = () => strings(LINES);
