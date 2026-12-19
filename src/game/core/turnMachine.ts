import { DEFAULT_TARGET_SCORE, DICE_PER_TURN, MIN_TARGET_SCORE } from './constants';
import { isBust, scoreSelectedDiceById } from './scoring';
import { hasPlayerWon } from './winCondition';
import type {
  Die,
  DieFace,
  Difficulty,
  GameConfig,
  GameState,
  PlayerId,
  PlayerState,
  TurnState,
} from './types';

export function createMenuState(): GameState {
  return {
    phase: 'main-menu',
    targetScore: DEFAULT_TARGET_SCORE,
    difficulty: 'normal',
    players: createPlayers(),
    turn: {
      ...createTurn('human'),
      canRoll: false,
    },
    messageLog: [],
  };
}

export function startGame(config: GameConfig): GameState {
  assertValidTargetScore(config.targetScore);

  return {
    phase: 'awaiting-player-action',
    // No finite score can trigger a win or CPU endgame in Endless.
    targetScore: config.endless ? Infinity : config.targetScore,
    difficulty: config.difficulty,
    players: createPlayers(),
    turn: createTurn('human'),
    messageLog: ['Game started.'],
  };
}

export function requestRoll(state: GameState): GameState {
  if (state.phase === 'game-over') return state;

  if (!state.turn.canRoll) {
    return withMessage(state, 'Cannot roll right now.');
  }

  return {
    ...state,
    phase: 'rolling',
    turn: {
      ...state.turn,
      currentRoll: [],
      selectedDiceIds: [],
      canBank: false,
      canRoll: false,
      hotDice: false,
    },
  };
}

export function resolveRoll(state: GameState, dice: readonly DieFace[]): GameState {
  if (state.phase !== 'rolling') {
    return withMessage(state, 'Roll results can only resolve while rolling.');
  }

  if (dice.length !== state.turn.activeDiceCount) {
    return {
      ...state,
      phase: 'awaiting-player-action',
      turn: {
        ...state.turn,
        canRoll: true,
      },
      messageLog: addMessage(
        state.messageLog,
        `Expected ${state.turn.activeDiceCount} dice but received ${dice.length}.`,
      ),
    };
  }

  if (isBust(dice)) {
    const bustedPlayer = state.turn.activePlayer;
    const nextPlayer = getNextPlayer(bustedPlayer);

    return {
      ...state,
      phase: 'awaiting-player-action',
      turn: createTurn(nextPlayer),
      messageLog: addMessages(state.messageLog, [
        `${formatPlayer(bustedPlayer)} rolled ${formatFaces(dice)}.`,
        'No scoring dice - bust!',
      ]),
    };
  }

  return {
    ...state,
    phase: 'selecting-dice',
    turn: {
      ...state.turn,
      currentRoll: createDiceFromFaces(dice),
      selectedDiceIds: [],
      canBank: false,
      canRoll: false,
      hotDice: false,
    },
    messageLog: addMessage(
      state.messageLog,
      `${formatPlayer(state.turn.activePlayer)} rolled ${formatFaces(dice)}.`,
    ),
  };
}

export function toggleDieSelection(state: GameState, dieId: string): GameState {
  if (state.phase !== 'selecting-dice') {
    return withMessage(state, 'Dice can only be selected after a scoring roll.');
  }

  const die = state.turn.currentRoll.find((candidate) => candidate.id === dieId);

  if (!die || die.locked) {
    return withMessage(state, 'Only active dice from the current roll can be selected.');
  }

  const currentRoll = state.turn.currentRoll.map((candidate) =>
    candidate.id === dieId ? { ...candidate, selected: !candidate.selected } : candidate,
  );
  const selectedDiceIds = currentRoll.filter((candidate) => candidate.selected).map((candidate) => candidate.id);

  return {
    ...state,
    turn: {
      ...state.turn,
      currentRoll,
      selectedDiceIds,
    },
  };
}

