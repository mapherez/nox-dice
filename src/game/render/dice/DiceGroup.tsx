import { DieMesh } from './DieMesh';
import type { Die, PlayerId } from '../../core/types';
import type { AnimationSpeed } from '../../store/useSettingsStore';
import { DICE_SPACING } from './diceGeometry';
import type { VisualEvent } from '../effects/visualEvents';

type DiceGroupProps = {
  activePlayer: PlayerId;
  animationSpeed: AnimationSpeed;
  canSelectDice: boolean;
  dice: Die[];
  onToggleDie: (dieId: string) => void;
  reducedMotion: boolean;
  visualEvent: VisualEvent;
};

export function DiceGroup({
  activePlayer,
  animationSpeed,
  canSelectDice,
  dice,
  onToggleDie,
  reducedMotion,
  visualEvent,
}: DiceGroupProps) {
  const startX = -((dice.length - 1) * DICE_SPACING) / 2;

  return (
    <group position={[0, 0.58, -0.92]}>
      {dice.map((die, index) => {
        const lockedOffset = die.locked ? 0.95 : 0;
        const selectedLift = die.selected ? 0.28 : 0;

        return (
          <DieMesh
            key={die.id}
            activePlayer={activePlayer}
            animationSpeed={animationSpeed}
            canSelect={canSelectDice && !die.locked}
            die={die}
            position={[startX + index * DICE_SPACING, selectedLift, lockedOffset]}
            onToggle={() => onToggleDie(die.id)}
            reducedMotion={reducedMotion}
            visualEvent={visualEvent}
          />
        );
      })}
    </group>
  );
}
