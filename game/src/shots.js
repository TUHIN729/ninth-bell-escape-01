// shots.js — deterministic scenes for the entry screenshots (?shot=…).
// Each is a real mid-game state of the game's own code, frozen for the camera.
import { addItem, noteClue } from './state.js';

function midGame(state) {
  state.mode = 'playing';
  state.frozen = true;
  state.elapsed = 214;
  state.lastProgressAt = 214;
  state.timeLeft = 8 * 60 + 26;
  state.score = 6850;
  Object.assign(state.flags, {
    rugLifted: true, paintingSeen: true, chartSeen: true, drawerOpen: true,
    ventOpen: true, powerOn: true, uvSeen: true, safeOpen: true,
  });
  state.drawerDials = [0, 1, 2]; // wave moon star
  addItem(state, 'screwdriver');
  addItem(state, 'token');
  addItem(state, 'ironKey');
  addItem(state, 'starLens');
  noteClue(state, 'The painting', 'Wave, moon, star — the order of every lock.');
  noteClue(state, 'Violet writing', 'Safe keeps the hour the bell drowned: 11:47.');
  return state;
}

export function applyShot(state, name) {
  if (name === 'cover') {
    midGame(state);
    state.room = 'main';
    state.selected = 'ironKey';
  } else if (name === 'keypad') {
    midGame(state);
    state.room = 'main';
    state.flags.safeOpen = false;
    state.inventory = ['screwdriver', 'token'];
    state.timeLeft = 9 * 60 + 41;
    state.score = 5900;
    state.openShotModal = 'keypad';
  } else if (name === 'orrery') {
    midGame(state);
    state.room = 'alcove';
    Object.assign(state.flags, { lensIn: true, starsSeen: true, tokenIn: true });
    state.inventory = ['screwdriver', 'ironKey'];
    state.orreryRings = [2, 0, 3]; // star wave bell
    state.timeLeft = 6 * 60 + 12;
    state.score = 7400;
  } else if (name === 'door') {
    midGame(state);
    state.room = 'main';
    Object.assign(state.flags, {
      lensIn: true, starsSeen: true, tokenIn: true, orreryOpen: true,
      gearIn: true, bellRung: true, lockKey: true,
    });
    state.inventory = ['screwdriver', 'ironKey'];
    state.doorSequence = ['wave', 'moon'];
    state.clock = { hour: 12, minute: 0 };
    state.timeLeft = 4 * 60 + 37;
    state.score = 8600;
    state.openShotModal = 'door';
  }
  return state;
}
