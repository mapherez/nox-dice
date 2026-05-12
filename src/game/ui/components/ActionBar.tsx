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
    <div className="nox-hud-interactive pointer-events-auto mt-3 flex flex-wrap justify-center gap-2">
      <button
        className="nox-button nox-button-primary disabled:cursor-not-allowed"
        disabled={!canRoll}
        type="button"
        onClick={onRoll}
      >
        Roll Dice
      </button>
      <button
        className={`nox-button disabled:cursor-not-allowed ${
          selectionCanScore ? 'nox-button-confirm' : 'nox-button-danger'
        }`}
        disabled={!canConfirm}
        type="button"
        onClick={onConfirmSelection}
      >
        Confirm Selection
      </button>
      <button
        className="nox-button nox-button-confirm disabled:cursor-not-allowed"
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
