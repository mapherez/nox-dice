import { describe, expect, it } from 'vitest';
import {
  decideCpuAction,
  decideCpuTurn,
} from '../../src/game/ai/cpuDecisionEngine';
import {
  chooseCpuSelection,
  selectionIsLegalForCurrentRoll,
} from '../../src/game/ai/cpuSelectionStrategy';
import { DIFFICULTIES } from '../../src/game/ai/difficultyConfig';
import { scoreSelectedDiceById } from '../../src/game/core/scoring';
import {
  createDiceFromFaces,
  requestRoll,
  resolveRoll,
  startGame,
} from '../../src/game/core/turnMachine';
import type { DieFace, Difficulty, GameState } from '../../src/game/core/types';

describe('CPU decision engine', () => {
  it('always chooses legal scoring subsets for every difficulty', () => {
    const rolls: DieFace[][] = [
      [1, 5, 2, 3, 4, 6],
      [1, 1, 1, 5, 2, 3],
      [2, 2, 2, 2, 4, 6],
      [1, 1, 1, 5, 5, 5],
    ];

    for (const difficulty of DIFFICULTIES) {
      for (const dice of rolls) {
        const state = cpuRolled(difficulty, dice);
        const selection = chooseCpuSelection(state);

        expect(selection, `${difficulty} should choose from ${dice.join(' ')}`).toBeDefined();
        expect(selection && selectionIsLegalForCurrentRoll(state, selection)).toBe(true);
        expect(scoreSelectedDiceById(state.turn.currentRoll, selection?.selectedDieIds ?? [])).toMatchObject({
          valid: true,
          score: selection?.score,
        });
      }
    }
  });

  it('returns no selection for a roll with no legal scoring subset', () => {
    const state = {
      ...cpuReady('hard'),
      phase: 'selecting-dice' as const,
      turn: {
        ...cpuReady('hard').turn,
        currentRoll: createDiceFromFaces([2, 3, 4, 6, 2, 3]),
      },
    };

    expect(chooseCpuSelection(state)).toBeUndefined();
  });

  it('banks immediately when banking wins on every difficulty', () => {
    for (const difficulty of DIFFICULTIES) {
      const state = cpuReady(difficulty, {
        temporaryScore: 250,
        targetScore: 500,
        cpuScore: 300,
      });

      expect(decideCpuAction(state)).toMatchObject({
        type: 'bank',
        reason: 'Banking wins the game.',
      });
    }
  });

  it('does not act during the human turn', () => {
    const state = startGame({ difficulty: 'hard', targetScore: 3000 });

    expect(decideCpuAction(state)).toMatchObject({
      type: 'wait',
      reason: 'CPU does not act during the human turn.',
    });
    expect(decideCpuTurn(state)).toBeUndefined();
  });

  it('is deterministic for identical public game state', () => {
    const state = cpuReady('hard', {
      temporaryScore: 350,
      activeDiceCount: 3,
      humanScore: 900,
      cpuScore: 500,
    });

    expect(decideCpuAction(state)).toEqual(decideCpuAction(structuredClone(state)));
  });

  it('makes Easy more conservative than Normal at moderate turn scores', () => {
    expect(decideCpuAction(cpuReady('easy', { temporaryScore: 300 }))).toMatchObject({
      type: 'bank',
    });
    expect(decideCpuAction(cpuReady('normal', { temporaryScore: 300 }))).toMatchObject({
      type: 'roll',
    });
  });

  it('adjusts Normal risk tolerance based on score lead or deficit', () => {
    expect(
      decideCpuAction(
        cpuReady('normal', {
          temporaryScore: 550,
          humanScore: 1600,
          cpuScore: 600,
        }),
      ),
    ).toMatchObject({ type: 'roll' });

    expect(
      decideCpuAction(
        cpuReady('normal', {
          temporaryScore: 400,
          humanScore: 500,
          cpuScore: 1500,
        }),
      ),
    ).toMatchObject({ type: 'bank' });
  });

  it('lets Hard take calculated risk when behind and protect points when risk is poor', () => {
    expect(
      decideCpuAction(
        cpuReady('hard', {
          temporaryScore: 100,
          activeDiceCount: 1,
          humanScore: 1500,
          cpuScore: 600,
        }),
      ),
    ).toMatchObject({ type: 'roll' });

    expect(
      decideCpuAction(
        cpuReady('hard', {
          temporaryScore: 180,
          activeDiceCount: 1,
          humanScore: 900,
          cpuScore: 900,
        }),
      ),
    ).toMatchObject({ type: 'bank' });
  });

  it('uses partial selection more strategically at Normal and Hard difficulty', () => {
    const roll: DieFace[] = [1, 1, 1, 5, 2, 3];

    expect(chooseCpuSelection(cpuRolled('easy', roll))).toMatchObject({
      selectedFaces: [1, 1, 1, 5],
      score: 1050,
    });
    expect(chooseCpuSelection(cpuRolled('normal', roll))).toMatchObject({
      selectedFaces: [1, 1, 1],
      score: 1000,
    });
    expect(chooseCpuSelection(cpuRolled('hard', roll))).toMatchObject({
      selectedFaces: [1, 1, 1],
      score: 1000,
    });
  });

  it('can produce combined select-and-action CPU decisions for visibility/debugging', () => {
    const decision = decideCpuTurn(cpuRolled('hard', [1, 5, 2, 3, 4, 6]));

    expect(decision).toMatchObject({
      type: 'select-and-roll',
      selectedDieIds: ['die-0'],
    });
  });
});

function cpuRolled(difficulty: Difficulty, dice: DieFace[]): GameState {
  return resolveRoll(requestRoll(cpuReady(difficulty)), dice);
}

function cpuReady(
  difficulty: Difficulty,
  {
    activeDiceCount = 6,
    cpuScore = 0,
    humanScore = 0,
    targetScore = 3000,
    temporaryScore = 0,
  }: {
    activeDiceCount?: number;
    cpuScore?: number;
    humanScore?: number;
    targetScore?: number;
    temporaryScore?: number;
  } = {},
): GameState {
  const state = startGame({ difficulty, targetScore });

  return {
    ...state,
    players: {
      human: {
        id: 'human',
        totalScore: humanScore,
      },
      cpu: {
        id: 'cpu',
        totalScore: cpuScore,
      },
    },
    turn: {
      ...state.turn,
      activePlayer: 'cpu',
      activeDiceCount,
      currentRoll: [],
      selectedDiceIds: [],
      temporaryScore,
      canBank: temporaryScore > 0,
      canRoll: true,
      hotDice: false,
    },
  };
}
