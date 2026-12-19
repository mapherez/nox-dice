import { portraitSlot } from '../../render/portraitLayout';
import { getPotentialScoringDieIds } from '../../core/scoring';
import type { Die, PlayerId } from '../../core/types';

type DiceSelectionPanelProps = {
  activePlayer: PlayerId;
  canSelect: boolean;
  portrait?: boolean;
  dice: Die[];
  onToggleDie: (dieId: string) => void;
};

export function DiceSelectionPanel({
  activePlayer,
  canSelect,
  portrait,
  dice,
  onToggleDie,
}: DiceSelectionPanelProps) {
  const potentialScoringDieIds = new Set(getPotentialScoringDieIds(dice));

  if (dice.length === 0) {
    return (
      <div className="mt-5 rounded-sm border border-dashed border-[#6f4a2a]/70 bg-black/35 px-4 py-8 text-center text-[#9c8564]">
        Roll the active dice to begin the turn.
      </div>
    );
  }

  return (
    <div
      className="nox-hud-interactive pointer-events-auto mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6"
      aria-label="Current roll"
    >
      {dice.map((die, index) => {
        const slot = portrait ? portraitSlot(index, dice.length) : null;
        const canPotentiallyScore = potentialScoringDieIds.has(die.id);

        return (
          <button
            key={die.id}
            style={slot ? { left: slot.left, top: slot.top } : undefined}
            aria-pressed={die.selected}
            className={`nox-die-button h-14 text-xl font-black transition ${
              die.selected
                ? 'nox-die-selected text-[#fff0b8]'
                : canPotentiallyScore
                  ? 'nox-die-scoring text-[#f4dc9a]'
                  : 'nox-die-inert text-[#6f6250]'
            } ${canSelect && !die.locked ? 'hover:-translate-y-0.5' : 'cursor-default'}`}
            data-testid={`die-${index}`}
            disabled={!canSelect || die.locked || activePlayer === 'cpu'}
            type="button"
            onClick={() => onToggleDie(die.id)}
          >
            <span className="sr-only">Die {index + 1} face </span>
            {die.face}
          </button>
        );
      })}
    </div>
  );
}
