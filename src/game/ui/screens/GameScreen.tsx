import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import gameBackgroundUrl from '../../../assets/ui/game-background-generated.png';
import { noxAudio } from '../../audio/audioEngine';
import { playRollAudio, useGameAudioFeedback } from '../../audio/useGameAudioFeedback';
import { decideCpuAction } from '../../ai/cpuDecisionEngine';
import { chooseCpuSelection } from '../../ai/cpuSelectionStrategy';
import { gameReducer } from '../../core/gameReducer';
import { canConfirmSelection, getSelectedDice } from '../../core/gameSelectors';
import { createSeededRng } from '../../core/rng';
import { rollDice } from '../../core/roll';
import { startGame } from '../../core/turnMachine';
import type { DieFace, GameConfig, GameState } from '../../core/types';
import type { VisualEvent } from '../../render/effects/visualEvents';
import { GameCanvas } from '../../render/GameCanvas';
import { getCpuDelayMs } from '../../settings/animationTiming';
import { useSettingsStore } from '../../store/useSettingsStore';
import { ActionBar } from '../components/ActionBar';
import { DiceSelectionPanel } from '../components/DiceSelectionPanel';
import { MessageLog } from '../components/MessageLog';
import { RulesModal } from '../components/RulesModal';
import { ScorePanel } from '../components/ScorePanel';
import { SettingsModal } from '../components/SettingsModal';
import { EndGameScreen } from './EndGameScreen';

type GameScreenProps = {
  config: GameConfig;
  onReturnToMenu: () => void;
};

