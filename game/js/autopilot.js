// Fixed-seed screenshot staging (?shot=cover|title|table|end|loss). Every
// state is a real reachable game state, staged at peak density for the cover:
// round 5 ledger audit, both 8-card hands revealed, combo x4 still burning
// from an exact bid, life and score counters mid-match.
import { G, newMatch, logLedger, lockBids, playCard, advanceAfterTrick, nextRound, legalCards, suggestedBid, trumpSuit } from './state.js';
import { croupierBid, croupierCard } from './ai-croupier.js';
import { cardCost } from './cards.js';

const C = (suit, rank) => ({ suit, rank, cost: cardCost(rank), id: suit * 13 + rank });
function setHands(you, foe) { G.you.hand = you; G.croupier.hand = foe; }
function greedyCard() {
  const legal = legalCards('you'), me = G.you, needs = me.bid - me.tricks;
  const sorted = legal.slice().sort((a, b) => a.rank - b.rank);
  if (!G.led) {
    if (needs > 0) { const a = sorted.filter((c) => c.rank >= 13); if (a.length) return a[0]; return sorted[Math.floor(sorted.length / 2)]; }
    return sorted[0];
  }
  const trump = trumpSuit(), led = G.led.card;
  const pow = (c) => (c.suit === trump ? 100 : c.suit === led.suit ? 50 : 0) + c.rank;
  const winners = sorted.filter((c) => pow(c) > pow(led)).sort((a, b) => pow(a) - pow(b));
  if (needs > 0 && winners.length) return winners[0];
  const shed = sorted.filter((c) => c.suit !== trump && c.rank < 11);
  return shed[0] || sorted[0];
}
// ?shot=autotest plays a whole match with the greedy policy and lands on the
// end screen: a self-test that the win/loss loop completes in the browser.
export function runAutotest() {
  newMatch(20261218);
  let guard = 0;
  while (G.phase !== 'win' && G.phase !== 'loss' && guard++ < 600) {
    if (G.phase === 'bid') { G.bidDraft = suggestedBid(G.you.hand); lockBids(croupierBid()); G.phase = 'play'; G.turn = G.leader; }
    else if (G.phase === 'play') { if (G.turn === 'you') playCard('you', greedyCard()); else playCard('croupier', croupierCard()); }
    else if (G.phase === 'trickEnd') advanceAfterTrick();
    else if (G.phase === 'roundEnd') nextRound();
    else break;
  }
  document.title = `AUTOTEST ${G.phase} rounds=${G.stats.roundsPlayed} score=${G.you.score}-${G.croupier.score}`;
}
export function stageShot(name) {
  newMatch(20261218);
  G.time = 10; G.toastUntil = 9999; G.auditUntil = 9999; G.peekUntil = 0;
  if (name === 'title') { G.phase = 'title'; return; }
  if (name === 'cover') {
    // Trick 4 of round 5, mid-contest: combo x4 carried from round 4 plus
    // three straight tricks, exact bid in reach, peek reveals his hand.
    G.round = 5; G.trick = 4; G.startTrump = 0; G.phase = 'trickEnd';
    G.peekUntil = 9999;
    Object.assign(G.you, { life: 17, score: 486, bid: 5, tricks: 4, streak: 4, combo: 4, shards: 4, shield: true, exactBids: 3, tricksTotal: 21, roundPoints: 100 });
    Object.assign(G.croupier, { life: 9, score: 342, bid: 3, tricks: 0, streak: 0, combo: 0, shards: 2, exactBids: 1, tricksTotal: 15, roundPoints: 0 });
    setHands(
      [C(0, 14), C(1, 12), C(2, 11), C(3, 9)],
      [C(0, 11), C(1, 14), C(2, 10), C(3, 8)],
    );
    G.led = { by: 'you', card: C(3, 13) };
    G.reply = { by: 'croupier', card: C(3, 12) };
    G.leader = 'you'; G.turn = 'you'; G.selected = 0; G.holdTrump = true;
    G.deck = Array.from({ length: 36 }, (_, i) => C(i % 4, 2 + (i % 9)));
    G.discard = [C(2, 5), C(3, 6), C(1, 4), C(0, 8), C(1, 9), C(2, 7)];
    G.stats = { bestCombo: 4, powers: 9, tricksPlayed: 39, roundsPlayed: 4 };
    G.stamps = ['EXACT x3', 'COMBO x4', 'TRUMP ACE'];
    G.ledger = [];
    logLedger('R4: bid 5 took 5 EXACT x3');
    logLedger('Trick 3: YOU +40 (combo x4)');
    logLedger('YOU K — tithe +2 shards');
    logLedger('Bids: you 5, croupier 3');
    G.toast = 'YOU TAKE TRICK 4 — +40 · COMBO x4 BURNING';
    G.toastSub = 'Bid 5, tricks 4 after this · exact x3 in reach · his Q holds trump: ♦ STAR stays';
    return;
  }
  if (name === 'table') {
    G.round = 2; G.trick = 2; G.startTrump = 1; G.phase = 'play';
    Object.assign(G.you, { life: 21, score: 130, bid: 4, tricks: 1, streak: 1, combo: 1, shards: 5, exactBids: 1, tricksTotal: 6 });
    Object.assign(G.croupier, { life: 18, score: 96, bid: 3, tricks: 0, streak: 0, combo: 0, shards: 3, exactBids: 0, tricksTotal: 4 });
    setHands(
      [C(0, 12), C(0, 9), C(1, 14), C(1, 7), C(2, 13), C(3, 11), C(3, 8)],
      [C(0, 8), C(1, 10), C(1, 6), C(2, 12), C(2, 9), C(3, 14), C(3, 5)],
    );
    G.deck = Array.from({ length: 34 }, (_, i) => C(i % 4, 2 + (i % 9)));
    G.discard = [C(2, 4), C(0, 5)];
    G.led = { by: 'croupier', card: C(2, 10) }; G.reply = null;
    G.leader = 'croupier'; G.turn = 'you'; G.selected = 4;
    G.stats = { bestCombo: 3, powers: 3, tricksPlayed: 10, roundsPlayed: 1 };
    G.ledger = [];
    logLedger('Trick 1: YOU +10 (combo x1)');
    logLedger('Bids locked: you 4, croupier 3');
    G.toast = 'CROUPIER LEADS 10♣ — FOLLOW SUIT OR TRUMP';
    G.toastSub = 'Trump ♣ THORN · next ♦ STAR · your bid 4, tricks 1';
    return;
  }
  if (name === 'end' || name === 'loss') {
    const won = name === 'end';
    G.phase = won ? 'win' : 'loss'; G.round = 7;
    if (won) {
      Object.assign(G.you, { life: 11, score: 912, exactBids: 4, tricksTotal: 34 });
      Object.assign(G.croupier, { life: 0, score: 588, exactBids: 2, tricksTotal: 26 });
      G.stats = { bestCombo: 4, powers: 14, tricksPlayed: 56, roundsPlayed: 7 };
      G.stamps = ['EXACT x3', 'COMBO x4', 'TRUMP ACE', 'BOLD BID', 'VAULT CRACKER'];
    } else {
      Object.assign(G.you, { life: 0, score: 512, exactBids: 1, tricksTotal: 23 });
      Object.assign(G.croupier, { life: 13, score: 884, exactBids: 4, tricksTotal: 37 });
      G.stats = { bestCombo: 3, powers: 9, tricksPlayed: 60, roundsPlayed: 8 };
      G.stamps = ['EXACT x3', 'PEEKER'];
      G.round = 8;
    }
    return;
  }
  if (name === 'bid') { G.phase = 'bid'; G.bidDraft = 4; return; }
  if (name === 'help') { G.phase = 'play'; G.help = true; return; }
  if (name === 'roundend') {
    G.phase = 'roundEnd'; G.round = 3;
    Object.assign(G.you, { life: 17, score: 486, bid: 5, tricks: 5 });
    Object.assign(G.croupier, { life: 9, score: 342, bid: 4, tricks: 3 });
    G.lifeHistory = [[24,24],[21,18],[19,15],[17,9]];
    G.lastRound = { round: 3, you: { exact: true, diff: 0, gained: 180, damage: 7, selfHarm: 0, bid: 5, tricks: 5 },
      foe: { exact: false, diff: 1, gained: 40, damage: 0, selfHarm: 3, bid: 4, tricks: 3 } };
    return;
  }
  G.phase = 'bid';
}
