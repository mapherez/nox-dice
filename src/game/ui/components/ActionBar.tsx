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
            ? 'border-[#d88a3d] bg-[#b85a2b] text-[#fff0c4] hover:bg-[#d07131]'
            : 'border-[#6a1f1b] bg-[#2a0d0b] text-[#d9c6a1] hover:bg-[#451311]'
        }`}
        disabled={!canConfirm}
        type="button"
        onClick={onConfirmSelection}
      >
        Confirm Selection
      </button>
      <button
        className="nox-button border-[#d9c6a1] bg-[#6f4a1b] text-[#fff0c4] hover:bg-[#8b5e22] disabled:cursor-not-allowed disabled:border-stone-700 disabled:bg-stone-800 disabled:text-stone-500"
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
