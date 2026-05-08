export const DICE_ROLL_ANIMATION_PENDING = true;

export const DICE_SETTLE_DURATION_MS = 520;

export function easeOutCubic(progress: number): number {
  return 1 - (1 - progress) ** 3;
}
