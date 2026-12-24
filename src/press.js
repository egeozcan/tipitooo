// Buttons for small hands. Browsers send "click" only when a single finger touches the screen, so a thumb
// or palm resting on the glass would switch every button off. This sends the missing click.
// It listens to touch events, because pointer events stop for all fingers as soon as something scrolls.
const SLIP = 24; // px a finger may slide and still mean the button
const REST = 1200; // ms after which a finger on a button is resting there, not pressing it
const BUSY = 800; // ms after a finger last dragged something, during which a second one on Home is an accident

const fingers = new Map();
const drags = new Map(); // where each pointer was last seen to have moved
let draggedAt = -1e9;
let sent = { x: 0, y: 0, at: -1e9 };
export const lastPress = { x: 0, y: 0 };
const buttonAt = el => el?.closest?.('button, .deco');
const far = (t, f, d) => Math.hypot(t.clientX - f.x, t.clientY - f.y) > d;

addEventListener('touchstart', e => {
  // Once two fingers have been down together, neither gets a click from the browser, whichever lifts first.
  const crowded = e.touches.length > 1;
  if (crowded) fingers.forEach(f => { f.crowded = true; });
  for (const t of e.changedTouches) {
    const x = t.clientX, y = t.clientY;
    fingers.set(t.identifier, { x, y, at: e.timeStamp, button: buttonAt(t.target), crowded, moved: 0 });
  }
}, { capture: true, passive: true });

addEventListener('touchmove', e => {
  for (const t of e.changedTouches) {
    const f = fingers.get(t.identifier);
    if (f) f.moved = Math.max(f.moved, Math.hypot(t.clientX - f.x, t.clientY - f.y));
  }
}, { capture: true, passive: true });

// Pointer events see drags that touch events miss: those end when a game redraws the thing under the finger.
addEventListener('pointerdown', e => drags.set(e.pointerId, { x: e.clientX, y: e.clientY }), { capture: true, passive: true });
addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse' || !drags.has(e.pointerId) || !far(e, drags.get(e.pointerId), SLIP)) return;
  drags.set(e.pointerId, { x: e.clientX, y: e.clientY });
  draggedAt = e.timeStamp;
}, { capture: true, passive: true });
for (const type of ['pointerup', 'pointercancel']) addEventListener(type, e => drags.delete(e.pointerId), { capture: true, passive: true });

addEventListener('touchend', e => {
  for (const t of e.changedTouches) {
    const f = fingers.get(t.identifier);
    fingers.delete(t.identifier);
    if (!f?.button || e.timeStamp - f.at > REST) continue;
    const scrolls = f.button.closest('.scroller, .info');
    // Up and back down again is scrolling, not a press.
    if (f.moved > (scrolls ? 10 : SLIP) || far(t, f, SLIP)) continue;
    // A lone finger gets its click from the browser, unless it slid a little on a button that can't scroll.
    if (!f.crowded && (scrolls || !far(t, f, 8))) continue;
    if (buttonAt(document.elementFromPoint(t.clientX, t.clientY)) !== f.button) continue;
    // Brushing Home with one hand while the other one plays must not end the game.
    if (f.crowded && f.button.matches('.home') && e.timeStamp - draggedAt < BUSY) continue;
    if (e.timeStamp - sent.at < 300) continue; // two buttons under one hand: the first one counts
    sent = { x: t.clientX, y: t.clientY, at: e.timeStamp };
    f.button.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: t.clientX, clientY: t.clientY }));
  }
}, { capture: true });

addEventListener('touchcancel', e => { for (const t of e.changedTouches) fingers.delete(t.identifier); }, { capture: true, passive: true });
addEventListener('blur', () => { fingers.clear(); drags.clear(); });

addEventListener('click', e => {
  // In case the browser does send its own click as well. By then something else may be under the finger.
  if (e.isTrusted && e.detail && e.timeStamp - sent.at < 500 && !far(e, sent, 40)) return e.stopImmediatePropagation();
  lastPress.x = e.clientX;
  lastPress.y = e.clientY;
}, { capture: true });
