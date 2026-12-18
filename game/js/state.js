// EMBER LEDGER rules. True numbers, as printed in the title:
// bid 0-8 tricks a round, trump rotates every trick, combo stacks to x4 and
// carries across rounds until snapped, an exact bid triples the round score,
// both vaults start at 24 life, the deck is 52 cards, hands are 8 cards.
import { buildDeck, sortHand, SUITS, cardName } from './cards.js';
import { makeRng, shuffle, clamp } from './rng.js';

export const HAND_SIZE = 8;
export const MAX_BID = 8;
export const START_LIFE = 24;
export const MAX_COMBO = 4;
export const EXACT_MULTIPLIER = 3;

export const G = {
  phase: 'title', // title | bid | audit | play | trickEnd | roundEnd | win | loss
  help: false, muted: false, time: 0,
  seed: 20261218, rng: makeRng(20261218),
  round: 1, trick: 1, startTrump: 0, holdTrump: false, trumpOffset: 0,
  you: null, croupier: null,
  deck: [], discard: [], leader: 'you', led: null, reply: null, turn: 'you',
  selected: 0, hover: -1, bidDraft: 3, auditUntil: 0, peekUntil: 0,
  toast: '', toastSub: '', toastUntil: 0, banner: '',
  ledger: [], events: [], buttons: [], particles: [],
  stats: null, lastRound: null, shake: 0, wheelSpin: 0,
  mode: 'croupier', stamps: [], dealAt: 0, playedAt: 0, lifeHistory: [],
};

function freshSide(name) {
  return {
    name, hand: [], life: START_LIFE, score: 0, bid: null, tricks: 0,
    streak: 0, combo: 0, shards: 3, shield: false, roundPoints: 0,
    exactBids: 0, tricksTotal: 0,
  };
}
export const MODES = {
  apprentice: { label: 'APPRENTICE', nerve: -1, shards: 1, blurb: 'Pip the apprentice bids timidly' },
  croupier: { label: 'CROUPIER', nerve: 0, shards: 3, blurb: 'the house croupier, standard nerve' },
  grand: { label: 'GRAND LEDGER', nerve: 1, shards: 6, blurb: 'the Grand Ledger bids bold, shards rich' },
};
export const STAMP_CATALOG = ['EXACT x3', 'COMBO x4', 'TRUMP ACE', 'BOLD BID', 'ZERO CALL',
  'SHIELD SAVE', 'PEEKER', 'VAULT MENDER', 'VAULT CRACKER'];
export function earnStamp(name) {
  if (!G.stamps.includes(name)) { G.stamps.push(name); logLedger(`STAMP: ${name}`); }
}
export function newMatch(seed = 20261218) {
  G.seed = seed; G.rng = makeRng(seed);
  G.round = 1; G.you = freshSide('YOU'); G.croupier = freshSide('CROUPIER');
  G.ledger = []; G.stats = { bestCombo: 0, powers: 0, tricksPlayed: 0, roundsPlayed: 0 };
  G.lastRound = null; G.banner = ''; G.stamps = []; G.lifeHistory = [[START_LIFE, START_LIFE]];
  G.croupier.shards = MODES[G.mode].shards;
  startRound();
  G.phase = 'bid';
}
export function trumpSuit() {
  // The wheel advances one house every trick; each Queen played holds it
  // for the next trick, shifting the whole rotation by one from then on.
  return (G.startTrump + G.trick - 1 - G.trumpOffset + 8) % 4;
}
export function nextTrumpSuit() {
  return G.holdTrump ? trumpSuit() : (trumpSuit() + 1) % 4;
}
export function scheduledTrump(trick) {
  const hold = G.holdTrump && trick > G.trick ? 1 : 0;
  return (G.startTrump + trick - 1 - G.trumpOffset - hold + 8) % 4;
}
export function startRound() {
  const deck = shuffle(buildDeck(), G.rng);
  G.you.hand = sortHand(deck.splice(0, HAND_SIZE));
  G.croupier.hand = sortHand(deck.splice(0, HAND_SIZE));
  G.deck = deck; G.discard = [];
  for (const side of [G.you, G.croupier]) {
    side.bid = null; side.tricks = 0; side.roundPoints = 0;
    // combo and shield deliberately carry across rounds: the ledger remembers.
  }
  G.trick = 1; G.startTrump = (G.round - 1) % 4; G.holdTrump = false; G.trumpOffset = 0;
  G.leader = G.round % 2 === 1 ? 'you' : 'croupier';
  G.led = null; G.reply = null; G.selected = 0; G.dealAt = G.time;
  G.bidDraft = suggestedBid(G.you.hand);
  logLedger(`R${G.round}: trump opens ${SUITS[G.startTrump].name}`);
}
export function suggestedBid(hand) {
  let strength = 0;
  for (const c of hand) {
    if (c.rank === 14) strength += 0.95;
    else if (c.rank === 13) strength += 0.7;
    else if (c.rank === 12) strength += 0.45;
    else if (c.rank === 11) strength += 0.3;
    else if (c.rank >= 9) strength += 0.18;
  }
  const bySuit = [0, 0, 0, 0];
  hand.forEach((c) => bySuit[c.suit]++);
  strength += Math.max(...bySuit) * 0.12;
  // Calibrated over 1,200 simulated rounds: raw strength underbids by ~1 trick.
  return clamp(Math.round(strength + 0.85), 0, MAX_BID);
}
export function lockBids(croupierBid) {
  G.you.bid = clamp(G.bidDraft, 0, MAX_BID);
  G.croupier.bid = clamp(croupierBid, 0, MAX_BID);
  G.phase = 'audit'; G.auditUntil = G.time + 3.2;
  G.turn = G.leader;
  toast(`BIDS LOCKED — YOU ${G.you.bid} · CROUPIER ${G.croupier.bid}`,
    'Ledger audit: both hands revealed. Memorise his cards!');
  logLedger(`Bids locked: you ${G.you.bid}, croupier ${G.croupier.bid}`);
  G.events.push('chip');
}
export function legalCards(sideKey) {
  const side = G[sideKey];
  if (!G.led || G.led.by === sideKey) return side.hand.slice();
  const ledSuit = G.led.card.suit;
  const follow = side.hand.filter((c) => c.suit === ledSuit);
  return follow.length ? follow : side.hand.slice(); // trump or discard if void
}
export const isLegal = (sideKey, card) => legalCards(sideKey).includes(card);

