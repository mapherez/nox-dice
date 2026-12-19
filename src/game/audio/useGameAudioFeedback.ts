import { useEffect, useRef } from 'react';
import type { GameState } from '../core/types';
import { getDiceImpactDelayMs } from '../settings/animationTiming';
import type { AnimationSpeed } from '../store/useSettingsStore';
import type { VisualEvent } from '../render/effects/visualEvents';
import { noxAudio } from './audioEngine';

type GameAudioFeedbackProps = {
  animationSpeed: AnimationSpeed;
  reducedMotion: boolean;
  state: GameState;
  visualEvent: VisualEvent;
};

export function useGameAudioFeedback({
  animationSpeed,
  reducedMotion,
  state,
  visualEvent,
}: GameAudioFeedbackProps) {
  const previousEventKey = useRef('');

  useEffect(() => {
    const lastMessage = state.messageLog.at(-1) ?? '';
    const eventKey = `${state.messageLog.length}:${visualEvent}:${lastMessage}`;

    if (eventKey === previousEventKey.current) return;

    previousEventKey.current = eventKey;

    switch (visualEvent) {
      case 'bank':
        noxAudio.play('bank');
        break;
      case 'bust':
        noxAudio.play('bust');
        break;
      case 'hot-dice':
        noxAudio.play('hot-dice');
        break;
      case 'win':
        noxAudio.play(state.winner === 'human' ? 'win' : 'loss');
        break;
      case 'idle':
        break;
    }
  }, [state.messageLog, visualEvent]);

  useEffect(() => {
    return () => {
      previousEventKey.current = '';
    };
  }, [animationSpeed, reducedMotion]);
}

export function playRollAudio(animationSpeed: AnimationSpeed, reducedMotion: boolean, count: number): number {
  noxAudio.play('roll', count);

  const impactDelayMs = getDiceImpactDelayMs({ animationSpeed, reducedMotion });

  return window.setTimeout(() => {
    noxAudio.play('impact');
  }, impactDelayMs);
}
