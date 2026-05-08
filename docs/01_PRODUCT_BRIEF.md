# 01 — Product Brief

## Product name

**NoX Dice**

## One-line pitch

A polished browser-first 3D dark fantasy dice game where players gamble turn points against a fair CPU opponent in a tense Farkle-like ruleset.

## Target platform

- Primary: desktop browser.
- Secondary: tablet browser after the core prototype is stable.
- Mobile support is desirable but not required for Milestone 1.

## Target player experience

The player should immediately understand:

1. Their total score.
2. The CPU's total score.
3. The current turn score.
4. Which dice can score.
5. Which dice are selected.
6. Whether they can roll again or bank.
7. Why they busted, won, or lost.

The emotional loop is:

1. Roll dice.
2. See scoring options.
3. Select safe or greedy scoring dice.
4. Decide whether to bank or risk another roll.
5. Feel tension during the dice animation.
6. Celebrate scoring or suffer a bust.

## Core game modes

### Initial release

- Single-player PvE vs CPU.
- Player selects CPU difficulty before starting.
- Player selects target score before starting.

### Future modes, not for first implementation

- Local PvP.
- Online PvP.
- Campaign/tavern ladder.
- Daily challenge seed.

## Main menu requirements

The main menu must include:

- Game title: `NoX Dice`.
- Start Game button.
- Target score selector:
  - `2000`
  - `3000`
  - `5000`
  - Custom numeric input.
- Difficulty selector:
  - `Easy`
  - `Normal`
  - `Hard`
- Rules button/modal.
- Settings button/modal.

## Settings requirements

Initial settings:

- Music volume.
- SFX volume.
- Animation speed: `Normal`, `Fast`.
- Reduced motion toggle.

Settings can be stored in `localStorage`.

## In-game screen requirements

The in-game view must include:

- 3D dice table scene.
- Player score panel.
- CPU score panel.
- Current turn score.
- Target score.
- Active player indicator.
- Roll button.
- Bank button.
- Selected dice confirmation state.
- Short contextual messages:
  - `Select at least one scoring die.`
  - `No scoring dice — bust!`
  - `Hot dice! Roll all six again.`
  - `You banked X points.`
  - `CPU banks X points.`

## Win condition

The first player to bank enough points to reach or exceed the selected target score wins.

A player does not win merely by holding enough temporary turn points. They must bank those points.

## Session length target

- Target `2000`: short game.
- Target `3000`: medium game.
- Target `5000`: longer game.
- Custom values may create very short or very long games.

## First playable prototype definition

The first playable prototype is considered successful if:

- The game starts from a menu.
- The player can choose target score and CPU difficulty.
- The player can play full turns against CPU.
- Dice rolls animate in 3D.
- Scoring rules are correct and tested.
- CPU plays fairly.
- The game ends with a clear win/loss screen.
- The visual presentation clearly follows dark fantasy 3D pixel-art direction.
