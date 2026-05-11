import { getPotentialScoringDieIds } from '../../core/scoring';
import type { Die, PlayerId } from '../../core/types';

type DiceSelectionPanelProps = {
  activePlayer: PlayerId;
  canSelect: boolean;
  dice: Die[];
  onToggleDie: (dieId: string) => void;
};

export function DiceSelectionPanel({
  activePlayer,
  canSelect,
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
    <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6" aria-label="Current roll">
      {dice.map((die, index) => {
        const canPotentiallyScore = potentialScoringDieIds.has(die.id);

        return (
          <button
            key={die.id}
            aria-pressed={die.selected}
            className={`h-14 rounded-sm border-2 text-xl font-black shadow-inner shadow-black/60 transition ${
              die.selected
                ? 'border-[#f29a2e] bg-[#261106] text-[#fff0b8] shadow-lg shadow-orange-950'
                : canPotentiallyScore
                  ? 'border-[#8f642e] bg-[#0b0e10]/95 text-[#f4dc9a]'
                  : 'border-[#342b20] bg-[#070707]/95 text-[#6f6250]'
            } ${canSelect && !die.locked ? 'hover:-translate-y-0.5 hover:border-[#f29a2e]' : 'cursor-default'}`}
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
