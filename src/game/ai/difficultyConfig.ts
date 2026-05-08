import type { Difficulty } from '../core/types';

export const DIFFICULTIES: Difficulty[] = ['easy', 'normal', 'hard'];

export type DifficultyConfig = {
  bankThreshold: number;
  lowDiceBankThreshold: number;
  lowDiceCount: number;
  behindScoreDelta: number;
  aheadScoreDelta: number;
  behindBankThresholdAdjustment: number;
  aheadBankThresholdAdjustment: number;
  immediateScoreWeight: number;
  remainingDiceWeight: number;
  expectedFutureWeight: number;
  hotDiceBonus: number;
  lowDicePenalty: number;
};

export const CPU_DIFFICULTY_CONFIGS: Record<Difficulty, DifficultyConfig> = {
  easy: {
    bankThreshold: 300,
    lowDiceBankThreshold: 150,
    lowDiceCount: 2,
    behindScoreDelta: 700,
    aheadScoreDelta: 700,
    behindBankThresholdAdjustment: 0,
    aheadBankThresholdAdjustment: 0,
    immediateScoreWeight: 1,
    remainingDiceWeight: 10,
    expectedFutureWeight: 0,
    hotDiceBonus: -25,
    lowDicePenalty: 0,
  },
  normal: {
    bankThreshold: 500,
    lowDiceBankThreshold: 300,
    lowDiceCount: 2,
    behindScoreDelta: 700,
    aheadScoreDelta: 700,
    behindBankThresholdAdjustment: 150,
    aheadBankThresholdAdjustment: -150,
    immediateScoreWeight: 1,
    remainingDiceWeight: 75,
    expectedFutureWeight: 0.05,
    hotDiceBonus: 45,
    lowDicePenalty: 95,
  },
  hard: {
    bankThreshold: 650,
    lowDiceBankThreshold: 350,
    lowDiceCount: 1,
    behindScoreDelta: 500,
    aheadScoreDelta: 500,
    behindBankThresholdAdjustment: 220,
    aheadBankThresholdAdjustment: -220,
    immediateScoreWeight: 0.95,
    remainingDiceWeight: 55,
    expectedFutureWeight: 0.24,
    hotDiceBonus: 95,
    lowDicePenalty: 130,
  },
};

export function getDifficultyConfig(difficulty: Difficulty): DifficultyConfig {
  return CPU_DIFFICULTY_CONFIGS[difficulty];
}
