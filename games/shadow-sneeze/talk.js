// Everything Tipi says, and one rule: she never talks over herself. Play never waits for her.

const LIKE = { heron: 'wobbles', duck: 'waddles', squirrel: 'zips', boar: 'stomps', snail: 'creeps', beaver: 'slaps', frog: 'hops', bear: 'sneezes' };
const nameOf = kind => (kind === 'bear' ? 'Magnus' : `The ${kind}`);

export const LINES = {
  sorry: 'Sorry! Sorry!',
  smallSorry: 'Sorry.',
  start: 'Stick the shadow back on!',
  boop: 'Boop his nose!',
  mixup: 'Uh-oh! Whose shadow is whose?',
  same: 'Brrr! They all look the same. Look closely!',
  giant: 'Magnus needs his great big shadow!',
  whose: 'One shadow left! But whose is it?',
  yours: "It's YOUR shadow!",
  tickle: 'Go and tickle everybody!',
  hold: 'Hold on tight! Press and hold!',
  pat: 'Give Magnus a pat!',
  stayed: 'Every shadow stayed on!',
  bye: puppet => `Can your hand make a ${puppet} too?`,
  like: (wearer, owner) => `${nameOf(wearer)} ${LIKE[owner]} like a ${owner}!`,
  home: [name => `Down comes the ${name}!`, name => `Snap! That's the ${name}'s shadow!`],
  uncurled: name => `Pop! It was the ${name}!`,
  look: {
    snail: 'Look for the long, long eyes!', frog: 'Look for the big round eyes!', beaver: 'Look for the flat tail!',
    duck: 'Look for the wide beak!', squirrel: 'Look for the fluffy tail!', boar: 'Look for the spiky back!',
  },
  cheers: ['It fits!', 'You sorted out the muddle!', 'You spotted the difference!', 'BOOM! Magnus is back!'],
  evenGiant: 'Even the giant one!',
};

const lengthOf = text => 420 + text.length * 62; // how long the kit thinks a line takes

export function createTalk(kit) {
  let now = 0, until = 0;
  const waiting = [];

  function speak(text, how = kit.say) {
    until = now + lengthOf(text);
    how(text);
  }
  const instruction = text => kit.instruction(text);

  kit.frame((dt, t) => {
    now = t;
    while (waiting.length && now >= until) {
      const { text, still, how } = waiting.shift();
      if (still()) speak(text, how);
    }
  });

  return {
    // Cuts another line short.
    now: text => speak(text),
    cheer: text => speak(text, kit.cheer),
    order: text => { waiting.length = 0; speak(text, instruction); },
    // As soon as the lines before it are over, unless the child has already done it by then.
    instruct: (text, still = () => true) => { waiting.push({ text, still, how: instruction }); },
    next: (text, still = () => true) => { waiting.push({ text, still, how: kit.say }); },
    // Small talk: only into silence.
    chat: text => { if (now >= until && !waiting.length) speak(text); },
  };
}
