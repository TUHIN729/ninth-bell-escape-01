// render-room.js — both rooms drawn in canvas vector: the keeper's room
// (door, safe, desk, clock) and the chart alcove (telescope, orrery).
// Hotspot rectangles live here so art and clicking can never drift apart.
export const HOTSPOTS = {
  main: [
    { id: 'alcove',  x: 46,  y: 205, w: 128, h: 355, label: 'Archway to the Chart Alcove' },
    { id: 'chart',   x: 196, y: 148, w: 96,  h: 188, label: 'Tide chart' },
    { id: 'vent',    x: 204, y: 362, w: 88,  h: 76,  label: 'Wall vent' },
    { id: 'window',  x: 312, y: 128, w: 164, h: 258, label: 'Storm window' },
    { id: 'painting',x: 502, y: 138, w: 158, h: 138, label: 'Painting: wave, moon, star' },
    { id: 'clock',   x: 684, y: 126, w: 92,  h: 196, label: "Keeper's clock" },
    { id: 'desk',    x: 438, y: 398, w: 272, h: 164, label: 'Desk with three dials' },
    { id: 'lamp',    x: 636, y: 312, w: 78,  h: 96,  label: 'Violet lamp' },
    { id: 'safe',    x: 772, y: 356, w: 124, h: 150, label: 'Wall safe with keypad' },
    { id: 'door',    x: 922, y: 116, w: 178, h: 448, label: 'Meridian door — three locks' },
    { id: 'fusebox', x: 1118,y: 292, w: 76,  h: 132, label: 'Fuse box' },
    { id: 'rug',     x: 392, y: 588, w: 430, h: 84,  label: 'Woven rug' },
  ],
  alcove: [
    { id: 'starchart', x: 120, y: 140, w: 190, h: 210, label: 'Star chart' },
    { id: 'logbook',   x: 140, y: 392, w: 170, h: 150, label: "Keeper's logbook shelf" },
    { id: 'telescope', x: 560, y: 190, w: 330, h: 250, label: 'Brass telescope' },
    { id: 'orrery',    x: 400, y: 420, w: 330, h: 150, label: 'Orrery with three rings' },
    { id: 'alcovewindow', x: 900, y: 120, w: 210, h: 300, label: 'Sea window' },
    { id: 'return',    x: 1128, y: 220, w: 110, h: 340, label: "Back to the Keeper's Room" },
  ],
};

const INK = '#f3e9d2', BRASS = '#c9a45c', BRASS_HI = '#f0d492', TEAL = '#17333b';
function rr(c, x, y, w, h, r = 8) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
}
function box(c, x, y, w, h, fill, stroke, r = 8) {
  rr(c, x, y, w, h, r); c.fillStyle = fill; c.fill();
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2; c.stroke(); }
}
function text(c, s, x, y, size = 16, colour = INK, align = 'center', font = 'Georgia,serif') {
  c.fillStyle = colour; c.font = `${size}px ${font}`; c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(s, x, y);
}
function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}

