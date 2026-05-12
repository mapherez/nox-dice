import type { PlayerId } from '../../core/types';

type EndGameScreenProps = {
  winner?: PlayerId;
  onReturnToMenu: () => void;
};

export function EndGameScreen({ winner, onReturnToMenu }: EndGameScreenProps) {
  const playerWon = winner === 'human';

  return (
    <section className="absolute inset-0 z-20 grid place-items-center bg-black/75 px-5 backdrop-blur-sm">
      <div className="nox-panel nox-ornate-panel max-w-md animate-[modal-in_260ms_ease-out] p-8 text-center shadow-2xl shadow-black/70">
        <div className="mx-auto mb-4 h-24 w-24 rounded-full border border-[#d88a3d]/80 bg-[radial-gradient(circle,#ffe4a8_0%,#8b451f_38%,#050405_70%)] shadow-[0_0_45px_rgba(216,138,61,0.34)]" />
        <p className="nox-kicker">Game Over</p>
        <h2 className="nox-title mt-3 text-4xl font-black text-[#d9c6a1]">
          {playerWon ? 'Player Wins' : 'CPU Wins'}
        </h2>
        <p className="mt-3 text-sm text-[#b99a65]">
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
