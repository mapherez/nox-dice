import { beforeEach, describe, expect, it } from 'vitest';
import { noxAudio } from '../../src/game/audio/audioEngine';
import {
  getCpuDelayMs,
  getDiceImpactDelayMs,
  getDiceSettleDurationMs,
} from '../../src/game/settings/animationTiming';
import { DEFAULT_GAME_SETUP, GAME_SETUP_STORAGE_KEY, useGameSetupStore } from '../../src/game/store/useGameSetupStore';
import {
  DEFAULT_SETTINGS,
  SETTINGS_STORAGE_KEY,
  useSettingsStore,
} from '../../src/game/store/useSettingsStore';

describe('settings persistence and UX timing', () => {
  beforeEach(() => {
    localStorage.clear();
    useSettingsStore.setState(DEFAULT_SETTINGS);
    useGameSetupStore.setState(DEFAULT_GAME_SETUP);
  });

  it('clamps and persists audio and motion settings', () => {
    useSettingsStore.getState().setMusicVolume(2);
    useSettingsStore.getState().setSfxVolume(-1);
    useSettingsStore.getState().setAnimationSpeed('fast');
    useSettingsStore.getState().setReducedMotion(true);

    expect(useSettingsStore.getState().musicVolume).toBe(1);
    expect(useSettingsStore.getState().sfxVolume).toBe(0);
    expect(useSettingsStore.getState().animationSpeed).toBe('fast');
    expect(useSettingsStore.getState().reducedMotion).toBe(true);

    const persisted = readPersistedState(SETTINGS_STORAGE_KEY);

    expect(persisted).toMatchObject({
      animationSpeed: 'fast',
      musicVolume: 1,
      reducedMotion: true,
      sfxVolume: 0,
    });
  });

  it('persists last selected setup options', () => {
    useGameSetupStore.getState().setDifficulty('hard');
    useGameSetupStore.getState().setTargetScore(5000);

    expect(readPersistedState(GAME_SETUP_STORAGE_KEY)).toMatchObject({
      difficulty: 'hard',
      targetScore: 5000,
    });

    useGameSetupStore.getState().setTargetScore(0);

    expect(useGameSetupStore.getState().targetScore).toBe(DEFAULT_GAME_SETUP.targetScore);
  });

  it('adjusts animation pacing without changing rules state', () => {
    expect(getDiceSettleDurationMs({ animationSpeed: 'normal', reducedMotion: false })).toBe(520);
    expect(getDiceSettleDurationMs({ animationSpeed: 'fast', reducedMotion: false })).toBeLessThan(520);
    expect(getDiceImpactDelayMs({ animationSpeed: 'fast', reducedMotion: true })).toBe(0);
    expect(getCpuDelayMs('selecting-dice', { animationSpeed: 'fast', reducedMotion: false })).toBeLessThan(
      getCpuDelayMs('selecting-dice', { animationSpeed: 'normal', reducedMotion: false }),
    );
  });

  it('keeps audio calls safe when Web Audio is unavailable', () => {
    expect(() => noxAudio.play('roll')).not.toThrow();
    expect(() => noxAudio.applySettings({ musicVolume: 0, sfxVolume: 0 })).not.toThrow();
  });
});

function readPersistedState(storageKey: string): Record<string, unknown> {
  const rawValue = localStorage.getItem(storageKey);

  expect(rawValue).toBeTruthy();

  return JSON.parse(rawValue as string).state as Record<string, unknown>;
}
