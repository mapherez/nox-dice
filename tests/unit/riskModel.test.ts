import { describe, expect, it } from 'vitest';
import {
  enumerateRolls,
  getBustProbability,
  getExpectedBestSelectionScore,
  getRollRiskStats,
} from '../../src/game/ai/riskModel';

describe('CPU risk model', () => {
  it('enumerates all possible rolls for a dice count', () => {
    expect(enumerateRolls(1)).toHaveLength(6);
    expect(enumerateRolls(2)).toHaveLength(36);
    expect(enumerateRolls(3)).toHaveLength(216);
  });

  it('calculates bust probability from the NoX Dice scoring rules', () => {
    expect(getRollRiskStats(1)).toMatchObject({
      totalOutcomes: 6,
      bustOutcomes: 4,
      scoringOutcomes: 2,
    });
    expect(getBustProbability(1)).toBeCloseTo(4 / 6);

    expect(getRollRiskStats(2)).toMatchObject({
      totalOutcomes: 36,
      bustOutcomes: 16,
      scoringOutcomes: 20,
    });
    expect(getBustProbability(2)).toBeCloseTo(16 / 36);

    expect(getRollRiskStats(3)).toMatchObject({
      totalOutcomes: 216,
      bustOutcomes: 60,
      scoringOutcomes: 156,
    });
    expect(getBustProbability(3)).toBeCloseTo(60 / 216);
  });

  it('provides expected scoring value without using future RNG', () => {
    expect(getExpectedBestSelectionScore(1)).toBeCloseTo(25);
    expect(getRollRiskStats(6).expectedBestSelectionScore).toBeGreaterThan(
      getRollRiskStats(1).expectedBestSelectionScore,
    );
  });
});
