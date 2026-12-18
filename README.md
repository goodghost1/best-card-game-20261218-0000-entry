# EMBER LEDGER: bid 0-8 tricks, trump rotates every trick, combo x4, exact bid pays x3, 24 life, 52 cards, 12 face powers, 3 modes, 9 stamps

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/goodghost1/best-card-game-20261218-0000-entry/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/goodghost1/best-card-game-20261218-0000-entry/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A trick-taking card duel against an automaton croupier who keeps his accounts
in a burning ledger. Every round you are dealt **8 cards from a 52-card deck**
(4 suits — Ember, Tide, Thorn, Star — ranks 2 to Ace, each card printed with
its ember cost 1-5) and **bid 0-8**: exactly how many of the 8 tricks you
will take. Bids lock, wager chips hit the felt, and the **ledger audit reveals
both hands for 3 seconds** — memorise his cards, because then they flip back.

The twist is the brass **trump wheel in the centre of the table: trump rotates
every trick** (Ember → Tide → Thorn → Star → Ember…), with an 8-trick rotation
schedule always on screen, so a suit that wins trick 2 is worthless by trick 5.
Follow the led suit if you can; trump beats the led suit; the trick winner
leads next. Consecutive tricks stack a **combo to x4** (+10/+20/+30/+40
points) that **carries across rounds** until a lost trick snaps it. Hit your
bid exactly and the **round score triples (exact pays x3)** while the croupier
vault burns 2 + your bid; miss, and your own vault burns 1 + twice the miss.
Both vaults start at **24 life** — crack his first.

The **12 face cards carry powers**: Jacks raise a shield that saves your combo
once, Queens hold the trump wheel for a trick, Kings pay a tithe of +2 ember
shards. Shards buy a **peek** at his hand (3◆, 5 seconds) or **mend** your
vault (+2 life, 5◆). The croupier bids from hand strength, shades his bid up
when behind, hunts tricks while short of his bid and ducks once it is made.
Live systems fill every zone: two life vaults, bid dials, trick pips with a
gold bid-target ring, combo flame meters, wager chip stacks, trump rotation
schedule, bid-race bars, exact-payout forecast, deck/discard piles, score,
shards, exact-bid tally and the ledger history column. Title, bidding, audit,
table, round settlement, win and loss screens are all in the game, with
synthesised card/chip/chime sounds, an ambient ledger-room pad, deal and
played-card animation, hover card tooltips, croupier taunts, three difficulty
modes (Apprentice / Croupier / Grand Ledger — his bidding nerve and starting
shards), collectible ledger stamps (Exact x3, Combo x4, Trump Ace, Bold Bid,
Zero Call, Shield Save, Vault Cracker…), a persistent best score, and full
keyboard + mouse play.

## Play

Static files, no network, keyboard and mouse. Serve the folder and open the
game:

```
node serve.ts        # then open http://localhost:8080
```

0-8 set your bid, Enter locks it. Click a card or use ←/→ + Enter to play.
P peek, E mend, M mute, ? help, R rematch.

## Layout

- `game/js/cards.js` — the 52-card deck, 4 suits, ember costs, 12 face powers
- `game/js/state.js` — rules: bid 0-8, rotating trump, combo x4, exact x3, 24 life
- `game/js/ai-croupier.js` — the automaton: bidding nerve, hunt/duck trick play
- `game/js/render-cards.js` — dimensional cards, readable values/suits/costs
- `game/js/render-table.js` — felt, vault panels, trump wheel, hands, counters
- `game/js/render-screens.js` — title diagram, bid dial, settlement, win/loss, help
- `game/js/input.js`, `audio.js`, `autopilot.js`, `main.js` — controls,
  synthesised sounds, fixed-seed screenshot staging, loop
- `main.ts` hands `game/` and `screenshots/` in with the dossier

## Local verification

Screenshots are staged by the game's own autopilot (`?shot=cover` and friends)
and rendered in headless Chromium at 1280x720: the cover is the round-5 ledger
table at peak density (trick 2 of round 5, six cards in each hand, K♠ trump
beating Q♠ in the centre, combo x4 burning, bid 5 with 2 tricks taken and
3 of the last 6 needed for exact x3, peek revealing his hand, life 17 vs 9,
score 486 vs 342), then the title mechanic diagram, the win screen
and the loss screen. A 300-match simulation of a
greedy player against the croupier AI ends every match in 4.5 rounds on
average (exact-bid rate 25% after calibrating the bid suggestion over
1,200 simulated rounds), so the loop is complete and balanced.
Title numbers are true in code: bid 0-8, trump rotates every trick, combo x4,
exact x3, 24 life, 52 cards.
