import { scoreSelectedDiceById } from './scoring';
import type { Die, DieFace, GameState, PlayerId, PlayerState } from './types';

export function getActivePlayerState(state: GameState): PlayerState {
  return state.players[state.turn.activePlayer];
}

export function getPlayerState(state: GameState, playerId: PlayerId): PlayerState {
  return state.players[playerId];
}

export function getSelectedDice(state: GameState): Die[] {
  const selectedIds = new Set(state.turn.selectedDiceIds);
  return state.turn.currentRoll.filter((die) => selectedIds.has(die.id));
}

export function getCurrentRollFaces(state: GameState): DieFace[] {
  return state.turn.currentRoll.map((die) => die.face);
}

export function canConfirmSelection(state: GameState): boolean {
  return scoreSelectedDiceById(state.turn.currentRoll, state.turn.selectedDiceIds).valid;
}
