// The game thinks in one puddle, 1200 x 800. This turns it onto the screen and back: in portrait the
// burrow is at the bottom and the door at the top, so a child's hand never hides where Wilf is going.
// Distances stay the same, so a line drawn before the screen was turned is the same line after.

export function createSpace(kit) {
  const { stage } = kit;
  return {
    finale: false,     // the slide is mirrored in portrait, so the tree keeps to the right

    get portrait() { return stage.portrait; },
    get matrix() {
      if (!stage.portrait) return 'matrix(1 0 0 1 0 0)';
      return this.finale ? 'matrix(0 -1 -1 0 800 1200)' : 'matrix(0 -1 1 0 0 1200)';
    },
    toStage({ x, y }) {
      if (!stage.portrait) return { x, y };
      return { x: this.finale ? 800 - y : y, y: 1200 - x };
    },
    toPuddle({ x, y }) {
      if (!stage.portrait) return { x, y };
      return { x: 1200 - y, y: this.finale ? 800 - x : x };
    },
    // Which way a direction in the puddle points on the screen.
    turn({ x, y }) {
      if (!stage.portrait) return { x, y };
      return { x: this.finale ? -y : y, y: -x };
    },
  };
}
