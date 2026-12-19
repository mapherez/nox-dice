import { useState } from 'react';
type TargetScoreSelectorProps = {
  presets: readonly number[];
  value: number;
  endless?: boolean;
  onChange: (targetScore: number) => void;
};

export function TargetScoreSelector({ presets, value, onChange, endless }: TargetScoreSelectorProps) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <fieldset>
      <legend className="nox-kicker">Target Score</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {presets.map((targetScore) => (
          <button
            key={targetScore}
            className={`nox-chip ${!endless && value === targetScore ? 'nox-chip-active' : ''}`}
            type="button"
            onClick={() => onChange(targetScore)}
          >
            {targetScore}
          </button>
        ))}
        <label className="flex items-center gap-2 text-sm text-[#d9c6a1]">
          <input
            className="nox-number-input w-[7.5rem] px-3 py-2 text-[#fff0c4] outline-none transition focus:ring-1 focus:ring-[#d88a3d]"
            aria-label="Custom"
            placeholder="Custom"
            inputMode="numeric"
            min={1}
            max={Number.MAX_SAFE_INTEGER}
            type="text"
            value={draft ?? (presets.includes(value) || endless ? '' : value)}
            onFocus={(e) => e.target.select()}
            onBlur={() => setDraft(null)}
            onChange={(event) => {
              const text = event.target.value.replace(/[^0-9]/g, '').slice(0, 16);
              setDraft(text);
              if (Number.isSafeInteger(Number(text)) && Number(text) > 0) onChange(Number(text));
            }}
          />
        </label>
      </div>
    </fieldset>
  );
}