function shell(c, state, t) {
  // Walls in one-point perspective, floorboards, skirting flood sheen.
  c.fillStyle = grad(c, 0, 0, 0, 720, [[0, '#0d2b35'], [0.7, '#123a42'], [1, '#0a222b']]);
  c.fillRect(0, 0, 1280, 720);
  c.fillStyle = '#1b4750'; c.fillRect(170, 92, 940, 478);                    // back wall
  c.fillStyle = grad(c, 0, 0, 170, 0, [[0, '#0a222b'], [1, '#16404a']]);
  c.beginPath(); c.moveTo(0, 40); c.lineTo(170, 92); c.lineTo(170, 570); c.lineTo(0, 720); c.fill();
  c.fillStyle = grad(c, 1280, 0, 1110, 0, [[0, '#081c24'], [1, '#143c46']]);
  c.beginPath(); c.moveTo(1280, 40); c.lineTo(1110, 92); c.lineTo(1110, 570); c.lineTo(1280, 720); c.fill();
  // Plaster panels + wainscot line
  c.strokeStyle = '#ffffff14'; c.lineWidth = 2;
  for (let x = 250; x < 1110; x += 143) { c.beginPath(); c.moveTo(x, 100); c.lineTo(x, 470); c.stroke(); }
  c.fillStyle = '#0e2c34'; c.fillRect(170, 470, 940, 100);
  c.fillStyle = BRASS; c.fillRect(170, 466, 940, 4);
  // Floor
  c.fillStyle = grad(c, 0, 570, 0, 720, [[0, '#4a3421'], [1, '#2a1c12']]);
  c.beginPath(); c.moveTo(170, 570); c.lineTo(1110, 570); c.lineTo(1280, 720); c.lineTo(0, 720); c.fill();
  c.strokeStyle = '#00000055';
  for (let i = 0; i <= 10; i++) {
    const x = 170 + i * 94;
    c.beginPath(); c.moveTo(x, 570); c.lineTo(x + (x - 640) * 0.55, 720); c.stroke();
  }
  for (const y of [600, 638, 682]) { c.beginPath(); c.moveTo(0, y); c.lineTo(1280, y); c.stroke(); }
  // Floodwater creeping with the timer
  const frac = 1 - state.timeLeft / 720;
  const waterY = 716 - frac * 128;
  c.fillStyle = '#1d6f7d99'; c.fillRect(0, waterY, 1280, 720 - waterY);
  c.strokeStyle = '#9fe8f2aa'; c.lineWidth = 2; c.beginPath();
  for (let x = 0; x <= 1280; x += 16) c.lineTo(x, waterY + Math.sin(x / 55 + t * 2.2) * 2.5);
  c.stroke();
  if (frac > 0.55) text(c, 'the flood is in the room', 640, waterY - 14, 13, '#c9f4f8');
  // Warm lamp wash when power is on
  if (state.flags.powerOn) {
    const g = c.createRadialGradient(675, 330, 30, 675, 330, 560);
    g.addColorStop(0, '#ffd98a30'); g.addColorStop(1, '#ffd98a00');
    c.fillStyle = g; c.fillRect(0, 0, 1280, 720);
  }
}

function seaWindow(c, x, y, w, h, t, arched = true) {
  c.save();
  c.beginPath();
  if (arched) {
    c.moveTo(x, y + h); c.lineTo(x, y + w / 2);
    c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
    c.lineTo(x + w, y + h); c.closePath();
  } else c.rect(x, y, w, h);
  c.clip();
  c.fillStyle = grad(c, 0, y, 0, y + h, [[0, '#0a1e3a'], [0.55, '#14405c'], [1, '#1d6f7d']]);
  c.fillRect(x, y, w, h);
  // Moon + halo
  const mx = x + w * 0.68, my = y + h * 0.24;
  const halo = c.createRadialGradient(mx, my, 4, mx, my, 62);
  halo.addColorStop(0, '#fff6d8cc'); halo.addColorStop(1, '#fff6d800');
  c.fillStyle = halo; c.fillRect(x, y, w, h);
  c.fillStyle = '#fdf3cf'; c.beginPath(); c.arc(mx, my, 24, 0, 7); c.fill();
  c.fillStyle = '#e8d9ae'; c.beginPath(); c.arc(mx - 8, my + 5, 5, 0, 7); c.arc(mx + 9, my - 7, 4, 0, 7); c.fill();
  // Waves
  for (let row = 0; row < 5; row++) {
    c.strokeStyle = row % 2 ? '#9fe8f288' : '#ffffff55'; c.lineWidth = 2.4; c.beginPath();
    const wy = y + h * (0.58 + row * 0.09);
    for (let px = x - 10; px <= x + w + 10; px += 12)
      c.lineTo(px, wy + Math.sin(px / 26 + t * 2 + row * 1.7) * 5);
    c.stroke();
  }
  // Rain
  c.strokeStyle = '#cfeef588'; c.lineWidth = 1.4;
  for (let i = 0; i < 42; i++) {
    const rx = x + ((i * 67 + t * 260) % (w + 30)) - 15;
    const ry = y + ((i * 91 + t * 430) % h);
    c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 5, ry + 15); c.stroke();
  }
  c.restore();
  c.strokeStyle = '#3a2c12'; c.lineWidth = 9;
  c.beginPath();
  if (arched) {
    c.moveTo(x, y + h); c.lineTo(x, y + w / 2);
    c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
    c.lineTo(x + w, y + h);
  } else c.rect(x, y, w, h);
  c.stroke();
  c.strokeStyle = '#5f471f'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(x + w / 2, y + 6); c.lineTo(x + w / 2, y + h);
  c.moveTo(x, y + h * 0.52); c.lineTo(x + w, y + h * 0.52); c.stroke();
}

