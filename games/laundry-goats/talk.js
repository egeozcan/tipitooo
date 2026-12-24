// What Tipi says, and who may interrupt whom.
const CAP = word => word[0].toUpperCase() + word.slice(1);
const PLURAL = { stripy: 'stripes', spotty: 'spots', starry: 'stars', checky: 'checks' };
const NAMES = { meh: 'Meh', muh: 'Muh', mih: 'Mih' };

export const LINES = {
  start: 'Meh is bored! Pull down some washing!',
  word: pattern => `${CAP(pattern)}!`,
  name: ({ pattern, kind }) => `${CAP(pattern)} ${kind}!`,
  become: { stripy: 'Look! A zebra!', spotty: 'Look! A ladybird!', starry: 'Ooh! The night sky!', checky: 'Ha! A picnic blanket!' },
  round2: 'Here come Muh and Mih! Who wants what?',
  snatch: [pattern => `Cheeky! ${CAP(PLURAL[pattern])} go with ${PLURAL[pattern]}!`, () => 'Ha! Snatched it!'],
  clash: pattern => `${CAP(PLURAL[pattern])}! Who else is ${pattern}?`,
  onlyLikes: (kind, pattern) => `${NAMES[kind]} only likes ${PLURAL[pattern]}!`,
  lonelyClash: (kind, pattern) => `Hiccup! ${LINES.onlyLikes(kind, pattern)}`,
  round3: dye => `Uh-oh! Everything turned ${dye}!`,
  look: 'Look at the patterns!',
  pileUp: 'All of them at once!',
  round4: 'One long scarf! Two ends!',
  pompom: 'Pull the pompom, and let go!',
  tooEarly: 'That one is for Mih! Ends first!',
  bonk: 'Bonk! They swapped noses!',
  cheers: ['Yum! You made that coat!', 'Three goats, three patterns!', 'You sorted all of it!', 'Boing! What a tug!'],
  launch: 'Bye bye, hens!',
  full: 'So full! Give them a tap!',
  laid: 'They laid the washing!',
  poor: 'Poor farmer! All plain!',
  hug: 'Tap a goat for a hug!',
  loves: 'Meh LOVES it!',
};

const spoken = text => 420 + text.length * 62; // about how many ms a line takes

// kit.say interrupts, so lines are light or strong. A strong line waits for a strong one and cuts off a light one;
// a light line gives way to a strong one. An instruction turns light once the child has acted on it.
export function createTalk(kit) {
  let playing = null;

  function speak(text, strong, say, isTask = false) {
    const mine = { strong, isTask };
    playing = mine;
    mine.done = say(text).then(() => { if (playing === mine) playing = null; });
    return mine.done;
  }

  async function strongLine(text, say, isTask) {
    while (playing?.strong) await playing.done;
    return speak(text, true, say, isTask);
  }

  // The kit speaks the praise itself and doesn't tell when it is over.
  function praise(text) {
    kit.cheer(text);
    return kit.wait(spoken(text));
  }

  return {
    get quiet() { return !playing; },
    light(text) { if (!playing?.strong) speak(text, false, kit.say); },
    lightest(text) { if (!playing) speak(text, false, kit.say); },
    strong: text => strongLine(text, kit.say),
    instruct: text => strongLine(text, line => kit.instruction(line), true),
    cheer: text => strongLine(text, praise),
    understood() { if (playing?.isTask) playing.strong = false; },
  };
}
