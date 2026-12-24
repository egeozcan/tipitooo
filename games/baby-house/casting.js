// Who and what is in today's play: three feelings, a gift for each, the odd things beside them, the lodger.
// gifts: either of them helps. silly: a tempting third thing. foreign: a proper present for somebody else.
const FEELINGS = {
  cold: { gifts: ['scarf', 'hat'], silly: 'lolly', foreign: ['plaster', 'cloth'] },
  sore: { gifts: ['plaster', 'cloth'], silly: 'drum', foreign: ['lantern'] },
  sleepy: { gifts: ['pillow', 'blanket'], silly: 'drum', foreign: ['plaster', 'cloth'] },
  scared: { gifts: ['lantern', 'teddy'], silly: 'drum', foreign: ['plaster', 'cloth'] },
};
const NAMES = Object.keys(FEELINGS);
const GADGETS = ['awning', 'laundry', 'trumpets', 'pigeon'];

export function castPlay(kit) {
  const plays = kit.load('plays', 0);
  const lastGifts = kit.load('gifts', {});
  const lastSkipped = kit.load('skipped', null);
  const lastLodger = kit.load('lodger', null);

  // The feeling that was left out last time is always in.
  const rest = kit.shuffle(NAMES.filter(n => n !== lastSkipped));
  const order = lastSkipped ? kit.shuffle([lastSkipped, ...rest.slice(0, 2)]) : rest.slice(0, 3);
  const skipped = NAMES.find(n => !order.includes(n));

  // Never the same gift for the same feeling twice running, so nobody can learn "shivering = scarf" by heart.
  const gifts = {};
  for (const name of NAMES) {
    const [a, b] = FEELINGS[name].gifts;
    const last = lastGifts[name];
    gifts[name] = last ? (last === a ? b : a) : kit.pick([a, b]);
  }
  // The stranger among the gifts for "sore" is the lantern. If that hangs by the door already, sore can't be last.
  if (order[2] === 'sore' && gifts.scared === 'lantern' && order.includes('scared')) [order[1], order[2]] = [order[2], order[1]];

  // A proper present, but for somebody with another trouble.
  const foreignGift = round => {
    const name = order[round];
    const before = order.slice(0, round);
    const taken = before.map(n => gifts[n]);
    const choice = FEELINGS[name].foreign.filter(k => !taken.includes(k));
    if (name === 'scared' && before.includes('cold')) choice.push(FEELINGS.cold.gifts.find(k => k !== gifts.cold));
    return kit.pick(choice);
  };
  const third = [null, plays >= 2 && kit.chance(0.5) ? foreignGift(1) : FEELINGS[order[1]].silly, foreignGift(2)];

  const lodger = plays === 0 ? 'slug' : plays === 1 ? 'dog' : lastLodger === 'dog' ? 'slug' : kit.pick(['slug', 'dog']);
  const colours = [0, 1, 2, 3].filter(c => c !== kit.load('colour', -1));
  const colour = kit.pick(colours);

  kit.save('plays', plays + 1);
  kit.save('gifts', { ...lastGifts, ...Object.fromEntries(order.map(n => [n, gifts[n]])) });
  kit.save('skipped', skipped);
  kit.save('lodger', lodger);
  kit.save('colour', colour);

  const withPlainAndFake = (big, at) => {
    const row = kit.shuffle(['plain', 'fake']);
    row.splice(at, 0, big);
    return row;
  };
  return {
    colour, lodger,
    gags: [['plain', 'plain', 'fake'], withPlainAndFake('boomerang', 0), withPlainAndFake('boomerang', 1), withPlainAndFake('avalanche', 0)],
    gadgets: kit.shuffle(GADGETS),
    rounds: order.map((name, i) => ({ name, gift: gifts[name], cart: kit.shuffle([gifts[name], 'duck', third[i]].filter(Boolean)) })),
  };
}