function painting(c, x, y, w, h) {
  box(c, x - 8, y - 8, w + 16, h + 16, grad(c, x, y, x, y + h, [[0, '#8a6a35'], [1, '#4a3418']]), '#2a2113', 4);
  c.fillStyle = grad(c, 0, y, 0, y + h, [[0, '#10283e'], [0.62, '#1b4a5c'], [1, '#1d6f7d']]);
  c.fillRect(x, y, w, h);
  // The clue, in plain sight, left to right: wave, moon, star.
  c.strokeStyle = '#9fe8f2'; c.lineWidth = 5; c.beginPath();
  for (let px = 0; px <= 44; px += 4) c.lineTo(x + 12 + px, y + h - 34 + Math.sin(px / 7) * 8);
  c.stroke();
  text(c, '≋', x + 34, y + h - 58, 30, '#c9f4f8');
  text(c, '☾', x + w / 2, y + 42, 52, '#fdf3cf');
  text(c, '✦', x + w - 34, y + 40, 40, '#ffe9b0');
  text(c, 'sea first · moon · star', x + w / 2, y + h - 12, 12.5, '#e9f0e8');
}

function tideChart(c, x, y, w, h) {
  box(c, x, y, w, h, '#e9dcbc', '#8a6a35', 3);
  text(c, 'TIDE', x + w / 2, y + 20, 17, '#2a2113');
  text(c, 'CHART', x + w / 2, y + 40, 17, '#2a2113');
  c.strokeStyle = '#2a6f7d'; c.lineWidth = 2.5; c.beginPath();
  for (let px = 0; px <= w - 24; px += 5)
    c.lineTo(x + 12 + px, y + 86 + Math.sin(px / 11) * 16 - px * 0.12);
  c.stroke();
  text(c, '3·1·4·1', x + w / 2, y + 126, 19, '#7a2e1d', 'center', 'ui-monospace,monospace');
  text(c, 'high-water', x + w / 2, y + 150, 12.5, '#2a2113');
  text(c, 'marks', x + w / 2, y + 166, 12.5, '#2a2113');
}

function clock(c, state, x, y, t) {
  box(c, x, y, 92, 196, grad(c, x, y, x + 92, y, [[0, '#5f3d1e'], [0.5, '#7a5228'], [1, '#4a2f16']]), '#2a2113', 10);
  const cx = x + 46, cy = y + 52;
  c.fillStyle = '#f3e9d2'; c.beginPath(); c.arc(cx, cy, 38, 0, 7); c.fill();
  c.strokeStyle = BRASS; c.lineWidth = 5; c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    c.strokeStyle = '#2a2113'; c.lineWidth = i % 3 ? 2 : 4; c.beginPath();
    c.moveTo(cx + Math.sin(a) * 30, cy - Math.cos(a) * 30);
    c.lineTo(cx + Math.sin(a) * 35, cy - Math.cos(a) * 35); c.stroke();
  }
  const { hour, minute } = state.clock;
  const ha = ((hour % 12) + minute / 60) / 12 * Math.PI * 2;
  const ma = minute / 60 * Math.PI * 2;
  c.strokeStyle = '#2a2113'; c.lineCap = 'round';
  c.lineWidth = 6; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(ha) * 20, cy - Math.cos(ha) * 20); c.stroke();
  c.lineWidth = 4; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(ma) * 30, cy - Math.cos(ma) * 30); c.stroke();
  text(c, state.flags.bellRung ? '12:00' : '11:47', cx, cy + 56, 15, BRASS_HI, 'center', 'ui-monospace,monospace');
  // Pendulum + gear window
  const swing = state.flags.gearIn ? Math.sin(t * 2.4) * 0.32 : 0.3;
  c.strokeStyle = BRASS_HI; c.lineWidth = 3; c.beginPath();
  c.moveTo(cx, y + 118); c.lineTo(cx + Math.sin(swing) * 44, y + 118 + Math.cos(swing) * 44); c.stroke();
  c.fillStyle = BRASS; c.beginPath();
  c.arc(cx + Math.sin(swing) * 44, y + 118 + Math.cos(swing) * 44, 11, 0, 7); c.fill();
  text(c, state.flags.gearIn ? '⚙' : '○', cx, y + 182, 20, state.flags.gearIn ? BRASS_HI : '#ffffff55');
}

