import { getValidScoringSelections } from '../core/scoring';
import type { GameState, ValidScoringSelection } from '../core/types';
import { getDifficultyConfig } from './difficultyConfig';
import { getExpectedBestSelectionScore, getBustProbability } from './riskModel';

export function chooseEasyCpuSelection(state: GameState): ValidScoringSelection | undefined {
  return chooseCpuSelection({
    ...state,
    difficulty: 'easy',
  });
}

export function chooseCpuSelection(state: GameState): ValidScoringSelection | undefined {
  if (state.turn.activePlayer !== 'cpu') return undefined;

  const selections = getValidScoringSelections(state.turn.currentRoll);
  if (selections.length === 0) return undefined;

  return [...selections].sort((a, b) => rankSelection(b, state) - rankSelection(a, state))[0];
}

export function rankSelection(selection: ValidScoringSelection, state: GameState): number {
  const config = getDifficultyConfig(state.difficulty);
  const cpu = state.players.cpu;
  const human = state.players.human;
  const scoreDeficit = human.totalScore - cpu.totalScore;
  const scoreLead = cpu.totalScore - human.totalScore;
  const temporaryAfterSelection = state.turn.temporaryScore + selection.score;
  const distanceAfterSelection = state.targetScore - (cpu.totalScore + temporaryAfterSelection);
  const remainingRollDiceCount = selection.hotDice ? 6 : selection.remainingDiceCount;
  const futureScore =
    remainingRollDiceCount > 0 ? getExpectedBestSelectionScore(remainingRollDiceCount) : 0;
  const bustProbability = remainingRollDiceCount > 0 ? getBustProbability(remainingRollDiceCount) : 1;
  const strategicRiskTolerance =
    scoreDeficit > config.behindScoreDelta ? 1.2 : scoreLead > config.aheadScoreDelta ? 0.72 : 1;
  const lowDicePenalty =
    remainingRollDiceCount > 0 && remainingRollDiceCount <= config.lowDiceCount
      ? config.lowDicePenalty * (config.lowDiceCount - remainingRollDiceCount + 1)
      : 0;

  if (distanceAfterSelection <= 0) {
    return Number.MAX_SAFE_INTEGER;
  }

  return (
    selection.score * config.immediateScoreWeight +
    scoreRemainingDiceCount(remainingRollDiceCount) * config.remainingDiceWeight +
    futureScore * config.expectedFutureWeight * strategicRiskTolerance +
    (selection.hotDice ? config.hotDiceBonus : 0) -
    bustProbability *
      temporaryAfterSelection *
      (state.difficulty === 'hard' ? 0.18 : state.difficulty === 'normal' ? 0.08 : 0) -
    lowDicePenalty
  );
}

export function selectionIsLegalForCurrentRoll(
  state: GameState,
  selection: ValidScoringSelection,
): boolean {
  const legalSelections = getValidScoringSelections(state.turn.currentRoll);
  return legalSelections.some((candidate) => sameIds(candidate.selectedDieIds, selection.selectedDieIds));
}

function scoreRemainingDiceCount(remainingDiceCount: number): number {
  if (remainingDiceCount === 0) return 6;
  return remainingDiceCount;
}

function sameIds(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;

  const aSet = new Set(a);
  return b.every((id) => aSet.has(id));
}
