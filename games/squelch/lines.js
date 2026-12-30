// Everything Tipi can say in this game, as fixed strings.
export const LINES = {
  stuck: { stork: 'Stork is stuck! Pull slowly!', hare: 'Hare is stuck! Pull slowly!' },
  flowers: 'Mud likes that! Flowers!',
  againPull: 'Again! Pull slowly!',
  again: 'Again!',
  frog: 'Look who came up too!',
  footOne: 'Mud wants a boot too!',
  notABoot: {
    cup: 'A cup is not a boot!',
    bucket: 'A bucket is not a boot!',
    umbrella: 'An umbrella is not a boot!',
    bell: 'A bell is not a boot!',
  },
  huge: 'Huge boots! Pull slowly!',
  hat: 'Pull the hat! Who is it?',
  everybody: 'Everybody is stuck! Pull slowly!',
  hugging: 'Mud is hugging! Stop a moment!',
  bareFeet: 'Bare feet! Pull slowly, the boots come too!',
  gift: 'Boots for Mud! Bring them!',
  fits: 'Those are boots! They fit!',
  lily: 'Something is coming! Pull the lily!',
  up: 'The puddle got UP!',
  stamp: 'Now stamp! As fast as you like!',
  night: 'Good night, Mud!',
};

export const PRAISE = [
  'Squelch! The boot is out!',
  'Two huge boots, both out!',
  'So many boots, all out!',
  'Whoosh, and everybody is out!',
];

export function allLines() {
  const flat = v => (typeof v === 'string' ? [v] : Object.values(v).flatMap(flat));
  return [...new Set([...flat(LINES), ...PRAISE])];
}
