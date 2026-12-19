export type PlayerId = 'human' | 'cpu';

export type Difficulty = 'easy' | 'normal' | 'hard';

export type DieFace = 1 | 2 | 3 | 4 | 5 | 6;

export type Die = {
  id: string;
  face: DieFace;
  selected: boolean;
  locked: boolean;
};

export type GamePhase =
  | 'main-menu'
  | 'rolling'
  | 'selecting-dice'
  | 'awaiting-player-action'
  | 'cpu-thinking'
  | 'banking'
  | 'busted'
  | 'game-over';

export type GameConfig = {
  endless?: boolean;
  targetScore: number;
  difficulty: Difficulty;
};

export type PlayerState = {
  id: PlayerId;
  totalScore: number;
};

export type TurnState = {
  activePlayer: PlayerId;
  activeDiceCount: number;
  currentRoll: Die[];
  selectedDiceIds: string[];
  temporaryScore: number;
  canBank: boolean;
  canRoll: boolean;
  hotDice: boolean;
};

export type GameState = {
  phase: GamePhase;
  targetScore: number;
  difficulty: Difficulty;
  players: Record<PlayerId, PlayerState>;
  turn: TurnState;
  winner?: PlayerId;
  messageLog: string[];
};

export type ScoreSelectionResult = {
  valid: boolean;
  score: number;
  reason?: string;
};

export type ValidScoringSelection = {
  selectedDieIds: string[];
  selectedFaces: DieFace[];
  score: number;
  remainingDiceCount: number;
  hotDice: boolean;
};

export type GameAction =
  | { type: 'START_GAME'; targetScore: number; difficulty: Difficulty }
  | { type: 'ROLL_REQUESTED' }
  | { type: 'ROLL_RESOLVED'; dice: DieFace[] }
  | { type: 'TOGGLE_DIE_SELECTION'; dieId: string }
  | { type: 'CONFIRM_SELECTION' }
  | { type: 'BANK_TURN' }
  | { type: 'RESET_GAME' }
  | { type: 'RETURN_TO_MENU' };
