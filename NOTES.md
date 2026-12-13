# Clockwork Garden — design notes

Original roguelike deckbuilder, offline static files under `game/` (index.html + src/style.css, src/data.js, src/game.js), no libraries, no network requests.

## Loop
Title → branching map (8 rows: battle/elite/rest/shop/event, boss on top) → card combat → gold + choose-1-of-3 card reward → repeat → boss → victory/defeat screen with run stats and restart.

## Combat
- Player: 50 HP, 3 energy, draw 5, starting deck of 10 (Pruning Shear ×4, Bark Plating ×4, Seed Burst, Photosynthesize).
- Enemies show intents (attack with exact number / multi-hit, defend, buff, debuff) and HP/block bars; 1–3 per fight, elites and a boss with a heavier pattern.
- Statuses: Vulnerable (+50% taken), Weak (−25% dealt), Poison (turn-start tick, decays), Strength, Thorns, Metallicize, extra draw.
- 24+ cards, common/uncommon/rare frames, costs 0–3: multi-hit, AoE, draw/energy engines, poison builds, exhaust finishers, powers.
- 8 relics with passive effects, shown in the HUD with tooltips; rest = heal 30% or upgrade a card; shop = buy cards/relic, remove a card; events with branching outcomes.
- Feel: floating damage numbers, hit shake, card hover raise + selection highlight, unaffordable cards greyed, WebAudio synth SFX (play/hit/block/coin/victory), M to mute, number keys + Space/E.

## Screenshots
Deterministic states via `?shot=cover|map|battle|reward&seed=7`, rendered in headless Chromium at 1280×800 and eyeballed: title, mid-run map with relics, mid-combat (two enemies with intents, rare/uncommon hand, energy 3/3), card reward choice.
