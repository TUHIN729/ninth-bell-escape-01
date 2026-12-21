// main.js — game loop, hotspot clicks, item use, timer, hints, endings.
import { createState, currentObjective, locksOpen, finalGrade, ITEMS } from './state.js';
import * as P from './puzzles.js';
import { HOTSPOTS, drawRoom } from './render-room.js';
import * as ui from './ui.js';
import { sfx, setMuted, isMuted, startAmbient } from './audio.js';
import { applyShot } from './shots.js';

let state = createState();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  applyShot(state, shot);
  ui.els.title.hidden = true;
}
const ctx = ui.els.canvas.getContext('2d');
let hoverId = null;
let lastFrame = performance.now();
let animT = state.frozen ? 7.3 : 0;

function fmt(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function refresh() {
  ui.els.timer.textContent = fmt(state.timeLeft);
  ui.els.timer.style.color = state.timeLeft < 120 ? '#ff9a7a' : '';
  ui.els.score.textContent = state.score;
  const open = locksOpen(state);
  ui.els.locks.innerHTML = [0, 1, 2]
    .map((i) => `<span class="${i < open ? 'open' : ''}">●</span>`).join(' ');
  ui.els.locks.setAttribute('aria-label', `${open} of three locks open`);
  ui.els.objective.textContent = currentObjective(state);
  ui.els.roomName.textContent = state.room === 'main'
    ? "Keeper's Room · the tide is coming in"
    : 'Chart Alcove · stars through the storm';
  document.getElementById('nav-main').classList.toggle('active', state.room === 'main');
  document.getElementById('nav-alcove').classList.toggle('active', state.room === 'alcove');
  const ready = P.hintReady(state);
  ui.els.hint.disabled = !ready;
  ui.els.hint.textContent = ready ? 'Hint ready (−150)' : 'Hint (when stalled)';
  ui.renderInventory(state, (id) => {
    state.selected = state.selected === id ? null : id;
    sfx.click();
    if (state.selected) ui.toast(`${ITEMS[id].glyph} ${ITEMS[id].name} — ${ITEMS[id].blurb}`);
    refresh();
  });
}

function result(r, { keepModal = false, sound } = {}) {
  if (!r) return;
  if (r.message) ui.toast(r.message);
  if (sound) sfx[sound]();
  else if (r.ok) sfx.unlock();
  else sfx.wrong();
  if (!keepModal && r.ok) ui.closeModal();
  refresh();
  if (state.mode === 'escaped') {
    sfx.escape(); sfx.bell(3);
    const [grade, rank] = finalGrade(state);
    setTimeout(() => ui.endModal(state, grade, rank, restart), 650);
  }
}

function examine(id) {
  const f = state.flags;
  switch (id) {
    case 'alcove': state.room = 'alcove'; sfx.click(); refresh(); return;
    case 'return': state.room = 'main'; sfx.click(); refresh(); return;
    case 'painting': {
      P.readPainting(state);
      ui.examineModal('The painting', 'A storm sea under a crescent moon and one bright star. It is not decoration — it is a combination wearing a frame.',
        '<b>Left to right: ≋ WAVE · ☾ MOON · ✦ STAR.</b><br>“The sea first, then the moon, then the star. That is the order of every lock I own.”');
      break;
    }
    case 'chart': {
      P.readTideChart(state);
      ui.examineModal('Tide chart', 'Chalked high-water marks climb the chart like stairs the sea has already used.',
        'Marks: <b>3 · 1 · 4 · 1</b>. A note beneath: <i>“When the violet lamp burns, the wall remembers what eyes forget.”</i>');
      break;
    }
    case 'window':
    case 'alcovewindow':
      ui.examineModal('Storm window', 'Rain, a drowned moon, and waves shouldering the observatory walls. The flood gauge outside reads <b>' +
        fmt(state.timeLeft) + '</b> and falling. There is no way out through glass — the meridian door is the only mercy.');
      break;
    case 'rug': result(P.liftRug(state), { sound: 'pickup' }); return;
    case 'desk': {
      if (f.drawerOpen) { ui.examineModal('Desk drawer', 'Open and empty but for dust, ink and the keeper\u2019s note — already copied into your journal.'); break; }
      const show = () => ui.dialsModal({
        kicker: 'DESK DRAWER', title: 'Three symbol dials',
        intro: 'Three brass dials guard the drawer. The painting across the room is not decoration.',
        values: state.drawerDials, labels: ['First', 'Second', 'Third'],
        onChange: (i, d) => { state.drawerDials[i] = (state.drawerDials[i] + d + 6) % 6; sfx.dial(); show(); },
        onTry: () => result(P.tryDrawer(state)),
        tryLabel: 'Try the drawer',
      });
      show(); return;
    }
    case 'vent': result(P.openVent(state), { sound: 'pickup' }); return;
    case 'fusebox': result(P.powerFuseBox(state), { sound: 'power' }); return;
    case 'lamp': {
      const r = P.shineVioletLamp(state);
      if (!r.ok) { result(r); return; }
      sfx.power();
      ui.examineModal('Violet lamp', 'Violet light spills across the wall — and writing blooms where no writing was, in the keeper\u2019s careful hand.',
        '<b>“SAFE KEEPS THE HOUR THE BELL DROWNED”</b> — the clock stopped at <b>11:47</b> and never forgave anyone.');
      refresh(); return;
    }
    case 'safe': {
      if (f.safeOpen) { ui.examineModal('Wall safe', 'Open. The iron key and star lens are yours; the safe keeps only the smell of oilcloth.'); break; }
      ui.keypadModal({
        powered: f.powerOn,
        onSubmit: (code) => result(P.trySafe(state, code), { sound: code === P.SAFE_CODE ? 'unlock' : 'wrong' }),
      });
      return;
    }
    case 'clock': {
      if (!f.gearIn) { result(P.setClock(state)); return; }
      const show = () => ui.clockModal(state, {
        onAdjust: (field, d) => {
          if (field === 'hour') state.clock.hour = ((state.clock.hour - 1 + d + 12) % 12) + 1;
          else state.clock.minute = (state.clock.minute + d + 60) % 60;
          sfx.dial(); show();
        },
        onConfirm: () => {
          const r = P.setClock(state);
          result(r, { sound: r.ok ? 'bell' : 'wrong' });
          if (r.ok) sfx.bell(9);
        },
      });
      show(); return;
    }
    case 'starchart':
      ui.examineModal('Star chart', 'Three stars are ringed in red ink, largest to smallest, with a margin note in the keeper\u2019s hand.',
        '<i>“Outer to inner, as the telescope sees them. The orrery remembers.”</i>');
      break;
    case 'logbook': {
      P.readLogbook(state);
      ui.examineModal('Logbook', 'E. Vane, keeper, writes like a person leaving a trail for whoever the storm traps next.',
        '<i>“Three locks, as always: the iron key, the dial that wants the room in order, and the lever that only moves for both. Gear back in the clock, hands to midnight, and the ninth bell frees the meridian dial.”</i>');
      refresh(); return;
    }
    case 'telescope': {
      const r = P.useTelescope(state);
      if (r.stars) {
        sfx.unlock();
        ui.examineModal('Through the telescope', 'The storm parts for exactly one breath. Three stars burn in a line, and the margin of the star chart was right.',
          '<b>Outer: ✦ STAR · then ≋ WAVE · innermost ♩ BELL.</b> Outer to inner.');
        refresh(); return;
      }
      result(r, { sound: r.ok ? 'pickup' : 'wrong' }); return;
    }
    case 'orrery': {
      if (f.orreryOpen) { ui.examineModal('Orrery', 'The three rings turn slowly, their secret spent. The nine-toothed gear is yours.'); break; }
      if (!f.tokenIn) { result(P.tryOrrery(state), { sound: 'pickup' }); return; }
      const show = () => ui.dialsModal({
        kicker: 'ORRERY', title: 'Three rings, outer to inner',
        intro: 'The tide-token woke the rings. Set them as the telescope showed the stars: outer, middle, inner.',
        values: state.orreryRings, labels: ['Outer ring', 'Middle ring', 'Inner ring'],
        onChange: (i, d) => { state.orreryRings[i] = (state.orreryRings[i] + d + 6) % 6; sfx.dial(); show(); },
        onTry: () => result(P.tryOrrery(state)),
        tryLabel: 'Turn the rings',
      });
      show(); return;
    }
    case 'door': {
      const show = () => ui.doorModal(state, {
        onKey: () => { result(P.doorKeyLock(state), { keepModal: true }); show(); },
        onSymbol: (symbol) => {
          const r = P.doorDialPress(state, symbol);
          result(r, { keepModal: true, sound: r.ok ? 'dial' : 'wrong' });
          if (state.flags.lockDial) sfx.unlock();
          show();
        },
        onLever: () => result(P.doorLever(state)),
      });
      show(); return;
    }
    default: return;
  }
  refresh();
}

// Using a selected item on a hotspot is the same door as clicking it:
// the puzzle functions already check what your hands hold.
function spotAt(event) {
  const rect = ui.els.canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width * 1280;
  const y = (event.clientY - rect.top) / rect.height * 720;
  return HOTSPOTS[state.room].find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) || null;
}
ui.els.canvas.addEventListener('pointermove', (event) => {
  const spot = state.mode === 'playing' && !ui.modalOpen() ? spotAt(event) : null;
  hoverId = spot ? spot.id : null;
  if (spot) {
    const stage = ui.els.canvas.parentElement.getBoundingClientRect();
    ui.els.tooltip.hidden = false;
    ui.els.tooltip.textContent = spot.label;
    ui.els.tooltip.style.left = `${event.clientX - stage.left}px`;
    ui.els.tooltip.style.top = `${event.clientY - stage.top}px`;
  } else ui.els.tooltip.hidden = true;
});
ui.els.canvas.addEventListener('click', (event) => {
  if (state.mode !== 'playing' || ui.modalOpen()) return;
  const spot = spotAt(event);
  if (spot) examine(spot.id);
});

