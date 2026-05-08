import { describe, expect, it } from 'vitest';
import { decideEasyCpuAction } from '../../src/game/ai/cpuDecisionEngine';
import { chooseEasyCpuSelection } from '../../src/game/ai/cpuSelectionStrategy';
import {
  confirmSelection,
  requestRoll,
  resolveRoll,
  startGame,
  toggleDieSelection,
} from '../../src/game/core/turnMachine';
import type { DieFace, GameState } from '../../src/game/core/types';

describe('Easy CPU prototype', () => {
  it('chooses a legal scoring selection from the current roll', () => {
    const state = cpuRolled([1, 5, 2, 3, 4, 6]);
    const selection = chooseEasyCpuSelection(state);

    expect(selection).toBeDefined();
    expect(selection?.selectedDieIds.length).toBeGreaterThan(0);
    expect(selection?.score).toBeGreaterThan(0);
  });

  it('banks immediately when banking wins', () => {
    const state = {
      ...cpuAwaitingAction(250),
      players: {
        human: { id: 'human' as const, totalScore: 0 },
        cpu: { id: 'cpu' as const, totalScore: 300 },
      },
      targetScore: 500,
    };

    expect(decideEasyCpuAction(state)).toMatchObject({ type: 'bank' });
  });

  it('banks conservatively at 300 turn points', () => {
    expect(decideEasyCpuAction(cpuAwaitingAction(300))).toMatchObject({ type: 'bank' });
  });

  it('rolls again while the turn score is low', () => {
    expect(decideEasyCpuAction(cpuAwaitingAction(100))).toMatchObject({ type: 'roll' });
  });
});

function cpuRolled(dice: DieFace[]): GameState {
  return resolveRoll(requestRoll(startCpuTurn()), dice);
}

function cpuAwaitingAction(temporaryScore: number): GameState {
  return {
    ...startCpuTurn(),
    turn: {
      ...startCpuTurn().turn,
      temporaryScore,
      canBank: temporaryScore > 0,
      canRoll: true,
    },
  };
}

function startCpuTurn(): GameState {
  let state = startGame({ difficulty: 'easy', targetScore: 3000 });
  state = resolveRoll(requestRoll(state), [1, 2, 3, 4, 6, 2]);
  state = toggleDieSelection(state, state.turn.currentRoll[0].id);
  state = confirmSelection(state);
  state = {
    ...state,
    turn: {
      ...state.turn,
      activePlayer: 'cpu',
      activeDiceCount: 6,
      currentRoll: [],
      selectedDiceIds: [],
      temporaryScore: 0,
      canBank: false,
      canRoll: true,
      hotDice: false,
    },
  };

  return state;
}
