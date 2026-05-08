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
      <div className="mt-5 rounded border border-dashed border-stone-700 bg-black/20 px-4 py-8 text-center text-stone-400">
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
            className={`h-14 rounded border text-xl font-black shadow-inner shadow-black/50 transition ${
              die.selected
                ? 'border-cyan-100 bg-cyan-200 text-slate-950 shadow-lg shadow-cyan-950'
                : canPotentiallyScore
                  ? 'border-amber-300/80 bg-stone-900/90 text-amber-100'
                  : 'border-stone-700 bg-stone-950/90 text-stone-500'
            } ${canSelect && !die.locked ? 'hover:-translate-y-0.5 hover:border-cyan-100' : 'cursor-default'}`}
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
