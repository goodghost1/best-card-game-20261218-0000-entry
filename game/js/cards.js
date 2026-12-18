// The 52-card Ember deck: 4 suits x 13 ranks. Suits are original houses of the
// ledger; the glyphs stay familiar so values read at contact-sheet size.
export const SUITS = [
  { name: 'EMBER', glyph: '♥', color: '#e5484d', dark: '#8f1d2c', glow: '#ff7a59' },
  { name: 'TIDE', glyph: '♠', color: '#2e6fd8', dark: '#173a6e', glow: '#5ec8ff' },
  { name: 'THORN', glyph: '♣', color: '#2f9e5f', dark: '#14532d', glow: '#7be495' },
  { name: 'STAR', glyph: '♦', color: '#d9930d', dark: '#7c4a03', glow: '#ffd166' },
];
export const RANK_LABEL = { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };
export const rankLabel = (rank) => RANK_LABEL[rank] || String(rank);
// Ember cost printed on every card: 1 for 2-4, 2 for 5-7, 3 for 8-10, 4 for J/Q, 5 for K/A.
export function cardCost(rank) {
  if (rank <= 4) return 1;
  if (rank <= 7) return 2;
  if (rank <= 10) return 3;
  if (rank <= 12) return 4;
  return 5;
}
// The 12 face cards carry powers (J/Q/K in every suit); aces are Ledger Aces.
export const FACE_POWERS = {
  11: { name: 'SHIELD', text: 'J · shield saves combo' },
  12: { name: 'HOLD', text: 'Q · trump wheel holds' },
  13: { name: 'TITHE', text: 'K · +2 ember shards' },
  14: { name: 'LEDGER ACE', text: 'A · highest card, cost 5' },
};
export function buildDeck() {
  const deck = [];
  for (let suit = 0; suit < 4; suit++)
    for (let rank = 2; rank <= 14; rank++)
      deck.push({ suit, rank, cost: cardCost(rank), id: suit * 13 + rank });
  return deck;
}
export const cardName = (c) => `${rankLabel(c.rank)} of ${SUITS[c.suit].name}`;
export const sortHand = (hand) => hand.sort((a, b) => a.suit - b.suit || b.rank - a.rank);
