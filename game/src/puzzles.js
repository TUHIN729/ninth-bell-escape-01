// puzzles.js — every lock's logic, pure and testable. The chain:
// painting order -> drawer dials -> screwdriver -> vent fuse -> power ->
// violet writing -> safe keypad -> key + lens -> telescope stars ->
// orrery rings (+token) -> gear -> clock at midnight -> ninth bell ->
// door: iron key, the room in order (wave moon star bell), lever.
import { SYMBOLS, addItem, removeItem, hasItem, noteClue, progress } from './state.js';

export const DRAWER_CODE = ['wave', 'moon', 'star'];       // the painting, left to right
export const SAFE_CODE = '1147';                            // the hour the bell drowned
export const ORRERY_CODE = ['star', 'wave', 'bell'];        // outer, middle, inner star
export const DOOR_SEQUENCE = ['wave', 'moon', 'star', 'bell']; // the room, in order

const ids = (indices) => indices.map((i) => SYMBOLS[i].id);
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

function wrong(state, what) {
  state.mistakes += 1;
  state.score = Math.max(0, state.score - 75);
  return { ok: false, message: what };
}
function right(state, message, points = 250) {
  state.score += points;
  progress(state);
  return { ok: true, message };
}

export function liftRug(state) {
  if (state.flags.rugLifted) return { ok: true, message: 'Only damp boards under the rug now.' };
  state.flags.rugLifted = true;
  addItem(state, 'token');
  return right(state, 'Under the rug: a brass tide-token, still warm from somebody\u2019s pocket.', 150);
}

export function readPainting(state) {
  state.flags.paintingSeen = true;
  noteClue(state, 'The painting', 'Left to right: a wave, a crescent moon, one bright star. Underneath, in the keeper\u2019s hand: \u201cThe sea first, then the moon, then the star. That is the order of every lock I own.\u201d');
  progress(state);
  return { ok: true };
}
export function readTideChart(state) {
  state.flags.chartSeen = true;
  noteClue(state, 'Tide chart', 'High-water marks are chalked 3 · 1 · 4 · 1 beside the door frame, and a note: \u201cWhen the violet lamp burns, the wall remembers what eyes forget.\u201d');
  progress(state);
  return { ok: true };
}

export function tryDrawer(state) {
  if (state.flags.drawerOpen) return { ok: true, message: 'The drawer hangs open, empty but for dust.' };
  if (!same(ids(state.drawerDials), DRAWER_CODE))
    return wrong(state, 'The three dials click and refuse. The painting knows the order.');
  state.flags.drawerOpen = true;
  addItem(state, 'screwdriver');
  noteClue(state, 'Drawer note', '\u201cFuse sleeps behind the vent. Violet lamp remembers. Safe keeps the hour the bell drowned.\u201d');
  return right(state, 'Wave, moon, star — the drawer sighs open: a screwdriver and a note.');
}

export function openVent(state) {
  if (state.flags.ventOpen) return { ok: true, message: 'The vent gapes, screws in a neat row.' };
  if (!hasItem(state, 'screwdriver'))
    return { ok: false, message: 'Four flat-head screws. You need a screwdriver, not fingernails.' };
  state.flags.ventOpen = true;
  addItem(state, 'fuse');
  return right(state, 'The vent cover drops. Behind it, wrapped in oilcloth: a glass fuse.');
}

export function powerFuseBox(state) {
  if (state.flags.powerOn) return { ok: true, message: 'The fuse hums. The room has power.' };
  if (!hasItem(state, 'fuse'))
    return { ok: false, message: 'An empty fuse socket, blackened. The room\u2019s power died here.' };
  removeItem(state, 'fuse');
  state.flags.powerOn = true;
  return right(state, 'The fuse seats with a thunk. Lamps bloom, the safe keypad wakes, and the violet lamp buzzes.');
}

export function shineVioletLamp(state) {
  if (!state.flags.powerOn)
    return { ok: false, message: 'A violet lamp on a brass arm — dead, like everything electrical.' };
  if (!state.flags.uvSeen) {
    state.flags.uvSeen = true;
    noteClue(state, 'Violet writing', 'Under violet light the wall glows: \u201cSAFE KEEPS THE HOUR THE BELL DROWNED — the clock stopped at 11:47 and never forgave anyone.\u201d');
    progress(state);
  }
  return { ok: true, uv: true };
}

export function trySafe(state, code) {
  if (state.flags.safeOpen) return { ok: true, message: 'The safe stands open.' };
  if (!state.flags.powerOn) return { ok: false, message: 'The keypad is dark. No power, no safe.' };
  if (code !== SAFE_CODE)
    return wrong(state, 'The keypad buzzes red. Four digits: an hour the room remembers.');
  state.flags.safeOpen = true;
  addItem(state, 'ironKey');
  addItem(state, 'starLens');
  return right(state, '11:47. The safe opens on an iron key and a blue star lens.', 350);
}

export function useTelescope(state) {
  if (!state.flags.lensIn) {
    if (!hasItem(state, 'starLens'))
      return { ok: false, message: 'A brass telescope with an empty eye. It wants its lens.' };
    removeItem(state, 'starLens');
    state.flags.lensIn = true;
    progress(state);
    return { ok: true, message: 'The star lens clicks into the telescope. Look again.' };
  }
  if (!state.flags.starsSeen) {
    state.flags.starsSeen = true;
    noteClue(state, 'Through the telescope', 'Three stars burn through the storm, in a line: outermost a STAR, then a WAVE-shaped shimmer, innermost a small BELL of light. \u201cOuter to inner,\u201d the margin says.');
    progress(state);
  }
  return { ok: true, stars: true };
}

