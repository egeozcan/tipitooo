// Who plays today. Round 3 follows the child's eyes: 0 easy, 1, 2 very close sizes.
export function castFor(kit) {
  const plays = kit.load('plays', 0);
  kit.save('plays', plays + 1);
  const best = kit.load('eyes', 0);
  // Once the eyes are at their best, every other play is an easier one, so the cast keeps changing.
  const eyes = best === 2 && plays % 2 ? kit.int(0, 1) : best;
  const first = plays === 0 ? 'shrimp' : kit.pick(['shrimp', 'crab']);
  const otherSmall = first === 'shrimp' ? 'crab' : 'shrimp';
  const rows = [
    { first, second: plays === 0 ? 'turtle' : kit.pick(['turtle', 'penguin']), third: [otherSmall, 'octopus'] },
    { first, second: kit.pick(['turtle', 'octopus']), third: [otherSmall, 'penguin'] },
    { first: 'shrimp', second: kit.pick(['penguin', 'octopus']), third: ['crab', 'turtle'], close: true },
  ];
  const cast = rows[eyes];
  const order = ['shrimp', 'crab', 'turtle', 'penguin', 'octopus'];
  cast.all = [cast.first, cast.second, ...cast.third].sort((a, b) => order.indexOf(a) - order.indexOf(b));
  // fitted: how many friends of round 3 were right at their first jump
  cast.learn = fitted => {
    if (fitted === 2) kit.save('eyes', Math.min(2, best + 1));
    if (fitted === 0) kit.save('eyes', Math.max(0, best - 1));
  };
  return cast;
}
