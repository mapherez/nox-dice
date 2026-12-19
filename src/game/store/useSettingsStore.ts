import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type AnimationSpeed = 'normal' | 'fast';

export const SETTINGS_STORAGE_KEY = 'nox-dice-settings';

export type SettingsSnapshot = {
  animationSpeed: AnimationSpeed;
  resolution: 1 | 2 | 3;
  musicVolume: number;
  reducedMotion: boolean;
  tapToRoll: boolean;
  sfxVolume: number;
};

type SettingsState = {
  animationSpeed: AnimationSpeed;
  resolution: 1 | 2 | 3;
  musicVolume: number;
  reducedMotion: boolean;
  tapToRoll: boolean;
  sfxVolume: number;
  setAnimationSpeed: (animationSpeed: AnimationSpeed) => void;
  setResolution: (value: 1 | 2 | 3) => void;
  setMusicVolume: (musicVolume: number) => void;
  setTapToRoll: (enabled: boolean) => void;
  setReducedMotion: (reducedMotion: boolean) => void;
  setSfxVolume: (sfxVolume: number) => void;
};

export const DEFAULT_SETTINGS: SettingsSnapshot = {
  animationSpeed: 'normal',
  resolution: 2,
  musicVolume: 0.7,
  reducedMotion: getPreferredReducedMotion(),
  tapToRoll: false,
  sfxVolume: 0.8,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      setTapToRoll: (tapToRoll) => set({ tapToRoll }),
      setResolution: (resolution) => set({ resolution }),
      setAnimationSpeed: (animationSpeed) => set({ animationSpeed }),
      setMusicVolume: (musicVolume) =>
        set({ musicVolume: clampVolume(musicVolume) }),
      setReducedMotion: (reducedMotion) => set({ reducedMotion }),
      setSfxVolume: (sfxVolume) => set({ sfxVolume: clampVolume(sfxVolume) }),
    }),
    {
      name: SETTINGS_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        animationSpeed: state.animationSpeed,
        resolution: state.resolution,
        musicVolume: state.musicVolume,
        reducedMotion: state.reducedMotion,
        tapToRoll: state.tapToRoll,
        sfxVolume: state.sfxVolume,
      }),
      merge: (persistedState, currentState) => ({
        ...currentState,
        ...sanitizePersistedSettings(persistedState),
      }),
      version: 1,
    },
  ),
);

export function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return 0;

  return Math.min(1, Math.max(0, value));
}

function sanitizePersistedSettings(value: unknown): Partial<SettingsSnapshot> {
  if (!isObject(value)) return {};

  const sanitized: Partial<SettingsSnapshot> = {};

  if (value.animationSpeed === 'normal' || value.animationSpeed === 'fast') {
    sanitized.animationSpeed = value.animationSpeed;
  }

  if (typeof value.musicVolume === 'number') {
    sanitized.musicVolume = clampVolume(value.musicVolume);
  }

  if (typeof value.sfxVolume === 'number') {
    sanitized.sfxVolume = clampVolume(value.sfxVolume);
  }

  if (typeof value.reducedMotion === 'boolean') {
    sanitized.reducedMotion = value.reducedMotion;
  }

  if (
    value.resolution === 1 ||
    value.resolution === 2 ||
    value.resolution === 3
  )
    sanitized.resolution = value.resolution;
  if (typeof value.tapToRoll === 'boolean')
    sanitized.tapToRoll = value.tapToRoll;
  return sanitized;
}

function getPreferredReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