function restart() {
  state = createState();
  state.mode = 'playing';
  ui.els.title.hidden = true;
  ui.closeModal();
  ui.toast('The storm seals the door again. Twelve minutes, keeper.');
  refresh();
}
document.getElementById('start-btn').addEventListener('click', () => {
  state.mode = 'playing';
  ui.els.title.hidden = true;
  startAmbient(); sfx.bell(1);
  ui.toast('Search the room. The painting is not decoration.');
  refresh();
});
document.getElementById('modal-close').addEventListener('click', ui.closeModal);
ui.els.backdrop.addEventListener('click', (e) => { if (e.target === ui.els.backdrop) ui.closeModal(); });
document.getElementById('journal-btn').addEventListener('click', () => { sfx.click(); ui.journalModal(state); });
ui.els.hint.addEventListener('click', () => {
  if (!P.hintReady(state)) return;
  ui.toast(`Hint: ${P.takeHint(state)}`);
  sfx.click(); refresh();
});
const soundBtn = document.getElementById('sound-btn');
soundBtn.addEventListener('click', () => {
  setMuted(!isMuted());
  soundBtn.textContent = isMuted() ? 'Sound off' : 'Sound on';
  soundBtn.setAttribute('aria-pressed', String(!isMuted()));
});
const pauseBtn = document.getElementById('pause-btn');
pauseBtn.addEventListener('click', () => {
  if (state.mode === 'playing') { state.mode = 'paused'; pauseBtn.textContent = 'Resume'; ui.toast('Paused. The sea waits — briefly.'); }
  else if (state.mode === 'paused') { state.mode = 'playing'; pauseBtn.textContent = 'Pause'; }
  refresh();
});
document.getElementById('nav-main').addEventListener('click', () => { state.room = 'main'; sfx.click(); refresh(); });
document.getElementById('nav-alcove').addEventListener('click', () => { state.room = 'alcove'; sfx.click(); refresh(); });

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') { ui.closeModal(); return; }
  if (state.mode === 'title' && (event.key === 'Enter' || event.key === ' ')) {
    document.getElementById('start-btn').click(); return;
  }
  if (state.mode !== 'playing') return;
  if (ui.modalOpen()) {
    if (/^[0-9]$/.test(event.key) && ui.keypadModal.press) { sfx.keypad(); ui.keypadModal.press(event.key); }
    if (event.key === 'Enter' && ui.keypadModal.press) ui.keypadModal.press('↵');
    if (event.key === 'Backspace' && ui.keypadModal.press) ui.keypadModal.press('⌫');
    return;
  }
  if (event.key === 'ArrowRight') { state.room = 'alcove'; refresh(); }
  else if (event.key === 'ArrowLeft') { state.room = 'main'; refresh(); }
  else if (event.key.toLowerCase() === 'j') ui.journalModal(state);
  else if (event.key.toLowerCase() === 'h') ui.els.hint.click();
  else if (/^[1-6]$/.test(event.key)) {
    const id = state.inventory[Number(event.key) - 1];
    if (id) { state.selected = id; refresh(); }
  }
});

function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (!state.frozen) animT += dt;
  if (state.mode === 'playing' && !state.frozen) {
    state.elapsed += dt;
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.mode = 'flooded';
      sfx.flood();
      ui.endModal(state, '', '', restart);
    }
    refresh();
  }
  drawRoom(ctx, state, hoverId, animT);
  requestAnimationFrame(frame);
}

refresh();
if (state.openShotModal === 'keypad') examine('safe');
else if (state.openShotModal === 'orrery') examine('orrery');
else if (state.openShotModal === 'door') examine('door');
requestAnimationFrame(frame);
