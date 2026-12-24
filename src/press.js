// Buttons for small hands. Browsers send "click" only when a single finger touches the screen, so a thumb
// or palm resting on the glass would switch every button off. This sends the missing click.
const SLIP = 24; // px a finger may slide and still mean the button
const REST = 1200; // ms after which a finger on a button is resting there, not pressing it

const fingers = new Map();
let sent = { button: null, at: -1e9 };
const buttonAt = el => el?.closest?.('button, .deco');

addEventListener('pointerdown', e => {
  // Once two fingers have been down together, neither gets a click from the browser, whichever lifts first.
  const crowded = fingers.size > 0;
  if (crowded) fingers.forEach(f => { f.crowded = true; });
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, at: e.timeStamp, button: buttonAt(e.target), crowded });
}, { capture: true, passive: true });

addEventListener('pointerup', e => {
  const start = fingers.get(e.pointerId);
  fingers.delete(e.pointerId);
  if (!start?.button || !start.crowded || e.timeStamp - start.at > REST) return;
  if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > SLIP) return;
  if (buttonAt(document.elementFromPoint(e.clientX, e.clientY)) !== start.button) return;
  sent = { button: start.button, at: e.timeStamp };
  start.button.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: e.clientX, clientY: e.clientY }));
}, { capture: true });

addEventListener('pointercancel', e => fingers.delete(e.pointerId), { capture: true, passive: true });
addEventListener('blur', () => fingers.clear());

// In case a browser does send its own click as well.
addEventListener('click', e => {
  if (e.isTrusted && e.timeStamp - sent.at < 500 && buttonAt(e.target) === sent.button) e.stopImmediatePropagation();
}, { capture: true });
