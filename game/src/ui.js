// ui.js — inventory bar, examine modals, keypad, dials and the door panel.
import { ITEMS, SYMBOLS } from './state.js';

const $ = (id) => document.getElementById(id);
export const els = {
  canvas: $('room'), timer: $('timer'), score: $('score'), locks: $('lock-pips'),
  objective: $('objective-text'), roomName: $('room-name'), inventory: $('inventory'),
  selected: $('selected-label'), tooltip: $('tooltip'), toast: $('toast'),
  backdrop: $('modal-backdrop'), modalTitle: $('modal-title'),
  modalKicker: $('modal-kicker'), modalBody: $('modal-body'),
  hint: $('hint-btn'), title: $('title-screen'),
};

let toastTimer = 0;
export function toast(message) {
  els.toast.textContent = message;
  els.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove('show'), 4200);
}

export function renderInventory(state, onSelect) {
  els.inventory.innerHTML = '';
  const slots = Math.max(6, state.inventory.length);
  for (let i = 0; i < slots; i++) {
    const id = state.inventory[i];
    const btn = document.createElement('button');
    btn.type = 'button';
    if (!id) {
      btn.className = 'slot empty'; btn.disabled = true;
      btn.innerHTML = '<span class="glyph">·</span><span class="name">empty</span>';
    } else {
      const item = ITEMS[id];
      btn.className = 'slot' + (state.selected === id ? ' selected' : '');
      btn.title = item.blurb;
      btn.innerHTML = `<span class="glyph">${item.glyph}</span><span class="name">${item.name}</span>`;
      btn.addEventListener('click', () => onSelect(id));
    }
    els.inventory.appendChild(btn);
  }
  els.selected.textContent = state.selected
    ? `${ITEMS[state.selected].name} in hand — click where it belongs`
    : 'click a thing in the room';
}

export function openModal(kicker, title, build) {
  els.modalKicker.textContent = kicker;
  els.modalTitle.textContent = title;
  els.modalBody.innerHTML = '';
  build(els.modalBody);
  els.backdrop.hidden = false;
  $('modal-close').focus();
}
export function closeModal() { els.backdrop.hidden = true; }
export function modalOpen() { return !els.backdrop.hidden; }

function para(body, html, cls = '') {
  const p = document.createElement('p');
  if (cls) p.className = cls;
  p.innerHTML = html;
  body.appendChild(p);
  return p;
}
function actions(body, buttons) {
  const row = document.createElement('div');
  row.className = 'modal-actions';
  for (const [label, fn, disabled] of buttons) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = label; b.disabled = !!disabled;
    b.addEventListener('click', fn);
    row.appendChild(b);
  }
  body.appendChild(row);
  return row;
}

export function examineModal(title, html, clueHtml) {
  openModal('EXAMINE', title, (body) => {
    para(body, html);
    if (clueHtml) para(body, clueHtml, 'clue');
    actions(body, [['Step back', closeModal]]);
  });
}

export function journalModal(state) {
  openModal('KEEPER\u2019S CLUES, COPIED FAITHFULLY', 'Journal', (body) => {
    if (!state.journal.length) para(body, 'Nothing yet. Examine the painting, the charts and the logbook — every clue lands here, so nothing needs guessing or remembering.');
    for (const entry of state.journal) {
      const div = document.createElement('div');
      div.className = 'journal-entry';
      div.innerHTML = `<b>${entry.title}.</b> ${entry.text}`;
      body.appendChild(div);
    }
    actions(body, [['Close journal', closeModal]]);
  });
}

// Three symbol dials (desk drawer and orrery share the mechanism).
export function dialsModal({ kicker, title, intro, values, labels, onChange, onTry, tryLabel }) {
  openModal(kicker, title, (body) => {
    para(body, intro);
    const row = document.createElement('div');
    row.className = 'dial-row';
    values.forEach((value, i) => {
      const wrap = document.createElement('div');
      wrap.className = 'dial';
      wrap.innerHTML = `<div class="face">${SYMBOLS[value].glyph}</div><small>${labels[i]} · ${SYMBOLS[value].name}</small>`;
      const prev = document.createElement('button'); prev.textContent = '‹';
      const next = document.createElement('button'); next.textContent = '›';
      prev.setAttribute('aria-label', `Turn ${labels[i]} back`);
      next.setAttribute('aria-label', `Turn ${labels[i]} forward`);
      prev.addEventListener('click', () => onChange(i, -1));
      next.addEventListener('click', () => onChange(i, 1));
      wrap.append(prev, next);
      row.appendChild(wrap);
    });
    body.appendChild(row);
    actions(body, [[tryLabel, onTry], ['Step back', closeModal]]);
  });
}

