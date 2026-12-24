// Deals out everything that differs from one play to the next.
import { FABRICS, PICTURES } from './art-shapes.js';
import { FLOWERS, STUCK } from './art-things.js';

const PICTURE_SETS = { a: ['house', 'lollipop'], b: ['mushroom', 'fish'], c: ['icecream', 'flag'] };
const THREE_PLACES = [[-172, 35], [0, 145], [172, 35]];
const HOOK_COUNT = 4;

export function planStory(kit) {
  const fabrics = kit.shuffle(Object.keys(FABRICS));
  const dress = parts => parts.map(part => ({ ...part, fabric: fabrics.shift() }));
  const single = shape => dress([{ shape, x: 0, y: 0 }]);

  const first = [{ x: 0, y: 75, parts: single('circle') }];
  const shapes = kit.shuffle(['circle', 'square', 'triangle']);
  const three = THREE_PLACES.map(([x, y], i) => ({ x, y, parts: single(shapes[i]) }));
  // Eight fabrics for nine pieces: the heart borrows one from round 2.
  const heart = [{ x: 0, y: 85, parts: [{ shape: 'heart', x: 0, y: 0, fabric: three[1].parts[0].fabric }] }];
  const set = other(kit, 'set', Object.keys(PICTURE_SETS));
  const pictures = kit.shuffle(PICTURE_SETS[set]).map((picture, i) => (
    { x: i ? 125 : -125, y: 90, picture, parts: dress(PICTURES[picture]) }
  ));

  const flights = kit.shuffle(['loops', 'pinball', 'corkscrew', 'peekaboo']);
  const blanket = kit.int(0, 2);
  return {
    holes: [first, three, pictures, heart],
    hooks: count => (count === 1 ? [0] : kit.shuffle([...Array(HOOK_COUNT).keys()]).slice(0, count)),
    flights: flights.slice(0, 3).map((route, i) => ({ route, landing: i === blanket ? 'blanket' : 'flop' })),
    gag: kit.pick(['tiptoe', 'whistle']),
    finds: kit.shuffle(Object.keys(STUCK).filter(name => name !== 'sock' && name !== 'toast')).slice(0, 3),
    flower: other(kit, 'flower', Object.keys(FLOWERS)),
  };
}

// Any of them, except the one that came up last time.
function other(kit, key, names) {
  const last = kit.load(key, null);
  const name = kit.pick(names.filter(n => n !== last));
  kit.save(key, name);
  return name;
}
