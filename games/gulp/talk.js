// Tipi's side of the game. She never talks over a joke: lines that come at such a moment are dropped.
export function createTalk(kit) {
  let running = 0;
  let hushed = 0;
  const speak = how => {
    if (hushed) return Promise.resolve();
    const mine = ++running;
    const done = how();
    talk.busy = true;
    done.then(() => { if (mine === running) talk.busy = false; });
    return done;
  };
  const talk = {
    busy: false,
    say: (text, options) => speak(() => kit.say(text, options)),
    task: text => speak(() => kit.instruction(text)),
    // Keeps quiet while fn runs.
    async hush(fn) {
      hushed++;
      try {
        return await fn();
      } finally {
        hushed--;
      }
    },
  };
  return talk;
}
