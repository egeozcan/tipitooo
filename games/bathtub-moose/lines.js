const NAME = { seal: 'seal', turtle: 'turtle', lobster: 'a lobster', octopus: 'an octopus', puffin: 'puffin', cat: 'cat' };
const FOUND = { sock: 'sock', toothbrush: 'toothbrush', duck: 'duck' };

export const LINES = {
  // What to do now. The voice button repeats these.
  ledge: 'Pull the moon! The sea comes too!',
  floor: "Knock knock! Who's down at the bottom?",
  deck: who => `Look who's awake! Up, up to the ${NAME[who]}!`,
  tooTall: "Too tall! Let's go under!",
  aground: 'Stuck on the sand! Pull the sea up!',
  aboard: 'All aboard! Pull us up to the moon!',
  stuck: "Stuck! What's he tied to? Down we go!",
  pull: 'Pull it out! Pull the moon up!',
  rattle: 'Uh-oh... Here it comes! Pull, pull!',
  tickle: 'Tickle his chin! Pull him down!',

  // The big moments.
  first: 'The sea did just what you did!',
  found: who => `You emptied the sea and found ${NAME[who]}!`,
  full: 'The bus is full! Off we go!',
  between: 'Not too high, not too low. Perfect!',
  plug: 'A plug! The sea has a PLUG!',
  picnic: 'Midnight picnic on the moon!',
  wetEar: 'His ear got wet! And he LIKES it!',

  // Small talk, only into silence.
  up: 'Up, up, up!',
  down: 'Down, down, down!',
  upABit: 'Up a bit!',
  downABit: 'Down a bit!',
  floats: thing => `The ${thing} floats!`,
  sinks: thing => `The ${thing} sinks!`,
  cake: 'Careful with that cake!',
  shh: 'Shh! Passengers first!',
  duck: 'Everybody duck!',
  storm: 'Wheee! Storm in a bathtub!',
  hat: 'Plonk! Hold on to your hat!',
  gulls: thing => `Gulls on a giant ${FOUND[thing]}!`,
  upGoes: who => `Up goes the ${NAME[who].replace(/^an? /, '')}!`,
};
