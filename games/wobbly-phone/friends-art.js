// The three friends by name.
import { jelly, rigJelly } from './art-jelly.js';
import { snip, rigSnip } from './art-snip.js';
import { twirl, rigTwirl } from './art-twirl.js';

export const FRIENDS = {
  jelly: { art: jelly, rig: rigJelly, stroke: 'wave', ear: [-80, -34] },
  snip: { art: snip, rig: rigSnip, stroke: 'zigzag', ear: [-72, -52] },
  twirl: { art: twirl, rig: rigTwirl, stroke: 'loop', ear: [46, -96] },
};
export const friendArt = (kit, id, pose, more) => FRIENDS[id].art(kit, pose, more);
export const friendOf = stroke => Object.keys(FRIENDS).find(id => FRIENDS[id].stroke === stroke);
