// Everything Tipi says. Cheers stay under 13 characters and greetings under 20, so they are over
// before Hugo walks on: the steps are the part to listen to.
export const LINES = {
  start: "Shhh! Hugo's asleep. Give him a step!",
  choose: 'Listen! What comes next?',
  holes: 'Holes in the middle! What fits?',
  cheers: ['Still asleep!', 'On the beat!', 'No wet toes!'],
  join: { giraffe: 'A sleepy giraffe!', crocodile: 'Look, a crocodile!', sheep: 'A curly sheep!', penguin: 'Shhh, a penguin!' },
  who: "Who's that?",
  mouse: 'Oh! Hello, mouse!',
  back: ['Back he goes!', 'Whoops, Hugo!'],
  same: 'Same as here!',
  invent: 'Now you make the beat! Pick any!',
  again: words => `${words.join(', ')}! Now the same again!`,
  parade: "It's your beat! Tap along!",
  last: 'One last step! How will they get in?',
  heap: 'All in one bed!',
  lamp: 'Night night! Now turn off the light.',
  shh: 'Shhh. Night night!',
};
export const WORD = { drum: 'boom', duck: 'squeak', mattress: 'boing', washtub: 'splosh', cushion: 'parp' };
export const cap = word => word[0].toUpperCase() + word.slice(1);
