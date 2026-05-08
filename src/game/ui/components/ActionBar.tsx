type ActionBarProps = {
  canBank: boolean;
  canConfirm: boolean;
  canRoll: boolean;
  onBank: () => void;
  onConfirmSelection: () => void;
  onReturnToMenu: () => void;
  onRoll: () => void;
  selectionCanScore: boolean;
};

export function ActionBar({
  canBank,
  canConfirm,
  canRoll,
  onBank,
  onConfirmSelection,
  onReturnToMenu,
  onRoll,
  selectionCanScore,
}: ActionBarProps) {
  return (
    <div className="mt-3 flex flex-wrap justify-center gap-2">
      <button
        className="nox-button nox-button-primary disabled:cursor-not-allowed disabled:border-stone-700 disabled:bg-stone-800 disabled:text-stone-500"
        disabled={!canRoll}
        type="button"
        onClick={onRoll}
      >
        Roll Dice
      </button>
      <button
        className={`nox-button disabled:cursor-not-allowed disabled:border-stone-700 disabled:bg-stone-800 disabled:text-stone-500 ${
          selectionCanScore
            ? 'border-amber-300 bg-amber-300 text-slate-950 hover:bg-amber-200'
            : 'border-red-900 bg-red-950 text-stone-100 hover:bg-red-900'
        }`}
        disabled={!canConfirm}
        type="button"
        onClick={onConfirmSelection}
      >
        Confirm Selection
      </button>
      <button
        className="nox-button border-emerald-300 bg-emerald-300 text-slate-950 hover:bg-emerald-200 disabled:cursor-not-allowed disabled:border-stone-700 disabled:bg-stone-800 disabled:text-stone-500"
        disabled={!canBank}
        type="button"
        onClick={onBank}
      >
        Bank
      </button>
      <button
        className="nox-button nox-button-secondary"
        type="button"
        onClick={onReturnToMenu}
      >
        Return to Menu
      </button>
    </div>
  );
}