export function playCard(sideKey, card) {
  const side = G[sideKey];
  const idx = side.hand.indexOf(card);
  if (idx < 0 || !isLegal(sideKey, card)) return false;
  side.hand.splice(idx, 1);
  const entry = { by: sideKey, card };
  if (!G.led) { G.led = entry; G.turn = sideKey === 'you' ? 'croupier' : 'you'; }
  else { G.reply = entry; }
  applyFacePower(sideKey, card); G.playedAt = G.time;
  G.events.push('card');
  if (G.led && G.reply) resolveTrick();
  return true;
}
function applyFacePower(sideKey, card) {
  const side = G[sideKey];
  if (card.rank === 11) { side.shield = true; G.stats.powers++; logLedger(`${side.name} J — combo shield raised`); }
  if (card.rank === 12) { G.holdTrump = true; G.stats.powers++; logLedger(`${side.name} Q — trump wheel holds`); }
  if (card.rank === 13) { side.shards += 2; G.stats.powers++; logLedger(`${side.name} K — tithe +2 shards`); }
}
export function trickWinner() {
  const trump = trumpSuit();
  const a = G.led, b = G.reply;
  const power = (e) => (e.card.suit === trump ? 100 : e.card.suit === a.card.suit ? 50 : 0) + e.card.rank;
  return power(a) >= power(b) ? a.by : b.by;
}
function resolveTrick() {
  const winnerKey = trickWinner();
  const loserKey = winnerKey === 'you' ? 'croupier' : 'you';
  const winner = G[winnerKey], loser = G[loserKey];
  winner.tricks++; winner.tricksTotal++; G.stats.tricksPlayed++;
  winner.streak++; winner.combo = clamp(winner.streak, 1, MAX_COMBO);
  G.stats.bestCombo = Math.max(G.stats.bestCombo, winner.combo);
  const points = 10 * winner.combo;
  winner.roundPoints += points;
  const winningCard = winnerKey === G.led.by ? G.led.card : G.reply.card;
  if (winner.combo >= MAX_COMBO && winnerKey === 'you') earnStamp('COMBO x4');
  if (winningCard.rank === 14 && winningCard.suit === trumpSuit() && winnerKey === 'you') earnStamp('TRUMP ACE');
  if (loser.shield && loser.streak > 0) {
    if (loserKey === 'you') earnStamp('SHIELD SAVE');
    loser.shield = false; logLedger(`${loser.name} shield saves the combo`);
  } else { loser.streak = 0; loser.combo = 0; }
  const taunts = winnerKey === 'you'
    ? ['"Noted in the ledger," he flickers.', '"Adequate. The wheel turns."', 'Brass fingers drum, annoyed.']
    : ['"The house thanks you."', 'He stamps: HOUSE TRICK.', '"Bid carefully. Vaults burn."'];
  toast(`${winner.name} TAKES TRICK ${G.trick} — +${points} · COMBO x${winner.combo}`,
    `${cardName(winningCard)} wins under ${SUITS[trumpSuit()].name} trump · ${taunts[G.trick % 3]}`);
  logLedger(`Trick ${G.trick}: ${winner.name} +${points} (combo x${winner.combo})`);
  G.discard.push(G.led.card, G.reply.card);
  G.phase = 'trickEnd'; G.trickEndAt = G.time + 1.5;
  G.nextLeader = winnerKey;
  G.events.push(winnerKey === 'you' ? 'win-trick' : 'lose-trick');
  spawnEmbers(winnerKey === 'you' ? 430 : 850, 330, winner.combo * 7);
}
export function advanceAfterTrick() {
  G.led = null; G.reply = null;
  if (G.trick >= HAND_SIZE) { endRound(); return; }
  if (G.holdTrump) { G.trumpOffset++; G.holdTrump = false; }
  G.trick++; G.leader = G.nextLeader; G.turn = G.leader;
  G.phase = 'play'; G.selected = 0;
  G.wheelSpin = 1;
}
function settleSide(side, foe) {
  const exact = side.tricks === side.bid;
  const diff = Math.abs(side.tricks - side.bid);
  let gained = side.roundPoints, damage = 0, selfHarm = 0;
  if (exact) {
    gained = side.roundPoints * EXACT_MULTIPLIER;
    damage = 2 + side.bid; side.exactBids++;
    if (side === G.you) { earnStamp('EXACT x3'); if (side.bid === 0) earnStamp('ZERO CALL'); if (side.bid >= 6) earnStamp('BOLD BID'); }
  } else {
    selfHarm = 1 + diff * 2;
  }
  side.score += gained; foe.life -= damage; side.life -= selfHarm;
  return { exact, diff, gained, damage, selfHarm, bid: side.bid, tricks: side.tricks };
}
export function endRound() {
  const you = settleSide(G.you, G.croupier);
  const foe = settleSide(G.croupier, G.you);
  G.stats.roundsPlayed++;
  G.lifeHistory.push([Math.max(0, G.you.life), Math.max(0, G.croupier.life)]);
  G.lastRound = { you, foe, round: G.round };
  logLedger(`Round ${G.round}: you bid ${you.bid} took ${you.tricks}${you.exact ? ' EXACT x3' : ''}; croupier bid ${foe.bid} took ${foe.tricks}${foe.exact ? ' EXACT x3' : ''}`);
  if (G.croupier.life <= 0 && G.you.life > 0) { G.phase = 'win'; G.events.push('win'); earnStamp('VAULT CRACKER'); }
  else if (G.you.life <= 0 && G.croupier.life > 0) { G.phase = 'loss'; G.events.push('loss'); }
  else if (G.you.life <= 0 && G.croupier.life <= 0) {
    G.phase = G.you.score >= G.croupier.score ? 'win' : 'loss';
    G.events.push(G.phase);
  } else {
    G.phase = 'roundEnd';
    toast(you.exact ? `EXACT BID x3 — +${you.gained} PAID` : `BID MISSED BY ${you.diff} — VAULT -${you.selfHarm}`,
      foe.exact ? `Croupier exact too: his vault strikes yours for ${foe.damage}` : 'The ledger turns the page…');
    G.events.push(you.exact ? 'exact' : 'miss');
  }
  G.shake = 6;
}
export function nextRound() {
  G.round++; startRound(); G.phase = 'bid';
}
export function spendPeek() {
  if (G.you.shards < 3 || G.phase !== 'play') return false;
  G.you.shards -= 3; G.peekUntil = G.time + 5; earnStamp('PEEKER');
  toast('PEEK — CROUPIER HAND REVEALED', '3 shards burned. Read his cards, fast.');
  G.events.push('chip'); return true;
}
export function spendHeal() {
  if (G.you.shards < 5 || G.you.life >= START_LIFE) return false;
  G.you.shards -= 5; G.you.life = clamp(G.you.life + 2, 0, START_LIFE); earnStamp('VAULT MENDER');
  toast('VAULT MENDED +2 LIFE', '5 shards burned into the ledger binding.');
  G.events.push('exact'); return true;
}
export function toast(main, sub = '') {
  G.toast = main; G.toastSub = sub; G.toastUntil = G.time + 2.6;
}
export function logLedger(line) {
  G.ledger.unshift(line);
  if (G.ledger.length > 7) G.ledger.pop();
}
export function spawnEmbers(x, y, count) {
  for (let i = 0; i < count; i++) {
    const a = G.rng() * Math.PI * 2, sp = 30 + G.rng() * 130;
    G.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, life: 0.9 + G.rng() * 0.7, r: 2 + G.rng() * 3 });
  }
}
export const handsRevealed = () => G.phase === 'audit' || G.time < G.peekUntil;
