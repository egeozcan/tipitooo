// Who sleeps where. The first three plays are set; from the fourth on every part is drawn by itself.
const PLAYS = [
  { one: 'lamb', two: { takers: ['calf'], start: [2, 0, 0], others: ['foal', 'piglet'] }, three: { special: 'goose', others: ['puppy', 'bunny'], start: [0, 2, 1] }, hidden: 'mouse', joke: 'hiccup', four: { special: 'goat', others: ['duckling', 'kitten'], start: 8 }, sleep: 'glass' },
  { one: 'kitten', two: { takers: ['foal', 'calf'], start: [2, 1, 0], others: ['goose'] }, three: { special: 'goat', others: ['puppy', 'bunny'], start: [0, 2, 0] }, hidden: 'duckling', joke: 'snore', four: { special: 'piglet', others: ['mouse', 'lamb'], start: 7 }, sleep: 'tongue' },
  { one: 'bunny', two: { takers: ['puppy', 'calf'], start: [2, 2, 0, 0], others: ['goat', 'owl'] }, three: { special: 'goose', others: ['foal', 'lamb'], start: [0, 1, 1] }, hidden: 'kitten', joke: 'toe', four: { special: 'piglet', others: ['duckling', 'mouse'], start: 6 }, sleep: 'yawn' },
];
const PLAIN = ['lamb', 'kitten', 'bunny', 'calf', 'foal', 'puppy', 'duckling', 'mouse', 'owl'];

export function castFor(kit, plays, last = {}) {
  if (plays < PLAYS.length) return PLAYS[plays];
  const other = (list, before) => kit.pick(list.filter(v => v !== before) .length ? list.filter(v => v !== before) : list);
  const one = other(['lamb', 'kitten', 'bunny'], last.one);
  const hidden = other(['mouse', 'duckling', 'kitten'].filter(a => a !== one), last.hidden);
  const orders = [['goose', 'goat', 'piglet'], ['goose', 'piglet', 'goat'], ['goat', 'goose', 'piglet'], ['piglet', 'goose', 'goat']];
  const special = kit.pick(orders.filter(o => o[0] !== last.special2));
  const kind = other(['alone', 'nips', 'both'], last.kind);
  const taker = other(['calf', 'foal', 'puppy'], last.taker);
  let rest = kit.shuffle(PLAIN.filter(a => a !== one && a !== hidden && a !== taker));
  const take = () => rest.shift();
  let second = null;
  if (kind !== 'alone') {
    second = rest.find(a => ['calf', 'foal', 'puppy'].includes(a));
    rest = rest.filter(a => a !== second);
  }
  const two = kind === 'alone' ? { takers: [taker], start: [2, 0, 0], others: [take(), special[0]] }
    : kind === 'nips' ? { takers: [taker, second], start: [2, 1, 0], others: [special[0]] }
      : { takers: [taker, second], start: [2, 2, 0, 0], others: [special[0], take()] };
  const three = { special: special[1], others: [take(), take()], start: other([[0, 2, 1], [0, 2, 0], [0, 1, 1]].map(String), last.start3).split(',').map(Number) };
  const four = { special: special[2], others: [take(), take()], start: other([8, 7, 6], last.start4) };
  const joke = other(['hiccup', 'snore', 'toe'], last.joke), sleep = other(['glass', 'tongue', 'yawn'], last.sleep);
  return {
    one, two, three, hidden, four, joke, sleep,
    memory: { one, hidden, special2: special[0], kind, taker, start3: String(three.start), start4: four.start, joke, sleep },
  };
}