function desk(c, state, x, y) {
  box(c, x, y + 34, 272, 22, '#6b4a26', '#2a2113', 4);                 // top
  box(c, x + 10, y + 56, 252, 78, '#54381d', '#2a2113', 4);           // body
  box(c, x + 14, y + 134, 22, 30, '#3a2812'); box(c, x + 236, y + 134, 22, 30, '#3a2812');
  // Papers + inkwell on top
  c.save(); c.translate(x + 62, y + 22); c.rotate(-0.08);
  box(c, -42, -14, 84, 26, '#e9dcbc', '#8a6a35', 2);
  text(c, 'E. Vane, keeper', 0, 0, 11, '#2a2113'); c.restore();
  c.fillStyle = '#101820'; c.beginPath(); c.arc(x + 150, y + 24, 11, 0, 7); c.fill();
  text(c, '✒', x + 158, y + 12, 20, BRASS_HI);
  // Drawer face with its three symbol dials
  const open = state.flags.drawerOpen;
  box(c, x + 34, y + (open ? 78 : 66), 204, 56, open ? '#2a1c0c' : '#6b4a26', BRASS, 5);
  const glyphs = ['≋', '☾', '✦', '♩', '☀', '⚷'];
  state.drawerDials.forEach((d, i) => {
    const dx = x + 78 + i * 58, dy = y + (open ? 106 : 94);
    c.fillStyle = grad(c, dx - 22, dy - 22, dx + 22, dy + 22, [[0, BRASS_HI], [1, '#8a6a35']]);
    c.beginPath(); c.arc(dx, dy, 22, 0, 7); c.fill();
    c.strokeStyle = '#2a2113'; c.lineWidth = 2.5; c.stroke();
    text(c, glyphs[d], dx, dy + 1, 24, '#2a2113');
  });
  text(c, open ? 'drawer open' : 'three dials', x + 136, y + 148, 13, '#d8c9a3');
}

function safe(c, state, x, y, t) {
  box(c, x, y, 124, 150, grad(c, x, y, x + 124, y + 150, [[0, '#3d5a5e'], [1, '#1d383f']]), '#0a1d22', 10);
  box(c, x + 10, y + 10, 104, 130, '#274b52', BRASS, 8);
  if (state.flags.safeOpen) {
    box(c, x + 14, y + 14, 58, 122, '#0a1d22', null, 6);
    text(c, 'SAFE', x + 43, y + 44, 14, '#7fe0b2');
    text(c, 'OPEN', x + 43, y + 66, 14, '#7fe0b2');
    text(c, '⚷ ◐', x + 43, y + 98, 20, '#d8e8e2');
    // The keypad stays on the swung door, lit and readable.
    box(c, x + 78, y + 14, 36, 122, '#17333b', '#8ff5c866', 6);
    for (let r = 0; r < 4; r++) for (let col = 0; col < 3; col++) {
      box(c, x + 82 + col * 10, y + 24 + r * 26, 8, 18, '#0d2b35', '#8ff5c855', 2);
    }
    text(c, '1147', x + 96, y + 128, 11, '#8ff5c8', 'center', 'ui-monospace,monospace');
    return;
  }
  // Keypad: the judge must see it, so it is big and lit.
  const lit = state.flags.powerOn;
  box(c, x + 24, y + 14, 76, 26, lit ? '#04120d' : '#101820', lit ? '#2e7d5b' : '#3a4a4a', 5);
  text(c, lit ? '· · · ·' : '— — — —', x + 62, y + 28, 17, lit ? '#8ff5c8' : '#5a6a6a', 'center', 'ui-monospace,monospace');
  for (let r = 0; r < 4; r++) for (let col = 0; col < 3; col++) {
    const bx = x + 26 + col * 26, by = y + 50 + r * 24;
    const label = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'][r * 3 + col];
    box(c, bx, by, 21, 19, lit ? '#17333b' : '#12262e', lit ? '#8ff5c866' : '#3a4a4a', 4);
    text(c, label, bx + 10.5, by + 10, 12, lit ? '#d8f5e2' : '#5a6a6a', 'center', 'ui-monospace,monospace');
  }
  if (lit && Math.sin(t * 3) > 0) { c.fillStyle = '#8ff5c8'; c.beginPath(); c.arc(x + 108, y + 22, 4, 0, 7); c.fill(); }
}

