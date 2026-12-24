// What Tipi says, and when. The game keeps its own queue, because a line handed to the browser
// early could start in the middle of a BRRRR.
export const LINES = {
  start: 'Dunk Waffle the dog in the pond!',
  seeds: 'Roll Waffle in seeds, then find the worm!',
  thirsty: "Now they're thirsty!",
  again: 'One more plant! What goes in first?',
  beaks: 'Open beaks! What do they need?',
  sun: "Brrr, it's cold! Roll Waffle in the sunshine!",
  bees: 'The baby bees need flowers. Lots of flowers!',
  buds: 'Shivery little buds! What now?',
  help: { seeds: 'Seeds first!', water: 'Now some water!', sun: 'Now some sunshine!' },
  bloom: 'Shhh. Tickle the flowers awake!',
  garden: "He's a garden! Pick him up!",
  far: 'Over here, Waffle!',
  law: 'Seeds, water, sunshine!',
  nap: "Shhh. He's asleep!",
  end: 'Look what Waffle shook out!',
  lost: ["Oh! There's my sock!", "So THAT'S where it was!", 'How did that get in there?'],
  arrives: {
    snail: 'Snail is much too hot!', piglet: "Piglet can't see over the fence!", ducklings: 'They have a door, but no house!',
    sheep: 'Sheep lost her wool. So cold!', frog: 'Frog has no trumpet!', mouse: "Mouse can't find a bed!",
  },
  saved: {
    snail: 'You made cool shade!', piglet: 'You found Piglet a friend!', ducklings: 'You grew them a house!',
    sheep: 'You made Sheep fluffy again!', frog: 'You grew a trumpet!', mouse: 'You grew Mouse a bed!',
  },
};

// roaring(): is a BRRRR or a POOF on? stepLine(): what to do now, looked up at the last moment;
// null while there is nothing to do.
export function createVoice(kit, { roaring, stepLine }) {
  let line = null;
  let waiting = [];
  let stepDue = false;

  // The task has changed. A cheer is the one line that is always heard to the end, and the voice button
  // knows the new task from now on, also while the cheer or a guest still has the word.
  function change(first) {
    waiting = first ? [first] : [];
    stepDue = true;
    cutSmallTalk();
    const text = stepLine();
    if (text) kit.instruction(text, { silent: true });
  }
  function cutSmallTalk() { if (line?.kind !== 'cheer') line = null; }

  // Cuts off the line before; the late promise of a cut line then changes nothing.
  function speak(kind, text) {
    const me = (line = { kind });
    const over = () => { if (line === me) line = null; };
    if (kind !== 'cheer') return (kind === 'step' ? kit.instruction(text) : kit.say(text)).then(over);
    waiting = [];
    stepDue = false;
    kit.after(700 + 62 * text.length, over); // kit.cheer doesn't tell when its voice ends
    return kit.cheer(text);
  }

  return {
    speak,
    get quiet() { return !roaring() && !line && !waiting.length && !stepDue; },
    // A new round: the guest's line first, then what to do.
    round(arrival) { change(arrival); },
    // A new step, or help: said in the next quiet frame.
    step() { change(); },
    queue(text) { waiting.push(text); },
    // The child is already playing: drop the small talk, say what matters.
    hurry() {
      if (!stepDue) return;
      waiting = [];
      cutSmallTalk();
    },
    hush() { waiting = []; stepDue = false; line = null; },
    update() {
      if (roaring() || line) return;
      if (waiting.length) speak('say', waiting.shift());
      else if (stepDue) {
        const text = stepLine();
        if (!text) return; // the garden is still busy
        stepDue = false;
        speak('step', text);
      }
    },
  };
}
