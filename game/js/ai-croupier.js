// The automaton croupier: bids from hand strength, then plays to his bid —
// hunting tricks while he is short, ducking once his bid is made, and saving
// trump for tricks where the rotating wheel favours him.
import { G, legalCards, suggestedBid, trumpSuit, MODES } from './state.js';

export function croupierBid() {
  const base = suggestedBid(G.croupier.hand);
  // A little brass nerve: he shades his bid up when behind on life.
  const nerve = MODES[G.mode].nerve + (G.croupier.life < G.you.life - 6 ? 1 : 0);
  return Math.max(0, Math.min(8, base + nerve));
}
function cardPower(card, ledSuit) {
  const trump = trumpSuit();
  return (card.suit === trump ? 100 : card.suit === ledSuit ? 50 : 0) + card.rank;
}
export function croupierCard() {
  const legal = legalCards('croupier');
  const me = G.croupier;
  const tricksLeft = me.hand.length;
  const stillNeeds = me.bid - me.tricks;
  const mustWin = stillNeeds >= tricksLeft; // every remaining trick or bust
  const wantsWin = stillNeeds > 0;
  const sorted = legal.slice().sort((a, b) => a.rank - b.rank);
  if (!G.led) {
    // Leading: open with strength while short of his bid, bleed low cards after.
    if (wantsWin || mustWin) {
      const trump = trumpSuit();
      const trumpCards = sorted.filter((c) => c.suit === trump);
      if (trumpCards.length && mustWin) return trumpCards[trumpCards.length - 1];
      const aces = sorted.filter((c) => c.rank >= 13);
      if (aces.length) return aces[0];
      return sorted[Math.floor(sorted.length / 2)];
    }
    return sorted[0];
  }
  const ledSuit = G.led.card.suit;
  const ledPower = cardPower(G.led.card, ledSuit);
  const winners = sorted.filter((c) => cardPower(c, ledSuit) > ledPower)
    .sort((a, b) => cardPower(a, ledSuit) - cardPower(b, ledSuit));
  if ((wantsWin || mustWin) && winners.length) {
    // Win as cheaply as possible, unless this trick is do-or-die.
    return mustWin ? winners[winners.length - 1] : winners[0];
  }
  // Duck: shed the cheapest legal card, keeping trump and face powers back.
  const shed = sorted.filter((c) => c.suit !== trumpSuit() && c.rank < 11);
  return shed[0] || sorted[0];
}
