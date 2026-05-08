import type { Die, PlayerId } from '../../core/types';
import type { AnimationSpeed } from '../../store/useSettingsStore';
import { DiceGroup } from '../dice/DiceGroup';
import { RuneGlow } from '../effects/RuneGlow';
import type { VisualEvent } from '../effects/visualEvents';
import { CameraRig } from './CameraRig';
import { Environment } from './Environment';
import { LightingRig } from './LightingRig';

type DiceTableSceneProps = {
  activePlayer: PlayerId;
  animationSpeed: AnimationSpeed;
  canSelectDice: boolean;
  dice: Die[];
  onToggleDie: (dieId: string) => void;
  reducedMotion: boolean;
  visualEvent: VisualEvent;
};

export function DiceTableScene({
  activePlayer,
  animationSpeed,
  canSelectDice,
  dice,
  onToggleDie,
  reducedMotion,
  visualEvent,
}: DiceTableSceneProps) {
  return (
    <>
      <CameraRig />
      <LightingRig />
      <Environment visualEvent={visualEvent} />
      <DiceGroup
        activePlayer={activePlayer}
        animationSpeed={animationSpeed}
        canSelectDice={canSelectDice}
        dice={dice}
        onToggleDie={onToggleDie}
        reducedMotion={reducedMotion}
        visualEvent={visualEvent}
      />
      <RuneGlow event={visualEvent} reducedMotion={reducedMotion} />
    </>
  );
}
