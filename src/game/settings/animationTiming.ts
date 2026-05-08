import type { AnimationSpeed } from '../store/useSettingsStore';

export const BASE_DICE_SETTLE_DURATION_MS = 520;

type AnimationTimingSettings = {
  animationSpeed: AnimationSpeed;
  reducedMotion: boolean;
};

export function getDiceSettleDurationMs(settings: AnimationTimingSettings): number {
  if (settings.reducedMotion) return 1;

  return settings.animationSpeed === 'fast' ? 300 : BASE_DICE_SETTLE_DURATION_MS;
}

export function getDiceImpactDelayMs(settings: AnimationTimingSettings): number {
  if (settings.reducedMotion) return 0;

  return Math.round(getDiceSettleDurationMs(settings) * 0.72);
}

export function getCpuDelayMs(
  phase: 'awaiting-player-action' | 'selecting-dice',
  settings: AnimationTimingSettings,
): number {
  if (settings.reducedMotion) return phase === 'selecting-dice' ? 140 : 220;

  const baseDelay = phase === 'selecting-dice' ? 450 : 650;

  return settings.animationSpeed === 'fast' ? Math.round(baseDelay * 0.58) : baseDelay;
}