export function keypadModal({ onSubmit, powered }) {
  let code = '';
  openModal('WALL SAFE', 'The keypad wakes', (body) => {
    para(body, powered
      ? 'Four digits. The safe keeps an hour this room remembers — the journal has it, if the violet lamp has spoken.'
      : 'The keypad is dark. No power, no safe.');
    const display = document.createElement('div');
    display.className = 'code-display';
    display.textContent = '····';
    body.appendChild(display);
    const pad = document.createElement('div');
    pad.className = 'keypad';
    const press = (key) => {
      if (key === '⌫') code = code.slice(0, -1);
      else if (key === '↵') { if (code.length === 4) onSubmit(code); return; }
      else if (code.length < 4) code += key;
      display.textContent = (code + '····').slice(0, 4);
    };
    for (const key of ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '↵']) {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = key; b.disabled = !powered;
      b.addEventListener('click', () => press(key));
      pad.appendChild(b);
    }
    body.appendChild(pad);
    actions(body, [['Step back', closeModal]]);
    body.dataset.press = 'keypad';
    keypadModal.press = press;
  });
}

export function clockModal(state, { onAdjust, onConfirm }) {
  openModal('KEEPER\u2019S CLOCK', state.flags.gearIn ? 'Set the hands' : 'Stopped at 11:47', (body) => {
    para(body, state.flags.gearIn
      ? 'The meridian gear turns. The logbook\u2019s word was <b>midnight</b> — set 12:00 exactly, then confirm.'
      : 'Through the glass, a gear is missing and the hands are frozen at <b>11:47</b> — the hour the bell drowned.');
    if (state.flags.gearIn && !state.flags.bellRung) {
      const display = document.createElement('div');
      display.className = 'code-display';
      display.textContent = `${String(state.clock.hour).padStart(2, '0')}:${String(state.clock.minute).padStart(2, '0')}`;
      body.appendChild(display);
      actions(body, [
        ['Hour +', () => onAdjust('hour', 1)],
        ['Hour −', () => onAdjust('hour', -1)],
        ['Minute +5', () => onAdjust('minute', 5)],
        ['Minute −5', () => onAdjust('minute', -5)],
        ['Confirm the hour', onConfirm],
      ]);
    }
    actions(body, [['Step back', closeModal]]);
  });
}

export function doorModal(state, { onKey, onSymbol, onLever }) {
  const f = state.flags;
  openModal('MERIDIAN DOOR', 'Three locks', (body) => {
    para(body, 'Iron key first, the symbol dial second — <b>the room, in order</b> — and the lever last of all.'
      + (f.bellRung ? ' The ninth bell has rung; the dial is awake.' : ' The dial sleeps until a bell rings it awake.'));
    const list = document.createElement('div');
    list.className = 'lock-list';
    const rows = [
      ['⚷', 'Lock I — iron key', f.lockKey, 'Turn the iron key', onKey],
      ['≋☾✦♩', 'Lock II — symbol dial', f.lockDial, null, null],
      ['⚙', 'Lock III — the lever', f.lockLever, 'Pull the lever', onLever],
    ];
    for (const [glyph, label, open, btnLabel, fn] of rows) {
      const row = document.createElement('div');
      row.className = 'lock-row' + (open ? ' open' : '');
      row.innerHTML = `<span class="glyph">${glyph}</span><span>${label} — <b>${open ? 'OPEN' : 'locked'}</b></span>`;
      if (btnLabel && !open) {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = btnLabel;
        b.addEventListener('click', fn);
        row.appendChild(b);
      }
      list.appendChild(row);
    }
    body.appendChild(list);
    if (!f.lockDial) {
      const seq = document.createElement('div');
      seq.className = 'sequence';
      seq.textContent = state.doorSequence.map((id) => SYMBOLS.find((s) => s.id === id).glyph).join(' ') || '· · · ·';
      body.appendChild(seq);
      const row = document.createElement('div');
      row.className = 'symbol-row';
      for (const symbol of SYMBOLS) {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = symbol.glyph;
        b.title = symbol.name; b.setAttribute('aria-label', `Press ${symbol.name}`);
        b.addEventListener('click', () => onSymbol(symbol.id));
        row.appendChild(b);
      }
      body.appendChild(row);
    }
    actions(body, [['Step back', closeModal]]);
  });
}

export function endModal(state, grade, rank, onRestart) {
  openModal(state.mode === 'escaped' ? 'OUT INTO THE STORM' : 'THE FLOOD WINS',
    state.mode === 'escaped' ? 'You escaped the Ninth Bell' : 'The water took the room', (body) => {
      if (state.mode === 'escaped') {
        const g = document.createElement('div');
        g.className = 'end-grade'; g.textContent = grade;
        body.appendChild(g);
        para(body, `<b>${rank}.</b> ${Math.floor(state.timeLeft / 60)}:${String(Math.floor(state.timeLeft % 60)).padStart(2, '0')} to spare, ` +
          `${state.hintsUsed} hint${state.hintsUsed === 1 ? '' : 's'}, ${state.mistakes} wrong turn${state.mistakes === 1 ? '' : 's'}. ` +
          `Final score <b>${state.score}</b>. Behind you, the ninth bell rings once more — for the next keeper.`);
      } else {
        para(body, 'The flood reached the clock and the meridian door kept its secrets. The clues have not moved: painting, vent, violet lamp, safe, telescope, orrery, midnight. Try again, keeper.');
      }
      actions(body, [['Play again', onRestart]]);
    });
}
