type TargetScoreSelectorProps = {
  presets: readonly number[];
  value: number;
  onChange: (targetScore: number) => void;
};

export function TargetScoreSelector({ presets, value, onChange }: TargetScoreSelectorProps) {
  return (
    <fieldset>
      <legend className="nox-kicker">Target Score</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {presets.map((targetScore) => (
          <button
            key={targetScore}
            className={`nox-chip ${value === targetScore ? 'nox-chip-active' : ''}`}
            type="button"
            onClick={() => onChange(targetScore)}
          >
            {targetScore}
          </button>
        ))}
        <label className="flex items-center gap-2 text-sm text-[#d9c6a1]">
          Custom
          <input
            className="nox-number-input w-[7.5rem] px-3 py-2 text-[#fff0c4] outline-none transition focus:ring-1 focus:ring-[#d88a3d]"
            min={1}
            type="number"
            value={value}
            onChange={(event) => onChange(Math.max(1, Number(event.target.value) || 1))}
          />
        </label>
      </div>
    </fieldset>
  );
}
