type TargetScoreSelectorProps = {
  presets: readonly number[];
  value: number;
  onChange: (targetScore: number) => void;
};

export function TargetScoreSelector({ presets, value, onChange }: TargetScoreSelectorProps) {
  return (
    <fieldset>
      <legend className="nox-kicker text-stone-400">Target Score</legend>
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
        <label className="flex items-center gap-2 text-sm text-stone-300">
          Custom
          <input
            className="w-28 rounded border border-stone-600 bg-black/50 px-3 py-2 text-stone-50 outline-none transition focus:border-cyan-200 focus:ring-1 focus:ring-cyan-200"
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
