// Stickers and settings live only on this device.
const KEY = 'tipitooo.v1';
let data = { won: {}, muted: false, games: {} };
try {
  data = { ...data, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
} catch { /* private mode or damaged data: start fresh */ }

const flush = () => {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* storage full or blocked */ }
};

export const store = {
  get muted() { return data.muted; },
  set muted(v) { data.muted = v; flush(); },
  wins: id => data.won[id] || 0,
  addWin(id) { data.won[id] = (data.won[id] || 0) + 1; flush(); },
  clearWins() { data.won = {}; data.games = {}; flush(); },
  loadGame: (id, key, fallback) => data.games[id]?.[key] ?? fallback,
  saveGame(id, key, value) { (data.games[id] ||= {})[key] = value; flush(); },
};
