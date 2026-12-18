// The table: wood rail, green-black felt, two vault panels, the rotating
// trump wheel, wager chips, both hands, ledger column and counters row.
import { G, trumpSuit, nextTrumpSuit, scheduledTrump, handsRevealed, isLegal, trickWinner, START_LIFE, MAX_COMBO } from './state.js';
import { SUITS, FACE_POWERS } from './cards.js';
import { rr, text, drawCard, drawChipStack } from './render-cards.js';

export const W = 1280, H = 720;
export function button(ctx, x, y, w, h, label, action, opts = {}) {
  const { fill = '#7c2d12', color = '#ffe9a8', size = 17, disabled = false } = opts;
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, disabled ? '#3a3f4a' : fill);
  grad.addColorStop(1, disabled ? '#23262e' : '#431407');
  rr(ctx, x, y, w, h, 10); ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = disabled ? '#555' : '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, size, disabled ? '#9aa' : color, 'center', 900, 'Arial, sans-serif');
  if (!disabled) G.buttons.push({ x, y, w, h, action });
}
export function playerCardRects() {
  const hand = G.you.hand, n = hand.length;
  const cw = n > 6 ? 108 : 122, ch = cw * 1.42;
  const spacing = n > 1 ? (n <= 4 ? 136 : n === 5 ? 126 : n === 6 ? 112 : 100) : 0;
  const total = spacing * (n - 1) + cw;
  const x0 = 640 - total / 2, y = 480;
  return hand.map((card, i) => ({ card, x: x0 + i * spacing, y: y + Math.abs(i - (n - 1) / 2) * 4, w: cw, h: ch, angle: (i - (n - 1) / 2) * 0.035 }));
}
function opponentCardRects() {
  const hand = G.croupier.hand, n = hand.length;
  const cw = n > 6 ? 90 : 100, ch = cw * 1.42;
  const spacing = n > 1 ? (n <= 4 ? 114 : n === 5 ? 106 : n === 6 ? 96 : 86) : 0;
  const total = spacing * (n - 1) + cw;
  const x0 = 640 - total / 2, y = 82;
  return hand.map((card, i) => ({ card, x: x0 + i * spacing, y: y + Math.abs(i - (n - 1) / 2) * 3, w: cw, h: ch, angle: (i - (n - 1) / 2) * -0.03 }));
}
export function drawBackground(ctx) {
  const bg = ctx.createRadialGradient(640, 340, 120, 640, 360, 820);
  bg.addColorStop(0, '#14532d'); bg.addColorStop(0.55, '#0c3524'); bg.addColorStop(1, '#04150d');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  // suit watermark lattice on the felt
  ctx.save(); ctx.globalAlpha = 0.055; ctx.fillStyle = '#ffe9a8';
  ctx.font = '44px Georgia, serif'; ctx.textAlign = 'center';
  for (let row = 0; row < 8; row++)
    for (let col = 0; col < 14; col++)
      ctx.fillText(SUITS[(row + col) % 4].glyph, 70 + col * 92 + (row % 2) * 44, 70 + row * 92);
  ctx.restore();
  // wood rail
  ctx.strokeStyle = '#5b3413'; ctx.lineWidth = 26; rr(ctx, 13, 13, W - 26, H - 26, 34); ctx.stroke();
  ctx.strokeStyle = '#8a5a24'; ctx.lineWidth = 4; rr(ctx, 28, 28, W - 56, H - 56, 26); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,209,102,.55)'; ctx.lineWidth = 2; rr(ctx, 36, 36, W - 72, H - 72, 22); ctx.stroke();
  // drifting ember motes (deterministic positions, gentle sine drift)
  for (let i = 0; i < 46; i++) {
    const mx = (i * 173) % 1280, my = (i * 97) % 720;
    const dx = Math.sin(G.time * 0.7 + i * 1.7) * 9, dy = Math.cos(G.time * 0.5 + i * 2.3) * 7;
    ctx.beginPath(); ctx.arc(mx + dx, my + dy, 1.4 + (i % 3), 0, 7);
    ctx.fillStyle = `rgba(255,${150 + (i % 4) * 24},70,${0.16 + (i % 5) * 0.05})`; ctx.fill();
  }
  // vignette
  const vig = ctx.createRadialGradient(640, 360, 420, 640, 360, 860);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,.42)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
  // hanging lamp glows
  for (const lx of [320, 640, 960]) {
    const lamp = ctx.createRadialGradient(lx, 30, 8, lx, 30, 260);
    lamp.addColorStop(0, 'rgba(255,190,90,.30)'); lamp.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = lamp; ctx.fillRect(lx - 260, 0, 520, 300);
    ctx.beginPath(); ctx.arc(lx, 34, 13, 0, 7); ctx.fillStyle = '#ffd166'; ctx.fill();
    ctx.strokeStyle = '#7c4a03'; ctx.lineWidth = 3; ctx.stroke();
  }
}
function panel(ctx, x, y, w, h, title) {
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, 'rgba(24,16,8,.94)'); grad.addColorStop(1, 'rgba(10,8,6,.94)');
  rr(ctx, x, y, w, h, 14); ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = '#c9932f'; ctx.lineWidth = 2; ctx.stroke();
  rr(ctx, x + 5, y + 5, w - 10, h - 10, 10);
  ctx.strokeStyle = 'rgba(255,209,102,.35)'; ctx.lineWidth = 1; ctx.stroke();
  if (title) text(ctx, title, x + w / 2, y + 20, 15, '#ffd166', 'center', 900, 'Arial, sans-serif');
}
function lifeBar(ctx, x, y, w, life, color) {
  rr(ctx, x, y, w, 16, 8); ctx.fillStyle = '#1c1410'; ctx.fill();
  const frac = Math.max(0, life) / START_LIFE;
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, color); grad.addColorStop(1, '#ffd166');
  rr(ctx, x + 2, y + 2, Math.max(0, (w - 4) * frac), 12, 6); ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,.7)'; ctx.lineWidth = 1.5; rr(ctx, x, y, w, 16, 8); ctx.stroke();
  for (let i = 1; i < 4; i++) { ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(x + (w / 4) * i, y + 2, 2, 12); }
}
function trickPips(ctx, x, y, won, bid, color) {
  for (let i = 0; i < 8; i++) {
    ctx.beginPath(); ctx.arc(x + i * 21, y, 8, 0, 7);
    ctx.fillStyle = i < won ? color : 'rgba(255,255,255,.14)'; ctx.fill();
    ctx.strokeStyle = bid !== null && i === bid - 1 ? '#ffd166' : 'rgba(255,255,255,.35)';
    ctx.lineWidth = bid !== null && i === bid - 1 ? 3 : 1.2; ctx.stroke();
  }
}
function comboMeter(ctx, x, y, combo, shield) {
  text(ctx, 'COMBO', x, y - 16, 12, '#ffb35c', 'left', 900, 'Arial, sans-serif');
  for (let i = 0; i < MAX_COMBO; i++) {
    const fx = x + 13 + i * 33;
    const lit = combo > i;
    ctx.save(); ctx.translate(fx, y + 12);
    ctx.beginPath();
    ctx.moveTo(0, -20 - (lit ? 5 + Math.sin(G.time * 9 + i) * 3 : 0));
    ctx.quadraticCurveTo(13, -4, 9, 10); ctx.quadraticCurveTo(4, 19, 0, 19);
    ctx.quadraticCurveTo(-10, 14, -9, 2); ctx.quadraticCurveTo(-8, -8, 0, -20);
    ctx.fillStyle = lit ? (i >= 2 ? '#ff5d2e' : '#ff9f1c') : 'rgba(255,255,255,.13)';
    ctx.fill();
    if (lit) { ctx.beginPath(); ctx.arc(0, 9, 5, 0, 7); ctx.fillStyle = '#ffe29a'; ctx.fill(); }
    ctx.restore();
  }
  text(ctx, combo ? `x${combo}` : '—', x + 148, y + 10, 24, combo >= 2 ? '#ff7a59' : '#cbb', 'center', 900, 'Arial, sans-serif');
  if (shield) text(ctx, '🛡 SHIELD', x + 84, y + 42, 13, '#7be495', 'center', 900, 'Arial, sans-serif');
}
export function drawAutomaton(ctx, cx, cy, s, mood = 'smug') {
  // Brass croupier head: dome, rivets, glowing eyes, grille mouth, bow tie.
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  const brass = ctx.createRadialGradient(-18, -26, 8, 0, 0, 62);
  brass.addColorStop(0, '#ffe29a'); brass.addColorStop(0.6, '#c9932f'); brass.addColorStop(1, '#7c4a03');
  ctx.beginPath(); ctx.arc(0, 0, 52, 0, 7); ctx.fillStyle = brass; ctx.fill();
  ctx.strokeStyle = '#4a2a00'; ctx.lineWidth = 3; ctx.stroke();
  // top hat with ember band
  ctx.fillStyle = '#241233';
  rr(ctx, -30, -92, 60, 44, 6); ctx.fill(); ctx.strokeStyle = '#0d0618'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#e5484d'; ctx.fillRect(-30, -60, 60, 10);
  ctx.beginPath(); ctx.ellipse(0, -47, 46, 10, 0, 0, 7); ctx.fillStyle = '#2e1a42'; ctx.fill(); ctx.stroke();
  text(ctx, '♥', 0, -74, 22, '#ffb35c');
  // gear ears
  for (const dx of [-56, 56]) {
    ctx.save(); ctx.translate(dx, 2);
    ctx.fillStyle = '#8a5a24';
    for (let i = 0; i < 8; i++) { ctx.save(); ctx.rotate(i * Math.PI / 4); ctx.fillRect(-4, -17, 8, 10); ctx.restore(); }
    ctx.beginPath(); ctx.arc(0, 0, 12, 0, 7); ctx.fillStyle = '#c9932f'; ctx.fill();
    ctx.strokeStyle = '#4a2a00'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 4, 0, 7); ctx.fillStyle = '#4a2a00'; ctx.fill();
    ctx.restore();
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath(); ctx.arc(Math.cos(a) * 45, Math.sin(a) * 45, 3.4, 0, 7);
    ctx.fillStyle = '#5b3413'; ctx.fill();
  }
  const eyeY = mood === 'beaten' ? 2 : -8;
  for (const dx of [-19, 19]) {
    ctx.beginPath(); ctx.arc(dx, eyeY, 10, 0, 7); ctx.fillStyle = '#1c1410'; ctx.fill();
    ctx.beginPath(); ctx.arc(dx, eyeY, 5.5, 0, 7);
    ctx.fillStyle = mood === 'beaten' ? '#666' : '#ffb35c'; ctx.fill();
    ctx.beginPath(); ctx.arc(dx - 2, eyeY - 2, 2, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
  }
  // monocle over his left eye
  ctx.beginPath(); ctx.arc(19, eyeY, 16, 0, 7);
  ctx.strokeStyle = '#ffe29a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(30, eyeY + 12); ctx.quadraticCurveTo(44, 26, 36, 48);
  ctx.strokeStyle = 'rgba(255,226,154,.8)'; ctx.lineWidth = 2; ctx.stroke();
  // grille mouth
  rr(ctx, -24, 16, 48, 18, 8); ctx.fillStyle = '#2a1a08'; ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 9, 18); ctx.lineTo(i * 9, 32); ctx.stroke(); }
  if (mood === 'smug') { ctx.beginPath(); ctx.arc(0, 8, 30, 0.25, Math.PI - 0.25); ctx.strokeStyle = '#4a2a00'; ctx.lineWidth = 3; ctx.stroke(); }
  // bow tie
  ctx.fillStyle = '#8f1d2c';
  ctx.beginPath(); ctx.moveTo(0, 56); ctx.lineTo(-30, 44); ctx.lineTo(-30, 70); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, 56); ctx.lineTo(30, 44); ctx.lineTo(30, 70); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(0, 56, 8, 0, 7); ctx.fillStyle = '#e5484d'; ctx.fill();
  ctx.restore();
}
function sidePanel(ctx, x, side, isYou) {
  panel(ctx, x, 52, 188, 600, isYou ? 'YOUR VAULT' : 'CROUPIER VAULT');
  if (!isYou) drawAutomaton(ctx, x + 94, 136, 0.58, G.phase === 'win' ? 'beaten' : 'smug');
  else {
    // your vault door: brass ring + spokes
    ctx.beginPath(); ctx.arc(x + 94, 122, 42, 0, 7);
    const vg = ctx.createRadialGradient(x + 78, 104, 6, x + 94, 122, 46);
    vg.addColorStop(0, '#ffe29a'); vg.addColorStop(1, '#7c4a03');
    ctx.fillStyle = vg; ctx.fill(); ctx.strokeStyle = '#4a2a00'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 94, 122, 27, 0, 7); ctx.fillStyle = '#1c1410'; ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + 0.4;
      ctx.beginPath(); ctx.moveTo(x + 94, 122);
      ctx.lineTo(x + 94 + Math.cos(a) * 26, 122 + Math.sin(a) * 26); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(x + 94, 122, 8, 0, 7); ctx.fillStyle = '#ffd166'; ctx.fill();
  }
  const top = 176;
  text(ctx, String(Math.max(0, side.life)), x + 58, top + 18, 56, isYou ? '#7be495' : '#ff7a59', 'center', 900, 'Arial, sans-serif');
  text(ctx, '/ 24 LIFE', x + 126, top + 28, 15, '#e8d5ae', 'center', 900, 'Arial, sans-serif');
  lifeBar(ctx, x + 16, top + 54, 156, side.life, isYou ? '#2f9e5f' : '#e5484d');
  text(ctx, 'BID', x + 40, top + 94, 13, '#ffd166', 'center', 900, 'Arial, sans-serif');
  text(ctx, side.bid === null ? '?' : String(side.bid), x + 40, top + 126, 42, '#fff8e1', 'center', 900, 'Arial, sans-serif');
  text(ctx, 'TRICKS', x + 132, top + 94, 13, '#ffd166', 'center', 900, 'Arial, sans-serif');
  text(ctx, String(side.tricks), x + 132, top + 126, 42, '#fff8e1', 'center', 900, 'Arial, sans-serif');
  trickPips(ctx, x + 24, top + 162, side.tricks, side.bid, isYou ? '#7be495' : '#ff7a59');
  text(ctx, 'gold ring = bid target', x + 94, top + 184, 11, '#b8a888', 'center', 700, 'Arial, sans-serif');
  comboMeter(ctx, x + 14, top + 216, side.combo, side.shield);
  text(ctx, `SCORE ${side.score}`, x + 94, top + 278, 27, '#ffe9a8', 'center', 900, 'Arial, sans-serif');
  text(ctx, `${side.shards} SHARDS · EXACT ${side.exactBids}`, x + 94, top + 308, 15, '#ffd166', 'center', 900, 'Arial, sans-serif');
  if (isYou) {
    const need = side.bid === null ? null : side.bid - side.tricks;
    rr(ctx, x + 14, top + 330, 160, 62, 12);
    ctx.fillStyle = need === 0 ? '#14532d' : '#431407'; ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5; ctx.stroke();
    text(ctx, need === null ? 'BID 0-8' : need > 0 ? `NEED ${need} MORE` : need === 0 ? 'ON YOUR BID!' : `${-need} OVER!`,
      x + 94, top + 352, 21, '#ffe9a8', 'center', 900, 'Arial, sans-serif');
    text(ctx, 'EXACT BID PAYS x3', x + 94, top + 378, 16, '#7be495', 'center', 900, 'Arial, sans-serif');
    text(ctx, G.stamps.length ? `STAMPS ${G.stamps.length}/9` : 'STAMPS 0/9', x + 94, top + 418, 17, '#ffd166', 'center', 900, 'Arial, sans-serif');
    text(ctx, G.stamps[G.stamps.length - 1] || 'earn exact / combo', x + 94, top + 444, 15, '#e8d5ae', 'center', 900, 'Arial, sans-serif');
  } else {
    const need = side.bid === null ? null : side.bid - side.tricks;
    rr(ctx, x + 14, top + 330, 160, 62, 12);
    ctx.fillStyle = '#2a0a12'; ctx.fill();
    ctx.strokeStyle = '#ff7a59'; ctx.lineWidth = 2.5; ctx.stroke();
    text(ctx, need === null ? 'SIZING BID' : need <= 0 ? 'BID MADE' : `HUNTS ${need} MORE`,
      x + 94, top + 352, 20, '#ffb3a0', 'center', 900, 'Arial, sans-serif');
    text(ctx, 'MISS = VAULT BURNS', x + 94, top + 378, 15, '#ff7a59', 'center', 900, 'Arial, sans-serif');
    text(ctx, '12 FACE POWERS', x + 94, top + 418, 17, '#ffd166', 'center', 900, 'Arial, sans-serif');
    text(ctx, 'J shield · Q holds · K tithe', x + 94, top + 444, 14, '#e8d5ae', 'center', 900, 'Arial, sans-serif');
  }
}
export function drawTrumpWheel(ctx, cx, cy, r) {
  const trump = trumpSuit();
  ctx.save(); ctx.translate(cx, cy);
  ctx.beginPath(); ctx.arc(0, 0, r + 12, 0, 7);
  ctx.fillStyle = 'rgba(10,8,6,.88)'; ctx.fill();
  ctx.strokeStyle = '#c9932f'; ctx.lineWidth = 4; ctx.stroke();
  const spin = G.wheelSpin > 0 ? Math.sin(G.wheelSpin * Math.PI) * 0.5 : 0;
  for (let i = 0; i < 4; i++) {
    const a0 = -Math.PI / 2 + i * Math.PI / 2 - Math.PI / 4 + spin;
    const a1 = a0 + Math.PI / 2;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, a0, a1); ctx.closePath();
    const grad = ctx.createRadialGradient(0, 0, 8, 0, 0, r);
    grad.addColorStop(0, i === trump ? SUITS[i].glow : '#2a2118');
    grad.addColorStop(1, i === trump ? SUITS[i].color : '#171208');
    ctx.fillStyle = grad; ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = i === trump ? 4 : 1.5; ctx.stroke();
    const mid = (a0 + a1) / 2;
    text(ctx, SUITS[i].glyph, Math.cos(mid) * r * 0.66, Math.sin(mid) * r * 0.66, i === trump ? 44 : 30,
      i === trump ? '#fff8e1' : SUITS[i].glow);
  }
  ctx.beginPath(); ctx.arc(0, 0, r * 0.34, 0, 7);
  ctx.fillStyle = '#1c1410'; ctx.fill(); ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, 'TRUMP', 0, -12, 13, '#ffd166', 'center', 900, 'Arial, sans-serif');
  text(ctx, SUITS[trump].name, 0, 10, 17, '#fff8e1', 'center', 900, 'Arial, sans-serif');
  // pointer at top
  ctx.beginPath(); ctx.moveTo(-11, -r - 18); ctx.lineTo(11, -r - 18); ctx.lineTo(0, -r - 2); ctx.closePath();
  ctx.fillStyle = '#ffd166'; ctx.fill();
  ctx.restore();
  text(ctx, G.holdTrump ? `QUEEN HOLDS ${SUITS[trumpSuit()].glyph} ${SUITS[trumpSuit()].name}` : `next ${SUITS[nextTrumpSuit()].glyph} ${SUITS[nextTrumpSuit()].name}`,
    cx, cy + r + 24, 14, '#ffe9a8', 'center', 900, 'Arial, sans-serif');
}
function drawCounters(ctx) {
  const items = [
    [`ROUND ${G.round}`, '#ffe9a8'], [`TRICK ${Math.min(G.trick, 8)}/8`, '#fff'],
    [`TRUMP ${SUITS[trumpSuit()].glyph} ${SUITS[trumpSuit()].name}`, SUITS[trumpSuit()].glow],
    [`DECK ${G.deck.length}`, '#cfe8ff'], [`DISCARD ${G.discard.length}`, '#b8a888'],
    [`BEST COMBO ${G.stats.bestCombo ? 'x' + G.stats.bestCombo : '—'}`, '#ff9f1c'],
    [`EXACT BIDS ${G.you.exactBids}-${G.croupier.exactBids}`, '#7be495'],
  ];
  let x = 214;
  for (const [label, color] of items) {
    const w = label.length * 9.6 + 18;
    rr(ctx, x, 44, w, 30, 9); ctx.fillStyle = 'rgba(8,6,4,.82)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,209,102,.55)'; ctx.lineWidth = 1.5; ctx.stroke();
    text(ctx, label, x + w / 2, 60, 15, color, 'center', 900, 'Arial, sans-serif');
    x += w + 8;
  }
}
function trumpRotationPanel(ctx, x, y) {
  panel(ctx, x, y, 174, 150, 'TRUMP ROTATION');
  for (let t = 1; t <= 8; t++) {
    const suit = scheduledTrump(t);
    const cx = x + 26 + ((t - 1) % 4) * 41, cy = y + 58 + Math.floor((t - 1) / 4) * 52;
    const current = t === G.trick;
    ctx.beginPath(); ctx.arc(cx, cy, 19, 0, 7);
    ctx.fillStyle = current ? SUITS[suit].color : t < G.trick ? 'rgba(255,255,255,.16)' : 'rgba(8,6,4,.8)';
    ctx.fill();
    ctx.strokeStyle = current ? '#fff3c4' : 'rgba(255,209,102,.55)';
    ctx.lineWidth = current ? 3.5 : 1.5; ctx.stroke();
    text(ctx, SUITS[suit].glyph, cx, cy - 4, 19, current ? '#fff' : SUITS[suit].glow);
    text(ctx, `T${t}`, cx, cy + 12, 9.5, current ? '#fff' : '#b8a888', 'center', 900, 'Arial, sans-serif');
  }
  text(ctx, 'wheel turns every trick', x + 87, y + 136, 12, '#b8a888', 'center', 800, 'Arial, sans-serif');
}
function bidRacePanel(ctx, x, y) {
  panel(ctx, x, y, 174, 104, 'BID RACE');
  const rows = [['YOU', G.you, '#7be495'], ['HIM', G.croupier, '#ff7a59']];
  rows.forEach(([name, side, color], i) => {
    const yy = y + 44 + i * 32;
    text(ctx, name, x + 30, yy, 14, color, 'center', 900, 'Arial, sans-serif');
    rr(ctx, x + 56, yy - 9, 78, 18, 9); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fill();
    const frac = side.bid ? Math.min(1, side.tricks / side.bid) : 0;
    if (frac > 0) { rr(ctx, x + 58, yy - 7, 74 * frac, 14, 7); ctx.fillStyle = color; ctx.fill(); }
    text(ctx, `${side.tricks}/${side.bid ?? '?'}`, x + 152, yy, 16, '#fff8e1', 'center', 900, 'Arial, sans-serif');
  });
  text(ctx, 'exact = x3, miss = vault burns', x + 87, y + 94, 11.5, '#b8a888', 'center', 800, 'Arial, sans-serif');
}
function payoutPanel(ctx, x, y) {
  panel(ctx, x, y, 174, 150, 'EXACT PAYOUT');
  const need = G.you.bid === null ? null : G.you.bid - G.you.tricks;
  text(ctx, need === null ? 'bid to see payout' : need > 0 ? `need ${need} more` : need === 0 ? 'ON YOUR BID — hold!' : `${-need} over your bid!`,
    x + 87, y + 48, 19, need === 0 ? '#7be495' : '#ffe9a8', 'center', 900, 'Arial, sans-serif');
  text(ctx, G.you.roundPoints ? `banked ${G.you.roundPoints} \u2192 ${G.you.roundPoints * 3}` : 'score TRIPLES', x + 87, y + 80, 17, '#ffd166', 'center', 900, 'Arial, sans-serif');
  text(ctx, G.you.bid === null ? '' : `exact burns vault ${2 + G.you.bid}`, x + 87, y + 108, 16, '#ff7a59', 'center', 900, 'Arial, sans-serif');
  text(ctx, `combo x${Math.max(1, G.you.combo)}: ${10 * Math.max(1, G.you.combo)}/trick`, x + 87, y + 134, 15, '#ff9f1c', 'center', 900, 'Arial, sans-serif');
}
export function drawTable(ctx) {
  drawBackground(ctx);
  sidePanel(ctx, 14, G.you, true);
  sidePanel(ctx, 1078, G.croupier, false);
  drawCounters(ctx);
  const revealed = handsRevealed();
  text(ctx, revealed ? (G.phase === 'audit' ? 'CROUPIER HAND — REVEALED BY LEDGER AUDIT' : 'CROUPIER HAND — REVEALED BY PEEK') : `CROUPIER HAND \u00b7 ${G.croupier.hand.length} CARDS`,
    640, 86, 14, revealed ? '#ffd166' : '#b8a888', 'center', 900, 'Arial, sans-serif');
  const dealP = Math.min(1, Math.max(0, (G.time - G.dealAt) / 0.7));
  opponentCardRects().forEach((r, i) => {
    const p = Math.min(1, Math.max(0, dealP * 1.6 - i * 0.07));
    drawCard(ctx, r.x, r.y + 12 - (1 - p) * 46, r.w, r.h, r.card,
      { faceDown: !revealed, trump: revealed && r.card.suit === trumpSuit(), angle: r.angle + (1 - p) * 0.25 });
  });
  // centre side systems: no empty felt
  trumpRotationPanel(ctx, 214, 218);
  bidRacePanel(ctx, 214, 372);
  payoutPanel(ctx, 892, 218);
  panel(ctx, 892, 372, 174, 104, 'DECK & DISCARD');
  if (G.deck.length) drawCard(ctx, 916, 396, 46, 65, G.deck[0], { faceDown: true, angle: -0.05 });
  text(ctx, `DECK ${G.deck.length}`, 939, 470, 13, '#cfe8ff', 'center', 900, 'Arial, sans-serif');
  if (G.discard.length) drawCard(ctx, 994, 396, 46, 65, G.discard[G.discard.length - 1], { angle: 0.05 });
  else { rr(ctx, 994, 396, 46, 65, 8); ctx.strokeStyle = 'rgba(255,209,102,.4)'; ctx.lineWidth = 2; ctx.stroke(); }
  text(ctx, `DISCARD ${G.discard.length}`, 1017, 470, 13, '#b8a888', 'center', 900, 'Arial, sans-serif');
  // felt oval + open ledger book under the wheel
  ctx.beginPath(); ctx.ellipse(640, 368, 248, 132, 0, 0, 7);
  ctx.strokeStyle = 'rgba(255,209,102,.35)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(640, 368, 232, 120, 0, 0, 7);
  ctx.strokeStyle = 'rgba(255,255,255,.10)'; ctx.lineWidth = 2; ctx.stroke();
  // trump wheel + played cards + wager chips
  drawTrumpWheel(ctx, 640, 368, 78);
  const playP = Math.min(1, Math.max(0, (G.time - G.playedAt) / 0.35));
  const slide = (1 - playP) * (1 - playP);
  if (G.led) {
    const mine = G.led.by === 'you';
    const isLatest = !G.reply;
    drawCard(ctx, (mine ? 396 : 760) + (isLatest ? slide * (mine ? -60 : 60) : 0),
      272 + (isLatest ? slide * (mine ? 130 : -130) : 0), 124, 176, G.led.card,
      { trump: G.led.card.suit === trumpSuit(), angle: mine ? -0.05 : 0.05 });
    text(ctx, mine ? 'YOUR LEAD' : 'CROUPIER LEADS', mine ? 458 : 822, 464, 17, '#ffe9a8', 'center', 900, 'Arial, sans-serif');
  }
  if (G.reply) {
    const mine = G.reply.by === 'you';
    drawCard(ctx, (mine ? 396 : 760) + slide * (mine ? -60 : 60),
      272 + slide * (mine ? 130 : -130), 124, 176, G.reply.card,
      { trump: G.reply.card.suit === trumpSuit(), angle: mine ? -0.05 : 0.05 });
    text(ctx, mine ? 'YOUR REPLY' : 'HIS REPLY', mine ? 458 : 822, 464, 17, '#ffe9a8', 'center', 900, 'Arial, sans-serif');
  }
  if (G.phase === 'trickEnd' && G.led && G.reply) {
    const winner = trickWinner();
    const wx = winner === 'you' ? 396 : 760;
    ctx.save();
    ctx.shadowColor = 'rgba(255,170,40,.95)'; ctx.shadowBlur = 30;
    rr(ctx, wx - 4, 268, 132, 184, 14);
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();
  }
  drawChipStack(ctx, 548, 442, G.you.bid || 0, '#2f9e5f', `BID ${G.you.bid ?? '?'}`);
  drawChipStack(ctx, 732, 442, G.croupier.bid || 0, '#8f1d2c', `BID ${G.croupier.bid ?? '?'}`);
  if (G.toast && G.time < G.toastUntil) {
    rr(ctx, 392, 206, 496, 64, 14);
    ctx.fillStyle = 'rgba(20,10,4,.94)'; ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5; ctx.stroke();
    text(ctx, G.toast, 640, 228, 19, '#ffd166', 'center', 900, 'Arial, sans-serif');
    text(ctx, G.toastSub, 640, 254, 15, '#fff3c4', 'center', 700, 'Arial, sans-serif');
  }
  const rects = playerCardRects();
  rects.forEach((r, i) => {
    const legal = G.phase === 'play' && G.turn === 'you' && isLegal('you', r.card);
    const p = Math.min(1, Math.max(0, dealP * 1.6 - i * 0.07));
    drawCard(ctx, r.x, r.y + (1 - p) * 60, r.w, r.h, r.card, {
      trump: r.card.suit === trumpSuit(),
      selected: i === G.selected && G.phase === 'play',
      dim: G.phase === 'play' && G.turn === 'you' && !legal,
      angle: r.angle, lift: i === G.hover || i === G.selected ? 14 : 0,
    });
  });
  if (G.hover >= 0 && G.you.hand[G.hover] && G.phase === 'play') {
    const c = G.you.hand[G.hover];
    const r = rects[G.hover];
    const label = `${['','', '2','3','4','5','6','7','8','9','10','J','Q','K','A'][c.rank]} of ${SUITS[c.suit].name} \u00b7 cost ${c.cost}${c.suit === trumpSuit() ? ' \u00b7 TRUMP' : ''}${c.rank >= 11 && c.rank <= 13 ? ' \u00b7 ' + FACE_POWERS[c.rank].name : ''}`;
    const tw = label.length * 8.4 + 24;
    const tx = Math.max(220, Math.min(1060 - tw, r.x + r.w / 2 - tw / 2));
    rr(ctx, tx, 452, tw, 30, 9); ctx.fillStyle = 'rgba(20,10,4,.95)'; ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, label, tx + tw / 2, 468, 15, '#ffe9a8', 'center', 900, 'Arial, sans-serif');
  }
  rr(ctx, 214, 664, 852, 46, 12); ctx.fillStyle = 'rgba(8,6,4,.85)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,.5)'; ctx.lineWidth = 1.5; ctx.stroke();
  button(ctx, 226, 670, 148, 34, 'PEEK \u00b7 3\u25c6 (P)', 'peek', { size: 14, disabled: G.you.shards < 3 || G.phase !== 'play' });
  button(ctx, 384, 670, 148, 34, 'MEND +2 \u00b7 5\u25c6 (E)', 'heal', { size: 14, disabled: G.you.shards < 5 });
  button(ctx, 542, 670, 104, 34, 'HELP (?)', 'help', { size: 14 });
  button(ctx, 656, 670, 124, 34, G.muted ? 'SOUND OFF (M)' : 'SOUND ON (M)', 'mute', { size: 14 });
  text(ctx, 'click / \u2190\u2192+Enter \u00b7 exact x3', 932, 688, 14, '#e8d5ae', 'center', 800, 'Arial, sans-serif');
  for (const p of G.particles) {
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7);
    ctx.fillStyle = `rgba(255,${140 + Math.floor(p.life * 80)},60,${Math.min(1, p.life)})`; ctx.fill();
  }
}
