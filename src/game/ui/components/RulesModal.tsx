type RulesModalProps = {
  onClose: () => void;
};

export function RulesModal({ onClose }: RulesModalProps) {
  return (
    <div className="fixed inset-0 z-30 grid place-items-center bg-black/75 px-4 backdrop-blur-sm">
      <section className="nox-panel w-full max-w-2xl p-6 shadow-2xl shadow-cyan-950/30">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="nox-kicker">Tavern Rules</p>
            <h2 className="mt-2 text-3xl font-bold text-stone-50">NoX Dice</h2>
          </div>
          <button className="nox-icon-button" type="button" onClick={onClose} aria-label="Close rules">
            X
          </button>
        </div>

        <div className="mt-5 grid gap-4 text-sm leading-6 text-stone-300 md:grid-cols-2">
          <div>
            <h3 className="font-semibold text-cyan-100">Turn Flow</h3>
            <p className="mt-2">
              Roll active dice, select at least one valid scoring subset, then bank the turn
              score or roll the remaining dice. Busting loses only the temporary turn score.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-cyan-100">Scoring</h3>
            <p className="mt-2">
              Ones score 100, fives score 50. Three of a kind scores face value times 100,
              except triple ones score 1000. Extra matching dice double the group score.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-cyan-100">No Extra Variants</h3>
            <p className="mt-2">
              Straights, three pairs, full houses, two-triplet bonuses, minimum entry, and
              exact-score wins are not used.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-cyan-100">Hot Dice</h3>
            <p className="mt-2">
              If all active dice are scored, the turn score stays intact and all six dice
              become active again.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
