// The house palette and shared art, for the modules that draw. index.js hands the kit over before
// anything is drawn, so use these inside functions only, never while a module loads.
export const color = {};
export const art = {};
export function useKit(kit) {
  Object.assign(color, kit.color);
  Object.assign(art, kit.art);
}
