// Title, bidding dial, round settlement, win and loss screens, help overlay.
import { G, suggestedBid, MODES, STAMP_CATALOG } from './state.js';
import { SUITS } from './cards.js';
import { rr, text, drawCard, drawChipStack } from './render-cards.js';
import { drawBackground, drawAutomaton, drawTrumpWheel, button } from './render-table.js';

function dim(ctx, alpha = 0.55) { ctx.fillStyle = `rgba(4,6,10,${alpha})`; ctx.fillRect(0, 0, 1280, 720); }
function plaque(ctx, x, y, w, h) {
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, 'rgba(32,20,10,.97)'); grad.addColorStop(1, 'rgba(14,10,6,.97)');
  rr(ctx, x, y, w, h, 18); ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
  rr(ctx, x + 7, y + 7, w - 14, h - 14, 13);
  ctx.strokeStyle = 'rgba(255,209,102,.4)'; ctx.lineWidth = 1.5; ctx.stroke();
}
export function drawTitle(ctx) {
  drawBackground(ctx);
  // fanned hero cards behind the title
  const hero = [
    { suit: 0, rank: 14, cost: 5 }, { suit: 3, rank: 13, cost: 5 },
    { suit: 1, rank: 12, cost: 4 }, { suit: 2, rank: 11, cost: 4 },
    { suit: 0, rank: 10, cost: 3 },
  ];
  hero.forEach((c, i) => drawCard(ctx, 330 + i * 130, 478 + Math.abs(i - 2) * 12, 118, 168, c,
    { angle: (i - 2) * 0.09, trump: i === 0 }));
  drawAutomaton(ctx, 1128, 468, 0.95, 'smug');
  text(ctx, 'AUTOMATON', 1128, 548, 14, '#ffd166', 'center', 900, 'Arial, sans-serif');
  text(ctx, 'CROUPIER · 24 LIFE', 1128, 570, 14, '#ffd166', 'center', 900, 'Arial, sans-serif');
  text(ctx, 'EMBER LEDGER', 640, 108, 84, '#ffd166');
  text(ctx, 'bid the trick · burn the suit', 640, 162, 27, '#fff3c4', 'center', 700, 'Georgia, serif');
  // mechanic diagram: four numbered plaques, the whole game in one glance
  const steps = [
    ['1 · BID 0-8', 'Call exactly how many\nof the 8 tricks you take', '#7be495'],
    ['2 · TRUMP ROTATES', 'The wheel turns every trick\n♥ → ♠ → ♣ → ♦ → ♥ …', '#5ec8ff'],
    ['3 · COMBO x4', 'Win tricks in a row:\n+10, +20, +30, +40 points', '#ff9f1c'],
    ['4 · EXACT PAYS x3', 'Hit your bid: round score\ntriples, his vault burns', '#ff7a59'],
  ];
  steps.forEach(([head, body, color], i) => {
    const x = 120 + i * 268;
    plaque(ctx, x, 196, 252, 128);
    text(ctx, head, x + 126, 226, 23, color, 'center', 900, 'Arial, sans-serif');
    body.split('\n').forEach((line, j) =>
      text(ctx, line, x + 126, 262 + j * 26, 16.5, '#f3e6c8', 'center', 700, 'Arial, sans-serif'));
  });
  text(ctx, '52 cards · 8-card hands · 12 face-card powers (J shield · Q holds trump · K tithe) · miss your bid and your own vault burns',
    640, 346, 17, '#e8d5ae', 'center', 800, 'Arial, sans-serif');
  Object.entries(MODES).forEach(([key, mode], i) => {
    const x = 400 + i * 168;
    button(ctx, x, 362, 156, 32, mode.label, `mode:${key}`,
      { size: 14, fill: G.mode === key ? '#b45309' : '#26303a' });
  });
  text(ctx, MODES[G.mode].blurb, 640, 408, 14, '#b8a888', 'center', 800, 'Arial, sans-serif');
  button(ctx, 490, 420, 300, 50, '▶  OPEN THE LEDGER', 'start', { size: 23, fill: '#9a3412' });
  rr(ctx, 240, 654, 800, 34, 12); ctx.fillStyle = 'rgba(8,6,4,.88)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,.5)'; ctx.lineWidth = 1.5; ctx.stroke();
  text(ctx, G.best ? `Best score ${G.best.score} · vaults cracked ${G.best.wins}/${G.best.matches} matches · 0-8 bid · ←/→+Enter play · P peek · E mend · M mute · ? help`
      : 'Mouse or keyboard: 0-8 set bid · ←/→ choose card · Enter play · P peek · E mend · M mute · ? help',
    640, 672, 15.5, '#e8d5ae', 'center', 800, 'Arial, sans-serif');
  // your vault door, balancing the croupier portrait
  ctx.beginPath(); ctx.arc(152, 478, 60, 0, 7);
  const vg = ctx.createRadialGradient(128, 448, 8, 152, 478, 66);
  vg.addColorStop(0, '#ffe29a'); vg.addColorStop(0.65, '#c9932f'); vg.addColorStop(1, '#7c4a03');
  ctx.fillStyle = vg; ctx.fill(); ctx.strokeStyle = '#4a2a00'; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.arc(152, 478, 40, 0, 7); ctx.fillStyle = '#1c1410'; ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 6;
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + 0.4;
    ctx.beginPath(); ctx.moveTo(152, 478);
    ctx.lineTo(152 + Math.cos(a) * 38, 478 + Math.sin(a) * 38); ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(152, 478, 11, 0, 7); ctx.fillStyle = '#ffd166'; ctx.fill();
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5;
    ctx.beginPath(); ctx.arc(152 + Math.cos(a) * 52, 478 + Math.sin(a) * 52, 4, 0, 7);
    ctx.fillStyle = '#5b3413'; ctx.fill();
  }
  text(ctx, 'YOUR VAULT', 152, 562, 15, '#7be495', 'center', 900, 'Arial, sans-serif');
  text(ctx, '24 LIFE', 152, 584, 15, '#7be495', 'center', 900, 'Arial, sans-serif');
  drawChipStack(ctx, 152, 640, 6, '#2f9e5f', '');
}
export function drawBidOverlay(ctx) {
  dim(ctx, 0.42);
  plaque(ctx, 340, 218, 600, 300);
  text(ctx, `ROUND ${G.round} — PLACE YOUR BID`, 640, 256, 32, '#ffd166', 'center', 900, 'Arial, sans-serif');
  text(ctx, 'How many of the 8 tricks will you take? Exact x3, miss burns.',
    640, 290, 16.5, '#f3e6c8', 'center', 700, 'Arial, sans-serif');
  // bid dial 0-8
  for (let b = 0; b <= 8; b++) {
    const x = 392 + b * 62, y = 330;
    ctx.beginPath(); ctx.arc(x, y, 27, 0, 7);
    ctx.fillStyle = b === G.bidDraft ? '#ff9f1c' : 'rgba(255,255,255,.10)'; ctx.fill();
    ctx.strokeStyle = b === G.bidDraft ? '#fff3c4' : 'rgba(255,209,102,.6)';
    ctx.lineWidth = b === G.bidDraft ? 4 : 2; ctx.stroke();
    text(ctx, String(b), x, y + 1, 26, b === G.bidDraft ? '#3a1c00' : '#ffe9a8', 'center', 900, 'Arial, sans-serif');
    G.buttons.push({ x: x - 28, y: y - 28, w: 56, h: 56, action: `bid:${b}` });
  }
  drawChipStack(ctx, 470, 438, G.bidDraft, '#2f9e5f', `WAGER ${G.bidDraft} CHIPS`);
  text(ctx, `Trump opens on ${SUITS[G.startTrump].glyph} ${SUITS[G.startTrump].name}, then rotates every trick`,
    720, 408, 17, SUITS[G.startTrump].glow, 'center', 900, 'Arial, sans-serif');
  text(ctx, `The ledger suggests ${suggestedBid(G.you.hand)} from your hand strength.`, 720, 382, 15, '#7be495', 'center', 900, 'Arial, sans-serif');
  text(ctx, 'Audit reveals his hand for 3 seconds after lock.',
    720, 436, 15, '#b8a888', 'center', 700, 'Arial, sans-serif');
  button(ctx, 520, 452, 240, 50, `LOCK BID ${G.bidDraft}  (Enter)`, 'lock-bid', { size: 20, fill: '#9a3412' });
}
export function drawRoundEnd(ctx) {
  dim(ctx, 0.5);
  plaque(ctx, 300, 132, 680, 476);
  const r = G.lastRound;
  text(ctx, `ROUND ${r.round} SETTLED`, 640, 196, 38, '#ffd166', 'center', 900, 'Arial, sans-serif');
  const rows = [
    ['YOU', r.you, '#7be495', G.you], ['CROUPIER', r.foe, '#ff7a59', G.croupier],
  ];
  rows.forEach(([name, s, color, side], i) => {
    const y = 244 + i * 108;
    text(ctx, name, 360, y, 26, color, 'left', 900, 'Arial, sans-serif');
    text(ctx, `life ${Math.max(0, side.life)}/24 \u00b7 score ${side.score}`, 920, y, 20, '#e8d5ae', 'right', 900, 'Arial, sans-serif');
    text(ctx, `bid ${s.bid} \u00b7 took ${s.tricks} tricks`, 360, y + 38, 21, '#fff3c4', 'left', 800, 'Arial, sans-serif');
    text(ctx, s.exact ? `EXACT! +${s.gained} pts (x3) \u00b7 foe vault -${s.damage}`
      : `missed by ${s.diff} \u00b7 +${s.gained} pts \u00b7 own vault -${s.selfHarm}`,
      920, y + 38, 21, s.exact ? '#ffd166' : '#f0a6b8', 'right', 900, 'Arial, sans-serif');
  });
  // vault life history, one pair of bars per round
  text(ctx, 'VAULT LIFE BY ROUND', 640, 452, 13, '#ffd166', 'center', 900, 'Arial, sans-serif');
  G.lifeHistory.forEach(([yl, hl], i) => {
    const x = 640 - G.lifeHistory.length * 26 + i * 52;
    rr(ctx, x, 492 - yl * 1.1, 18, yl * 1.1, 3); ctx.fillStyle = '#2f9e5f'; ctx.fill();
    rr(ctx, x + 22, 492 - hl * 1.1, 18, hl * 1.1, 3); ctx.fillStyle = '#e5484d'; ctx.fill();
    text(ctx, i === 0 ? 'start' : `R${i}`, x + 20, 504, 11, '#b8a888', 'center', 800, 'Arial, sans-serif');
  });
  text(ctx, 'Combo carries into the next round until a lost trick snaps it (a Jack shield saves it once).',
    640, 528, 15, '#b8a888', 'center', 700, 'Arial, sans-serif');
  button(ctx, 500, 540, 280, 50, `ROUND ${G.round + 1} — BID AGAIN`, 'next-round', { size: 20, fill: '#9a3412' });
}
function statsGrid(ctx, cx, y) {
  const stats = [
    ['ROUNDS', G.stats.roundsPlayed], ['TRICKS WON', `${G.you.tricksTotal}-${G.croupier.tricksTotal}`],
    ['EXACT BIDS', `${G.you.exactBids}-${G.croupier.exactBids}`], ['BEST COMBO', `x${Math.max(1, G.stats.bestCombo)}`],
    ['FACE POWERS', G.stats.powers], ['FINAL SCORE', `${G.you.score}-${G.croupier.score}`],
  ];
  stats.forEach(([label, value], i) => {
    const x = cx - 300 + (i % 3) * 210, yy = y + Math.floor(i / 3) * 84;
    plaque(ctx, x, yy, 190, 70);
    text(ctx, label, x + 95, yy + 20, 14, '#ffd166', 'center', 900, 'Arial, sans-serif');
    text(ctx, String(value), x + 95, yy + 48, 26, '#fff8e1', 'center', 900, 'Arial, sans-serif');
  });
}
export function drawEnd(ctx, won) {
  drawBackground(ctx);
  dim(ctx, 0.35);
  drawAutomaton(ctx, 640, 168, 1.35, won ? 'beaten' : 'smug');
  text(ctx, won ? 'THE LEDGER IS YOURS' : 'THE LEDGER CLAIMS YOU', 640, 292, 56, won ? '#ffd166' : '#ff7a59');
  text(ctx, won
    ? `Croupier vault cracked at 0 life — your exact bids burned it down in ${G.stats.roundsPlayed} rounds.`
    : `Your vault burned to 0 in ${G.stats.roundsPlayed} rounds. The croupier winds himself up, smug as ever.`,
    640, 338, 19, '#f3e6c8', 'center', 700, 'Arial, sans-serif');
  text(ctx, won ? 'WIN — bid 0-8, trump rotated, combo x4, exact x3' : 'LOSS — the wheel turns for the house this time',
    640, 370, 17, won ? '#7be495' : '#e8a', 'center', 900, 'Arial, sans-serif');
  statsGrid(ctx, 640, 396);
  const heroL = [{ suit: 0, rank: 14, cost: 5 }, { suit: 3, rank: 13, cost: 5 }, { suit: 1, rank: 12, cost: 4 }];
  heroL.forEach((c, i) => drawCard(ctx, 92 + i * 62, 400 + Math.abs(i - 1) * 14, 104, 148, c, { angle: (i - 1) * 0.10, trump: i === 0 }));
  const heroR = [{ suit: 2, rank: 11, cost: 4 }, { suit: 0, rank: 10, cost: 3 }, { suit: 1, rank: 14, cost: 5 }];
  heroR.forEach((c, i) => drawCard(ctx, 1004 + i * 62, 400 + Math.abs(i - 1) * 14, 104, 148, c, { angle: (i - 1) * 0.10, dim: won }));
  text(ctx, `YOUR VAULT ${Math.max(0, G.you.life)}/24`, 190, 380, 16, '#7be495', 'center', 900, 'Arial, sans-serif');
  text(ctx, `HIS VAULT ${Math.max(0, G.croupier.life)}/24`, 1090, 380, 16, '#ff7a59', 'center', 900, 'Arial, sans-serif');
  text(ctx, `LEDGER STAMPS ${G.stamps.length}/9`, 640, 566, 13, '#ffd166', 'center', 900, 'Arial, sans-serif');
  STAMP_CATALOG.forEach((stamp, i) => {
    const earned = G.stamps.includes(stamp);
    const x = 640 - STAMP_CATALOG.length * 62 + i * 124;
    rr(ctx, x, 578, 116, 26, 13);
    ctx.fillStyle = earned ? 'rgba(255,159,28,.92)' : 'rgba(255,255,255,.08)'; ctx.fill();
    ctx.strokeStyle = earned ? '#ffe29a' : 'rgba(255,255,255,.25)'; ctx.lineWidth = 1.5; ctx.stroke();
    text(ctx, earned ? stamp : '· · ·', x + 58, 592, 12, earned ? '#3a1c00' : '#778', 'center', 900, 'Arial, sans-serif');
  });
  button(ctx, 490, 616, 300, 48, '↻  REMATCH (R)', 'restart', { size: 23, fill: '#9a3412' });
}
export function drawHelp(ctx) {
  dim(ctx, 0.72);
  plaque(ctx, 240, 86, 800, 548);
  text(ctx, 'HOW THE LEDGER WORKS', 640, 128, 34, '#ffd166', 'center', 900, 'Arial, sans-serif');
  const lines = [
    '1. BID 0-8: call exactly how many of the 8 tricks you will take.',
    '2. AUDIT: bids lock, then both hands are revealed for 3 seconds.',
    '3. TRICKS: follow the led suit if you can. Trump beats the led suit,',
    '   and the trump wheel ROTATES every trick: ♥ Ember → ♠ Tide →',
    '   ♣ Thorn → ♦ Star → ♥ … A Queen holds the wheel for one trick.',
    '4. COMBO x4: consecutive tricks pay +10/+20/+30/+40. Combo carries',
    '   across rounds until you lose a trick. A Jack raises a shield that',
    '   saves the combo once. A King pays +2 ember shards when played.',
    '5. EXACT PAYS x3: hit your bid and the round score triples, and the',
    '   croupier vault burns 2 + your bid. Miss, and your own vault burns',
    '   1 + twice the miss. Both vaults start at 24 life; crack his first.',
    'Shards: PEEK (P) reveals his hand for 5s for 3◆. MEND (E) heals',
    'your vault +2 for 5◆. Card cost chips (1-5) show ember weight.',
    'Keys: 0-8 bid · ←/→ + Enter play · P peek · E mend · M mute · ? help',
    'Strategy: bid your trump tricks, duck once your bid is made, save',
    'Queens to freeze a favourable trump, and never waste a King tithe.',
  ];
  lines.forEach((line, i) =>
    text(ctx, line, 300, 166 + i * 27, 17.5, i % 2 ? '#e8d5ae' : '#fff3c4', 'left', 700, 'Arial, sans-serif'));
  button(ctx, 540, 578, 200, 44, 'CLOSE (?)', 'help', { size: 18 });
}
export { drawTrumpWheel };
