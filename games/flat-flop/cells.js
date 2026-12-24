// Which parts of the sheet have paint on them, in squares of 20 units.
import { segmentDistance } from './geometry.js';

const N = 60, SIZE = 20, HALF = (N * SIZE) / 2;
const BEYOND = 390; // whatever lies outside the sheet counts as painted

export class Cells {
  constructor() { this.painted = new Uint8Array(N * N); }

  static centre(i) { return { x: (i % N) * SIZE - HALF + SIZE / 2, y: Math.floor(i / N) * SIZE - HALF + SIZE / 2 }; }

  static index(x, y) {
    const c = Math.floor((x + HALF) / SIZE), r = Math.floor((y + HALF) / SIZE);
    return c < 0 || r < 0 || c >= N || r >= N ? -1 : r * N + c;
  }

  static *around(a, b, reach) {
    const lo = v => Math.max(0, Math.floor((v - reach + HALF) / SIZE)), hi = v => Math.min(N - 1, Math.floor((v + reach + HALF) / SIZE));
    for (let r = lo(Math.min(a.y, b.y)); r <= hi(Math.max(a.y, b.y)); r++) {
      for (let c = lo(Math.min(a.x, b.x)); c <= hi(Math.max(a.x, b.x)); c++) {
        const i = r * N + c;
        if (segmentDistance(Cells.centre(i), a, b) <= reach) yield i;
      }
    }
  }

  // Every cell inside a rectangle whose middle passes the test.
  static where({ x, y, w, h }, test) {
    const found = [], line = v => Math.max(0, Math.min(N, Math.round((v + HALF) / SIZE)));
    for (let r = line(y); r < line(y + h); r++) for (let c = line(x); c < line(x + w); c++) if (test(Cells.centre(r * N + c))) found.push(r * N + c);
    return found;
  }

  // Paints along a-b and says how many cells are new.
  paint(a, b, reach) {
    let fresh = 0;
    for (const i of Cells.around(a, b, reach)) {
      if (!this.painted[i]) fresh++;
      this.painted[i] = 1;
    }
    return fresh;
  }

  has(x, y) {
    if (Math.abs(x) > BEYOND || Math.abs(y) > BEYOND) return true;
    return !!this.painted[Cells.index(x, y)];
  }

  set(list, value) { for (const i of list) this.painted[i] = value; }
  share(list) { return list.length ? list.reduce((n, i) => n + this.painted[i], 0) / list.length : 1; }
  bare(list) { return list.filter(i => !this.painted[i]); }

  // The largest connected group of bare cells in a list.
  largestBare(list) {
    const left = new Set(this.bare(list));
    let best = [];
    while (left.size) {
      const group = [], todo = [left.values().next().value];
      left.delete(todo[0]);
      while (todo.length) {
        const i = todo.pop();
        group.push(i);
        for (const j of [i - 1, i + 1, i - N, i + N]) if (left.delete(j)) todo.push(j);
      }
      if (group.length > best.length) best = group;
    }
    return best;
  }
}

export const middleOf = group => {
  const sum = group.reduce((m, i) => { const c = Cells.centre(i); return { x: m.x + c.x, y: m.y + c.y }; }, { x: 0, y: 0 });
  const middle = { x: sum.x / group.length, y: sum.y / group.length };
  // A ring has its middle outside itself, so take the cell nearest to it.
  return group.map(Cells.centre).reduce((a, b) => (Math.hypot(a.x - middle.x, a.y - middle.y) < Math.hypot(b.x - middle.x, b.y - middle.y) ? a : b));
};