export function tryOrrery(state) {
  if (state.flags.orreryOpen) return { ok: true, message: 'The orrery turns slowly, its secret spent.' };
  if (!state.flags.tokenIn) {
    if (!hasItem(state, 'token'))
      return { ok: false, message: 'Three symbol rings and a round slot. It wants a token to wake.' };
    removeItem(state, 'token');
    state.flags.tokenIn = true;
    progress(state);
    return { ok: true, message: 'The tide-token drops in. The orrery rings unlock with a tick.' };
  }
  if (!same(ids(state.orreryRings), ORRERY_CODE))
    return wrong(state, 'The rings grind and stop. Outer to inner — what did the telescope show?');
  state.flags.orreryOpen = true;
  addItem(state, 'gear');
  noteClue(state, 'Logbook, last page', '\u201cGear back in the clock, hands to midnight, and the ninth bell frees the meridian dial. Then the door wants the room in order, and the lever last of all.\u201d');
  return right(state, 'Star, wave, bell — the orrery blooms open around a nine-toothed gear.', 350);
}

export function readLogbook(state) {
  noteClue(state, 'Logbook', '\u201cStorm sealed the meridian door again. Three locks, as always: the iron key, the dial that wants the room in order, and the lever that only moves for both. — E. Vane, keeper\u201d');
  progress(state);
  return { ok: true };
}

export function setClock(state) {
  if (state.flags.bellRung) return { ok: true, message: 'The clock ticks past midnight, free at last.' };
  if (!state.flags.gearIn) {
    if (!hasItem(state, 'gear'))
      return { ok: false, message: 'The keeper\u2019s clock stopped at 11:47. Through the glass: a gear is missing.' };
    removeItem(state, 'gear');
    state.flags.gearIn = true;
    progress(state);
    return { ok: true, message: 'The meridian gear seats itself. Now the hands can move.' };
  }
  if (!(state.clock.hour === 12 && state.clock.minute === 0))
    return wrong(state, 'The clock ticks, unimpressed. The logbook said midnight — 12:00 exactly.');
  state.flags.bellRung = true;
  return right(state, 'Midnight. Somewhere above, a bell tolls nine times — and the door\u2019s dial lock clicks awake.', 400);
}

export function doorKeyLock(state) {
  if (state.flags.lockKey) return { ok: true, message: 'The iron key has turned. Lock one is open.' };
  if (!hasItem(state, 'ironKey'))
    return { ok: false, message: 'Lock one is a plain iron keyhole. You have no key for it — yet.' };
  state.flags.lockKey = true;
  return right(state, 'The iron key turns like it remembers you. Lock one: open.', 300);
}

export function doorDialPress(state, symbolId) {
  if (state.flags.lockDial) return { ok: true, message: 'The dial lock is open.' };
  if (!state.flags.bellRung)
    return { ok: false, message: 'The symbol dial is asleep. Something must ring it awake first.' };
  state.doorSequence.push(symbolId);
  const want = DOOR_SEQUENCE[state.doorSequence.length - 1];
  if (symbolId !== want) {
    state.doorSequence = [];
    return wrong(state, 'A dull clunk — the dial resets. The door wants the room, in order.');
  }
  if (state.doorSequence.length === DOOR_SEQUENCE.length) {
    state.flags.lockDial = true;
    return right(state, 'Wave, moon, star, bell. The dial lock opens with a chord of ticks.', 400);
  }
  progress(state);
  return { ok: true, partial: state.doorSequence.length };
}

export function doorLever(state) {
  if (!state.flags.lockKey || !state.flags.lockDial)
    return wrong(state, 'The lever will not move. Key and dial first — the lever is last of all.');
  state.flags.lockLever = true;
  state.mode = 'escaped';
  state.score += 500 + Math.floor(state.timeLeft) * 2;
  return right(state, 'The lever falls, the meridian door swings into the storm — and you are out.', 0);
}

// Hints unlock only once the room has stalled: 45 s without progress,
// or three mistakes since the last advance. Each hint costs score.
export function hintReady(state) {
  return state.mode === 'playing' &&
    (state.elapsed - state.lastProgressAt >= 45 || state.mistakes >= 3);
}
export function takeHint(state) {
  const f = state.flags;
  let text;
  if (!f.rugLifted) text = 'Keepers hide round things under rugs. Lift it.';
  else if (!f.drawerOpen) text = 'The painting is a combination wearing a frame: wave, moon, star — set the desk dials so.';
  else if (!f.ventOpen) text = 'Screwdriver, meet vent. The vent is high on the left wall.';
  else if (!f.powerOn) text = 'The glass fuse belongs in the fuse box beside the door.';
  else if (!f.uvSeen) text = 'With power back, switch on the violet lamp and read the wall.';
  else if (!f.safeOpen) text = 'The safe code is the stopped clock\u2019s hour: 1147.';
  else if (!f.starsSeen) text = 'Star lens into the alcove telescope, then look through it.';
  else if (!f.orreryOpen) text = 'Token in the orrery slot, rings outer-to-inner: star, wave, bell.';
  else if (!f.bellRung) text = 'Gear into the clock, then set its hands to 12:00 and confirm.';
  else if (!f.lockKey) text = 'Select the iron key and use it on the meridian door.';
  else if (!f.lockDial) text = 'The door dial wants the room in order: wave, moon, star, bell.';
  else text = 'Everything is open but the lever. Pull it.';
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 150);
  state.lastProgressAt = state.elapsed;
  state.mistakes = 0;
  return text;
}
