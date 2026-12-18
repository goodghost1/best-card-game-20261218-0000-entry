// Dimensional card rendering: gradient stock, bevel, big corner rank + suit,
// centre pip art (crowns for face cards), ember-cost chip, trump glow.
import { SUITS, rankLabel, FACE_POWERS } from './cards.js';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export function text(ctx, str, x, y, size, color, align = 'center', weight = 800, font = 'Georgia, serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function drawCrown(ctx, cx, cy, s, color) {
  ctx.fillStyle = color; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - s, cy + s * 0.55);
  ctx.lineTo(cx - s, cy - s * 0.35); ctx.lineTo(cx - s * 0.45, cy + s * 0.05);
  ctx.lineTo(cx, cy - s * 0.75); ctx.lineTo(cx + s * 0.45, cy + s * 0.05);
  ctx.lineTo(cx + s, cy - s * 0.35); ctx.lineTo(cx + s, cy + s * 0.55);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff3c4';
  for (const dx of [-0.62, 0, 0.62]) { ctx.beginPath(); ctx.arc(cx + dx * s, cy + s * 0.28, s * 0.13, 0, 7); ctx.fill(); }
}
function pipLayout(rank) {
  const layouts = {
    2: [[0, -1], [0, 1]], 3: [[0, -1], [0, 0], [0, 1]],
    4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
    5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
    6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
    7: [[-1, -1], [1, -1], [0, -0.5], [-1, 0], [1, 0], [-1, 1], [1, 1]],
    8: [[-1, -1], [1, -1], [-1, -0.33], [1, -0.33], [-1, 0.33], [1, 0.33], [-1, 1], [1, 1]],
    9: [[-1, -1], [1, -1], [-1, -0.33], [1, -0.33], [0, 0], [-1, 0.33], [1, 0.33], [-1, 1], [1, 1]],
    10: [[-1, -1], [1, -1], [0, -0.66], [-1, -0.33], [1, -0.33], [-1, 0.33], [1, 0.33], [0, 0.66], [-1, 1], [1, 1]],
  };
  return layouts[rank] || [];
}
export function drawCard(ctx, x, y, w, h, card, opts = {}) {
  const { faceDown = false, trump = false, selected = false, dim = false, angle = 0, lift = 0 } = opts;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2 - lift);
  ctx.rotate(angle);
  ctx.translate(-w / 2, -h / 2);
  // shadow + glow
  ctx.shadowColor = trump ? 'rgba(255,170,40,.95)' : 'rgba(0,0,0,.55)';
  ctx.shadowBlur = trump ? 26 : 14; ctx.shadowOffsetY = 6;
  const grad = ctx.createLinearGradient(0, 0, w, h);
  if (faceDown) { grad.addColorStop(0, '#3b1d4e'); grad.addColorStop(0.55, '#241233'); grad.addColorStop(1, '#160a24'); }
  else { grad.addColorStop(0, '#fffdf4'); grad.addColorStop(0.55, '#f7ecd2'); grad.addColorStop(1, '#e8d5ae'); }
  rr(ctx, 0, 0, w, h, 10); ctx.fillStyle = grad; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.lineWidth = selected ? 4 : 2;
  ctx.strokeStyle = selected ? '#ffd166' : trump ? '#ff9f1c' : 'rgba(60,40,10,.55)';
  rr(ctx, 1, 1, w - 2, h - 2, 9); ctx.stroke();
  if (faceDown) {
    ctx.strokeStyle = 'rgba(255,209,102,.75)'; ctx.lineWidth = 2;
    rr(ctx, 7, 7, w - 14, h - 14, 7); ctx.stroke();
    // ledger-flame back: concentric diamonds + flame glyph
    for (let i = 0; i < 3; i++) {
      const inset = 14 + i * 9;
      ctx.strokeStyle = `rgba(255,${150 + i * 30},80,${0.75 - i * 0.18})`;
      ctx.beginPath();
      ctx.moveTo(w / 2, inset); ctx.lineTo(w - inset, h / 2);
      ctx.lineTo(w / 2, h - inset); ctx.lineTo(inset, h / 2);
      ctx.closePath(); ctx.stroke();
    }
    text(ctx, '♨', w / 2, h / 2 - 4, Math.min(44, w * 0.5), '#ffb35c');
    text(ctx, 'EMBER', w / 2, h - 16, 10, '#ffd166', 'center', 800, 'Arial, sans-serif');
    ctx.restore(); return;
  }
  const suit = SUITS[card.suit];
  const label = rankLabel(card.rank);
  // corner rank + suit, top-left and flipped bottom-right: readable shrunk
  const corner = Math.max(18, w * (label === '10' ? 0.235 : 0.29));
  text(ctx, label, 19, 20, corner, suit.dark);
  text(ctx, suit.glyph, 19, 20 + corner * 0.95, corner * 0.92, suit.color);
  if (card.rank <= 10) {
    ctx.save(); ctx.translate(w, h); ctx.rotate(Math.PI);
    text(ctx, label, 19, 20, corner, suit.dark);
    text(ctx, suit.glyph, 19, 20 + corner * 0.95, corner * 0.92, suit.color);
    ctx.restore();
  }
  // centre art
  if (card.rank >= 11 && card.rank <= 13) {
    const panel = ctx.createLinearGradient(0, h * 0.18, 0, h * 0.82);
    panel.addColorStop(0, suit.color); panel.addColorStop(1, suit.dark);
    rr(ctx, w * 0.24, h * 0.16, w * 0.52, h * 0.68, 8);
    ctx.fillStyle = panel; ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
    // court face: skin oval, hair arc, eyes, collar — a character, not a letter
    ctx.save(); ctx.translate(w / 2, h * 0.40);
    ctx.beginPath(); ctx.ellipse(0, 0, w * 0.17, h * 0.13, 0, 0, 7);
    ctx.fillStyle = '#f2c99a'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -h * 0.075, w * 0.175, h * 0.07, 0, Math.PI, 0);
    ctx.fillStyle = card.rank === 12 ? '#3b1d4e' : card.rank === 13 ? '#5b3413' : '#14532d'; ctx.fill();
    ctx.fillStyle = '#241a10';
    ctx.beginPath(); ctx.arc(-w * 0.06, -h * 0.01, 2.6, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(w * 0.06, -h * 0.01, 2.6, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(0, h * 0.045, w * 0.055, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = '#8a4b2a'; ctx.lineWidth = 2.2; ctx.stroke();
    if (card.rank === 13) { // king beard
      ctx.beginPath(); ctx.ellipse(0, h * 0.10, w * 0.13, h * 0.075, 0, 0, Math.PI);
      ctx.fillStyle = '#e8e0d0'; ctx.fill();
    }
    if (card.rank === 12) { // queen hair falls
      ctx.fillStyle = '#3b1d4e';
      ctx.fillRect(-w * 0.20, -h * 0.08, w * 0.07, h * 0.24);
      ctx.fillRect(w * 0.13, -h * 0.08, w * 0.07, h * 0.24);
    }
    ctx.restore();
    if (card.rank === 13) drawCrown(ctx, w / 2, h * 0.235, w * 0.19, '#ffd166');
    else if (card.rank === 12) {
      ctx.save(); ctx.translate(w / 2, h * 0.235);
      ctx.beginPath(); ctx.arc(0, 0, w * 0.15, 0, 7);
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4; ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2 + 0.4;
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * w * 0.15, Math.sin(a) * w * 0.15); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(0, 0, 5, 0, 7); ctx.fillStyle = '#ffe29a'; ctx.fill();
      ctx.restore();
    } else {
      ctx.save(); ctx.translate(w / 2, h * 0.235);
      ctx.beginPath();
      ctx.moveTo(0, -w * 0.17); ctx.lineTo(w * 0.16, -w * 0.12); ctx.lineTo(w * 0.16, w * 0.06);
      ctx.quadraticCurveTo(w * 0.16, w * 0.20, 0, w * 0.26);
      ctx.quadraticCurveTo(-w * 0.16, w * 0.20, -w * 0.16, w * 0.06);
      ctx.lineTo(-w * 0.16, -w * 0.12); ctx.closePath();
      ctx.fillStyle = '#ffd166'; ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2; ctx.stroke();
      text(ctx, suit.glyph, 0, 2, w * 0.20, suit.dark);
      ctx.restore();
    }
    text(ctx, label, w / 2, h * 0.62, w * 0.34, '#fff8e1');
    text(ctx, suit.glyph, w / 2, h * 0.62 + w * 0.30, w * 0.24, '#ffe9a8');
    text(ctx, FACE_POWERS[card.rank].name, w / 2, h - 13, 10.5, suit.dark, 'center', 900, 'Arial, sans-serif');
  } else if (card.rank === 14) {
    text(ctx, suit.glyph, w / 2, h / 2, w * 0.78, suit.color);
  } else {
    const pip = Math.max(15, w * 0.26);
    for (const [px, py] of pipLayout(card.rank))
      text(ctx, suit.glyph, w / 2 + px * w * 0.21, h / 2 + py * h * 0.30, pip, suit.color);
  }
  if (card.rank === 14) text(ctx, 'LEDGER ACE', w / 2, h - 13, 10.5, suit.dark, 'center', 900, 'Arial, sans-serif');
  // ember cost chip, top-right
  ctx.beginPath(); ctx.arc(w - 16, 18, 13, 0, 7);
  const chip = ctx.createRadialGradient(w - 20, 13, 2, w - 16, 18, 14);
  chip.addColorStop(0, '#ffe29a'); chip.addColorStop(1, '#c77400');
  ctx.fillStyle = chip; ctx.fill();
  ctx.strokeStyle = '#7c4a03'; ctx.lineWidth = 1.6; ctx.stroke();
  text(ctx, String(card.cost), w - 16, 19, 16, '#4a2a00', 'center', 900, 'Arial, sans-serif');
  if (trump) {
    rr(ctx, w / 2 - 24, 4, 48, 17, 8);
    ctx.fillStyle = '#ff9f1c'; ctx.fill();
    text(ctx, 'TRUMP', w / 2, 13, 10, '#3a1c00', 'center', 900, 'Arial, sans-serif');
  }
  if (dim) { rr(ctx, 0, 0, w, h, 10); ctx.fillStyle = 'rgba(10,12,20,.48)'; ctx.fill(); }
  ctx.restore();
}
export function drawChipStack(ctx, x, y, count, color, label) {
  const n = Math.max(0, Math.min(9, count));
  for (let i = 0; i < n; i++) {
    const cy = y - i * 7;
    ctx.beginPath(); ctx.ellipse(x, cy, 24, 9, 0, 0, 7);
    ctx.fillStyle = color; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]); ctx.stroke(); ctx.setLineDash([]);
  }
  if (label) text(ctx, label, x, y + 20, 13, '#ffe9a8', 'center', 900, 'Arial, sans-serif');
}
