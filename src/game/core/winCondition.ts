import type { PlayerState } from './types';

export function hasPlayerWon(player: PlayerState, targetScore: number): boolean {
  return player.totalScore >= targetScore;
}

export function wouldBankWin(
  player: PlayerState,
  temporaryScore: number,
  targetScore: number,
): boolean {
  return player.totalScore + temporaryScore >= targetScore;
}
