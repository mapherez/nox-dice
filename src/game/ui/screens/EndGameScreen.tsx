import type { PlayerId } from '../../core/types';

type EndGameScreenProps = {
  winner?: PlayerId;
  onReturnToMenu: () => void;
};

export function EndGameScreen({ winner, onReturnToMenu }: EndGameScreenProps) {
  const playerWon = winner === 'human';

  return (
    <section className="absolute inset-0 z-20 grid place-items-center bg-black/75 px-5 backdrop-blur-sm">
      <div className="nox-panel max-w-md animate-[modal-in_260ms_ease-out] p-8 text-center shadow-2xl shadow-cyan-950/40">
        <div className="mx-auto mb-4 h-24 w-24 rounded-full border border-cyan-200/70 bg-[radial-gradient(circle,#67e8f9_0%,#164e63_38%,#050405_70%)] shadow-[0_0_45px_rgba(103,232,249,0.34)]" />
        <p className="nox-kicker text-cyan-200">Game Over</p>
        <h2 className="mt-3 text-4xl font-black text-stone-50">
          {playerWon ? 'Player Wins' : 'CPU Wins'}
        </h2>
        <p className="mt-3 text-sm text-stone-300">
          Victory only triggers after banking enough points to reach the target score.
        </p>
        <button
          className="nox-button nox-button-primary mt-6"
          type="button"
          onClick={onReturnToMenu}
        >
          Return to Menu
        </button>
      </div>
    </section>
  );
}
