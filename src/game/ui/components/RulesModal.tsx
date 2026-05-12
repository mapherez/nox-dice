type RulesModalProps = {
  onClose: () => void;
};

export function RulesModal({ onClose }: RulesModalProps) {
  return (
    <div className="nox-modal-backdrop fixed inset-0 z-30 grid place-items-center bg-black/78 px-4 backdrop-blur-sm">
      <section className="nox-panel nox-ornate-panel nox-modal-panel shadow-2xl shadow-black/70">
        <button
          className="nox-icon-button nox-modal-close"
          type="button"
          onClick={onClose}
          aria-label="Close rules"
        >
          X
        </button>

        <div className="flex min-h-[inherit] flex-col">
          <div className="nox-panel-heading">
            <p className="nox-kicker">Tavern Rules</p>
            <h2 className="nox-title mt-2 text-6xl font-black text-[#d9c6a1]">NoX Dice</h2>
          </div>

          <div className="nox-rules-grid text-sm leading-6 text-[#d9c6a1] md:grid-cols-2">
            <article className="nox-rule-card">
              <h3 className="nox-rule-title">Turn Flow</h3>
              <p className="mt-2">
                Roll active dice, select at least one valid scoring subset, then bank the turn
                score or roll the remaining dice. Busting loses only the temporary turn score.
              </p>
            </article>
            <article className="nox-rule-card">
              <h3 className="nox-rule-title">Scoring</h3>
              <p className="mt-2">
                Ones score 100, fives score 50. Three of a kind scores face value times 100,
                except triple ones score 1000. Extra matching dice double the group score.
              </p>
            </article>
            <article className="nox-rule-card">
              <h3 className="nox-rule-title">No Extra Variants</h3>
              <p className="mt-2">
                Straights, three pairs, full houses, two-triplet bonuses, minimum entry, and
                exact-score wins are not used.
              </p>
            </article>
            <article className="nox-rule-card">
              <h3 className="nox-rule-title">Hot Dice</h3>
              <p className="mt-2">
                If all active dice are scored, the turn score stays intact and all six dice
                become active again.
              </p>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}
