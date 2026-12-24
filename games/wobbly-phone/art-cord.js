// The curly phone cord: a dark edge, a row of coils on top, and a shine along them.
const LOOK = [
  { part: 'edge', width: 30, tone: 'shade' },
  { part: 'coils', width: 27, tone: 'base', dash: [9.5, 4.5] },
  { part: 'shine', width: 8, tone: 'light', dash: [8, 6], move: [-3, -6] },
];

// `at` is how far along the whole cord this piece begins, so the coils run on without a jump.
// `edge` is the way of the dark edge, if it differs from that of the coils.
export function cordMarkup(d, tone, size = 1, at = 0, edge = d) {
  return LOOK.map(({ part, width, tone: t, dash, move }) => {
    const cap = dash ? 'butt' : 'round';
    const dashes = dash ? ` stroke-dasharray="${dash.map(n => n * size).join(' ')}" stroke-dashoffset="${-(at % (14 * size)) || 0}"` : '';
    const shift = move ? ` transform="translate(${move[0] * size} ${move[1] * size})"` : '';
    return `<path class="${part}" d="${part === 'edge' ? edge : d}" fill="none" stroke="${tone[t]}" stroke-width="${width * size}" stroke-linecap="${cap}" stroke-linejoin="round"${dashes}${shift}/>`;
  }).join('');
}
