import { DICE_FACES } from '../data/diceFaces';
import { DICE_PER_TURN } from '../core/constants';
import { getValidScoringSelections, isBust } from '../core/scoring';
import type { Die, DieFace } from '../core/types';

export type RollRiskStats = {
  diceCount: number;
  totalOutcomes: number;
  bustOutcomes: number;
  scoringOutcomes: number;
  bustProbability: number;
  scoringProbability: number;
  expectedBestSelectionScore: number;
};

const statsCache = new Map<number, RollRiskStats>();

export function getRollRiskStats(diceCount: number): RollRiskStats {
  assertDiceCount(diceCount);

  const cached = statsCache.get(diceCount);
  if (cached) return cached;

  let totalOutcomes = 0;
  let bustOutcomes = 0;
  let bestSelectionScoreTotal = 0;

  for (const roll of enumerateRolls(diceCount)) {
    totalOutcomes += 1;

    if (isBust(roll)) {
      bustOutcomes += 1;
      continue;
    }

    bestSelectionScoreTotal += getBestSelectionScore(roll);
  }

  const scoringOutcomes = totalOutcomes - bustOutcomes;
  const stats: RollRiskStats = {
    diceCount,
    totalOutcomes,
    bustOutcomes,
    scoringOutcomes,
    bustProbability: bustOutcomes / totalOutcomes,
    scoringProbability: scoringOutcomes / totalOutcomes,
    expectedBestSelectionScore: bestSelectionScoreTotal / totalOutcomes,
  };

  statsCache.set(diceCount, stats);
  return stats;
}

export function getBustProbability(diceCount: number): number {
  return getRollRiskStats(diceCount).bustProbability;
}

export function getExpectedBestSelectionScore(diceCount: number): number {
  return getRollRiskStats(diceCount).expectedBestSelectionScore;
}

export function enumerateRolls(diceCount: number): DieFace[][] {
  assertDiceCount(diceCount);

  const rolls: DieFace[][] = [];

  function visit(partial: DieFace[]): void {
    if (partial.length === diceCount) {
      rolls.push([...partial]);
      return;
    }

    for (const face of DICE_FACES) {
      partial.push(face);
      visit(partial);
      partial.pop();
    }
  }

  visit([]);
  return rolls;
}

function getBestSelectionScore(faces: readonly DieFace[]): number {
  const dice: Die[] = faces.map((face, index) => ({
    id: `risk-${index}`,
    face,
    selected: false,
    locked: false,
  }));

  return Math.max(0, ...getValidScoringSelections(dice).map((selection) => selection.score));
}

function assertDiceCount(diceCount: number): void {
  if (!Number.isInteger(diceCount) || diceCount < 1 || diceCount > DICE_PER_TURN) {
    throw new RangeError(`Dice count must be an integer from 1 to ${DICE_PER_TURN}.`);
  }
}
