import type { Die, PlayerId } from '../../core/types';
import type { AnimationSpeed } from '../../store/useSettingsStore';
import { DiceGroup } from '../dice/DiceGroup';
import { RuneGlow } from '../effects/RuneGlow';
import type { VisualEvent } from '../effects/visualEvents';
import { CameraRig } from './CameraRig';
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
      <DiceStageWash visualEvent={visualEvent} />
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

function DiceStageWash({ visualEvent }: { visualEvent: VisualEvent }) {
  const color = visualEvent === 'bust' ? '#6a1f1b' : visualEvent === 'hot-dice' ? '#ef6b2e' : '#d88a3d';

  return (
    <mesh position={[0, 0.04, -0.05]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[2.85, 24]} />
      <meshBasicMaterial color={color} transparent opacity={visualEvent === 'idle' ? 0.14 : 0.22} />
    </mesh>
  );
}
