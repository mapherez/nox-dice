import type { Difficulty } from '../../core/types';
import { DIFFICULTIES } from '../../ai/difficultyConfig';

type DifficultySelectorProps = {
  value: Difficulty;
  onChange: (difficulty: Difficulty) => void;
};

const LABELS: Record<Difficulty, string> = {
  easy: 'Easy',
  normal: 'Normal',
  hard: 'Hard',
};

export function DifficultySelector({ value, onChange }: DifficultySelectorProps) {
  return (
    <fieldset>
      <legend className="nox-kicker text-stone-400">Difficulty</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {DIFFICULTIES.map((difficulty) => (
          <button
            key={difficulty}
            className={`nox-chip ${value === difficulty ? 'nox-chip-active' : ''}`}
            type="button"
            onClick={() => onChange(difficulty)}
          >
            {LABELS[difficulty]}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
