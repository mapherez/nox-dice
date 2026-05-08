import { wouldBankWin } from '../core/winCondition';
import type { CpuActionDecision, CpuDecision } from './aiTypes';
import type { GameState, ValidScoringSelection } from '../core/types';
import { getDifficultyConfig } from './difficultyConfig';
import { chooseCpuSelection } from './cpuSelectionStrategy';
import { getRollRiskStats } from './riskModel';

export function decideEasyCpuAction(state: GameState): CpuActionDecision {
  return decideCpuAction({
    ...state,
    difficulty: 'easy',
  });
}

export function decideCpuAction(state: GameState): CpuActionDecision {
  if (state.turn.activePlayer !== 'cpu') {
    return {
      type: 'wait',
      reason: 'CPU does not act during the human turn.',
    };
  }

  if (state.phase === 'game-over') {
    return {
      type: 'wait',
      reason: 'Game is over.',
    };
  }

  if (!state.turn.canRoll && !state.turn.canBank) {
    return {
      type: 'wait',
      reason: 'CPU has no legal action available.',
    };
  }

  if (!state.turn.canBank) {
    return {
      type: 'roll',
      reason: 'CPU must roll before it can bank.',
    };
  }

  const cpu = state.players.cpu;
  const temporaryScore = state.turn.temporaryScore;

  if (wouldBankWin(cpu, temporaryScore, state.targetScore)) {
    return {
      type: 'bank',
      reason: 'Banking wins the game.',
    };
  }

  if (state.difficulty === 'hard') {
    return decideHardCpuAction(state);
  }

  const config = getDifficultyConfig(state.difficulty);
  const bankThreshold = getAdjustedBankThreshold(state);

  if (state.turn.activeDiceCount <= config.lowDiceCount && temporaryScore >= config.lowDiceBankThreshold) {
    return {
      type: 'bank',
      reason: `${formatDifficulty(state)} CPU avoids low-dice risk.`,
    };
  }

  if (temporaryScore >= bankThreshold) {
    return {
      type: 'bank',
      reason: `${formatDifficulty(state)} CPU banks at ${bankThreshold} or more turn points.`,
    };
  }

  return {
    type: 'roll',
    reason: `${formatDifficulty(state)} CPU continues while the turn score is worth risking.`,
  };
}

export function decideCpuTurn(state: GameState): CpuDecision | undefined {
  if (state.turn.activePlayer !== 'cpu' || state.phase !== 'selecting-dice') return undefined;

  const selection = chooseCpuSelection(state);
  if (!selection) return undefined;

  const projectedState = projectSelection(state, selection);
  const action = decideCpuAction(projectedState);

  return {
    type: action.type === 'bank' ? 'select-and-bank' : 'select-and-roll',
    selectedDieIds: selection.selectedDieIds,
    reason: action.reason,
  };
}

function decideHardCpuAction(state: GameState): CpuActionDecision {
  const temporaryScore = state.turn.temporaryScore;

  if (temporaryScore <= 0) {
    return {
      type: 'roll',
      reason: 'Hard CPU has no turn score to protect.',
    };
  }

  const cpu = state.players.cpu;
  const human = state.players.human;
  const scoreDeficit = human.totalScore - cpu.totalScore;
  const scoreLead = cpu.totalScore - human.totalScore;
  const stats = getRollRiskStats(state.turn.activeDiceCount);
  const expectedNetGain = stats.expectedBestSelectionScore - temporaryScore * stats.bustProbability;
  const endgameDistance = state.targetScore - cpu.totalScore;
  const farBehind = scoreDeficit > getDifficultyConfig('hard').behindScoreDelta;
  const comfortablyAhead = scoreLead > getDifficultyConfig('hard').aheadScoreDelta;
  const riskFloor = farBehind || endgameDistance <= 900 ? -80 : comfortablyAhead ? 110 : 20;

  if (state.turn.activeDiceCount <= 1 && temporaryScore >= 150 && !farBehind) {
    return {
      type: 'bank',
      reason: 'Hard CPU protects points against one-die risk.',
    };
  }

  if (expectedNetGain > riskFloor) {
    return {
      type: 'roll',
      reason: `Hard CPU rolls: expected net ${Math.round(expectedNetGain)} beats risk floor ${riskFloor}.`,
    };
  }

  return {
    type: 'bank',
    reason: `Hard CPU banks: expected net ${Math.round(expectedNetGain)} is not worth the risk.`,
  };
}

function getAdjustedBankThreshold(state: GameState): number {
  const config = getDifficultyConfig(state.difficulty);
  const cpu = state.players.cpu;
  const human = state.players.human;
  const scoreDeficit = human.totalScore - cpu.totalScore;
  const scoreLead = cpu.totalScore - human.totalScore;

  if (scoreDeficit > config.behindScoreDelta) {
    return config.bankThreshold + config.behindBankThresholdAdjustment;
  }

  if (scoreLead > config.aheadScoreDelta) {
    return Math.max(config.lowDiceBankThreshold, config.bankThreshold + config.aheadBankThresholdAdjustment);
  }

  return config.bankThreshold;
}

function projectSelection(state: GameState, selection: ValidScoringSelection): GameState {
  return {
    ...state,
    phase: 'awaiting-player-action',
    turn: {
      ...state.turn,
      activeDiceCount: selection.hotDice ? 6 : selection.remainingDiceCount,
      currentRoll: [],
      selectedDiceIds: [],
      temporaryScore: state.turn.temporaryScore + selection.score,
      canBank: true,
      canRoll: true,
      hotDice: selection.hotDice,
    },
  };
}

function formatDifficulty(state: GameState): string {
  return state.difficulty[0].toUpperCase() + state.difficulty.slice(1);
}