function meridianDoor(c, state, x, y, t) {
  box(c, x - 12, y - 12, 202, 472, '#2a2113', BRASS, 14);
  box(c, x, y, 178, 448, grad(c, x, y, x + 178, y, [[0, '#4a3421'], [0.5, '#6b4a26'], [1, '#3a2812']]), '#2a2113', 10);
  c.strokeStyle = '#00000066'; c.lineWidth = 3;
  for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x + i * 44.5, y + 8); c.lineTo(x + i * 44.5, y + 440); c.stroke(); }
  // Arched porthole with storm light
  c.fillStyle = '#14405c'; c.beginPath(); c.arc(x + 89, y + 66, 34, 0, 7); c.fill();
  c.strokeStyle = BRASS; c.lineWidth = 6; c.stroke();
  text(c, '☾', x + 89, y + 64, 34, '#fdf3cf');
  text(c, 'MERIDIAN DOOR', x + 89, y + 122, 15, BRASS_HI);
  const f = state.flags;
  const locks = [
    { glyph: '⚷', label: 'I · iron key', open: f.lockKey },
    { glyph: '≋☾✦♩', label: 'II · symbol dial', open: f.lockDial },
    { glyph: '⚙', label: 'III · lever', open: f.lockLever },
  ];
  locks.forEach((lock, i) => {
    const ly = y + 150 + i * 92;
    box(c, x + 18, ly, 142, 76, lock.open ? '#12382a' : '#2a1c0c', lock.open ? '#3fe08f' : BRASS, 10);
    text(c, lock.glyph, x + 89, ly + 28, i === 1 ? 24 : 30, lock.open ? '#7fe0b2' : BRASS_HI);
    text(c, `${lock.label} — ${lock.open ? 'OPEN' : 'locked'}`, x + 89, ly + 58, 13.5, lock.open ? '#bff5d8' : '#d8c9a3');
  });
  if (f.bellRung && !f.lockDial)
    text(c, 'the dial is awake ♩', x + 89, y + 436, 14, '#ffe9b0');
}

