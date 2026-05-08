# 00 — Project Context

## Game name

**NoX Dice**

## High-level concept

NoX Dice is a browser-first PvE dice game inspired by tavern gambling games in dark fantasy settings. The game uses six dice, turn-based risk/reward scoring, and a CPU opponent with selectable difficulty.

The player rolls dice, selects scoring dice, accumulates temporary turn points, then chooses whether to bank those points or risk rolling again. If a roll produces no scoring dice, the player busts and loses all temporary points from that turn.

## Non-negotiable requirements

- Browser-first game.
- PvE only for the initial version.
- No PvP in the first implementation.
- Visual direction: **3D modern dark fantasy pixel art**.
- The game should feel polished, animated, and visually appealing.
- Dice must be physically/visually animated in 3D.
- UI must be clear, modern, thematic, and easy to understand.
- Rules must be data-driven and implemented in pure TypeScript logic, separate from rendering/UI.
- CPU opponent must have 3 selectable difficulties: `Easy`, `Normal`, `Hard`.
- Hard CPU must be challenging but fair. No cheating, no hidden information, no rigged rolls.
- Target score must support presets `2000`, `3000`, `5000`, plus a custom value.
- Hot dice are enabled.
- Player may select only some scoring dice and leave other scoring dice for the next roll.

## Explicitly out of scope for the first version

- Online multiplayer.
- Local PvP.
- Account system.
- Leaderboards.
- Mobile app packaging.
- Monetization.
- Cosmetic shop.
- Procedural campaign mode.
- Advanced achievements.
- Real-money gambling.

## Tone and feel

The game should feel like playing dangerous dice in a cursed tavern, not like a casino app.

Keywords:

- dark fantasy
- cursed tavern
- candlelit table
- obsidian dice
- glowing runes
- pixel-art post-processing
- tactile dice rolls
- satisfying UI feedback
- tense risk/reward decisions

## Product owner role

The product owner only provides creative direction, validates ideas, and approves changes. The implementation must be fully specified so Codex can proceed without making major assumptions.
