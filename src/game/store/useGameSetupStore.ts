import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Difficulty } from '../core/types';
import { DEFAULT_TARGET_SCORE, MIN_TARGET_SCORE } from '../core/constants';

export const GAME_SETUP_STORAGE_KEY = 'nox-dice-game-setup';

type GameSetupSnapshot = {
  difficulty: Difficulty;
  targetScore: number;
};

type GameSetupState = GameSetupSnapshot & {
  setDifficulty: (difficulty: Difficulty) => void;
  setTargetScore: (targetScore: number) => void;
};

export const DEFAULT_GAME_SETUP: GameSetupSnapshot = {
  difficulty: 'normal',
  targetScore: DEFAULT_TARGET_SCORE,
};

export const useGameSetupStore = create<GameSetupState>()(
  persist(
    (set) => ({
      ...DEFAULT_GAME_SETUP,
      setDifficulty: (difficulty) => set({ difficulty }),
      setTargetScore: (targetScore) => set({ targetScore: sanitizeTargetScore(targetScore) }),
    }),
    {
      name: GAME_SETUP_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        difficulty: state.difficulty,
        targetScore: state.targetScore,
      }),
      merge: (persistedState, currentState) => ({
        ...currentState,
        ...sanitizePersistedSetup(persistedState),
      }),
      version: 1,
    },
  ),
);

function sanitizePersistedSetup(value: unknown): Partial<GameSetupSnapshot> {
  if (!isObject(value)) return {};

  const sanitized: Partial<GameSetupSnapshot> = {};

  if (value.difficulty === 'easy' || value.difficulty === 'normal' || value.difficulty === 'hard') {
    sanitized.difficulty = value.difficulty;
  }

  if (typeof value.targetScore === 'number') {
    sanitized.targetScore = sanitizeTargetScore(value.targetScore);
  }

  return sanitized;
}

function sanitizeTargetScore(value: number): number {
  return Number.isInteger(value) && value >= MIN_TARGET_SCORE ? value : DEFAULT_TARGET_SCORE;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