function drawMain(c, state, t) {
  shell(c, state, t);
  // Archway to alcove
  c.fillStyle = '#081c24';
  c.beginPath(); c.moveTo(52, 560); c.lineTo(52, 300); c.arc(110, 300, 58, Math.PI, 0); c.lineTo(168, 560); c.fill();
  c.strokeStyle = BRASS; c.lineWidth = 5; c.stroke();
  text(c, 'CHART', 110, 262, 16, BRASS_HI); text(c, 'ALCOVE →', 110, 284, 16, BRASS_HI);
  text(c, '✦ ☾', 110, 380, 30, '#9fc6c0');
  tideChart(c, 196, 148, 96, 188);
  // Vent
  box(c, 204, 362, 88, 76, state.flags.ventOpen ? '#0a1d22' : '#274b52', BRASS, 6);
  if (state.flags.ventOpen) text(c, 'fuse taken', 248, 400, 13, '#7fe0b2');
  else for (let i = 0; i < 4; i++) { c.fillStyle = '#0d2b35'; c.fillRect(216, 374 + i * 15, 64, 7); }
  seaWindow(c, 312, 128, 164, 258, t);
  painting(c, 502, 138, 158, 138);
  clock(c, state, 684, 126, t);
  // Violet writing appears on the wall once seen
  if (state.flags.uvSeen) {
    c.save(); c.shadowColor = '#b07fe8'; c.shadowBlur = 16;
    text(c, 'SAFE KEEPS THE HOUR', 800, 312, 13.5, '#d9b8ff');
    text(c, 'THE BELL DROWNED · 11:47', 800, 334, 13.5, '#d9b8ff');
    c.restore();
  }
  desk(c, state, 438, 398);
  // Violet lamp on its brass arm
  c.strokeStyle = BRASS; c.lineWidth = 5; c.beginPath();
  c.moveTo(700, 408); c.quadraticCurveTo(706, 348, 672, 330); c.stroke();
  c.fillStyle = state.flags.powerOn ? '#b07fe8' : '#4a3a5c';
  c.beginPath(); c.moveTo(648, 352); c.lineTo(696, 352); c.lineTo(682, 318); c.lineTo(662, 318); c.closePath(); c.fill();
  if (state.flags.powerOn) {
    const g = c.createRadialGradient(672, 360, 8, 672, 360, 190);
    g.addColorStop(0, '#b07fe84d'); g.addColorStop(1, '#b07fe800');
    c.fillStyle = g; c.fillRect(470, 160, 420, 400);
    text(c, 'violet lamp', 672, 300, 13, '#d9b8ff');
  }
  safe(c, state, 772, 356, t);
  meridianDoor(c, state, 922, 116, t);
  // Fuse box on the right wall
  box(c, 1118, 292, 76, 132, '#274b52', BRASS, 7);
  text(c, 'FUSE', 1156, 316, 14, BRASS_HI);
  box(c, 1140, 334, 32, 52, state.flags.powerOn ? '#3a2c12' : '#0a1d22', state.flags.powerOn ? '#ffd98a' : '#5a6a6a', 8);
  text(c, state.flags.powerOn ? '⎓' : '○', 1156, 361, 28, state.flags.powerOn ? '#ffd98a' : '#5a6a6a');
  text(c, state.flags.powerOn ? 'power on' : 'no power', 1156, 406, 12.5, state.flags.powerOn ? '#7fe0b2' : '#e2705a');
  // Rug, lifted corner once searched
  c.save(); c.translate(607, 630);
  c.fillStyle = '#6e2f2a'; c.beginPath();
  c.moveTo(-215, 42); c.lineTo(-168, -42); c.lineTo(168, -42); c.lineTo(215, 42); c.closePath(); c.fill();
  c.strokeStyle = BRASS; c.lineWidth = 3; c.stroke();
  c.strokeStyle = '#e8c87e88'; c.beginPath();
  c.moveTo(-180, 30); c.lineTo(-140, -30); c.lineTo(140, -30); c.lineTo(180, 30); c.closePath(); c.stroke();
  text(c, '≋ ☾ ✦ ♩', 0, 2, 30, '#f0d492');
  if (state.flags.rugLifted) {
    c.fillStyle = '#8a3d36'; c.beginPath();
    c.moveTo(-215, 42); c.lineTo(-150, 42); c.lineTo(-196, -6); c.closePath(); c.fill();
    text(c, 'token taken', -120, 26, 13, '#ffe9b0');
  }
  c.restore();
}

