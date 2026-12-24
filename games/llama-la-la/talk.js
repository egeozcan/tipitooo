// Everything Tipi says, and the manners that keep his words in step with a quick child.
export const LINES = {
  start: 'The egg needs a song! Pull the llamas!',
  shapes: {
    up: 'Up, up it goes!',
    down: 'Down, down it goes!',
    hill: 'Up and over, a hill!',
    valley: 'Down and up, a slide!',
    flat: 'Flat as a pancake!',
    bumpyUp: 'Up, down, up! Bumpy!',
    bumpyDown: 'Down, up, down! Bumpy!',
  },
  bubbles: 'Pull the llamas to the bubbles!',
  ear: 'An ear! Whose is that?',
  hiding: 'One note is hiding. Pull and listen!',
  hidingTwo: 'Two notes are hiding. Pull and listen!',
  foundOne: "There's one! Listen again!",
  found: 'There it is! You heard it!',
  hello: 'Hello!',
  song: 'Your turn! Make a silly song!',
  nearly: 'Nearly! Lift the egg higher!',
  yawning: "Who's yawning? Pull one!",
  baby: 'A baby llama! Pull its neck!',
  endless: "It won't stop!",
  where: 'Where did it go?',
  back: {
    fish: 'Round the world, with a fish!',
    pants: 'Round the world, with underpants!',
    chick: 'Round the world, with a sleepy chick!',
    penguin: 'Round the world, with a penguin!',
    sock: 'Round the world, with one sock!',
  },
  tail: 'Pull it to that fluffy tail!',
  licked: 'It licked its own tail!',
};

// The shape of a tune in words: compare neighbours, forget the level ones.
export function shapeOf(notes) {
  const turns = [];
  for (let i = 1; i < notes.length; i++) {
    const s = Math.sign(notes[i] - notes[i - 1]);
    if (s && s !== turns[turns.length - 1]) turns.push(s);
  }
  if (!turns.length) return 'flat';
  if (turns.length === 1) return turns[0] > 0 ? 'up' : 'down';
  if (turns.length === 2) return turns[0] > 0 ? 'hill' : 'valley';
  return turns[0] > 0 ? 'bumpyUp' : 'bumpyDown';
}

const lasts = text => 420 + text.length * 62;

export function makeTalk(kit) {
  let newest = 0; // an interrupted line settles seconds late, so only the newest one counts
  let speaking = false;
  let waiting = null; // { text, still } at most one instruction waits its turn

  function begin(done) {
    const mine = ++newest;
    speaking = true;
    done.then(() => {
      if (mine !== newest) return;
      speaking = false;
      const next = waiting;
      waiting = null;
      if (next && next.still()) begin(kit.instruction(next.text));
    });
  }
  return {
    get busy() { return speaking; },
    // Names what is on the screen right now, so it interrupts.
    event: (text, { instruction = false } = {}) => begin(instruction ? kit.instruction(text) : kit.say(text)),
    cheer(text) {
      kit.cheer(text);
      begin(kit.wait(lasts(text)));
    },
    // Waits for the line being spoken, and is dropped if its task is done by then.
    instruct(text, still = () => true) {
      if (!still()) return;
      if (speaking) waiting = { text, still };
      else begin(kit.instruction(text));
    },
    // What the voice button says from now on, without saying it now.
    remind: text => { kit.instruction(text, { silent: true }); },
    chat: text => { if (!speaking) begin(kit.say(text)); },
  };
}