export function GameScreen({ config, onReturnToMenu }: GameScreenProps) {
  const [state, dispatch] = useReducer(gameReducer, config, startGame);
  const [cpuIntent, setCpuIntent] = useState<string>('Waiting for the player.');
  const [openModal, setOpenModal] = useState<'rules' | 'settings' | null>(null);
  const queuedRolls = useRef(parseTestRolls());
  const rng = useRef(createSeededRng(readSeed()));
  const pendingImpactTimeout = useRef<number | null>(null);
  const animationSpeed = useSettingsStore((settings) => settings.animationSpeed);
  const reducedMotion = useSettingsStore((settings) => settings.reducedMotion);

  const nextRoll = useCallback((count: number): DieFace[] => {
    const queuedRoll = queuedRolls.current.shift();

    if (queuedRoll) {
      return queuedRoll.length === count ? queuedRoll : queuedRoll.slice(0, count);
    }

    return rollDice(count, rng.current);
  }, []);

  const rollActiveDice = useCallback(
    (sourceState: GameState) => {
      const dice = nextRoll(sourceState.turn.activeDiceCount);

      if (pendingImpactTimeout.current !== null) {
        window.clearTimeout(pendingImpactTimeout.current);
      }

      pendingImpactTimeout.current = playRollAudio(animationSpeed, reducedMotion);
      dispatch({ type: 'ROLL_REQUESTED' });
      dispatch({ type: 'ROLL_RESOLVED', dice });
    },
    [animationSpeed, nextRoll, reducedMotion],
  );

  const selectedDice = useMemo(() => getSelectedDice(state), [state]);
  const selectionCanScore = useMemo(() => canConfirmSelection(state), [state]);
  const visualEvent = useMemo(() => getVisualEvent(state), [state]);
  const isHumanTurn = state.turn.activePlayer === 'human';
  const canHumanAct = isHumanTurn && state.phase !== 'game-over';

  useGameAudioFeedback({
    animationSpeed,
    reducedMotion,
    state,
    visualEvent,
  });

  useEffect(() => {
    if (state.phase === 'game-over' || state.turn.activePlayer !== 'cpu') {
      return;
    }

    const timer = window.setTimeout(() => {
      if (state.phase === 'awaiting-player-action') {
        if (state.turn.canBank) {
          const decision = decideCpuAction(state);

          setCpuIntent(decision.reason);

          if (decision.type === 'bank') {
            dispatch({ type: 'BANK_TURN' });
            return;
          }

          if (decision.type === 'wait') {
            return;
          }
        }

        if (state.turn.canRoll) {
          setCpuIntent('CPU rolls the active dice.');
          rollActiveDice(state);
        }

        return;
      }

      if (state.phase === 'selecting-dice') {
        if (state.turn.selectedDiceIds.length === 0) {
          const selection = chooseCpuSelection(state);

          if (!selection) {
            setCpuIntent('CPU found no legal scoring selection.');
            return;
          }

          setCpuIntent(`CPU selects ${selection.selectedFaces.join(' ')}.`);
          noxAudio.play('select');

          for (const dieId of selection.selectedDieIds) {
            dispatch({ type: 'TOGGLE_DIE_SELECTION', dieId });
          }

          return;
        }

        dispatch({ type: 'CONFIRM_SELECTION' });
        noxAudio.play('score');
      }
    }, getCpuDelayMs(
      state.phase === 'selecting-dice' ? 'selecting-dice' : 'awaiting-player-action',
      { animationSpeed, reducedMotion },
    ));

    return () => window.clearTimeout(timer);
  }, [animationSpeed, reducedMotion, rollActiveDice, state]);

  useEffect(() => {
    return () => {
      if (pendingImpactTimeout.current !== null) {
        window.clearTimeout(pendingImpactTimeout.current);
      }
    };
  }, []);

  const handleRoll = () => {
    if (!canHumanAct || !state.turn.canRoll) return;
    rollActiveDice(state);
  };

  const handleConfirmSelection = () => {
    if (!canHumanAct || state.phase !== 'selecting-dice' || selectedDice.length === 0) return;
    if (selectionCanScore) noxAudio.play('score');
    dispatch({ type: 'CONFIRM_SELECTION' });
  };

  const handleBank = () => {
    if (!canHumanAct || !state.turn.canBank) return;
    dispatch({ type: 'BANK_TURN' });
  };

  const handleToggleDie = (dieId: string) => {
    if (!canHumanAct || state.phase !== 'selecting-dice') return;
    noxAudio.play('select');
    dispatch({ type: 'TOGGLE_DIE_SELECTION', dieId });
  };

  return (
    <main className="nox-game-screen relative min-h-screen overflow-hidden bg-[#060506] text-stone-100">
      <img
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover"
        src={gameBackgroundUrl}
      />
      <div className="nox-backdrop-shade absolute inset-0" />
      <div className="absolute inset-0 z-[1]">
        <GameCanvas
          activePlayer={state.turn.activePlayer}
          animationSpeed={animationSpeed}
          canSelectDice={canHumanAct && state.phase === 'selecting-dice'}
          dice={state.turn.currentRoll}
          onToggleDie={handleToggleDie}
          reducedMotion={reducedMotion}
          visualEvent={visualEvent}
        />
      </div>

      <div className="pointer-events-none relative z-10 flex min-h-screen flex-col justify-between p-3 sm:p-4">
        <header className="pointer-events-auto grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-2 md:gap-3">
          <ScorePanel
            active={state.turn.activePlayer === 'human'}
            label="Player"
            score={state.players.human.totalScore}
          />
          <div className="nox-panel nox-score-frame px-3 py-2 text-center shadow-lg shadow-black/30 sm:px-5 sm:py-3">
            <p className="nox-kicker">Target</p>
            <p className="text-xl font-bold text-[#fff0c4] sm:text-2xl">{state.targetScore}</p>
            <div className="mt-2 flex justify-center gap-2">
              <button className="nox-mini-button" type="button" onClick={() => setOpenModal('rules')}>
                Rules
              </button>
              <button className="nox-mini-button" type="button" onClick={() => setOpenModal('settings')}>
                Settings
              </button>
            </div>
          </div>
          <ScorePanel
            active={state.turn.activePlayer === 'cpu'}
            align="right"
            label="CPU"
            score={state.players.cpu.totalScore}
          />
        </header>

        <section className="nox-panel nox-hud-pass-through pointer-events-none mx-auto mb-2 w-full max-w-5xl p-2 text-center shadow-2xl shadow-black/50 sm:p-4">
          <div className="grid grid-cols-3 gap-2 text-left sm:gap-3">
            <div>
              <p className="text-[0.65rem] uppercase text-[#b99a65] sm:text-xs">
                Active
              </p>
              <p className="mt-1 text-lg font-semibold text-stone-50 sm:text-xl" data-testid="active-player">
                {state.turn.activePlayer === 'human' ? 'Player' : 'CPU'}
              </p>
            </div>
            <div>
              <p className="text-[0.65rem] uppercase text-[#b99a65] sm:text-xs">
                Turn Score
              </p>
              <p className="mt-1 text-lg font-semibold text-[#ffe4a8] sm:text-xl" data-testid="turn-score">
                {state.turn.temporaryScore}
              </p>
            </div>
            <div>
              <p className="text-[0.65rem] uppercase text-[#b99a65] sm:text-xs">
                Active Dice
              </p>
              <p className="mt-1 text-lg font-semibold text-stone-50 sm:text-xl" data-testid="active-dice-count">
                {state.turn.activeDiceCount}
              </p>
              <div className="nox-indicators" aria-hidden="true">
                {Array.from({ length: 6 }, (_, index) => (
                  <span
                    key={index}
                    className={`nox-indicator ${
                      index < state.turn.activeDiceCount ? 'nox-indicator-filled' : ''
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="mt-3 rounded-sm border border-[#6f4a2a]/70 bg-[#080707]/80 p-3 shadow-inner shadow-black/60">
            <div className="flex flex-wrap items-center justify-between gap-3 text-left">
              <div>
                <h2 className="text-lg font-semibold text-stone-50">Dice Roll</h2>
                <p className="text-sm text-stone-400">
                  {isHumanTurn
                    ? 'Select scoring dice, confirm them, then bank or roll again.'
                    : cpuIntent}
                </p>
              </div>
              <p className="text-xs uppercase text-[#8c7350]">
                Difficulty: {config.difficulty}
              </p>
            </div>

            <DiceSelectionPanel
              activePlayer={state.turn.activePlayer}
              canSelect={canHumanAct && state.phase === 'selecting-dice'}
              dice={state.turn.currentRoll}
              onToggleDie={handleToggleDie}
            />
          </div>

          <ActionBar
            canBank={canHumanAct && state.turn.canBank}
            canConfirm={canHumanAct && state.phase === 'selecting-dice' && selectedDice.length > 0}
            canRoll={canHumanAct && state.turn.canRoll}
            onBank={handleBank}
            onConfirmSelection={handleConfirmSelection}
            onReturnToMenu={onReturnToMenu}
            onRoll={handleRoll}
            selectionCanScore={selectionCanScore}
          />

          <MessageLog messages={state.messageLog} />
        </section>
      </div>

      <VisualEventBanner event={visualEvent} reducedMotion={reducedMotion} />

      {state.phase === 'game-over' ? (
        <EndGameScreen winner={state.winner} onReturnToMenu={onReturnToMenu} />
      ) : null}
      {openModal === 'rules' ? <RulesModal onClose={() => setOpenModal(null)} /> : null}
      {openModal === 'settings' ? <SettingsModal onClose={() => setOpenModal(null)} /> : null}
    </main>
  );
}

function getVisualEvent(state: GameState): VisualEvent {
  if (state.phase === 'game-over') return 'win';

  const lastMessage = state.messageLog.at(-1) ?? '';

  if (lastMessage.includes('bust')) return 'bust';
  if (lastMessage.includes('Hot dice')) return 'hot-dice';
  if (lastMessage.includes('banked')) return 'bank';

  return 'idle';
}

function VisualEventBanner({ event, reducedMotion }: { event: VisualEvent; reducedMotion: boolean }) {
  const text = getEventText(event);

  if (!text) return null;

  return (
    <div
      className={`pointer-events-none absolute left-1/2 top-[38%] z-10 -translate-x-1/2 ${
        reducedMotion ? '' : 'animate-[event-pop_700ms_ease-out_both]'
      }`}
    >
      <div className={`nox-event-badge nox-event-${event}`}>{text}</div>
    </div>
  );
}

function getEventText(event: VisualEvent): string | null {
  switch (event) {
    case 'bank':
      return 'Banked';
    case 'bust':
      return 'Bust';
    case 'hot-dice':
      return 'Hot Dice';
    case 'win':
      return 'Victory';
    case 'idle':
      return null;
  }
}

function parseTestRolls(): DieFace[][] {
  if (typeof window === 'undefined') return [];

  const raw = new URLSearchParams(window.location.search).get('testRolls');

  if (!raw) return [];

  return raw
    .split('|')
    .map((roll) =>
      roll
        .split(',')
        .map((value) => Number(value.trim()))
        .filter((value): value is DieFace => Number.isInteger(value) && value >= 1 && value <= 6),
    )
    .filter((roll) => roll.length > 0);
}

function readSeed(): number {
  if (typeof window === 'undefined') return Date.now();

  const seed = Number(new URLSearchParams(window.location.search).get('seed'));
  return Number.isInteger(seed) ? seed : Date.now();
}