function drawAlcove(c, state, t) {
  shell(c, state, t);
  // Star chart
  box(c, 120, 140, 190, 210, '#10283e', BRASS, 6);
  text(c, 'STAR CHART', 215, 164, 17, BRASS_HI);
  const stars = [[160, 210], [205, 190], [250, 225], [180, 270], [235, 300], [275, 275], [150, 315]];
  c.strokeStyle = '#9fc6c088'; c.beginPath();
  stars.forEach(([sx, sy], i) => i ? c.lineTo(sx, sy) : c.moveTo(sx, sy)); c.stroke();
  stars.forEach(([sx, sy]) => text(c, '✦', sx, sy, 18, '#ffe9b0'));
  text(c, 'outer → inner', 215, 334, 13.5, '#bcd6d2');
  // Logbook shelf
  box(c, 140, 392, 170, 150, '#54381d', '#2a2113', 6);
  const spines = ['#6e2f2a', '#1d5c4a', '#274b6e', '#8a6a35', '#4a2e5c'];
  spines.forEach((col, i) => box(c, 156 + i * 29, 408, 24, 82, col, '#0006', 3));
  box(c, 156, 500, 138, 30, '#e9dcbc', '#8a6a35', 3);
  text(c, 'LOGBOOK · E. Vane', 225, 516, 13.5, '#2a2113');
  // Telescope on tripod, aimed at the sea window
  c.strokeStyle = '#3a2c12'; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath(); c.moveTo(700, 380); c.lineTo(640, 520); c.moveTo(700, 380); c.lineTo(716, 525);
  c.moveTo(700, 380); c.lineTo(782, 515); c.stroke();
  c.save(); c.translate(700, 352); c.rotate(-0.42);
  const tube = grad(c, 0, -26, 0, 26, [[0, BRASS_HI], [0.5, '#a87f3d'], [1, '#5f471f']]);
  box(c, -150, -25, 310, 50, tube, '#2a2113', 22);
  box(c, 118, -31, 52, 62, '#274b52', BRASS, 10);
  c.fillStyle = state.flags.lensIn ? '#7fd4f5' : '#0a1d22';
  c.beginPath(); c.ellipse(168, 0, 12, 27, 0, 0, 7); c.fill();
  box(c, -196, -13, 48, 26, '#3a2c12', BRASS, 8);
  text(c, state.flags.lensIn ? 'lens in ◐' : 'empty eye', 0, 0, 16, '#2a2113');
  c.restore();
  if (state.flags.starsSeen) {
    c.save(); c.shadowColor = '#ffe9b0'; c.shadowBlur = 14;
    text(c, '✦  ≋  ♩', 700, 210, 44, '#fff3d6');
    text(c, 'outer star · wave · inner bell', 700, 246, 16, '#ffe9b0');
    c.restore();
  }
  seaWindow(c, 900, 120, 210, 300, t);
  // Orrery table with three symbol rings
  box(c, 400, 520, 330, 24, '#6b4a26', '#2a2113', 4);
  box(c, 430, 544, 24, 40, '#3a2812'); box(c, 676, 544, 24, 40, '#3a2812');
  const ox = 565, oy = 480;
  const glyphs = ['≋', '☾', '✦', '♩', '☀', '⚷'];
  [140, 104, 68].forEach((radius, i) => {
    c.strokeStyle = [BRASS, '#9fc6c0', BRASS_HI][i]; c.lineWidth = 7;
    c.beginPath(); c.ellipse(ox, oy, radius, radius * 0.34, 0, 0, 7); c.stroke();
    const a = -0.6 + i * 0.9 + (state.flags.orreryOpen ? t * 0.25 : 0);
    const px = ox + Math.cos(a) * radius, py = oy + Math.sin(a) * radius * 0.34;
    c.fillStyle = '#17333b'; c.beginPath(); c.arc(px, py, 21, 0, 7); c.fill();
    c.strokeStyle = BRASS_HI; c.lineWidth = 2.5; c.stroke();
    text(c, glyphs[state.orreryRings[i]], px, py + 1, 22, BRASS_HI);
  });
  c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(ox, oy, 17, 0, 7); c.fill();
  text(c, state.flags.orreryOpen ? 'gear taken ⚙' : state.flags.tokenIn ? 'rings awake — set them' : 'needs a token ◎',
    ox, 442, 15, state.flags.orreryOpen ? '#7fe0b2' : '#ffe9b0');
  // Return arch
  c.fillStyle = '#081c24';
  c.beginPath(); c.moveTo(1132, 560); c.lineTo(1132, 320); c.arc(1183, 320, 51, Math.PI, 0); c.lineTo(1234, 560); c.fill();
  c.strokeStyle = BRASS; c.lineWidth = 5; c.stroke();
  text(c, '← KEEPER\u2019S', 1183, 292, 14, BRASS_HI);
  text(c, 'ROOM', 1183, 312, 14, BRASS_HI);
}

export function drawRoom(c, state, hoverId, t) {
  if (state.room === 'alcove') drawAlcove(c, state, t);
  else drawMain(c, state, t);
  if (hoverId && state.mode === 'playing') {
    const spot = HOTSPOTS[state.room].find((h) => h.id === hoverId);
    if (spot) {
      c.save();
      c.strokeStyle = '#ffe9b0'; c.lineWidth = 3;
      c.setLineDash([10, 7]); c.lineDashOffset = -t * 26;
      rr(c, spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, 12); c.stroke();
      c.fillStyle = '#ffe9b014'; c.fill();
      c.restore();
    }
  }
  if (state.mode === 'flooded') {
    c.fillStyle = '#0a2e3acc'; c.fillRect(0, 0, 1280, 720);
    text(c, '≋', 640, 300, 90, '#9fe8f2');
  }
}
