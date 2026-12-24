// One voice line at a time. What answers the child speaks at once; everything else waits its turn.

const lasts = text => 420 + 62 * text.length; // the kit's own estimate

export function createTalk(kit) {
  let now = 0, until = 0, ticket = 0;
  kit.frame((dt, t) => { now = t; });

  const speak = (text, voice) => {
    ticket++;
    until = now + lasts(text);
    return voice(text);
  };
  // Waits for silence; a line that was overtaken by a newer one is dropped.
  const inTurn = (text, voice, { gap = 0, stillTrue = () => true } = {}) => {
    const mine = ++ticket;
    kit.after(Math.max(0, until + gap - now), () => {
      if (mine === ticket && stillTrue()) speak(text, voice);
    });
  };

  const say = text => kit.say(text), instruct = text => kit.instruction(text);

  return {
    now: text => speak(text, say),
    later: (text, opts) => inTurn(text, say, opts),
    task: text => speak(text, instruct),
    taskLater: (text, opts) => inTurn(text, instruct, opts),
    // kit.cheer speaks by itself; this only keeps the next line out of its way.
    praise(text) {
      ticket++;
      until = now + lasts(text);
      return kit.cheer(text);
    },
    get quietIn() { return Math.max(0, until - now); },
  };
}
