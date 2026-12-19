# 02 — Game Rules and Scoring

## Current Web edition

Classic also supports Endless. Scores accumulate without triggering a winner or CPU endgame strategy. Leave Match and Concede end the session. Pause, History and Rules suspend CPU actions.

## Original specification

## Base rules

NoX Dice uses six six-sided dice.

The game is turn-based. Player and CPU alternate turns.

Each turn starts by rolling all six dice, unless the turn continues from a previous scoring selection with fewer active dice.

During a turn, the active player:

1. Rolls the active dice.
2. If the roll contains no scoring dice/combinations, the player busts.
3. If the roll contains scoring dice/combinations, the player must select at least one valid scoring subset.
4. The selected dice are set aside and add points to the temporary turn score.
5. The player then chooses to:
   - Bank the temporary turn score into their total score and end the turn.
   - Roll the remaining active dice and continue risking the temporary turn score.

If the player busts, all temporary points gained during the current turn are lost.

## Target score

Before the game starts, the target score is chosen.

Supported target score options:

- `2000`
- `3000`
- `5000`
- Custom positive integer value.

The first player to **bank** enough points to reach or exceed the target score wins.

## Scoring table

### Singles

- One `1` scores `100` points.
- One `5` scores `50` points.

### Three of a kind

- Three `1`s score `1000` points.
- Three `2`s score `200` points.
- Three `3`s score `300` points.
- Three `4`s score `400` points.
- Three `5`s score `500` points.
- Three `6`s score `600` points.

### Four or more of a kind

For any face value, each extra die doubles the score of the previous count.

Examples:

| Dice | Score |
|---|---:|
| `1 1 1` | `1000` |
| `1 1 1 1` | `2000` |
| `1 1 1 1 1` | `4000` |
| `1 1 1 1 1 1` | `8000` |
| `4 4 4` | `400` |
| `4 4 4 4` | `800` |
| `4 4 4 4 4` | `1600` |
| `4 4 4 4 4 4` | `3200` |
| `5 5 5` | `500` |
| `5 5 5 5` | `1000` |
| `5 5 5 5 5` | `2000` |
| `5 5 5 5 5 5` | `4000` |

## No additional combinations

The first implementation must **not** include extra Farkle variants unless explicitly approved later.

Do not implement:

- Straights.
- Three pairs.
- Two triplets special bonus.
- Full house bonus.
- Six-dice straight bonus.
- Minimum entry score.
- Exact-score-only win condition.

If a roll is `1 2 3 4 5 6`, only the `1` and `5` score, for a total of `150` if both are selected.

## Present throw only

Scoring combinations are calculated only from the dice selected from the **current throw**, not from dice set aside earlier in the same turn.

Example:

1. Player rolls `2 2 2 1 3 4`.
2. Player selects `2 2 2` for `200` and leaves the `1` unselected.
3. The selected `2`s are locked and removed from the active dice pool.
4. Future rolls cannot combine with those previous `2`s.

## Partial scoring selection

The player may select only some scoring dice and leave other scoring dice unselected for the next roll.

Examples:

| Roll | Selected dice | Valid? | Score | Notes |
|---|---|---:|---:|---|
| `1 5 2 3 4 6` | `1` | Yes | `100` | Player leaves the `5` active. |
| `1 5 2 3 4 6` | `1 5` | Yes | `150` | Both scoring singles selected. |
| `1 1 1 5 2 3` | `1` | Yes | `100` | Player selects only one `1`. |
| `1 1 1 5 2 3` | `1 1` | Yes | `200` | Two `1`s score as singles. |
| `1 1 1 5 2 3` | `1 1 1` | Yes | `1000` | Triple selected. |
| `2 2 2 2 4 6` | `2 2 2` | Yes | `200` | Player leaves one `2` active. |
| `2 2 2 2 4 6` | `2 2 2 2` | Yes | `400` | Four of a kind selected. |
| `2 2 4 4 6 6` | `2 2` | No | `0` | No scoring subset. |
| `2 3 4 6 2 3` | `2` | No | `0` | Non-1/non-5 singles do not score. |

## Selection validation algorithm

A selected subset is valid if:

1. It contains at least one die.
2. It is a subset of the current roll's active dice.
3. Its calculated score is greater than `0`.
4. Every selected die contributes to the score.

Recommended pure function:

```ts
type DieFace = 1 | 2 | 3 | 4 | 5 | 6;

type ScoreSelectionResult = {
  valid: boolean;
  score: number;
  reason?: string;
};

function scoreSelectedDice(selectedFaces: DieFace[]): ScoreSelectionResult;
```

Scoring algorithm:

```ts
function scoreGroup(face: DieFace, count: number): number {
  if (count === 0) return 0;

  if (count >= 3) {
    const base = face === 1 ? 1000 : face * 100;
    return base * Math.pow(2, count - 3);
  }

  if (face === 1) return count * 100;
  if (face === 5) return count * 50;

  return 0;
}
```

Important: if `count >= 3` for `1` or `5`, use the group score only, not group score plus single values.

## Bust rule

A roll is a bust if the current roll contains no possible scoring subset.

A roll has at least one scoring move if:

- At least one die is `1`, or
- At least one die is `5`, or
- Any face appears at least `3` times.

Examples:

| Roll | Bust? | Reason |
|---|---:|---|
| `2 3 4 6 2 3` | Yes | No `1`, no `5`, no triple. |
| `2 2 2 3 4 6` | No | Triple `2`. |
| `1 2 3 4 6 2` | No | Single `1`. |
| `5 2 3 4 6 2` | No | Single `5`. |

## Hot dice rule

Hot dice are enabled.

If the player selects and sets aside all remaining active dice, leaving `0` active dice, the player gets hot dice.

When hot dice occur:

1. The current temporary turn score is preserved.
2. The active dice pool resets to all six dice.
3. The player may roll all six dice again in the same turn.
4. This may repeat multiple times until the player banks, busts, or banks enough to win.

## Bank rule

After confirming a valid scoring selection, the active player may bank.

Banking:

- Adds temporary turn score to total score.
- Clears temporary turn score.
- Ends the current player's turn.
- Checks win condition.

## CPU turn visibility

The CPU uses the same rules as the player.

The UI must show:

- CPU roll result.
- CPU selected dice.
- CPU gained turn points.
- CPU bank/bust decision.

The CPU must not roll instantly without showing what happened.
