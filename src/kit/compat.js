// Small gaps in browsers that otherwise run everything here: old family tablets with Chrome 85-96 and iPadOS 15.0-15.3.
const define = (proto, name, value) => {
  if (!proto[name]) Object.defineProperty(proto, name, { value, configurable: true, writable: true });
};

function at(i) {
  const n = Math.trunc(i) || 0;
  return this[n < 0 ? this.length + n : n];
}
function findLastIndex(test, self) {
  for (let i = this.length - 1; i >= 0; i--) if (test.call(self, this[i], i, this)) return i;
  return -1;
}
define(Array.prototype, 'at', at);
define(String.prototype, 'at', at);
define(Array.prototype, 'findLastIndex', findLastIndex);
define(Array.prototype, 'findLast', function findLast(test, self) { return this[findLastIndex.call(this, test, self)]; });
define(Object, 'hasOwn', (o, k) => Object.prototype.hasOwnProperty.call(o, k));
define(globalThis, 'reportError', err => { setTimeout(() => { throw err; }); });
