// state.js — the whole escape in one object: rooms, items, locks, journal.
export const ITEMS = {
  token:      { glyph: '◎', name: 'Brass token',   blurb: 'A tide-token, stamped with a wave. Something round wants it.' },
  screwdriver:{ glyph: '🪛', name: 'Screwdriver',   blurb: 'Flat-head, paint on the handle. Vent screws fear it.' },
  fuse:       { glyph: '⎓', name: 'Glass fuse',    blurb: 'A fat glass fuse, filament intact. The fuse box is dark without it.' },
  ironKey:    { glyph: '⚷', name: 'Iron key',      blurb: 'Heavy, cold, three teeth. It fits the meridian door\u2019s first lock.' },
  starLens:   { glyph: '◐', name: 'Star lens',     blurb: 'A blue-glass lens ground for the alcove telescope.' },
  gear:       { glyph: '⚙', name: 'Meridian gear', blurb: 'A brass gear with nine teeth. The keeper\u2019s clock is missing exactly this.' },
};
export const SYMBOLS = [
  { id: 'wave', glyph: '≋', name: 'Wave' },
  { id: 'moon', glyph: '☾', name: 'Moon' },
  { id: 'star', glyph: '✦', name: 'Star' },
  { id: 'bell', glyph: '♩', name: 'Bell' },
  { id: 'sun',  glyph: '☀', name: 'Sun' },
  { id: 'key',  glyph: '⚷', name: 'Key' },
];
export const symbolById = (id) => SYMBOLS.find((s) => s.id === id);

export function createState() {
  return {
    mode: 'title',            // title | playing | paused | escaped | flooded
    room: 'main',             // main | alcove
    timeLeft: 12 * 60,
    elapsed: 0,
    score: 5000,
    mistakes: 0,
    hintsUsed: 0,
    lastProgressAt: 0,        // elapsed seconds of the last real advance
    inventory: [],
    selected: null,
    journal: [],
    flags: {
      rugLifted: false, paintingSeen: false, chartSeen: false,
      drawerOpen: false, ventOpen: false, powerOn: false, uvSeen: false,
      safeOpen: false, lensIn: false, starsSeen: false, tokenIn: false,
      orreryOpen: false, gearIn: false, bellRung: false,
      lockKey: false, lockDial: false, lockLever: false,
    },
    drawerDials: [0, 0, 0],   // indices into SYMBOLS
    orreryRings: [4, 4, 4],   // indices into SYMBOLS, all Sun at rest
    clock: { hour: 11, minute: 47 },
    doorSequence: [],
    frozen: false,            // screenshot scenes
    toast: '',
  };
}

export function addItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}
export function removeItem(state, id) {
  state.inventory = state.inventory.filter((x) => x !== id);
  if (state.selected === id) state.selected = null;
}
export function hasItem(state, id) { return state.inventory.includes(id); }

export function noteClue(state, title, text) {
  if (state.journal.some((j) => j.title === title)) return false;
  state.journal.push({ title, text });
  return true;
}
export function progress(state) { state.lastProgressAt = state.elapsed; }

// The objective ribbon always names the next link in the chain.
export function currentObjective(state) {
  const f = state.flags;
  if (state.mode === 'escaped') return 'Out. The ninth bell is still ringing behind you.';
  if (!f.drawerOpen && !hasItem(state, 'screwdriver'))
    return 'Search the room — the desk drawer is dial-locked, and the painting is not decoration.';
  if (!f.ventOpen && !hasItem(state, 'fuse'))
    return 'The drawer note mentioned a vent. Something in your hand fits its screws.';
  if (!f.powerOn) return 'The fuse box by the door is dark. Feed it what the vent was hiding.';
  if (!f.safeOpen) return 'Power is back. The violet lamp and the wall safe are both awake now.';
  if (!f.starsSeen) return 'The safe held a lens. The chart alcove has a telescope with an empty eye.';
  if (!f.orreryOpen) return 'You have seen the three stars. The orrery rings and the brass token agree.';
  if (!f.bellRung) return 'A nine-toothed gear, a stopped clock, and a logbook that says midnight.';
  if (!f.lockKey || !f.lockDial || !f.lockLever)
    return 'The ninth bell has rung. The meridian door: key, the room in order, then the lever.';
  return 'Pull the lever. Swim if you must.';
}

export function locksOpen(state) {
  const f = state.flags;
  return [f.lockKey, f.lockDial, f.lockLever].filter(Boolean).length;
}

export function finalGrade(state) {
  const mins = Math.floor(state.timeLeft / 60);
  if (state.hintsUsed === 0 && state.mistakes <= 2 && mins >= 5) return ['S', 'Keeper of the Ninth Bell'];
  if (state.hintsUsed <= 1 && mins >= 3) return ['A', 'Meridian Runner'];
  if (mins >= 1) return ['B', 'Tide-Dodger'];
  return ['C', 'Soaked but breathing'];
}
