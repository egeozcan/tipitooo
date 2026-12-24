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

// kit.say interrupts, so lines are light or strong. A light line gives way to a strong one and is dropped while one is
// spoken. Strong lines wait for each other in one queue. An instruction turns light once the child has acted on it.
export function createTalk(kit) {
  let playing = null;
  const queue = [];

  function speak(line) {
    playing = line;
    line.say(line.text).then(() => {
      if (playing !== line) return;
      playing = null;
      speakNext();
    });
  }

  // A quick child may have done by now what a waiting line asks for. Then it stays unsaid.
  function speakNext() {
    while (queue.length && !playing?.strong) {
      const line = queue.shift();
      if (line.stillToDo()) speak(line);
    }
  }

  function strong(text, { say = kit.say, stillToDo = () => true, isTask = false } = {}) {
    queue.push({ text, say, stillToDo, isTask, strong: true });
    speakNext();
  }

  // The kit speaks the praise itself and doesn't tell when it is over.
  function praise(text) {
    kit.cheer(text);
    return kit.wait(spoken(text));
  }

  return {
    light(text) { if (!playing?.strong) speak({ text, say: kit.say }); },
    lightest(text) { if (!playing) speak({ text, say: kit.say }); },
    strong: text => strong(text),
    // What to do from now on. The voice button repeats it at once; Tipi says it `after` so many ms, if it is still to be done.
    instruct(text, { after = 0, stillToDo } = {}) {
      kit.instruction(text, { silent: true });
      const say = () => strong(text, { stillToDo, isTask: true });
      if (after) kit.after(after, say);
      else say();
    },
    cheer: text => strong(text, { say: praise }),
    understood() {
      if (!playing?.isTask) return;
      playing.strong = false;
      speakNext();
    },
  };
}
