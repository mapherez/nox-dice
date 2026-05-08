import { useSettingsStore } from '../../store/useSettingsStore';

type SettingsModalProps = {
  onClose: () => void;
};

export function SettingsModal({ onClose }: SettingsModalProps) {
  const {
    animationSpeed,
    musicVolume,
    reducedMotion,
    setAnimationSpeed,
    setMusicVolume,
    setReducedMotion,
    setSfxVolume,
    sfxVolume,
  } = useSettingsStore();

  return (
    <div className="fixed inset-0 z-30 grid place-items-center bg-black/75 px-4 backdrop-blur-sm">
      <section className="nox-panel w-full max-w-lg p-6 shadow-2xl shadow-cyan-950/30">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="nox-kicker">Table Settings</p>
            <h2 className="mt-2 text-3xl font-bold text-stone-50">Controls</h2>
          </div>
          <button className="nox-icon-button" type="button" onClick={onClose} aria-label="Close settings">
            X
          </button>
        </div>

        <div className="mt-6 grid gap-5 text-left">
          <RangeSetting
            label="Music Volume"
            value={musicVolume}
            onChange={setMusicVolume}
          />
          <RangeSetting label="SFX Volume" value={sfxVolume} onChange={setSfxVolume} />

          <fieldset>
            <legend className="nox-kicker">Animation Speed</legend>
            <div className="mt-3 flex gap-2">
              {(['normal', 'fast'] as const).map((speed) => (
                <button
                  key={speed}
                  className={`nox-chip ${animationSpeed === speed ? 'nox-chip-active' : ''}`}
                  type="button"
                  onClick={() => setAnimationSpeed(speed)}
                >
                  {speed === 'normal' ? 'Normal' : 'Fast'}
                </button>
              ))}
            </div>
          </fieldset>

          <label className="flex items-center justify-between gap-4 rounded border border-stone-700/80 bg-black/30 px-4 py-3 text-sm text-stone-200">
            <span>
              <span className="block font-semibold text-stone-50">Reduced Motion</span>
              <span className="text-stone-400">Limit non-essential motion effects.</span>
            </span>
            <input
              aria-label="Reduced Motion"
              checked={reducedMotion}
              className="h-5 w-5 accent-cyan-300"
              type="checkbox"
              onChange={(event) => setReducedMotion(event.target.checked)}
            />
          </label>
        </div>
      </section>
    </div>
  );
}

type RangeSettingProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
};

function RangeSetting({ label, value, onChange }: RangeSettingProps) {
  return (
    <label className="block">
      <span className="nox-kicker">{label}</span>
      <div className="mt-3 flex items-center gap-3">
        <input
          aria-label={label}
          className="w-full accent-cyan-300"
          max={1}
          min={0}
          step={0.05}
          type="range"
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
        />
        <span className="w-12 text-right text-sm font-semibold text-stone-200">
          {Math.round(value * 100)}
        </span>
      </div>
    </label>
  );
}
