import { useCallback, useSyncExternalStore, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { MenuSigil } from '../components/MenuSigil';
import { Tavern } from '../components/Tavern';
import { scoreSelectedDiceById } from '../../core/scoring';
import { getDiceSettleDurationMs } from '../../settings/animationTiming';
import { noxAudio } from '../../audio/audioEngine';
import { playRollAudio, useGameAudioFeedback } from '../../audio/useGameAudioFeedback';
import { decideCpuAction } from '../../ai/cpuDecisionEngine';
import { chooseCpuSelection } from '../../ai/cpuSelectionStrategy';
import { gameReducer } from '../../core/gameReducer';
import { canConfirmSelection, getSelectedDice } from '../../core/gameSelectors';
import { createSeededRng } from '../../core/rng';
import { rollDice } from '../../core/roll';
import { createDiceFromFaces, startGame } from '../../core/turnMachine';
import type { DieFace, GameConfig, GameState } from '../../core/types';
import type { VisualEvent } from '../../render/effects/visualEvents';
import { GameCanvas } from '../../render/GameCanvas';
import { getCpuDelayMs } from '../../settings/animationTiming';
import { useSettingsStore } from '../../store/useSettingsStore';
import { DiceSelectionPanel } from '../components/DiceSelectionPanel';
import { RulesModal } from '../components/RulesModal';
import { SettingsModal } from '../components/SettingsModal';
import { EndGameScreen } from './EndGameScreen';

type GameScreenProps = {
  config: GameConfig;
  onReturnToMenu: () => void;
};

function phoneQuery(condition: string) {
  return typeof window === 'undefined' ? undefined : window.matchMedia?.('(pointer:coarse) and ' + condition);
}

const landscapePhone = phoneQuery('(orientation:landscape) and (max-height:540px) and (max-width:1000px)');
const portraitPhone = phoneQuery('(orientation:portrait) and (max-width:540px) and (max-height:1000px)');

function watchPhone(change: () => void) {
  const queries = [landscapePhone, portraitPhone];
  queries.forEach((query) => query?.addEventListener('change', change));
  return () => queries.forEach((query) => query?.removeEventListener('change', change));
}

function tableLayout() {
  return portraitPhone?.matches ? 'portrait' : landscapePhone?.matches ? 'landscape' : 'standard';
}

export function GameScreen({ config, onReturnToMenu }: GameScreenProps) {
  const layout = useSyncExternalStore(watchPhone, tableLayout, () => 'standard');
  const phone = layout !== 'standard';
  const portrait = layout === 'portrait';
  const [state, dispatch] = useReducer(gameReducer, config, startGame);
  const [openModal, setOpenModal] = useState<'rules' | 'settings' | 'pause' | 'leave' | 'history' | null>(
    null,
  );
  const tapToRoll = useSettingsStore((s) => s.tapToRoll);
  const fromPause = useRef(false);
  const dismissSubmenu = () => setOpenModal(fromPause.current ? 'pause' : null);
  const [last, setLast] = useState(() => createDiceFromFaces([1, 2, 3, 4, 5, 6]));
  const [throwId, setThrowId] = useState(0);
  const [rolling, setRolling] = useState(false);
  const queuedRolls = useRef(parseTestRolls());
  const rng = useRef(createSeededRng(readSeed()));
  const pendingImpactTimeout = useRef<number | null>(null);
  const animationSpeed = useSettingsStore((settings) => settings.animationSpeed);
  const reducedMotion = useSettingsStore((settings) => settings.reducedMotion);
  const duration = getDiceSettleDurationMs({ animationSpeed, reducedMotion });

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

      pendingImpactTimeout.current = playRollAudio(animationSpeed, reducedMotion, dice.length);
      dispatch({ type: 'ROLL_REQUESTED' });
      setLast(createDiceFromFaces(dice));
      setThrowId((id) => id + 1);
      setRolling(true);
    },
    [animationSpeed, nextRoll, reducedMotion],
  );

  useEffect(() => {
    if (!rolling || openModal) return;
    const timer = window.setTimeout(() => {
      dispatch({ type: 'ROLL_RESOLVED', dice: last.map((d) => d.face) });
      setRolling(false);
    }, duration);
    return () => window.clearTimeout(timer);
  }, [rolling, last, duration, openModal]);

  const selectedDice = useMemo(() => getSelectedDice(state), [state]);
  const selectionCanScore = useMemo(() => canConfirmSelection(state), [state]);
  const visualEvent = useMemo(() => getVisualEvent(state), [state]);
  const isHumanTurn = state.turn.activePlayer === 'human';
  const canHumanAct = !openModal && !rolling && isHumanTurn && state.phase !== 'game-over';

  useGameAudioFeedback({
    animationSpeed,
    reducedMotion,
    state,
    visualEvent,
  });

  useEffect(() => {
    if (openModal || rolling || state.phase === 'game-over' || state.turn.activePlayer !== 'cpu') {
      return;
    }

    const timer = window.setTimeout(
      () => {
        if (state.phase === 'awaiting-player-action') {
          if (state.turn.canBank) {
            const decision = decideCpuAction(state);

            if (decision.type === 'bank') {
              dispatch({ type: 'BANK_TURN' });
              return;
            }

            if (decision.type === 'wait') {
              return;
            }
          }

          if (state.turn.canRoll) {
            rollActiveDice(state);
          }

          return;
        }

        if (state.phase === 'selecting-dice') {
          if (state.turn.selectedDiceIds.length === 0) {
            const selection = chooseCpuSelection(state);

            if (!selection) {
              return;
            }

            noxAudio.play('select');

            for (const dieId of selection.selectedDieIds) {
              dispatch({ type: 'TOGGLE_DIE_SELECTION', dieId });
            }

            return;
          }

          dispatch({ type: 'CONFIRM_SELECTION' });
          noxAudio.play('score');
        }
      },
      getCpuDelayMs(state.phase === 'selecting-dice' ? 'selecting-dice' : 'awaiting-player-action', {
        animationSpeed,
        reducedMotion,
      }),
    );

    return () => window.clearTimeout(timer);
  }, [animationSpeed, reducedMotion, rollActiveDice, state, openModal, rolling]);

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
    noxAudio.play(turn.selectedDiceIds.includes(dieId) ? 'release' : 'select');
    dispatch({ type: 'TOGGLE_DIE_SELECTION', dieId });
  };

  const { players, turn } = state;
  const leader = Math.max(players.human.totalScore, players.cpu.totalScore);
  const goal = config.endless ? Math.max(config.targetScore, leader) : config.targetScore;
  const level = config.endless ? 0 : [0.3, 0.55, 0.8].filter((t) => leader / goal >= t).length;
  useEffect(() => {
    noxAudio.music(state.winner ? -1 : level + 1);
  }, [level, state.winner]);
  const canSelect = canHumanAct && state.phase === 'selecting-dice';
  const roll = turn.currentRoll.length ? turn.currentRoll : last;
  const selected = scoreSelectedDiceById(roll, turn.selectedDiceIds);
  const close = () => {
    fromPause.current = false;
    setOpenModal(null);
  };
  const score = (human: boolean) => {
    const total = players[human ? 'human' : 'cpu'].totalScore;
    const active = human === isHumanTurn;
    return (
      <section className={'crest ' + (active ? 'active ' : '') + (human ? 'you' : 'cpu')}>
        <div>
          <span>
            {human ? 'You' : 'Opponent'}
            <small>
              {active ? (human ? 'Your turn' : 'CPU turn') : human ? 'Waiting' : config.difficulty}
            </small>
          </span>
          <strong data-testid={human ? 'player-score' : 'cpu-score'}>{total}</strong>
        </div>
        <div
          className="meter"
          role="progressbar"
          aria-label={human ? 'Player score' : 'CPU score'}
          aria-valuenow={Math.min(total, goal)}
          aria-valuemax={goal}
        >
          <i style={{ width: Math.min(100, (total * 100) / goal) + '%' }} />
        </div>
        {total > 0 && <b key={total} className="spark" />}
      </section>
    );
  };
  return (
    <main className="inn match" data-layout={layout} data-level={level}>
      <Tavern level={level} phone={phone} portrait={portrait} />
      {tapToRoll && canHumanAct && turn.canRoll && <TableTap onRoll={handleRoll} />}
      <header>
        {score(true)}
        <div className="target">
          <span>{config.endless ? 'Endless' : 'Target ' + goal}</span>
          <small className="sr-only" data-testid="active-player">
            {isHumanTurn ? 'Player' : 'CPU'}
          </small>
          <div className="pips" aria-hidden="true">
            {Array.from({ length: 6 }, (_, i) => (
              <i key={i} className={i < turn.activeDiceCount ? 'lit' : ''} />
            ))}
          </div>
        </div>
        {score(false)}
      </header>
      <button
        className="phone-pause seal"
        aria-label="Pause"
        aria-haspopup="dialog"
        onClick={() => setOpenModal('pause')}
      >
        <MenuSigil />
      </button>
      <div className="throw">
        <GameCanvas
          dice={roll}
          phone={phone}
          portrait={portrait}
          duration={duration}
          throwId={throwId}
          onToggleDie={canSelect ? handleToggleDie : undefined}
        />
      </div>
      <section
        className="values"
        style={portrait ? undefined : { width: 'calc(var(--row) * ' + roll.length + ' / 6)' }}
      >
        <h2 className="sr-only">Dice Roll</h2>
        <DiceSelectionPanel
          portrait={portrait}
          activePlayer={turn.activePlayer}
          canSelect={canSelect}
          dice={roll}
          onToggleDie={handleToggleDie}
        />
      </section>
      <footer>
        <nav>
          <button className="seal" onClick={() => setOpenModal('rules')}>
            Rules
          </button>
          <button className="seal" onClick={() => setOpenModal('history')}>
            History
          </button>
          <p role="status">{rolling ? 'Rolling…' : state.messageLog.at(-1)}</p>
          <button className="seal" onClick={() => setOpenModal('pause')}>
            Pause
          </button>
          <button className="seal" onClick={() => setOpenModal('leave')}>
            Leave Match
          </button>
        </nav>
        <div className="actions">
          <span>
            At stake<strong data-testid="turn-score">{turn.temporaryScore}</strong>
          </span>
          <button
            className="seal red"
            aria-label="Roll Dice"
            disabled={!canHumanAct || !turn.canRoll}
            onClick={handleRoll}
          >
            Roll · <b data-testid="active-dice-count">{turn.activeDiceCount}</b>
          </button>
          <button
            className="seal red"
            aria-label="Confirm Selection"
            disabled={!canSelect || !selectionCanScore}
            onClick={handleConfirmSelection}
          >
            Keep{selected.valid && <em className="phone-bonus"> +{selected.score}</em>}
          </button>
          <button
            className="seal"
            aria-label="Bank"
            disabled={!canHumanAct || !turn.canBank}
            onClick={handleBank}
          >
            Bank Points
          </button>
          <span className="selected-total">
            Selected<strong>+{selected.score}</strong>
          </span>
        </div>
      </footer>
      {openModal && !['rules', 'settings'].includes(openModal) && (
        <div className="veil">
          <section
            role="dialog"
            aria-modal="true"
            className={openModal === 'pause' ? 'folio paused' : 'folio'}
          >
            <h2>{openModal === 'pause' ? 'Paused' : openModal === 'leave' ? 'Leave match?' : 'History'}</h2>
            {openModal === 'history' && (
              <ol>
                {state.messageLog
                  .slice()
                  .reverse()
                  .map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
              </ol>
            )}
            {openModal === 'leave' && <p>Your current match will end.</p>}
            <nav>
              <button className="seal" onClick={openModal === 'pause' ? close : dismissSubmenu}>
                {openModal === 'pause' ? 'Resume' : openModal === 'leave' ? 'Cancel' : 'Close'}
              </button>
              {openModal === 'pause' && (
                <>
                  <button className="seal" onClick={() => setOpenModal('settings')}>
                    Settings
                  </button>
                  {(['rules', 'history', 'leave'] as const).map((page, i) => (
                    <button
                      key={page}
                      className="seal pause-more"
                      onClick={() => {
                        fromPause.current = true;
                        setOpenModal(page);
                      }}
                    >
                      {['Rules', 'History', 'Leave Match'][i]}
                    </button>
                  ))}
                </>
              )}
              {openModal === 'leave' && (
                <button className="seal red" onClick={onReturnToMenu}>
                  Concede
                </button>
              )}
            </nav>
          </section>
        </div>
      )}
      {state.phase === 'game-over' ? (
        <EndGameScreen winner={state.winner} onReturnToMenu={onReturnToMenu} />
      ) : null}
      {openModal === 'rules' ? <RulesModal onClose={dismissSubmenu} /> : null}
      {openModal === 'settings' ? <SettingsModal onClose={() => setOpenModal('pause')} /> : null}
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

  const seed = Number(new URLSearchParams(window.location.search).get('seed') ?? NaN);
  return Number.isInteger(seed) ? seed : Date.now();
}

// Only empty tabletop accepts a short, stationary tap. The dice, HUD and safe
// margins sit outside this target, including while a player is considering Bank.
function TableTap({ onRoll }: { onRoll: () => void }) {
  const start = useRef<{ x: number; y: number; time: number; id: number } | null>(null);
  return (
    <div
      className="table-tap"
      aria-hidden="true"
      onPointerDown={(e) => {
        start.current =
          e.isPrimary && e.button === 0
            ? { x: e.clientX, y: e.clientY, time: e.timeStamp, id: e.pointerId }
            : null;
      }}
      onPointerMove={(e) => {
        const point = start.current;
        if (point && Math.hypot(e.clientX - point.x, e.clientY - point.y) > 10) start.current = null;
      }}
      onPointerCancel={() => {
        start.current = null;
      }}
      onPointerUp={(e) => {
        const point = start.current;
        start.current = null;
        if (
          point &&
          point.id === e.pointerId &&
          e.timeStamp - point.time < 400 &&
          Math.hypot(e.clientX - point.x, e.clientY - point.y) <= 10
        )
          onRoll();
      }}
    />
  );
}
