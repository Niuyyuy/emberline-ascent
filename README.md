# Emberline Ascent

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Niuyyuy/emberline-ascent/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Niuyyuy/emberline-ascent/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

Entry for the make.fun bounty **Make the best roguelike deckbuilder game**:
https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600

The lighthouse lamp went out, the tide came in, and the tower filled with
wraiths. You are Wren, the last keeper, climbing floor by floor with a deck
of ember-cards to relight the lamp at the top — or drown trying.

## How it plays

- **Climb the tower map.** Nine floors of branching rooms — fights, elites,
  a merchant, rest landings, strange events — ending at the Drowned Bell.
- **Fight with a hand of cards.** Three energy a turn, draw five, spend
  embers on attacks, wards and powers. Enemies telegraph their intents:
  read the bubble above each wraith before you commit.
- **Build the deck as you go.** Draft a card after every victory, buy and
  prune at the merchant, upgrade at rest landings, collect relics and
  potions from elites.
- **Statuses matter.** Burn ticks down, Chill blunts attacks, Surge feeds
  every hit, Ward holds the line.

Mouse: click a card, then click its target (or press 1–9, then click).
**E** ends the turn. Everything runs offline from static files.

## Layout

- `game/` — the game itself: `index.html` plus plain ES modules and CSS.
  No build step, no network, no libraries; art is inline SVG, sound is
  synthesized with WebAudio.
- `main.ts` — the hand-in program (Node 22, standard library only). It
  copies `game/` and `screenshots/` to the output directory and writes
  `dossier.json` with the vendored make.fun library.
- `screenshots/` — renders of the game, cover first.
- `vendor/makefun-game.ts` — the kit's library, unchanged.

Run it locally by serving `game/` with any static file server, or just open
`game/index.html` in a desktop browser.
