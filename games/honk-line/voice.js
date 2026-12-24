// What Tipi says, and when. She finishes her sentences: a new task waits until the last line is over.

export const LINES = {
  start: 'This is Gerda! Take her flying!',
  gone: 'Gerda lost her geese! Catch something flappy!',
  far: 'It blows away! We need a longer line.',
  joining: {
    umbrella: 'An umbrella! Gerda thinks it\'s a goose.',
    towel: 'A towel! Goose enough for Gerda.',
    book: 'A book! It flaps, so it\'s a goose.',
  },
  short: {
    umbrella: 'An umbrella!', towel: 'A towel!', book: 'A book!', sock: 'A sock!',
    pants: 'Spotty pants!', kite: 'A kite!', fish: 'A fish!',
  },
  cheeky: { sock: 'That sock is cheeky. Chase it!', pants: 'Those pants are cheeky. Chase them!' },
  tired: { sock: 'It\'s all puffed out. Now!', pants: 'They\'re all puffed out. Now!' },
  swish: 'Something\'s stuck in there! Swish the line!',
  whirl: 'Maureen needs wind! Fly round and round her!',
  surround: 'Fly round the geese!',
  cheers: [
    'You caught three! But who said moo?',
    'Goose number four! Who keeps mooing?',
    'Goose number five! Did she say moonk?',
    'She flaps backwards! Here are the geese!',
  ],
  punchline: 'A real honk! But who said moo?',
  punchlineLater: 'A real honk! But who said that?',
  lap: 'Fly loops! Make everybody honk!',
};

const lengthOf = text => 420 + 62 * text.length + 250;

export function createVoice(kit, now) {
  let talkUntil = 0;
  let breathAt = 0; // the end of her first sentence, where somebody may cut in
  const speaking = (text, at = now()) => {
    talkUntil = at + lengthOf(text);
    breathAt = at + 420 + 62 * (text.search(/[.!?]/) + 1);
  };
  const silence = async () => { while (now() < talkUntil) await kit.wait(talkUntil - now()); };

  return {
    get talking() { return now() < talkUntil; },
    get midSentence() { return now() < breathAt; },
    say(text) {
      speaking(text);
      return kit.say(text);
    },
    // Whoever has just joined gets its name at once, or as soon as the sentence before it is out.
    async name(text) {
      const at = Math.max(now(), breathAt);
      speaking(text, at);
      if (at > now()) await kit.wait(at - now());
      await kit.say(text);
    },
    cheer(text) {
      speaking(text);
      return kit.cheer(text);
    },
    // The goal is live at once; only the words wait, and they are dropped when the child was faster.
    async task(text, isDone = () => false) {
      await silence();
      if (isDone()) return;
      speaking(text);
      await kit.instruction(text);
    },
  };
}
