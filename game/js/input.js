// Mouse + keyboard: click cards/buttons, arrows+Enter, number keys set bid.
import { G, newMatch, lockBids, playCard, nextRound, spendPeek, spendHeal, isLegal } from './state.js';
import { croupierBid } from './ai-croupier.js';
import { playerCardRects } from './render-table.js';
import { unlockAudio, startMusic } from './audio.js';

export function doAction(action) {
  unlockAudio(); startMusic();
  if (action === 'start' || action === 'restart') { newMatch((Math.random() * 1e9) | 0); return; }
  if (action === 'help') { G.help = !G.help; return; }
  if (action === 'mute') { G.muted = !G.muted; return; }
  if (action === 'peek') { spendPeek(); return; }
  if (action === 'heal') { spendHeal(); return; }
  if (action === 'lock-bid' && G.phase === 'bid') { lockBids(croupierBid()); return; }
  if (action === 'next-round' && G.phase === 'roundEnd') { nextRound(); return; }
  if (action.startsWith('mode:')) { G.mode = action.slice(5); G.events.push('chip'); return; }
  if (action.startsWith('bid:') && G.phase === 'bid') { G.bidDraft = Number(action.slice(4)); G.events.push('chip'); }
}
export function handleClick(x, y) {
  unlockAudio();
  for (let i = G.buttons.length - 1; i >= 0; i--) {
    const b = G.buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { doAction(b.action); return; }
  }
  if (G.phase === 'play' && G.turn === 'you' && !G.help) {
    const rects = playerCardRects();
    for (let i = rects.length - 1; i >= 0; i--) {
      const r = rects[i];
      if (x >= r.x && x <= r.x + r.w && y >= r.y - 16 && y <= r.y + r.h) {
        G.selected = i;
        if (isLegal('you', r.card)) playCard('you', r.card);
        return;
      }
    }
  }
}
export function handleHover(x, y) {
  G.hover = -1;
  if (G.phase !== 'play') return;
  const rects = playerCardRects();
  for (let i = rects.length - 1; i >= 0; i--) {
    const r = rects[i];
    if (x >= r.x && x <= r.x + r.w && y >= r.y - 16 && y <= r.y + r.h) { G.hover = i; return; }
  }
}
export function handleKey(key) {
  unlockAudio();
  if (key === '?' || key === 'h' || key === 'H') { G.help = !G.help; return; }
  if (G.help) return;
  if (key === 'm' || key === 'M') { G.muted = !G.muted; return; }
  if (G.phase === 'title') {
    if (key === '1') G.mode = 'apprentice';
    else if (key === '2') G.mode = 'croupier';
    else if (key === '3') G.mode = 'grand';
    else if (key === 'Enter' || key === ' ') doAction('start');
    return;
  }
  if (key === 'Escape') { G.phase = 'title'; G.help = false; return; }
  if ((G.phase === 'win' || G.phase === 'loss') && (key === 'r' || key === 'R' || key === 'Enter')) { doAction('restart'); return; }
  if (G.phase === 'roundEnd' && (key === 'Enter' || key === ' ')) { doAction('next-round'); return; }
  if (G.phase === 'bid') {
    if (/^[0-8]$/.test(key)) G.bidDraft = Number(key);
    else if (key === 'ArrowLeft') G.bidDraft = Math.max(0, G.bidDraft - 1);
    else if (key === 'ArrowRight') G.bidDraft = Math.min(8, G.bidDraft + 1);
    else if (key === 'Enter' || key === ' ') doAction('lock-bid');
    return;
  }
  if (G.phase === 'play') {
    if (key === 'p' || key === 'P') { spendPeek(); return; }
    if (key === 'e' || key === 'E') { spendHeal(); return; }
    if (G.turn !== 'you') return;
    const n = G.you.hand.length;
    if (key === 'ArrowLeft') G.selected = (G.selected + n - 1) % n;
    else if (key === 'ArrowRight') G.selected = (G.selected + 1) % n;
    else if ((key === 'Enter' || key === ' ') && G.you.hand[G.selected]) {
      if (isLegal('you', G.you.hand[G.selected])) playCard('you', G.you.hand[G.selected]);
    }
  }
}
