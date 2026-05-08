import { describe, expect, it } from 'vitest';
import {
  bankTurn,
  confirmSelection,
  createMenuState,
  requestRoll,
  resolveRoll,
  startGame,
  toggleDieSelection,
} from '../../src/game/core/turnMachine';
import type { DieFace, Difficulty, GameState } from '../../src/game/core/types';

describe('turn machine', () => {
  it('starts a PvE game with the human ready to roll', () => {
    const state = newGame();

    expect(state.phase).toBe('awaiting-player-action');
    expect(state.targetScore).toBe(3000);
    expect(state.difficulty).toBe('normal');
    expect(state.turn.activePlayer).toBe('human');
    expect(state.turn.activeDiceCount).toBe(6);
    expect(state.turn.canRoll).toBe(true);
    expect(state.turn.canBank).toBe(false);
  });

  it('resolves a scoring roll into dice selection', () => {
    const state = roll(newGame(), [1, 5, 2, 3, 4, 6]);

    expect(state.phase).toBe('selecting-dice');
    expect(state.turn.currentRoll.map((die) => die.face)).toEqual([1, 5, 2, 3, 4, 6]);
    expect(state.turn.canRoll).toBe(false);
    expect(state.turn.canBank).toBe(false);
  });

  it('allows partial scoring selection and leaves other scoring dice active', () => {
    const rolled = roll(newGame(), [1, 5, 2, 3, 4, 6]);
    const confirmed = confirmIndexes(rolled, [0]);

    expect(confirmed.phase).toBe('awaiting-player-action');
    expect(confirmed.turn.temporaryScore).toBe(100);
    expect(confirmed.turn.activeDiceCount).toBe(5);
    expect(confirmed.turn.canBank).toBe(true);
    expect(confirmed.turn.canRoll).toBe(true);
    expect(confirmed.turn.currentRoll[0]).toMatchObject({ face: 1, locked: true });
    expect(confirmed.turn.currentRoll[1]).toMatchObject({ face: 5, locked: false });
  });

  it('rejects selected dice that do not score', () => {
    const rolled = roll(newGame(), [2, 3, 4, 6, 2, 1]);
    const confirmed = confirmIndexes(rolled, [0]);

    expect(confirmed.phase).toBe('selecting-dice');
    expect(confirmed.turn.temporaryScore).toBe(0);
    expect(confirmed.turn.canBank).toBe(false);
    expect(lastMessage(confirmed)).toBe('Every selected die must contribute to the score.');
  });

  it('does not combine current selected dice with dice set aside earlier in the turn', () => {
    let state = roll(newGame(), [2, 2, 2, 1, 3, 4]);
    state = confirmIndexes(state, [0, 1, 2]);

    expect(state.turn.temporaryScore).toBe(200);
    expect(state.turn.activeDiceCount).toBe(3);

    state = roll(state, [2, 2, 5]);
    state = confirmIndexes(state, [0, 1]);

    expect(state.phase).toBe('selecting-dice');
    expect(state.turn.temporaryScore).toBe(200);
    expect(lastMessage(state)).toBe('Every selected die must contribute to the score.');
  });

  it('resets active dice to six and preserves temporary score on hot dice', () => {
    const rolled = roll(newGame(), [1, 1, 1, 5, 5, 5]);
    const confirmed = confirmIndexes(rolled, [0, 1, 2, 3, 4, 5]);

    expect(confirmed.turn.hotDice).toBe(true);
    expect(confirmed.turn.activeDiceCount).toBe(6);
    expect(confirmed.turn.temporaryScore).toBe(1500);
    expect(confirmed.turn.canBank).toBe(true);
    expect(confirmed.turn.canRoll).toBe(true);
    expect(confirmed.turn.currentRoll).toEqual([]);
    expect(lastMessage(confirmed)).toBe('Hot dice! Roll all six again.');
  });

  it('allows hot dice to repeat', () => {
    let state = roll(newGame(), [1, 1, 1, 5, 5, 5]);
    state = confirmIndexes(state, [0, 1, 2, 3, 4, 5]);
    state = roll(state, [2, 2, 2, 1, 5, 5]);
    state = confirmIndexes(state, [0, 1, 2, 3, 4, 5]);

    expect(state.turn.hotDice).toBe(true);
    expect(state.turn.activeDiceCount).toBe(6);
    expect(state.turn.temporaryScore).toBe(1900);
  });

  it('banks all temporary points after hot dice', () => {
    let state = roll(newGame({ targetScore: 5000 }), [1, 1, 1, 5, 5, 5]);
    state = confirmIndexes(state, [0, 1, 2, 3, 4, 5]);
    state = bankTurn(state);

    expect(state.players.human.totalScore).toBe(1500);
    expect(state.turn.temporaryScore).toBe(0);
    expect(state.turn.activePlayer).toBe('cpu');
    expect(state.phase).toBe('awaiting-player-action');
  });

  it('banks score, clears temporary score, and changes active player when no one wins', () => {
    let state = roll(newGame({ targetScore: 5000 }), [1, 2, 3, 4, 6, 2]);
    state = confirmIndexes(state, [0]);
    state = bankTurn(state);

    expect(state.players.human.totalScore).toBe(100);
    expect(state.turn.temporaryScore).toBe(0);
    expect(state.turn.activePlayer).toBe('cpu');
    expect(state.winner).toBeUndefined();
  });

  it('only wins after banking, not from temporary score alone', () => {
    let state = roll(newGame({ targetScore: 1000 }), [1, 1, 1, 2, 3, 4]);
    state = confirmIndexes(state, [0, 1, 2]);

    expect(state.turn.temporaryScore).toBe(1000);
    expect(state.players.human.totalScore).toBe(0);
    expect(state.winner).toBeUndefined();

    state = bankTurn(state);

    expect(state.players.human.totalScore).toBe(1000);
    expect(state.winner).toBe('human');
    expect(state.phase).toBe('game-over');
  });

  it('loses temporary turn points and changes player on bust', () => {
    let state = roll(newGame({ targetScore: 5000 }), [1, 2, 3, 4, 6, 2]);
    state = confirmIndexes(state, [0]);

    expect(state.turn.temporaryScore).toBe(100);

    state = roll(state, [2, 3, 4, 6, 2]);

    expect(state.turn.activePlayer).toBe('cpu');
    expect(state.turn.temporaryScore).toBe(0);
    expect(state.players.human.totalScore).toBe(0);
    expect(lastMessage(state)).toBe('No scoring dice - bust!');
  });

  it('creates a main-menu state for reset paths', () => {
    const state = createMenuState();

    expect(state.phase).toBe('main-menu');
    expect(state.turn.canRoll).toBe(false);
  });
});

function newGame({
  difficulty = 'normal',
  targetScore = 3000,
}: {
  difficulty?: Difficulty;
  targetScore?: number;
} = {}): GameState {
  return startGame({ difficulty, targetScore });
}

function roll(state: GameState, dice: DieFace[]): GameState {
  return resolveRoll(requestRoll(state), dice);
}

function confirmIndexes(state: GameState, indexes: number[]): GameState {
  const selected = indexes.reduce((nextState, index) => {
    const die = state.turn.currentRoll[index];

    if (!die) {
      throw new Error(`No die at index ${index}.`);
    }

    return toggleDieSelection(nextState, die.id);
  }, state);

  return confirmSelection(selected);
}

function lastMessage(state: GameState): string | undefined {
  return state.messageLog.at(-1);
}
