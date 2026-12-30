// One line at a time. What answers the child speaks at once; everything else waits until it is quiet,
// and is dropped when something newer has been said or it isn't true any more.
export function createTalk(kit) {
  let ticket = 0;
  const waiting = [];
  kit.frame(() => {
    if (!waiting.length || kit.talking) return;
    const next = waiting.shift();
    if (next.ticket === ticket && next.stillTrue()) next.speak();
  });
  const later = (speak, stillTrue = () => true) => waiting.push({ ticket, speak, stillTrue });
  return {
    now(text) { ticket++; kit.say(text); },
    // spoken: called when the line is really said, not when it has to give way.
    later: (text, stillTrue, spoken) => later(() => { kit.say(text); spoken?.(); }, stillTrue),
    // The voice button knows the new task at once, even while the praise before it is still being said.
    task(text, { stillTrue } = {}) {
      ticket++;
      if (!kit.talking) { kit.instruction(text); return; }
      kit.instruction(text, { silent: true });
      later(() => kit.say(text), stillTrue);
    },
    praise(text) { ticket++; return kit.cheer(text); },
  };
}
