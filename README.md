# Clockwork Garden

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/zimingwang290-design/roguelike-game/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/zimingwang290-design/roguelike-game/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Clockwork Garden** is an original roguelike deckbuilder that plays offline in a desktop browser. You are a brass gardener robot defending a sky greenhouse from pest machines: climb a branching map of rooms, fight card battles against enemies whose intents you can read, grow your deck, collect relics, and face the Elder Bramble at the top.

## How to Play
- Pick a reachable node on the map: battle ⚔️, elite 💀, rest 🔥, shop 💰, event ❓, boss 👹.
- In combat you draw 5 cards and have 3 energy per turn. Click a card, then click a target enemy. Enemy intents (⚔️ attack, 🛡️ defend, ✨ buff) are shown above them — plan your block around them.
- Statuses matter: **Vulnerable** takes +50% damage, **Weak** deals -25%, **Poison** ticks at turn start.
- After each battle, take gold and choose 1 of 3 cards (or skip). Elites drop relics. Rest to heal or upgrade a card; shops sell cards/relics and card removal.
- Beat the boss to win the run; if your HP hits zero, the greenhouse falls.

## Features
- **24+ cards** across attack/skill/power and three rarities: multi-hit, AoE, poison builds, energy combos, exhaust finishers.
- **8 relics** with real passive effects (strength, block, draw, gold, thorns…).
- **Branching 8-row map** with elites, rests, shops and events; every run differs.
- **Readable enemy intents**, floating damage numbers, hit shake, card hover/selection states.
- **Procedural WebAudio** sound effects, firefly greenhouse ambience, glassy UI.
- Keyboard: `1`-`9` play cards, `Space`/`E` end turn, `M` mute.

## Run Instructions
Static files, no build step, no network requests:
1. Open `game/index.html` in any modern desktop browser, or
2. Serve it: `python3 -m http.server -d game` then open the printed URL.
