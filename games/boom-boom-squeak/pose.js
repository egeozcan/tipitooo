// A pose is a flat bag of numbers, each an offset from standing still. Poses add up, so a tapped
// trick, a wobble and a hop can overlap without knowing about each other.

const KEYS = [
  'up', 'fwd', // whole body above the thing it stands on, and forwards
  'lean', // degrees round the feet
  'turn', // degrees round the middle
  'sx', 'sy', // whole body, from the feet
  'tx', 'ty', // trunk only, from the feet
  'headX', 'headY', 'headTilt', // the head, y is up
  'neck', // extra neck length, giraffe only
  'open', // shoulders: 0 both arms forward, 1 one to each side
  'armF', 'armB', 'hands', // degrees up from pointing right; how far the hands hang
  'legF', 'legB', 'longF', 'longB', 'toesF', // degrees forwards, extra length, toes spreading
  'legsUp', // legs tucked into the body
  'belly', 'cap', 'puff', 'foam',
];

export const pose = (values = {}) => {
  const p = {};
  for (const k of KEYS) p[k] = values[k] || 0;
  return p;
};

export function add(into, p, k = 1) {
  for (const key of KEYS) into[key] += p[key] * k;
  return into;
}

const n = v => v.toFixed(2);
const mix = (a, b, k) => a + (b - a) * k;

// What a pose looks like on a body: [part, attribute, value] for every moving part.
export function rigWrites(spec, p) {
  const shoulder = side => {
    const [ax, ay] = spec.shoulder.rest[side], [bx, by] = spec.shoulder.open[side];
    return `translate(${n(mix(ax, bx, p.open))} ${n(mix(ay, by, p.open))})`;
  };
  // A long neck stands on the trunk, so it sinks with it.
  const neckDown = spec.neck ? spec.neck.base * p.ty : 0;
  const writes = [
    ['rig', 'transform', `translate(${n(p.fwd)} ${n(-p.up)}) rotate(${n(p.turn)} 0 ${n(-spec.mid * (1 + p.sy))}) rotate(${n(p.lean)}) scale(${n(1 + p.sx)} ${n(1 + p.sy)})`],
    ['trunk', 'transform', `scale(${n(1 + p.tx)} ${n(1 + p.ty)})`],
    ['belly', 'transform', `translate(${n(p.belly * 14)} ${n(Math.abs(p.belly) * -3)}) translate(20 -110) scale(${n(1 + p.belly * 0.14)} ${n(1 - p.belly * 0.1)}) translate(-20 110)`],
    ['head', 'transform', `translate(${n(p.headX)} ${n(-p.headY - p.neck + neckDown)}) rotate(${n(p.headTilt)} ${spec.headPivot.join(' ')})`],
    ['armF', 'transform', `${shoulder('F')} rotate(${n(-p.armF)})`],
    ['armB', 'transform', `${shoulder('B')} rotate(${n(-p.armB)})`],
    ['handF', 'transform', `rotate(${n(62 * (1 - p.hands))} ${spec.armLen - 6} 0)`],
    ['handB', 'transform', `rotate(${n(62 * (1 - p.hands))} ${spec.armLen - 6} 0)`],
  ];
  for (const side of ['F', 'B']) {
    const [x, y] = spec.hip[side];
    const angle = p[`leg${side}`];
    const long = 1 + p[`long${side}`];
    writes.push([`leg${side}`, 'transform', `translate(${x} ${n(y - p.legsUp)}) rotate(${n(-angle)})`]);
    writes.push([`tube${side}`, 'transform', `scale(1 ${n(long)})`]);
    const spread = side === 'F' ? p.toesF : 0;
    writes.push([`foot${side}`, 'transform', `translate(0 ${n(spec.legLen * long)}) rotate(${n(angle * 0.7)}) scale(${n(1 + spread)} ${n(1 + spread * 0.7)})`]);
  }
  if (spec.capPivot) writes.push(['cap', 'transform', `rotate(${n(p.cap * spec.caps)} ${spec.capPivot.join(' ')})`]);
  if (spec.neck) {
    const { base, len } = spec.neck;
    writes.push(['neck', 'transform', `translate(0 ${n(base + neckDown)}) scale(1 ${n(Math.max(0.04, 1 + p.neck / len))}) translate(0 ${-base})`]);
  }
  const puff = Math.max(0, p.puff);
  writes.push(['puff', 'display', puff > 0.03 ? 'inline' : 'none']);
  writes.push(['puff', 'transform', `translate(0 -20) scale(${n(0.62 + 0.38 * puff)}) translate(0 20)`]);
  const foam = Math.max(0, p.foam);
  for (const part of ['foam', 'foamBack']) {
    writes.push([part, 'display', foam > 0.03 ? 'inline' : 'none']);
    writes.push([part, 'transform', `scale(${n(0.5 + 0.5 * foam)} ${n(foam)})`]);
  }
  return writes;
}
