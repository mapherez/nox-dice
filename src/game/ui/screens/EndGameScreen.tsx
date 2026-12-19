import type { PlayerId } from '../../core/types';

type EndGameScreenProps = {
  winner?: PlayerId;
  onReturnToMenu: () => void;
};

export function EndGameScreen({ winner, onReturnToMenu }: EndGameScreenProps) {
  const playerWon = winner === 'human';

  return (
    <section className="veil">
      <div className="folio">
        <h2>{playerWon ? 'Player Wins' : 'CPU Wins'}</h2>
        <div className="rule" aria-hidden="true">
          ✦
        </div>
        <button className="seal red" onClick={onReturnToMenu}>
          Return to Menu
        </button>
      </div>
    </section>
  );
}
