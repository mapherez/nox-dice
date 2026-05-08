import {
  bankTurn,
  confirmSelection,
  createMenuState,
  requestRoll,
  resolveRoll,
  startGame,
  toggleDieSelection,
} from './turnMachine';
import type { GameAction, GameState } from './types';

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'START_GAME':
      return startGame({
        targetScore: action.targetScore,
        difficulty: action.difficulty,
      });
    case 'ROLL_REQUESTED':
      return requestRoll(state);
    case 'ROLL_RESOLVED':
      return resolveRoll(state, action.dice);
    case 'TOGGLE_DIE_SELECTION':
      return toggleDieSelection(state, action.dieId);
    case 'CONFIRM_SELECTION':
      return confirmSelection(state);
    case 'BANK_TURN':
      return bankTurn(state);
    case 'RESET_GAME':
    case 'RETURN_TO_MENU':
      return createMenuState();
    default:
      return action satisfies never;
  }
}
