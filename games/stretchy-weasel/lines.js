// Everything that is said. The game works without any of it.

const many = { mouse: 'mice', beetle: 'beetles', rabbit: 'rabbits' };

export const LINES = {
  pull: "Pull Wilf's nose!",
  stuck: kind => `The ${many[kind]} are stuck! Stretch to their door!`,
  bridge: "Wilf, you're a bridge!",
  around: 'Big stumps in the way! Go around!',
  islands: 'Two friends on islands! Pick up both!',
  aboard: kind => `Hop on, ${kind}!`,
  missing: kind => `Wait! The ${kind} is still waving!`,
  reeds: 'Wiggle through the reeds to the door!',
  deadEnd: ['Dead end! Slide back!', 'Toad says: the other way!'],
  help: 'Follow the ripples!',
  wake: ['His bottom woke up!', 'And a pillow too!', 'And the whole bed!'],
  guest: "There's a toad in the bed!",
  slide: 'They want to slide! Pull Wilf down!',
  sliding: 'Wheee! Down your slide!',
  lastPull: "Bottom's still asleep! One more pull!",
  cannonball: 'Cannonball!',
  flowers: 'Look, flowers! Tap, tap!',
  right: 'Just the right size, at last!',
};

// Praise names what the child drew.
export const PRAISE = {
  loop: ['You made a loop-the-loop!', 'Round and round he went!'],
  wiggly: ['You made a wiggly road!', "That's one long weasel!"],
  straight: ['Straight to the door!', 'You built a weasel bridge!'],
};
