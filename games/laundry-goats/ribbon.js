// A strip of patterned cloth along any line: necks, noodles and the scarf.
// Its motifs ride on the cloth, so when it stretches they move apart.
import { smoothPath, walker } from './shapes.js';

const GAPS = { stripy: 62, spotty: 64, starry: 82, checky: 50 };
const HEM = 7;

export const ribbonSvg = name => `<g class="${name}" pointer-events="none">
  <path class="hem" fill="none" stroke-linejoin="round"/><path class="ground" fill="none" stroke-linejoin="round"/>
  <g class="motifs"></g><path class="gloss" fill="none" stroke="#fff" stroke-linejoin="round" opacity=".4"/></g>`;

const at = (el, name) => el.querySelector(`.${name}`);

export class Ribbon {
  // host: the element ribbonSvg made. count: how many motifs fit on it at its longest.
  constructor(cloth, host, { count = 10, hem = HEM } = {}) {
    Object.assign(this, { cloth, host, count, border: hem, pattern: null, marks: [] });
    this.layers = ['hem', 'ground', 'gloss'].map(name => at(host, name));
  }

  wear(pattern, dye) {
    const { cloth } = this;
    this.pattern = pattern;
    const [hem, ground] = this.layers;
    hem.setAttribute('stroke', pattern ? cloth.deep(dye) : '#DDE6F5');
    ground.setAttribute('stroke', pattern ? cloth.ground(dye) : '#FFFFFF');
    const box = at(this.host, 'motifs');
    box.innerHTML = pattern ? Array.from({ length: this.count }, (_, i) => `<g display="none">${this.motif(pattern, dye, i)}</g>`).join('') : '';
    this.marks = [...box.children];
    return this;
  }

  // Drawn for a ribbon 100 wide.
  motif(pattern, dye, i) {
    const fill = this.cloth.deep(dye);
    if (pattern === 'stripy') return `<rect x="-17" y="-50" width="34" height="100" rx="3" fill="${fill}"/>`;
    if (pattern === 'spotty') return this.cloth.spot(0, 0, dye);
    if (pattern === 'starry') return this.cloth.star(0, 0, dye);
    return `<path d="${i % 2 ? 'M-25-50H25V-25H-25ZM-25 0H25V25H-25Z' : 'M-25-25H25V0H-25ZM-25 25H25V50H-25Z'}" fill="${fill}"/>`;
  }

  // points run from the end that the motifs hold on to. pulled: how much of the ribbon has already been eaten.
  draw(points, { width, stretch = 1, pulled = 0 }) {
    const d = smoothPath(points);
    const [hem, ground, gloss] = this.layers;
    const inner = Math.max(2, width - this.border * 2);
    for (const [el, w] of [[hem, width], [ground, inner], [gloss, width * 0.1]]) {
      el.setAttribute('d', d);
      el.setAttribute('stroke-width', w.toFixed(1));
    }
    gloss.setAttribute('transform', `translate(${(-width * 0.2).toFixed(1)} ${(-width * 0.1).toFixed(1)})`);
    if (!this.pattern) return;
    const line = walker(points);
    const k = inner / 100;
    const gap = GAPS[this.pattern] * k * stretch;
    this.marks.forEach((el, i) => {
      const s = (i + 0.6) * gap - pulled;
      const seen = s >= 0 && s <= line.length - gap * 0.2;
      el.setAttribute('display', seen ? 'inline' : 'none');
      if (!seen) return;
      const p = line.at(s);
      const turn = this.pattern === 'starry' ? p.turn - 90 : p.turn;
      el.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${turn.toFixed(1)}) scale(${(k * Math.min(stretch, 1.5)).toFixed(3)} ${k.toFixed(3)})`);
    });
  }

  show(on) { this.host.setAttribute('display', on ? 'inline' : 'none'); }
}
