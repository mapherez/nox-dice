# 07 — Testing and Acceptance Criteria

## Testing strategy

The project needs three layers of testing:

1. Pure unit tests for game rules.
2. Integration/state tests for turn flow.
3. Playwright E2E tests for browser interaction.

Do not rely on manual testing only.

## Required scripts

Recommended package scripts:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui"
  }
}
```

## Unit tests — scoring

Create tests for:

### Singles

- `[1] => 100`
- `[1, 1] => 200`
- `[5] => 50`
- `[5, 5] => 100`

### Three of a kind

- `[1, 1, 1] => 1000`
- `[2, 2, 2] => 200`
- `[3, 3, 3] => 300`
- `[4, 4, 4] => 400`
- `[5, 5, 5] => 500`
- `[6, 6, 6] => 600`

### Four or more

- `[1, 1, 1, 1] => 2000`
- `[1, 1, 1, 1, 1] => 4000`
- `[1, 1, 1, 1, 1, 1] => 8000`
- `[4, 4, 4, 4] => 800`
- `[4, 4, 4, 4, 4] => 1600`
- `[4, 4, 4, 4, 4, 4] => 3200`
- `[5, 5, 5, 5] => 1000`
- `[5, 5, 5, 5, 5] => 2000`
- `[5, 5, 5, 5, 5, 5] => 4000`

### Mixed scoring selections

- `[1, 5] => 150`
- `[1, 1, 5] => 250`
- `[1, 1, 1, 5] => 1050`
- `[2, 2, 2, 5] => 250`
- `[2, 2, 2, 5, 5] => 300`
- `[2, 2, 2, 3, 3, 3] => 500`

### Invalid selections

- `[] => invalid`
- `[2] => invalid`
- `[2, 2] => invalid`
- `[3, 4, 6] => invalid`
- `[2, 2, 3, 3] => invalid`

## Unit tests — bust detection

- `[2, 3, 4, 6, 2, 3] => bust`
- `[2, 2, 2, 3, 4, 6] => not bust`
- `[1, 2, 3, 4, 6, 2] => not bust`
- `[5, 2, 3, 4, 6, 2] => not bust`
- `[2, 2, 3, 3, 4, 4] => bust` because no three-pairs bonus exists.

## Unit tests — hot dice

- If active dice count is `6` and player selects `6` scoring dice, active dice count resets to `6` after confirmation.
- Temporary turn score is preserved after hot dice.
- Hot dice can repeat multiple times.
- Banking after hot dice adds all temporary points to total.

## Unit tests — banking/win condition

- Banking adds temporary score to total score.
- Banking clears temporary score.
- Banking changes active player unless it wins the game.
- Player wins only after banking total score >= target.
- Temporary score alone does not trigger win.

## Unit tests — CPU fairness

- CPU decisions must always select valid scoring subsets.
- CPU must bank if banking wins.
- CPU must not use future roll knowledge.
- CPU must not act during human turn.
- CPU must obey bust/hot dice rules.

## Playwright E2E tests

Use deterministic test mode or seedable RNG for reliable tests.

Required flows:

### Main menu flow

1. Open app.
2. Confirm title `NoX Dice` is visible.
3. Select target `3000`.
4. Select difficulty `Normal`.
5. Start game.
6. Confirm score panels are visible.

### Player turn flow

1. Start game with deterministic roll containing at least one scoring die.
2. Select scoring die.
3. Confirm selection.
4. Verify temporary score updates.
5. Bank.
6. Verify total score updates.

### Bust flow

1. Force deterministic roll with no scoring dice.
2. Verify bust message appears.
3. Verify temporary score is lost.
4. Verify turn changes.

### Hot dice flow

1. Force deterministic roll where all dice can be selected.
2. Select all scoring dice.
3. Confirm hot dice state.
4. Verify active dice count resets to six.

### Full game smoke test

1. Start a game with a low custom target score, e.g. `500`.
2. Use deterministic RNG to let player win.
3. Verify game-over screen appears.

## Visual acceptance criteria

The game is visually acceptable when:

- The table scene reads as dark fantasy.
- Dice are clear and readable.
- Selected dice have obvious feedback.
- Bust/hot dice/bank events are visually distinct.
- UI remains readable over the 3D scene.
- The game does not feel like a raw unstyled prototype.

## UX acceptance criteria

The game is playable without reading external rules if the player has basic dice-game familiarity.

The UI must prevent or explain invalid actions.

Actions must have clear disabled states:

- Cannot roll while dice are animating.
- Cannot bank before confirming a valid selection.
- Cannot confirm an invalid selection.
- Cannot interact during CPU animation/decision.

## Definition of done for first playable

- Full PvE game is playable.
- All rule tests pass.
- Browser E2E smoke tests pass.
- Game has dark fantasy 3D tavern art direction.
- CPU difficulties are selectable.
- Target score presets and custom value work.
- Hot dice work.
- Partial scoring selection works.
- Win/loss screen works.
