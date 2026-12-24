// The one rule of the game: a layer belongs to the sticker beside it.
// Bands fill from the bottom, one for each door still to come, and the lowest is drunk first.
export const WORKS = {
  cat: ['carrot', 'cream', 'jelly'],
  mouse: ['blueberry'],
  frog: ['jelly'],
  badger: ['cream'],
};

export class Recipe {
  constructor() { this.start([], 0); }

  // doors: who lives where, from left to right. stickers: how many are on their way to the glass.
  start(doors, stickers) {
    Object.assign(this, { doors, at: 0, bands: [], coming: stickers });
  }

  door(i) { return this.doors[this.at + i]; }
  fits(snack, i) { return WORKS[this.door(i)].includes(snack); }

  // A sticker has clicked on: its band is open.
  open() {
    this.coming--;
    this.bands.push(null);
  }

  // The band this snack would go to, or -1. A right answer throws the pigeon's layer out.
  landing(snack) {
    const mixed = this.bands.findIndex((b, i) => b?.byPigeon && !b.drunk && this.fits(snack, i));
    return mixed >= 0 ? mixed : this.waiting;
  }

  get waiting() { return this.bands.indexOf(null); }
  get needed() { return this.waiting < 0 ? [] : WORKS[this.door(this.waiting)]; }
  get full() { return this.coming === 0 && this.bands.length > 0 && this.bands.every(b => b?.landed && !b.drunk); }

  // The straw is in the bottom layer, and from this very moment nothing throws it out any more.
  // One that fits keeps its band until the parcel is delivered; one that does not makes room at once.
  drink() {
    const [band] = this.bands;
    band.drunk = true;
    if (!this.fits(band.snack, 0)) this.bands[0] = null;
    return band;
  }

  serve() {
    this.at++;
    this.bands.shift();
  }
}

// The glass of the finale: five bands, no stickers, and everything is right.
export class AnythingGoes {
  constructor(count) { this.bands = Array(count).fill(null); }
  landing() { return this.waiting; }
  get waiting() { return this.bands.indexOf(null); }
  get needed() { return [['carrot', 'jelly', 'cream', 'blueberry', 'carrot'][this.waiting]].filter(Boolean); }
  get full() { return this.bands.every(b => b?.landed); }
}
