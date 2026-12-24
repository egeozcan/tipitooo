// All of Tipi's lines go through here, so nothing she says is cut off by the next thing she says.
const estimate = text => 420 + text.length * 62 + 300;

export function createTalk(g) {
  const { kit } = g;
  const talk = { quietAt: 0 };
  let latestTask = 0;

  // A remark. `within` leaves it out when it would come too late to make sense.
  talk.comment = (line, { within = Infinity } = {}) => {
    if (!line || talk.quietAt - g.now > within) return;
    talk.quietAt = Math.max(g.now, talk.quietAt) + estimate(line);
    kit.say(line, { queue: true });
  };
  // Cuts in, because the child has just answered the question that is being asked.
  talk.interrupt = line => {
    talk.quietAt = g.now + estimate(line);
    kit.say(line);
  };
  // The next thing to do. Waits its turn, and is dropped if it is no longer true by then.
  // Resolves when it has been said to its end.
  talk.task = async (line, stillTrue = () => true) => {
    const mine = ++latestTask;
    await g.until(() => g.now >= talk.quietAt || mine !== latestTask);
    if (mine !== latestTask || !stillTrue()) return;
    talk.quietAt = g.now + estimate(line);
    kit.instruction(line);
    await g.until(() => g.now >= talk.quietAt || mine !== latestTask);
  };
  // The task is over: the voice button has nothing to repeat, and the hint hand nothing to show.
  talk.taskDone = () => {
    latestTask++;
    kit.instruction('');
    g.hideHand();
  };
  talk.cheer = line => {
    talk.quietAt = g.now + estimate(line);
    return kit.cheer(line);
  };
  talk.quiet = () => g.now >= talk.quietAt;
  return talk;
}