export function confirmSelection(state: GameState): GameState {
  if (state.phase !== 'selecting-dice') {
    return withMessage(state, 'Selection can only be confirmed after a scoring roll.');
  }

  const result = scoreSelectedDiceById(state.turn.currentRoll, state.turn.selectedDiceIds);

  if (!result.valid) {
    return {
      ...state,
      turn: {
        ...state.turn,
        canBank: false,
      },
      messageLog: addMessage(state.messageLog, result.reason ?? 'Invalid scoring selection.'),
    };
  }

  const selectedIds = new Set(state.turn.selectedDiceIds);
  const selectedDiceCount = selectedIds.size;
  const selectedFaces = state.turn.currentRoll
    .filter((die) => selectedIds.has(die.id))
    .map((die) => die.face);
  const remainingDiceCount = state.turn.activeDiceCount - selectedDiceCount;
  const hotDice = remainingDiceCount === 0;
  const temporaryScore = state.turn.temporaryScore + result.score;
  const scoredMessage = `${formatPlayer(state.turn.activePlayer)} selected ${formatFaces(
    selectedFaces,
  )} for ${result.score} points.`;

  return {
    ...state,
    phase: 'awaiting-player-action',
    turn: {
      ...state.turn,
      activeDiceCount: hotDice ? DICE_PER_TURN : remainingDiceCount,
      currentRoll: hotDice ? [] : lockSelectedDice(state.turn.currentRoll, selectedIds),
      selectedDiceIds: [],
      temporaryScore,
      canBank: true,
      canRoll: true,
      hotDice,
    },
    messageLog: addMessages(
      state.messageLog,
      hotDice ? [scoredMessage, 'Hot dice! Roll all six again.'] : [scoredMessage],
    ),
  };
}

export function bankTurn(state: GameState): GameState {
  if (state.phase === 'game-over') return state;

  if (!state.turn.canBank || state.turn.temporaryScore <= 0) {
    return withMessage(state, 'Cannot bank before confirming a scoring selection.');
  }

  const activePlayer = state.turn.activePlayer;
  const bankedScore = state.turn.temporaryScore;
  const players = addBankedScore(state.players, activePlayer, bankedScore);

  if (hasPlayerWon(players[activePlayer], state.targetScore)) {
    return {
      ...state,
      phase: 'game-over',
      players,
      winner: activePlayer,
      turn: {
        ...state.turn,
        temporaryScore: 0,
        canBank: false,
        canRoll: false,
        hotDice: false,
      },
      messageLog: addMessage(
        state.messageLog,
        `${formatPlayer(activePlayer)} banked ${bankedScore} points and won.`,
      ),
    };
  }

  return {
    ...state,
    phase: 'awaiting-player-action',
    players,
    turn: createTurn(getNextPlayer(activePlayer)),
    messageLog: addMessage(state.messageLog, `${formatPlayer(activePlayer)} banked ${bankedScore} points.`),
  };
}

export function createTurn(activePlayer: PlayerId): TurnState {
  return {
    activePlayer,
    activeDiceCount: DICE_PER_TURN,
    currentRoll: [],
    selectedDiceIds: [],
    temporaryScore: 0,
    canBank: false,
    canRoll: true,
    hotDice: false,
  };
}

export function createDiceFromFaces(faces: readonly DieFace[], idPrefix = 'die'): Die[] {
  return faces.map((face, index) => ({
    id: `${idPrefix}-${index}`,
    face,
    selected: false,
    locked: false,
  }));
}

export function getNextPlayer(playerId: PlayerId): PlayerId {
  return playerId === 'human' ? 'cpu' : 'human';
}

function createPlayers(): Record<PlayerId, PlayerState> {
  return {
    human: {
      id: 'human',
      totalScore: 0,
    },
    cpu: {
      id: 'cpu',
      totalScore: 0,
    },
  };
}

function addBankedScore(
  players: Record<PlayerId, PlayerState>,
  playerId: PlayerId,
  score: number,
): Record<PlayerId, PlayerState> {
  return {
    ...players,
    [playerId]: {
      ...players[playerId],
      totalScore: players[playerId].totalScore + score,
    },
  };
}

function lockSelectedDice(currentRoll: readonly Die[], selectedIds: ReadonlySet<string>): Die[] {
  return currentRoll.map((die) => ({
    ...die,
    selected: false,
    locked: selectedIds.has(die.id) || die.locked,
  }));
}

function withMessage(state: GameState, message: string): GameState {
  return {
    ...state,
    messageLog: addMessage(state.messageLog, message),
  };
}

function addMessage(messageLog: readonly string[], message: string): string[] {
  return [...messageLog, message];
}

function addMessages(messageLog: readonly string[], messages: readonly string[]): string[] {
  return [...messageLog, ...messages];
}

function assertValidTargetScore(targetScore: number): void {
  if (!Number.isInteger(targetScore) || targetScore < MIN_TARGET_SCORE) {
    throw new RangeError('Target score must be a positive integer.');
  }
}

function formatPlayer(playerId: PlayerId): string {
  return playerId === 'human' ? 'Player' : 'CPU';
}

function formatFaces(faces: readonly DieFace[]): string {
  return faces.join(' ');
}
